# KeyCraft — Custom Keyboard Store

A keyboard store with a live configurator, a shopping cart, switch-sound previews and an admin page.
Node/Express backend, plain HTML/CSS/JavaScript frontend (GSAP for the scroll animations).

## Quick start

```bash
cd backend
npm install
npm start
```

- Store: http://localhost:3000
- Admin (owner only): http://localhost:3000/admin.html — user `admin`. The public website has no link to it: type this address yourself. The password is printed in the terminal when the
  server starts. To choose your own, copy `backend/.env.example` to `backend/.env` and set `ADMIN_PASSWORD`.

Needs Node.js 18 or newer. `npm run dev` restarts the server when you change a file. `npm test` runs the backend tests.

## If the server won't start

1. **Easiest on Windows:** double-click `start-windows.bat` in the project folder. It installs the packages the first
   time, starts the server, and keeps the window open so you can read any message.
2. **Check your setup:** click the **Check setup (doctor)** button in WebStorm (or run `npm run doctor` in the `backend` folder). It checks Node.js, the packages, the photos, the
   port and (if you use it) MySQL, and tells you in plain words what to fix.
3. **Common messages:** `Cannot find module 'express'` means run `npm install` in the `backend` folder first.
   `Port 3000 is already in use` means another copy is still running - stop it (red square in WebStorm's Run window).
4. **MySQL problems no longer stop the website.** If MySQL can't be reached the server prints a warning and carries on
   with the built-in JSON file. Put `DB_STRICT=1` in `backend/.env` if you would rather it stopped.

**Seeing the keyboards without the server:** all 9 keyboard photos are in `frontend/images/` and the keyboards are built
into `frontend/products-data.js`. If you open `index.html` with WebStorm's browser icons (top right of the editor) while the
server is not running, the page still shows every keyboard with its photo, price, layout and switch, plus a small notice.
(Double-clicking the file in Windows Explorer does not work: browsers block the page's scripts when opened that way.)
The admin page and saving changes need the server running.

## Switches, keycaps and accessories

The *Shop by part* tiles lead to three sections next to the prebuilt keyboards: **Switches** (4), **Keycaps** (7 sets) and
**Accessories** (5 desk mats and mouse pads, 3 mouse). Each item has a photo, a price, a short description and a details popup
with a specifications table, quantity and Add to cart. Switches also have a **Listen** button.

- **Where the items live:** `frontend/parts-data.js`. Change a price by editing the number after `"price"`; add an item by
  copying one of the blocks. The sections, the popup and the tile counts update by themselves. (These items are stored in
  this file, not in the database, so they also show when the server is not running.)
- **Photos:** `frontend/images/switches/`, `keycaps/` and `accessories/`. Write the path like `images/keycaps/my-set.jpg`.
- **Prices** are my estimates in US dollars, based on typical shop prices for the real products. Change them to your own.
- **Photos from other shops:** these product photos (and the character artwork on the keycap sets and desk mats) belong to
  their makers and sellers. That is fine for a school project, but get permission or take your own photos before you
  publish the website or sell anything.

## Keyboard details and the price calculator

- **Details popup:** click any prebuilt keyboard (its photo, name or "View details") to see a large photo, the price,
  a description and a specifications table. You can choose a quantity and add it to the cart from the popup.
- **Price calculator** (the *Calculator* link in the menu): pick a keyboard, a quantity, extras and shipping and see the
  total. The extras, shipping choices and tax are listed at the top of `frontend/calculator.js` - change the names and
  prices there. Totals are added up in whole cents, so there are no rounding errors.
- **Adding details to a keyboard:** in the admin page each keyboard now has a *Short description* box and a
  *Specifications* box (one spec per line, written like `Layout: 75%`). Both are optional.
- **Starter keyboards:** the 9 keyboards (photos in `frontend/images/`) have USD prices and details written from their public specs. Please check
  prices and specs against the seller's page before you rely on them - you can edit any of them in the admin page.

## Using WebStorm with MySQL

1. **Open the project:** in WebStorm choose *File > Open* and pick the `keycraft-mysql` folder (the one that contains `backend` and `frontend`).
2. **Install packages:** open WebStorm's **Terminal** tab and run:
   ```
   cd backend
   npm install
   ```
3. **Connect WebStorm to MySQL:** open the **Database** tool window (right side), click **+ > Data Source > MySQL**,
   enter your host (`localhost`), port (`3306`), your MySQL user and password, and click **Test Connection**
   (WebStorm may offer to download the driver — accept). Click **OK**.
   *(If the Database window is missing: Settings > Plugins > install/enable "Database Tools and SQL".)*
4. **Create the tables:** open `backend/schema.sql`, choose your MySQL data source in the toolbar at the top of the
   editor, and run the whole file (**Ctrl+Enter**, or right-click > *Run*). This creates the `keycraft` database,
   the `products` table and the 9 starter keyboards. (If you already have a `products` table from an older version, the
   server also adds the new description/specs columns by itself when it starts.) It is safe to run twice.
5. **Tell the server how to connect:** in `backend`, copy `.env.example` to `.env` and un-comment / edit the
   database lines, using the same user and password you used in step 3:
   ```
   DB_DRIVER=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your-mysql-password
   DB_NAME=keycraft
   ```
6. **Run it:** use the **Start KeyCraft** run button at the top right of WebStorm (or `npm start` in the `backend` folder).
   The Run window should print `Database: MySQL (keycraft @ localhost)`. Then open http://localhost:3000.

Don't want to run the SQL file? Do steps 1, 2 and 5, then run **Load starter products (MySQL)** (or `npm run db:seed`)
— it creates the database and table and loads the products for you.

## Database (XAMPP / other MySQL)

By default products are kept in `backend/data/products.json` and no database is needed. If you use
**XAMPP**'s MySQL with phpMyAdmin instead of WebStorm's Database window, the steps are:

1. Open the **XAMPP Control Panel** and click **Start** next to **MySQL** (Apache is not needed).
2. Open http://localhost/phpmyadmin and go to the **Import** tab.
3. Choose `backend/schema.sql` and click **Go**. This creates the `keycraft` database, the `products` table and the
   9 starter keyboards (with their photos).
4. In the `backend` folder, copy `.env.example` to `.env` and un-comment the database lines:

   ```
   DB_DRIVER=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=keycraft
   ```

   (XAMPP's default MySQL user is `root` with an empty password. If you changed it, put your password in `DB_PASSWORD`.)
5. Run `npm install` (this adds the `mysql2` package) and `npm start`. The terminal should say `Database: MySQL (keycraft @ localhost)`.

Prefer not to use phpMyAdmin? After step 1 and 4, run `npm run db:seed` — it creates the database and table
and loads the starter products for you.

If the server says it *could not connect to MySQL*, check that MySQL is green/running in XAMPP and that
`DB_NAME` matches the database you created. Products you add in the admin page are then stored in the
`products` table (photos still go in `backend/uploads/`).

## What the store does

- **Configurator** — pick layout, switches, keycaps and connectivity; the price updates live. "Hear this switch" plays the sound.
- **Shopping cart** — add prebuilt boards or your custom build. Kept in the browser (localStorage), works across tabs.
  Checkout is **not** connected to a payment provider yet (the button says so honestly).
- **Listen buttons** — short typing sounds for linear, tactile and clicky switches, synthesised in the browser (no audio files).
  They are approximations, not recordings; tune them in `frontend/sound.js`.
- **Filters** — filter the boards by switch type.
- **Admin (owner only)** — add, edit and delete keyboards (with photos). It is not linked anywhere on the public site and asks for the admin password.

## Project structure

```
backend/
  server.js          Express app: routes, uploads, error handling
  lib/validate.js    what a valid product is + real-image check
  scripts/doctor.js  `npm run doctor` setup check
  lib/store.js       JSON-file storage with safe (atomic) writes
  lib/mysql-store.js MySQL storage (XAMPP)
  lib/data.js        picks JSON file or MySQL from DB_DRIVER
  lib/auth.js        admin login + brute-force protection
  lib/security.js    security headers (Content-Security-Policy etc.)
  lib/env.js         reads backend/.env
  data/products.json starter products (default storage)
  schema.sql         MySQL table + starter products (import in phpMyAdmin)
  scripts/seed-mysql.js  `npm run db:seed`
  uploads/           photos you upload in the admin page
  test/              unit tests (npm test)
frontend/
  index.html  script.js     storefront
  products-data.js          built-in keyboards (used when the server isn't running)
  parts.js  parts-data.js   Switches, keycaps and accessories (edit the items and prices in parts-data.js)
  images/                   keyboard photos, plus switches/ keycaps/ accessories/ folders
  admin.html  admin.js      admin page
  cart.js  cart-ui.js       cart state + drawer
  details.js                keyboard details popup
  calculator.js             price calculator (extras/shipping settings at the top)
  sound.js                  switch sound synthesis
  effects.js                GSAP scroll animations
  utils.js                  safe DOM builder, price formatting
  style.css
```

## API

| Method | Path | Auth | What it does |
|---|---|---|---|
| GET | `/api/products` | public | List all keyboards |
| GET | `/api/products/:id` | public | One keyboard |
| POST | `/api/products` | admin | Add a keyboard (`multipart/form-data`, photo in field `image`) |
| PATCH | `/api/products/:id` | admin | Edit fields and/or replace the photo |
| DELETE | `/api/products/:id` | admin | Delete a keyboard and its photo |

Fields: `description` (optional, max 300), `specs` (optional, up to 10 lines of `Label: value`), `name` (max 80), `layout` (40%, 60%, 65%, 75%, 96%, TKL, Full), `switchType` (linear, tactile, clicky),
`switchLabel` (max 60), `price` (0–100000). Photos: jpg, png, webp or gif, up to 8 MB.

## Settings (environment variables or `backend/.env`)

| Name | Default | Meaning |
|---|---|---|
| `PORT` | 3000 | Port to listen on |
| `ADMIN_USER` | admin | Admin username |
| `ADMIN_PASSWORD` | random each start | Admin password |
| `CORS_ORIGIN` | off | Allow another website to call the API (comma-separated) |
| `TRUST_PROXY` | off | Set to `1` behind a reverse proxy |
| `DB_DRIVER` | file | `mysql` to use MySQL/XAMPP |
| `DB_HOST`, `DB_PORT` | localhost, 3306 | MySQL server |
| `DB_USER`, `DB_PASSWORD` | root, (empty) | MySQL login (XAMPP default) |
| `DB_NAME` | keycraft | Database name |

## Before you launch

- **Use HTTPS.** The admin login is HTTP Basic auth, which sends the password with every request. Put the site behind
  HTTPS (Caddy, nginx, Cloudflare, or your host's built-in HTTPS).
- **Placeholder content:** the "From the community" handles, the Guides articles and the footer links are demo content.
  Replace or remove them.
- **Real checkout:** when you add payments, look prices up on the server. Prices in the browser cart are for display only.
- **Database password:** XAMPP's MySQL `root` user has no password by default. That is fine on your own computer,
  but set a password (and use a separate MySQL user) before putting the site online.
- Consider pinning the CDN scripts with Subresource Integrity hashes, or hosting GSAP yourself.
