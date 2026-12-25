'use strict';

const path = require('path');
const { createStore } = require('./store');
const { createMysqlStore } = require('./mysql-store');

// Wraps the synchronous JSON-file store so it has the same async shape (Promise-returning
// methods) as the MySQL store. That way server.js can await either one identically.
function wrapFileStore(fileStore) {
  return {
    list: async () => fileStore.list(),
    get: async (id) => fileStore.get(id),
    add: async (fields) => fileStore.add(fields),
    update: async (id, fields) => fileStore.update(id, fields),
    remove: async (id) => fileStore.remove(id),
    async close() {},
    async ping() {},
    async init() {},
  };
}

/**
 * Picks a product store based on settings:
 *   dbDriver: 'mysql' -> MySQL/MariaDB (for example, the one included with XAMPP)
 *   anything else     -> the built-in JSON file store (data/products.json), no setup needed
 *
 * Both stores expose the same async methods (list, get, add, update, remove), so the rest
 * of the app never has to know which one is actually running.
 */
function createDataStore(options = {}) {
  const driver = String(options.dbDriver || 'file').toLowerCase();

  if (driver === 'mysql') {
    return createMysqlStore({
      host: options.dbHost || 'localhost',
      port: options.dbPort || 3306,
      user: options.dbUser || 'root',
      password: options.dbPassword || '',
      database: options.dbName || 'keycraft',
    });
  }

  const dataFile = options.dataFile || path.join(__dirname, '..', 'data', 'products.json');
  return wrapFileStore(createStore(dataFile));
}

module.exports = { createDataStore };
