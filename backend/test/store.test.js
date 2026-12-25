'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createStore } = require('../lib/store');

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keycraft-store-'));
  return { dir, file: path.join(dir, 'data', 'products.json') };
}

const sample = { name: 'A', layout: 'TKL', switchType: 'linear', switchLabel: 'Linear — Red', price: 100, image: '' };

test('a missing file behaves like an empty store', () => {
  const { file } = tempFile();
  assert.deepEqual(createStore(file).list(), []);
});

test('add assigns increasing ids and persists', () => {
  const { file } = tempFile();
  const store = createStore(file);
  assert.equal(store.add(sample).id, 1);
  assert.equal(store.add({ ...sample, name: 'B' }).id, 2);
  assert.equal(createStore(file).list().length, 2); // a fresh store reads the same file
});

test('a caller cannot choose the id', () => {
  const { file } = tempFile();
  assert.equal(createStore(file).add({ ...sample, id: 999 }).id, 1);
});

test('get / update / remove', () => {
  const { file } = tempFile();
  const store = createStore(file);
  const a = store.add(sample);
  assert.equal(store.get(a.id).name, 'A');
  assert.equal(store.get(42), null);

  const updated = store.update(a.id, { price: 120, id: 777 });
  assert.equal(updated.price, 120);
  assert.equal(updated.id, a.id); // id can never change
  assert.equal(updated.name, 'A'); // untouched fields survive
  assert.equal(store.update(42, { price: 1 }), null);

  assert.equal(store.remove(a.id).name, 'A');
  assert.equal(store.remove(a.id), null);
  assert.deepEqual(store.list(), []);
});

test('writes are atomic: no temp files are left behind', () => {
  const { file } = tempFile();
  const store = createStore(file);
  store.add(sample);
  store.add(sample);
  const leftovers = fs.readdirSync(path.dirname(file)).filter((name) => name.endsWith('.tmp'));
  assert.deepEqual(leftovers, []);
});

test('corrupt or wrong-shaped files raise an error instead of being overwritten', () => {
  const { file } = tempFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  fs.writeFileSync(file, '{ not json');
  assert.throws(() => createStore(file).list());

  fs.writeFileSync(file, '{"a":1}');
  assert.throws(() => createStore(file).list(), /JSON array/);

  fs.writeFileSync(file, '');
  assert.deepEqual(createStore(file).list(), []); // an empty file is treated as empty
});

test('new products get an empty description and specs unless given', () => {
  const { file } = tempFile();
  const store = createStore(file);
  const plain = store.add(sample);
  assert.equal(plain.description, '');
  assert.equal(plain.specs, '');
  const detailed = store.add({ ...sample, description: 'Nice', specs: 'Layout: 75%' });
  assert.equal(store.get(detailed.id).specs, 'Layout: 75%');
});
