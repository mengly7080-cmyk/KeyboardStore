'use strict';

// "npm run doctor" - checks everything the server needs and says in plain words what to fix.

const fs = require('fs');
const path = require('path');
const net = require('net');

const backend = path.join(__dirname, '..');
const frontend = path.join(backend, '..', 'frontend');
require('../lib/env').loadDotEnv(path.join(backend, '.env'));

let problems = 0;
const ok = (message) => console.log(`  [ OK ] ${message}`);
const warn = (message) => console.log(`  [ -- ] ${message}`);
const fail = (message, fix) => {
  problems += 1;
  console.log(`  [FAIL] ${message}`);
  if (fix) console.log(`         -> ${fix}`);
};
const canLoad = (name) => {
  try {
    require.resolve(name, { paths: [backend] });
    return true;
  } catch {
    return false;
  }
};

async function main() {
  console.log('\nKeyCraft setup check\n');

  // Node.js
  const major = Number(process.versions.node.split('.')[0]);
  if (major >= 18) ok(`Node.js ${process.versions.node}`);
  else fail(`Node.js ${process.versions.node} is too old`, 'Install the LTS version from https://nodejs.org (18 or newer).');

  // packages
  const missing = ['express', 'multer', 'cors'].filter((name) => !canLoad(name));
  if (missing.length === 0) ok('Packages are installed (express, multer, cors)');
  else fail(`Packages are missing: ${missing.join(', ')}`, 'In the backend folder run:  npm install   (needs internet)');

  // website files
  const hasIndex = fs.existsSync(path.join(frontend, 'index.html'));
  if (hasIndex) ok('Website files found (frontend/index.html)');
  else fail("Can't find frontend/index.html", 'Keep the backend and frontend folders side by side, as they come in the zip.');

  const imagesDir = path.join(frontend, 'images');
  const listPhotos = (dir) => (fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory()
      ? listPhotos(path.join(dir, entry.name))
      : /\.(jpe?g|png|webp|gif)$/i.test(entry.name) ? [entry.name] : []))
    : []);
  const photos = listPhotos(imagesDir);
  if (photos.length) ok(`${photos.length} photos in frontend/images (keyboards, switches, keycaps, accessories)`);
  else fail('No photos in frontend/images', 'Put the photos back into the frontend/images folder.');

  // settings
  const envFile = path.join(backend, '.env');
  if (fs.existsSync(envFile)) ok('Settings file backend/.env found');
  else warn('No backend/.env file - that is fine, the defaults are used (copy .env.example to .env to change them)');

  const driver = (process.env.DB_DRIVER || 'file').toLowerCase();
  if (driver !== 'mysql') {
    ok('Storage: built-in JSON file (backend/data/products.json) - no database needed');
  } else {
    // MySQL
    const config = {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'keycraft',
    };
    if (!canLoad('mysql2/promise')) {
      fail("DB_DRIVER=mysql is set but the 'mysql2' package isn't installed", 'In the backend folder run:  npm install');
    } else {
      try {
        const mysql = require(require.resolve('mysql2/promise', { paths: [backend] }));
        const connection = await mysql.createConnection(config);
        try {
          await connection.query('SELECT COUNT(*) AS n FROM products');
          ok(`MySQL connected: database "${config.database}" has a products table`);
        } finally {
          await connection.end();
        }
      } catch (err) {
        const hints = {
          ECONNREFUSED: 'MySQL is not running. Start it (XAMPP Control Panel > MySQL > Start, or the MySQL Windows service).',
          ER_ACCESS_DENIED_ERROR: 'Wrong DB_USER or DB_PASSWORD in backend/.env.',
          ER_BAD_DB_ERROR: `The database "${config.database}" doesn't exist yet. Run backend/schema.sql once.`,
          ER_NO_SUCH_TABLE: 'The products table is missing. Run backend/schema.sql once.',
        };
        fail(`MySQL problem: ${err.code || ''} ${err.message}`.trim(), hints[err.code] || 'Check the DB_ lines in backend/.env.');
        console.log('         (The server will still start, using the built-in JSON file, until MySQL works.)');
      }
    }
  }

  // port
  const port = Number(process.env.PORT) || 3000;
  await new Promise((resolve) => {
    const probe = net.createServer();
    probe.once('error', (err) => {
      if (err.code === 'EADDRINUSE') fail(`Port ${port} is already in use`, `Stop the other copy of the server (red square in WebStorm's Run window), or put PORT=3001 in backend/.env.`);
      else fail(`Can't use port ${port}: ${err.message}`);
      resolve();
    });
    probe.once('listening', () => {
      probe.close(() => {
        ok(`Port ${port} is free`);
        resolve();
      });
    });
    probe.listen(port);
  });

  console.log('');
  if (problems === 0) console.log('Everything looks fine. Start the server with:  npm start   then open http://localhost:' + port + '\n');
  else console.log(`${problems} thing(s) to fix (marked FAIL above). Fix them, then run:  npm run doctor\n`);
  process.exit(problems === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('The check itself failed:', err.message);
  process.exit(1);
});
