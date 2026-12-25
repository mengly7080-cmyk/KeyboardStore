// =========================================================
// KeyCraft storefront
// - Products are fetched from the backend API (server.js)
// - The configurator and cart are handled here and in cart.js / cart-ui.js
// - "Listen" buttons use sound.js, animations live in effects.js
// =========================================================

import { h, formatPrice, safeImageSrc, SWITCH_TYPES, apiFetch } from './utils.js';
import * as cart from './cart.js';
import { initCartUI } from './cart-ui.js';
import { playSwitch } from './sound.js';
import { initEffects, refreshScrollTriggers } from './effects.js';
import { initThemeSwitch } from './theme.js';
import { initCalculator } from './calculator.js';
import { initDetails } from './details.js';
import { DEFAULT_PRODUCTS } from './products-data.js';
import { initParts } from './parts.js';

const API_BASE = ''; // same-origin; if the API lives elsewhere, set it here and allow it in CORS_ORIGIN / the CSP

// ---------------- Small UI helpers ----------------

const toastEl = document.getElementById('toast');
let toastTimer;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

// Play a switch sound and show "Playing…" on the button while it runs.
async function listen(button, switchType) {
  if (button.disabled) return;
  const label = button.textContent;
  button.disabled = true;
  button.textContent = '♪ Playing…';
  try {
    await playSwitch(switchType);
  } catch (err) {
    console.warn(err);
    toast("Sorry, your browser can't play audio here.");
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

// ---------------- Price calculator + keyboard details popup ----------------

const calculator = initCalculator({ toast });
const details = initDetails({ toast, listen, onOpenCalculator: (id) => calculator.select(id) });
initParts({ toast, listen, details }); // the Switches, Keycaps and Accessories sections

// ---------------- Products ----------------

const grid = document.getElementById('productsGrid');
let allProducts = [];
let activeFilter = 'all';

function productCard(p, index) {
  const type = SWITCH_TYPES.includes(p.switchType) ? p.switchType : 'linear';
  const imageSrc = safeImageSrc(p.image);

  const listenBtn = h('button', {
    type: 'button',
    class: 'listen-btn',
    'aria-label': `Hear the ${p.switchLabel} sound`,
  }, '▸ Listen');
  listenBtn.addEventListener('click', () => listen(listenBtn, type));

  const addBtn = h('button', {
    type: 'button',
    class: 'add-btn',
    'aria-label': `Add ${p.name} to cart`,
    onclick: () => {
      const ok = cart.addItem({
        id: `product:${p.id}`,
        name: p.name,
        detail: `${p.layout} · ${p.switchLabel}`,
        price: p.price,
      });
      toast(ok ? `${p.name} added to cart` : "Sorry, that item can't be added.");
    },
  }, 'Add');

  const detailsBtn = h('button', {
    type: 'button',
    class: 'details-link',
    'aria-label': `View details for ${p.name}`,
  }, 'View details →');

  const imgEl = imageSrc
    ? h('img', {
      src: imageSrc,
      alt: p.name,
      loading: 'lazy',
      onerror: (e) => {
        console.warn(`Photo not found for "${p.name}": ${imageSrc} - check that the file exists in backend/uploads/`);
        e.target.parentElement.classList.add('no-photo');
        e.target.remove();
      },
    })
    : null;

  const card = h('div', { class: 'product clickable' },
    h('div', { class: `product-img${imageSrc ? '' : ' no-photo'}` }, imgEl, h('span', { class: 'layout-tag' }, p.layout)),
    h('div', { class: 'product-body' },
      h('h3', {}, p.name),
      h('div', { class: 'switch-tag' }, h('span', { class: `switch-dot dot-${type}` }), p.switchLabel),
      p.description ? h('p', { class: 'product-desc' }, p.description) : null,
      detailsBtn,
      h('div', { class: 'product-footer' },
        h('span', { class: 'price' }, formatPrice(p.price)),
        h('div', { class: 'product-actions' }, listenBtn, addBtn),
      ),
    ),
  );

  // Clicking anywhere on the card (the photo, name or text) opens the details popup.
  // The buttons keep doing their own jobs; keyboard users use the "View details" button.
  const openDetails = () => details.open(p);
  detailsBtn.addEventListener('click', openDetails);
  card.addEventListener('click', (event) => {
    if (!event.target.closest('button, a')) openDetails();
  });

  card.style.setProperty('--i', String(Math.min(index, 8))); // staggers the fade-in (see style.css)
  return card;
}

function renderProducts() {
  if (!allProducts.length) {
    grid.replaceChildren(h('div', { class: 'empty-state' }, 'No keyboards are available right now. Please check back soon.'));
    return;
  }
  const visible = activeFilter === 'all' ? allProducts : allProducts.filter((p) => p.switchType === activeFilter);
  if (!visible.length) {
    grid.replaceChildren(h('div', { class: 'empty-state' }, `No ${activeFilter} boards yet.`));
  } else {
    grid.replaceChildren(...visible.map(productCard));
  }
  refreshScrollTriggers();
}

const notice = document.getElementById('sampleNotice');

// A small bar above the keyboards, shown only when the built-in keyboards are being used.
function setNotice(show) {
  if (!notice) return;
  notice.hidden = !show;
  if (!show) {
    notice.replaceChildren();
    return;
  }
  notice.replaceChildren(
    h('span', {}, "Showing our built-in keyboards because the shop server isn't connected right now. "),
    h('button', { type: 'button', class: 'link-btn', onclick: loadProducts }, 'Try again'),
  );
}

async function loadProducts() {
  grid.replaceChildren(h('div', { class: 'empty-state' }, 'Loading keyboards…'));
  try {
    const { res, data } = await apiFetch(`${API_BASE}/api/products`);
    if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
    allProducts = Array.isArray(data) ? data : [];
    setNotice(false);
  } catch (err) {
    // No server (for example the page was opened from WebStorm's preview): show the built-in
    // keyboards from products-data.js, with their photos from the images folder.
    console.warn(`Couldn't reach the KeyCraft server, so the built-in keyboards are shown instead. (${err.message})`);
    allProducts = DEFAULT_PRODUCTS;
    setNotice(true);
  }

  // The "Prebuilt Keyboards" tile shows the real number of boards.
  const count = document.getElementById('countBoards');
  if (count) count.textContent = `${allProducts.length} ${allProducts.length === 1 ? 'board' : 'boards'}`;

  renderProducts();
  calculator.setProducts(allProducts);
}

function initFilters() {
  const chips = [...document.querySelectorAll('#boards .chip')]; // only the keyboard filters (the other sections have their own)
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filter;
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('selected', on);
        c.setAttribute('aria-pressed', String(on));
      });
      renderProducts();
    });
  });
}

