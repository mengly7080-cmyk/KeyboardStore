'use strict';

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Load backend/.env before anything reads process.env
require('./lib/env').loadDotEnv(path.join(__dirname, '.env'));

const express = require('express');
const multer = require('multer');

const { createDataStore } = require('./lib/data');
const { validateProduct, detectImageType } = require('./lib/validate');
const { createAdminAuth, isAdminPage } = require('./lib/auth');
const { securityHeaders } = require('./lib/security');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

// An error whose message is safe to show to the person who made the request.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

// "12" -> 12, anything else (including "1abc", "1.5", "") -> NaN
const parseId = (text) => (/^\d+$/.test(text) ? Number(text) : NaN);

// Express 4 doesn't catch errors thrown inside an async route handler on its own;
// this forwards them to the error-handling middleware below, same as a throw would in a sync route.
const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

function createApp(options = {}) {
  const uploadsDir = options.uploadsDir || path.join(__dirname, 'uploads');
  const frontendDir = options.frontendDir || path.join(__dirname, '..', 'frontend');

  fs.mkdirSync(uploadsDir, { recursive: true });

  // The server talks to the products through this thin wrapper, so it can switch from MySQL to the
  // built-in JSON file while running (see start() below) if MySQL turns out to be unreachable.
  let storeKind = String(options.dbDriver || 'file').toLowerCase() === 'mysql' ? 'mysql' : 'file';
  let activeStore;
  try {
    activeStore = createDataStore(options);
  } catch (err) {
    if (process.env.DB_STRICT === '1') throw err;
    console.warn(`Warning: ${err.message}`);
    console.warn('Using the built-in JSON file (backend/data/products.json) for now.');
    storeKind = 'file';
    activeStore = createDataStore({ ...options, dbDriver: 'file' });
  }
  const store = {};
  for (const method of ['list', 'get', 'add', 'update', 'remove', 'ping', 'init', 'close']) {
    store[method] = (...args) => activeStore[method](...args);
  }
  const requireAdmin = createAdminAuth({ user: options.adminUser, password: options.adminPassword });

  // ---------- image upload setup ----------

  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadsDir),
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `kb-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
      },
    }),
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 10, fieldSize: 10 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext) || !file.mimetype.startsWith('image/')) {
        return cb(new HttpError(400, 'Only image files (jpg, png, webp, gif) are allowed'));
      }
      cb(null, true);
    },
  });

  // Delete an uploaded file we decided not to keep (best effort).
  function discardUpload(file) {
    if (file && file.path) fs.unlink(file.path, () => {});
  }

  // Delete the photo that belonged to a product (best effort).
  function removeStoredImage(imagePath) {
    if (typeof imagePath === 'string' && imagePath.startsWith('/uploads/')) {
      fs.unlink(path.join(uploadsDir, path.basename(imagePath)), () => {});
    }
  }

  // Is the uploaded file really an image? (checks the first bytes, not the file name)
  function isRealImage(file) {
    const head = Buffer.alloc(12);
    let fd;
    try {
      fd = fs.openSync(file.path, 'r');
      fs.readSync(fd, head, 0, 12, 0);
    } finally {
      if (fd !== undefined) fs.closeSync(fd);
    }
    return detectImageType(head) !== null;
  }

  // ---------- middleware ----------

  const app = express();
  app.disable('x-powered-by');
  app.locals.store = store; // lets the startup code below ping/close the same store instance
  app.locals.uploadsDir = uploadsDir;
  app.locals.frontendDir = frontendDir;
  app.locals.storeKind = () => storeKind;
  app.locals.useFileStore = () => {
    activeStore = createDataStore({ ...options, dbDriver: 'file' });
    storeKind = 'file';
  };
  if (options.trustProxy) app.set('trust proxy', options.trustProxy); // needed behind nginx/Cloudflare for correct IPs

  app.use(securityHeaders);

  // The frontend is served by this same server, so CORS is off unless you ask for it.
  if (options.corsOrigin) {
    app.use(require('cors')({ origin: options.corsOrigin.split(',').map((s) => s.trim()) }));
  }

  app.use(express.json({ limit: '10kb' }));

  // The admin page asks for the password before it is served.
  app.use((req, res, next) => {
    if (!isAdminPage(req.path)) return next();
    res.set({ 'X-Robots-Tag': 'noindex, nofollow' }); // keep the admin page out of search results
    return requireAdmin(req, res, next);
  });

  app.use('/uploads', express.static(uploadsDir, { maxAge: '7d', index: false }));
  app.use(express.static(frontendDir));

  // ---------- API routes ----------

  // List all keyboards (public)
  app.get('/api/products', wrap(async (req, res) => {
    res.json(await store.list());
  }));

  // Get one keyboard (public)
  app.get('/api/products/:id', wrap(async (req, res) => {
    const product = await store.get(parseId(req.params.id));
    if (!product) throw new HttpError(404, 'Not found');
    res.json(product);
  }));

  // Add a keyboard (admin). multipart/form-data, photo goes in the "image" field.
  app.post('/api/products', requireAdmin, upload.single('image'), wrap(async (req, res) => {
    let product;
    try {
      const { value, errors } = validateProduct(req.body);
      if (errors) throw new HttpError(400, errors.join('. '));
      if (req.file && !isRealImage(req.file)) throw new HttpError(400, 'That file is not a valid image');

      product = await store.add({ ...value, image: req.file ? `/uploads/${req.file.filename}` : '' });
    } catch (err) {
      discardUpload(req.file); // don't leave orphaned photos behind when validation fails
      throw err;
    }
    res.status(201).json(product);
  }));

  // Edit a keyboard (admin). Send only the fields you want to change.
  app.patch('/api/products/:id', requireAdmin, upload.single('image'), wrap(async (req, res) => {
    let updated;
    let previousImage;
    try {
      const id = parseId(req.params.id);
      const existing = await store.get(id);
      if (!existing) throw new HttpError(404, 'Not found');

      const { value, errors } = validateProduct(req.body, { partial: true });
      if (errors) throw new HttpError(400, errors.join('. '));

      if (req.file) {
        if (!isRealImage(req.file)) throw new HttpError(400, 'That file is not a valid image');
        value.image = `/uploads/${req.file.filename}`;
        previousImage = existing.image;
      }
      if (Object.keys(value).length === 0) throw new HttpError(400, 'Nothing to update');

      updated = await store.update(id, value);
    } catch (err) {
      discardUpload(req.file);
      throw err;
    }
    removeStoredImage(previousImage);
    res.json(updated);
  }));

  // Delete a keyboard (admin)
  app.delete('/api/products/:id', requireAdmin, wrap(async (req, res) => {
    const removed = await store.remove(parseId(req.params.id));
    if (!removed) throw new HttpError(404, 'Not found');
    removeStoredImage(removed.image);
    res.json({ ok: true });
  }));

  // Anything else under /api is a JSON 404 (not an HTML page)
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  // ---------- error handler ----------

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    let status = err.status || err.statusCode || 500;
    let message = err.expose ? err.message : 'Something went wrong';
    const isDbError = Boolean(
      err.code && /^(ECONNREFUSED|PROTOCOL_CONNECTION_LOST|ER_ACCESS_DENIED_ERROR|ER_BAD_DB_ERROR|ETIMEDOUT)/.test(err.code),
    );

    if (err instanceof multer.MulterError) {
      status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'That photo is too large (maximum 8 MB)'
          : err.code === 'LIMIT_UNEXPECTED_FILE'
            ? 'Send the photo in a field called "image"'
            : 'The upload could not be processed';
    } else if (err.type === 'entity.parse.failed') {
      message = 'Invalid JSON';
    } else if (isDbError) {
      status = 503;
      message = 'The database is unreachable right now. Please try again shortly.';
    }

    if (status >= 500) {
      console.error(err); // details stay in the server log, never in the response
      if (!isDbError) message = 'Something went wrong'; // keep the friendlier, specific database message
    }
    res.status(status).json({ error: message });
  });

  return app;
}

// ---------- start the server (only when run directly: `npm start`) ----------

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const adminUser = process.env.ADMIN_USER || 'admin';

  let adminPassword = process.env.ADMIN_PASSWORD;
  const generated = !adminPassword;
  if (generated) adminPassword = crypto.randomBytes(9).toString('base64url');

  const dbDriver = (process.env.DB_DRIVER || 'file').toLowerCase();

  const app = createApp({
    adminUser,
    adminPassword,
    corsOrigin: process.env.CORS_ORIGIN,
    trustProxy: process.env.TRUST_PROXY,
    dbDriver,
    dbHost: process.env.DB_HOST,
    dbPort: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
    dbUser: process.env.DB_USER,
    dbPassword: process.env.DB_PASSWORD,
    dbName: process.env.DB_NAME,
  });

  async function start() {
    const strict = process.env.DB_STRICT === '1';

    if (app.locals.storeKind() === 'mysql') {
      try {
        await app.locals.store.ping();
        await app.locals.store.init();
      } catch (err) {
        console.error('Could not use MySQL with the settings in backend/.env:');
        console.error(`  ${err.message}`);
        if (strict) {
          console.error('DB_STRICT=1 is set, so the server is stopping.');
          process.exit(1);
        }
        console.warn('Carrying on with the built-in JSON file (backend/data/products.json) so the website still works.');
        console.warn('To use MySQL: start MySQL, run backend/schema.sql, check the DB_ lines in backend/.env, then restart.');
        app.locals.useFileStore();
      }
    }

    // Heads-up when a keyboard's photo can't be shown (no path saved, or the photo file is missing).
    try {
      const photoExists = (img) => (img.startsWith('images/')
        ? fs.existsSync(path.join(app.locals.frontendDir, img))
        : fs.existsSync(path.join(app.locals.uploadsDir, path.basename(img))));
      const products = await app.locals.store.list();
      const noPhoto = products.filter((p) => !p.image).map((p) => p.name);
      const missing = products.filter((p) => p.image && !photoExists(p.image)).map((p) => `${p.name} (${p.image})`);
      if (noPhoto.length) console.warn(`Note: ${noPhoto.length} keyboard(s) have no photo saved: ${noPhoto.join(', ')}`);
      if (missing.length) console.warn(`Warning: photo file not found for: ${missing.join(', ')}`);
    } catch (err) {
      console.warn('Could not check keyboard photos:', err.message);
    }

    const server = app.listen(port, process.env.HOST || undefined);

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use - another copy of the server is probably still running.`);
        console.error("Stop it (the red square in WebStorm's Run window), or put PORT=3001 in backend/.env and start again.");
      } else {
        console.error('Could not start the server:', err.message);
      }
      process.exit(1);
    });

    server.on('listening', () => {
      console.log(`KeyCraft server running at http://localhost:${port}`);
      console.log(`Admin page:  http://localhost:${port}/admin.html   (user: ${adminUser})`);
      console.log(`Database:    ${app.locals.storeKind() === 'mysql' ? `MySQL (${process.env.DB_NAME || 'keycraft'} @ ${process.env.DB_HOST || 'localhost'})` : 'local JSON file (backend/data/products.json)'}`);
      if (generated) {
        console.log(`Admin password for this run: ${adminPassword}`);
        console.log('Set ADMIN_PASSWORD in backend/.env to choose your own and keep it between restarts.');
      } else if (adminPassword.length < 8) {
        console.warn('Warning: ADMIN_PASSWORD is very short. Use at least 12 characters.');
      }
    });

    const shutdown = () => server.close(() => app.locals.store.close().finally(() => process.exit(0)));
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  start().catch((err) => {
    console.error('The server could not start:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp };
