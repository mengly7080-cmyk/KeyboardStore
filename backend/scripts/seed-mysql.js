'use strict';

// Optional alternative to importing schema.sql in phpMyAdmin: this creates the `products`
// table if it's missing and loads backend/data/products.json into it directly from Node.
//
// Usage (from the backend folder, with DB_* set in .env or the environment):
//   npm run db:seed

const path = require('path');
const fs = require('fs');

require('../lib/env').loadDotEnv(path.join(__dirname, '..', '.env'));

async function main() {
  if ((process.env.DB_DRIVER || '').toLowerCase() !== 'mysql') {
    console.error('Set DB_DRIVER=mysql in backend/.env first (see backend/.env.example).');
    process.exit(1);
  }

  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    console.error("The 'mysql2' package isn't installed. Run 'npm install' in the backend folder first.");
    process.exit(1);
  }

  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  };
  const dbName = process.env.DB_NAME || 'keycraft';

  const connection = await mysql.createConnection(config);
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.changeUser({ database: dbName });

    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(80) NOT NULL,
        layout VARCHAR(10) NOT NULL,
        switch_type VARCHAR(10) NOT NULL,
        switch_label VARCHAR(60) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        image VARCHAR(255) NOT NULL DEFAULT '',
        description VARCHAR(300) NOT NULL DEFAULT '',
        specs TEXT NULL,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    // A table made by an older version of KeyCraft is missing the description/specs columns - add them.
    const [cols] = await connection.query(
      "SELECT column_name AS name FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'products'",
    );
    const have = new Set(cols.map((c) => String(c.name).toLowerCase()));
    if (!have.has('description')) await connection.query("ALTER TABLE products ADD COLUMN description VARCHAR(300) NOT NULL DEFAULT ''");
    if (!have.has('specs')) await connection.query('ALTER TABLE products ADD COLUMN specs TEXT NULL');

    // Load (or reset) the 9 starter keyboards by id. Keyboards you added yourself (id 10+) are left alone.
    const products = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'products.json'), 'utf8'));
    for (const p of products) {
      await connection.query(
        `INSERT INTO products (id, name, layout, switch_type, switch_label, price, image, description, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), layout = VALUES(layout), switch_type = VALUES(switch_type),
           switch_label = VALUES(switch_label), price = VALUES(price), image = VALUES(image),
           description = VALUES(description), specs = VALUES(specs)`,
        [p.id, p.name, p.layout, p.switchType, p.switchLabel, p.price, p.image || '', p.description || '', p.specs || ''],
      );
    }
    console.log(`Loaded/updated ${products.length} starter keyboards in \`${dbName}\`.products (photos, prices and details included).`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
