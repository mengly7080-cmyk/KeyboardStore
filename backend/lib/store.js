'use strict';

const fs = require('fs');
const path = require('path');

/**
 * A tiny JSON-file "database".
 *
 * - Reads and writes are synchronous, so two requests can never interleave
 *   in the middle of a read-modify-write (fine for a small store).
 * - Writes go to a temp file first and are then renamed over the real file,
 *   so a crash or power cut can never leave a half-written products.json.
 * - To move to a real database later, keep these method names and swap the body.
 */
function createStore(filePath) {
  function read() {
    let raw;
    try {
      raw = fs.readFileSync(filePath, 'utf8');
    } catch (err) {
      if (err.code === 'ENOENT') return []; // no file yet = no products yet
      throw err;
    }
    const data = JSON.parse(raw || '[]');
    if (!Array.isArray(data)) throw new Error(`${path.basename(filePath)} must contain a JSON array`);
    return data;
  }

  function write(products) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(products, null, 2));
    fs.renameSync(tmp, filePath);
  }

  return {
    list() {
      return read();
    },

    get(id) {
      return read().find((p) => p.id === id) || null;
    },

    add(fields) {
      const products = read();
      const id = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
      const product = {
        name: '',
        layout: '',
        switchType: '',
        switchLabel: '',
        price: 0,
        image: '',
        description: '',
        specs: '',
        ...fields,
        id,
      };
      products.push(product);
      write(products);
      return product;
    },

    update(id, fields) {
      const products = read();
      const index = products.findIndex((p) => p.id === id);
      if (index === -1) return null;
      products[index] = { ...products[index], ...fields, id };
      write(products);
      return products[index];
    },

    remove(id) {
      const products = read();
      const index = products.findIndex((p) => p.id === id);
      if (index === -1) return null;
      const [removed] = products.splice(index, 1);
      write(products);
      return removed;
    },
  };
}

module.exports = { createStore };
