'use strict';

// A product store backed by MySQL/MariaDB - such as the one bundled with XAMPP.
// Same shape as lib/store.js (list/get/add/update/remove) so server.js can use either
// one without caring which is active; the difference is every method here returns a Promise.
//
// mysql2 is only require()'d inside createMysqlStore(), not at the top of this file, so that
// projects using the default JSON-file store are never forced to have mysql2 installed.

function rowToProduct(row) {
  return {
    id: row.id,
    name: row.name,
    layout: row.layout,
    switchType: row.switch_type,
    switchLabel: row.switch_label,
    price: Number(row.price),
    image: row.image || '',
    description: row.description || '',
    specs: row.specs || '',
  };
}

function createMysqlStore(config) {
  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    throw new Error(
      "DB_DRIVER=mysql is set, but the 'mysql2' package isn't installed. Run 'npm install' in the backend folder.",
    );
  }

  const pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: 10,
  });

  const store = {
    async list() {
      const [rows] = await pool.query(
        'SELECT id, name, layout, switch_type, switch_label, price, image, description, specs FROM products ORDER BY id',
      );
      return rows.map(rowToProduct);
    },

    async get(id) {
      if (!Number.isInteger(id)) return null;
      const [rows] = await pool.query(
        'SELECT id, name, layout, switch_type, switch_label, price, image, description, specs FROM products WHERE id = ?',
        [id],
      );
      return rows[0] ? rowToProduct(rows[0]) : null;
    },

    async add(fields) {
      const product = { name: '', layout: '', switchType: '', switchLabel: '', price: 0, image: '', description: '', specs: '', ...fields };
      const [result] = await pool.query(
        'INSERT INTO products (name, layout, switch_type, switch_label, price, image, description, specs) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [product.name, product.layout, product.switchType, product.switchLabel, product.price, product.image, product.description, product.specs],
      );
      return { ...product, id: result.insertId };
    },

    async update(id, fields) {
      const existing = await store.get(id);
      if (!existing) return null;
      const merged = { ...existing, ...fields, id };
      await pool.query(
        'UPDATE products SET name = ?, layout = ?, switch_type = ?, switch_label = ?, price = ?, image = ?, description = ?, specs = ? WHERE id = ?',
        [merged.name, merged.layout, merged.switchType, merged.switchLabel, merged.price, merged.image, merged.description, merged.specs, id],
      );
      return merged;
    },

    async remove(id) {
      const existing = await store.get(id);
      if (!existing) return null;
      await pool.query('DELETE FROM products WHERE id = ?', [id]);
      return existing;
    },

    // Runs once at startup. Older databases (created before products had a description and
    // specs) get the two new columns added automatically, so nothing has to be migrated by hand.
    async init() {
      const [rows] = await pool.query(
        "SELECT column_name AS name FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'products'",
      );
      const have = new Set(rows.map((r) => String(r.name).toLowerCase()));
      if (have.size === 0) {
        throw new Error(`The 'products' table doesn't exist in database '${config.database}'. Run backend/schema.sql first.`);
      }
      if (!have.has('description')) {
        await pool.query("ALTER TABLE products ADD COLUMN description VARCHAR(300) NOT NULL DEFAULT ''");
      }
      if (!have.has('specs')) {
        await pool.query('ALTER TABLE products ADD COLUMN specs TEXT NULL');
      }
    },

    // Lets the app (and tests) close the connection pool cleanly.
    async close() {
      await pool.end();
    },

    // Used at startup to give a clear error if MySQL isn't reachable, instead of a
    // confusing failure on the first request.
    async ping() {
      const conn = await pool.getConnection();
      conn.release();
    },
  };

  return store;
}

module.exports = { createMysqlStore };
