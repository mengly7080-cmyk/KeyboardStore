'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createAdminAuth, createRateLimiter, safeEqual, isAdminPage } = require('../lib/auth');
const { parseEnv, loadDotEnv } = require('../lib/env');
const fs = require('fs');
const os = require('os');
const path = require('path');

function fakeRes() {
  return {
    headers: {},
    statusCode: 200,
    body: undefined,
    set(headers) { Object.assign(this.headers, headers); return this; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    type() { return this; },
    send(body) { this.body = body; return this; },
  };
}

const basic = (user, pass) => 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64');

function run(middleware, req) {
  const res = fakeRes();
  let passed = false;
  middleware({ ip: '1.2.3.4', originalUrl: '/api/products', headers: {}, ...req }, res, () => { passed = true; });
  return { res, passed };
}

test('correct credentials pass through', () => {
  const auth = createAdminAuth({ user: 'admin', password: 's3cret-pass' });
  assert.equal(run(auth, { headers: { authorization: basic('admin', 's3cret-pass') } }).passed, true);
});

test('passwords containing a colon work', () => {
  const auth = createAdminAuth({ user: 'admin', password: 'a:b:c' });
  assert.equal(run(auth, { headers: { authorization: basic('admin', 'a:b:c') } }).passed, true);
});

test('missing, wrong and malformed credentials get 401 with a login prompt', () => {
  const auth = createAdminAuth({ user: 'admin', password: 'right' });
  for (const authorization of [undefined, basic('admin', 'wrong'), basic('root', 'right'), 'Basic !!!', 'Bearer abc', 'Basic ']) {
    const { res, passed } = run(auth, { headers: { authorization } });
    assert.equal(passed, false);
    assert.equal(res.statusCode, 401);
    assert.match(res.headers['WWW-Authenticate'], /^Basic realm=/);
  }
});

test('API requests get a JSON error, page requests get plain text', () => {
  const auth = createAdminAuth({ user: 'a', password: 'b' });
  assert.deepEqual(run(auth, { originalUrl: '/api/products' }).res.body, { error: 'Authentication required' });
  assert.equal(run(auth, { originalUrl: '/admin.html' }).res.body, 'Authentication required');
});

test('too many wrong passwords lock the address out, even for the right password', () => {
  let clock = 1_000_000;
  const limiter = createRateLimiter({ max: 3, windowMs: 60_000, now: () => clock });
  const auth = createAdminAuth({ user: 'a', password: 'right', limiter });

  for (let i = 0; i < 3; i++) run(auth, { headers: { authorization: basic('a', 'wrong') } });

  const blocked = run(auth, { headers: { authorization: basic('a', 'right') } });
  assert.equal(blocked.passed, false);
  assert.equal(blocked.res.statusCode, 429);
  assert.ok(Number(blocked.res.headers['Retry-After']) > 0);

  // a different address is unaffected
  assert.equal(run(auth, { ip: '9.9.9.9', headers: { authorization: basic('a', 'right') } }).passed, true);

  // after the window passes the lock lifts
  clock += 61_000;
  assert.equal(run(auth, { headers: { authorization: basic('a', 'right') } }).passed, true);
});

test('a successful login clears earlier failures', () => {
  const limiter = createRateLimiter({ max: 3 });
  const auth = createAdminAuth({ user: 'a', password: 'right', limiter });
  run(auth, { headers: { authorization: basic('a', 'wrong') } });
  run(auth, { headers: { authorization: basic('a', 'wrong') } });
  assert.equal(run(auth, { headers: { authorization: basic('a', 'right') } }).passed, true);
  run(auth, { headers: { authorization: basic('a', 'wrong') } });
  run(auth, { headers: { authorization: basic('a', 'wrong') } });
  assert.equal(limiter.isBlocked('1.2.3.4'), false);
});

test('an empty password is refused at start-up', () => {
  assert.throws(() => createAdminAuth({ user: 'admin', password: '' }));
});

test('safeEqual copes with different lengths', () => {
  assert.equal(safeEqual('abc', 'abc'), true);
  assert.equal(safeEqual('abc', 'abcd'), false);
  assert.equal(safeEqual('', 'x'), false);
});

test('isAdminPage catches encoded and sneaky spellings', () => {
  for (const p of ['/admin.html', '/ADMIN.HTML', '/admin%2Ehtml', '/admin%2ehtml', '//admin.html', '/./admin.html',
    '/foo/../admin.html', '/admin.html/', '/\\admin.html', '/%61dmin.html', '/admin%']) {
    assert.equal(isAdminPage(p), true, `${p} must be protected`);
  }
  for (const p of ['/', '/index.html', '/admin.js', '/style.css', '/api/products', '/uploads/admin.html']) {
    assert.equal(isAdminPage(p), false, `${p} must stay public`);
  }
});

test('parseEnv reads KEY=value lines', () => {
  const env = parseEnv([
    '# comment',
    '',
    'PORT=4000',
    'ADMIN_PASSWORD = "has spaces # and hash"',
    "NAME='single'",
    'export EXPORTED=yes',
    'TRAILING=value   # a comment',
    'EQUALS=a=b=c',
    'not a valid line',
  ].join('\r\n'));
  assert.deepEqual(env, {
    PORT: '4000',
    ADMIN_PASSWORD: 'has spaces # and hash',
    NAME: 'single',
    EXPORTED: 'yes',
    TRAILING: 'value',
    EQUALS: 'a=b=c',
  });
});

test('loadDotEnv fills gaps but never overrides real environment variables', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keycraft-env-'));
  const file = path.join(dir, '.env');
  fs.writeFileSync(file, 'A=from-file\nB=from-file\n');
  const env = { A: 'already-set' };
  loadDotEnv(file, env);
  assert.deepEqual(env, { A: 'already-set', B: 'from-file' });
  loadDotEnv(path.join(dir, 'missing.env'), env); // a missing file is fine
});