// ---------------- Configurator ----------------

// Filled from the buttons in index.html, so the prices there are the single source of truth.
const build = {}; // group -> { price, label, sound }
const summaryIds = { layout: 'sum-layout', switch: 'sum-switch', caps: 'sum-caps', conn: 'sum-conn' };

function updateSummary() {
  for (const [group, id] of Object.entries(summaryIds)) {
    if (build[group]) document.getElementById(id).textContent = build[group].label;
  }
  const total = Object.values(build).reduce((sum, part) => sum + part.price, 0);
  document.getElementById('sum-total').textContent = formatPrice(total);
}

function initConfigurator() {
  document.querySelectorAll('.option-row').forEach((row) => {
    const group = row.dataset.group;
    const options = [...row.querySelectorAll('.option')];

    function select(option) {
      options.forEach((o) => {
        const on = o === option;
        o.classList.toggle('selected', on);
        o.setAttribute('aria-pressed', String(on));
      });
      build[group] = {
        price: parseInt(option.dataset.price, 10) || 0,
        label: option.dataset.label,
        sound: option.dataset.sound || null,
      };
      updateSummary();
    }

    options.forEach((option) => option.addEventListener('click', () => select(option)));
    select(row.querySelector('.option.selected') || options[0]);
  });

  const hearBtn = document.getElementById('hearBuild');
  hearBtn.addEventListener('click', () => listen(hearBtn, build.switch?.sound || 'linear'));

  document.getElementById('addBuild').addEventListener('click', () => {
    const parts = [build.layout, build.switch, build.caps, build.conn];
    const detail = parts.map((part) => part.label).join(' · ');
    const price = parts.reduce((sum, part) => sum + part.price, 0);
    cart.addItem({ id: `build:${detail}`, name: 'Custom build', detail, price });
    toast('Custom build added to cart');
  });
}

// ---------------- Mobile menu ----------------

function initMenu() {
  const button = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');
  const setOpen = (open) => {
    links.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

// ---------------- Start ----------------

// If the "Prebuilt Keyboards" category photo can't be found, fall back to the plain card
// look instead of leaving a broken image, the same way a missing product photo does.
(() => {
  const thumb = document.getElementById('prebuiltThumb');
  if (!thumb) return;
  const fallback = () => {
    thumb.closest('.category-has-photo')?.classList.add('no-photo');
    thumb.remove();
  };
  // A fast local 404 can fail before this (deferred, type="module") script even runs,
  // so check for that already-failed state in addition to listening for a later failure.
  if (thumb.complete && thumb.naturalWidth === 0) fallback();
  else thumb.addEventListener('error', fallback);
})();

// If the hero photo can't be found, drop the picture and let the text fill the width.
(() => {
  const photo = document.getElementById('heroPhoto');
  if (!photo) return;
  const fallback = () => document.querySelector('.hero')?.classList.add('hero-no-visual');
  if (photo.complete && photo.naturalWidth === 0) fallback();
  else photo.addEventListener('error', fallback);
})();

initThemeSwitch();
initMenu();
initFilters();
initConfigurator();
initCartUI();
loadProducts();
initEffects();
