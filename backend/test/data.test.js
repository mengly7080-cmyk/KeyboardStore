'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createDataStore } = require('../lib/data');

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keycraft-data-'));
  return path.join(dir, 'data', 'products.json');
}

test('default driver (no dbDriver set) is the JSON file store, wrapped as async', async () => {
  const store = createDataStore({ dataFile: tempFile() });
  assert.deepEqual(await store.list(), []);

  const added = await store.add({ name: 'A', layout: 'TKL', switchType: 'linear', switchLabel: 'Linear — Red', price: 100 });
  assert.equal(added.id, 1);
  assert.equal((await store.list()).length, 1);
  assert.equal((await store.get(1)).name, 'A');

  const updated = await store.update(1, { price: 120 });
  assert.equal(updated.price, 120);

  const removed = await store.remove(1);
  assert.equal(removed.id, 1);
  assert.deepEqual(await store.list(), []);

  await store.close(); // no-op for the file store, but must exist and not throw
  await store.ping();
});

test('dbDriver: "file" behaves the same as the default', async () => {
  const store = createDataStore({ dbDriver: 'file', dataFile: tempFile() });
  assert.deepEqual(await store.list(), []);
});

test('dbDriver: "mysql" gives a clear error when the mysql2 package is not installed', () => {
  let mysql2Installed = true;
  try {
    require.resolve('mysql2/promise');
  } catch {
    mysql2Installed = false;
  }

  if (mysql2Installed) {
    // mysql2 is installed in this environment (e.g. after `npm install`) - just check
    // that choosing the mysql driver produces an object with the expected async methods,
    // without actually connecting to a server.
    const store = createDataStore({ dbDriver: 'mysql', dbHost: '127.0.0.1', dbPort: 1 });
    for (const method of ['list', 'get', 'add', 'update', 'remove', 'close', 'ping']) {
      assert.equal(typeof store[method], 'function', `store.${method} should exist`);
    }
    return;
  }

  assert.throws(
    () => createDataStore({ dbDriver: 'mysql' }),
    /mysql2.*npm install/s,
  );
});
