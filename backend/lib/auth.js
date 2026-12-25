'use strict';

const crypto = require('crypto');
const path = require('path');

// Compare two strings without leaking (through timing) how much of them matched.
// Hashing first makes both sides the same length, which timingSafeEqual requires.
function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// Blocks an address after too many wrong passwords in a row.
function createRateLimiter({ max = 10, windowMs = 15 * 60 * 1000, now = Date.now } = {}) {
  const attempts = new Map(); // key -> { count, resetAt }

  function current(key) {
    const entry = attempts.get(key);
    if (entry && entry.resetAt <= now()) {
      attempts.delete(key);
      return null;
    }
    return entry || null;
  }

  return {
    isBlocked(key) {
      const entry = current(key);
      return Boolean(entry && entry.count >= max);
    },
    retryAfterSeconds(key) {
      const entry = current(key);
      return entry ? Math.max(1, Math.ceil((entry.resetAt - now()) / 1000)) : 0;
    },
    fail(key) {
      const entry = current(key) || { count: 0, resetAt: now() + windowMs };
      entry.count += 1;
      attempts.set(key, entry);
    },
    reset(key) {
      attempts.delete(key);
    },
  };
}

/**
 * Express middleware that asks for a username + password (HTTP Basic auth).
 * The browser shows its own login box and remembers the answer for the session.
 * Use it over HTTPS in production - Basic auth sends the password with every request.
 */
function createAdminAuth({ user, password, realm = 'KeyCraft Admin', limiter = createRateLimiter() }) {
  if (!user || !password) throw new Error('createAdminAuth needs a user and a password');

  return function requireAdmin(req, res, next) {
    const key = req.ip || 'unknown';
    const isApi = String(req.originalUrl || req.url || '').startsWith('/api/');

    function deny(status, message, headers = {}) {
      res.set(headers);
      res.status(status);
      return isApi ? res.json({ error: message }) : res.type('text').send(message);
    }

    if (limiter.isBlocked(key)) {
      return deny(429, 'Too many failed attempts. Try again later.', {
        'Retry-After': String(limiter.retryAfterSeconds(key)),
      });
    }

    const match = /^Basic\s+(.+)$/i.exec(req.headers.authorization || '');
    if (match) {
      const decoded = Buffer.from(match[1], 'base64').toString('utf8');
      const colon = decoded.indexOf(':');
      if (colon !== -1) {
        // Check both values every time so a wrong username isn't faster to reject.
        const userOk = safeEqual(decoded.slice(0, colon), user);
        const passOk = safeEqual(decoded.slice(colon + 1), password);
        if (userOk && passOk) {
          limiter.reset(key);
          return next();
        }
        limiter.fail(key);
      }
    }

    return deny(401, 'Authentication required', {
      'WWW-Authenticate': `Basic realm="${realm}", charset="UTF-8"`,
    });
  };
}

// Is this request path the admin page? Decodes and normalises the path first, because the
// static file server does the same - otherwise "/admin%2Ehtml" or "//admin.html" would slip
// past a simple string match and still be served.
function isAdminPage(requestPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(requestPath);
  } catch {
    return true; // malformed encoding: play safe and ask for the password
  }
  const normalized = path.posix
    .normalize(decoded.replace(/\\/g, '/'))
    .replace(/\/+$/, '')
    .toLowerCase();
  return normalized === '/admin.html';
}

module.exports = { createAdminAuth, createRateLimiter, safeEqual, isAdminPage };
