'use strict';

// Content-Security-Policy: tells the browser which scripts/styles/images it may load.
// The important line is script-src - even if someone sneaks HTML into the page,
// the browser refuses to run any script that isn't from this site or cdnjs.
//
// If you host the frontend on a different domain from the API, add that domain to connect-src.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://cdnjs.cloudflare.com",
  // 'unsafe-inline' for styles only: GSAP sets inline style values at runtime.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

function securityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  next();
}

module.exports = { CSP, securityHeaders };
