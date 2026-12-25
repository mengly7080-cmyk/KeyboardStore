'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateProduct, detectImageType, LAYOUTS } = require('../lib/validate');

const good = { name: 'Vortex 87', layout: 'TKL', switchType: 'linear', switchLabel: 'Linear — Red', price: '199' };

test('accepts a valid product and normalises it', () => {
  const { value, errors } = validateProduct({ ...good, name: '  Vortex   87 ', price: '199.5' });
  assert.equal(errors, undefined);
  assert.deepEqual(value, { ...good, price: 199.5 });
});

test('accepts numeric prices from JSON clients', () => {
  assert.equal(validateProduct({ ...good, price: 249 }).value.price, 249);
});

test('rejects bad prices', () => {
  for (const price of ['', 'abc', '-5', '1e3', '0x10', '12.345', '1000000', 100001, -1, NaN, Infinity, null, undefined]) {
    const { errors } = validateProduct({ ...good, price });
    assert.ok(errors, `price ${String(price)} should be rejected`);
  }
});

test('rejects missing or unknown fields values', () => {
  assert.ok(validateProduct({}).errors.length >= 5);
  assert.ok(validateProduct({ ...good, layout: '100%' }).errors);
  assert.ok(validateProduct({ ...good, switchType: 'optical' }).errors);
  assert.ok(validateProduct({ ...good, name: 'x'.repeat(81) }).errors);
  assert.ok(validateProduct({ ...good, switchLabel: '   ' }).errors);
  assert.ok(validateProduct(null).errors);
});

test('every layout offered in the admin form is accepted', () => {
  for (const layout of LAYOUTS) assert.equal(validateProduct({ ...good, layout }).errors, undefined);
});

test('control characters are stripped from text', () => {
  const { value } = validateProduct({ ...good, name: 'Vor\u0000tex\n87' });
  assert.equal(value.name, 'Vor tex 87');
});

test('partial mode only checks the fields that are present', () => {
  assert.deepEqual(validateProduct({ price: '210' }, { partial: true }).value, { price: 210 });
  assert.deepEqual(validateProduct({}, { partial: true }).value, {});
  assert.ok(validateProduct({ price: 'nope' }, { partial: true }).errors);
  assert.ok(validateProduct({ layout: 'nope' }, { partial: true }).errors);
});

test('detectImageType recognises real image headers', () => {
  const pad = Buffer.alloc(16);
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pad]);
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), pad]);
  const gif = Buffer.concat([Buffer.from('GIF89a'), pad]);
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([1, 2, 3, 4]), Buffer.from('WEBP'), pad]);
  assert.equal(detectImageType(png), 'png');
  assert.equal(detectImageType(jpg), 'jpg');
  assert.equal(detectImageType(gif), 'gif');
  assert.equal(detectImageType(webp), 'webp');
});

test('detectImageType rejects things that are not images', () => {
  assert.equal(detectImageType(Buffer.from('<script>alert(1)</script>')), null);
  assert.equal(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), null);
  assert.equal(detectImageType(Buffer.alloc(4)), null);
  assert.equal(detectImageType(null), null);
});

test('description and specs are optional and only appear when sent', () => {
  assert.deepEqual(validateProduct(good).value, { ...good, price: 199 });
  const { value } = validateProduct({ ...good, description: '  A   nice\nboard ', specs: ' Layout: 75% \n\n  Mount:   Gasket \r\n' });
  assert.equal(value.description, 'A nice board');
  assert.equal(value.specs, 'Layout: 75%\nMount: Gasket');
});

test('description and specs enforce their limits', () => {
  assert.ok(validateProduct({ ...good, description: 'x'.repeat(301) }).errors);
  assert.equal(validateProduct({ ...good, description: 'x'.repeat(300) }).errors, undefined);
  assert.ok(validateProduct({ ...good, specs: Array.from({ length: 11 }, (_, i) => `Key ${i}: value`).join('\n') }).errors);
  assert.equal(validateProduct({ ...good, specs: Array.from({ length: 10 }, (_, i) => `Key ${i}: value`).join('\n') }).errors, undefined);
  assert.ok(validateProduct({ ...good, specs: `Layout: ${'x'.repeat(100)}` }).errors);
});

test('an empty description/specs clears them when editing; leaving them out leaves them alone', () => {
  assert.deepEqual(validateProduct({ description: '', specs: '' }, { partial: true }).value, { description: '', specs: '' });
  assert.deepEqual(validateProduct({ price: '5' }, { partial: true }).value, { price: 5 });
});

test('HTML in a description is kept as plain text (the pages never treat it as HTML)', () => {
  const { value } = validateProduct({ ...good, description: '<img src=x onerror=alert(1)>' });
  assert.equal(value.description, '<img src=x onerror=alert(1)>');
});
