// Price calculator: pick a keyboard, a quantity, extras and shipping to see the total.
//
// To change the extras, shipping choices or tax, edit the three settings just below -
// the calculator on the page builds itself from them. Prices are in US dollars.

import { h, formatPrice, safeImageSrc } from './utils.js';
import * as cart from './cart.js';

export const ADDONS = [
  { id: 'cable', label: 'Coiled USB-C cable', price: 15 },
  { id: 'deskmat', label: 'Deskmat', price: 20 },
  { id: 'wristrest', label: 'Wrist rest', price: 18 },
  { id: 'tester', label: 'Switch tester + keycap puller', price: 9 },
];

export const SHIPPING = [
  { id: 'standard', label: 'Standard (5-8 days)', price: 6 },
  { id: 'express', label: 'Express (2-3 days)', price: 18 },
  { id: 'pickup', label: 'Store pickup', price: 0 },
];

export const TAX_RATE = 0; // for example 0.10 for 10% - the Tax line only shows when this is above 0

export const MAX_QTY = 99;

const toCents = (dollars) => {
  const n = Math.round(Number(dollars) * 100);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// Anything that isn't a whole number from 1 to 99 becomes the nearest sensible value.
export function clampQty(value) {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(MAX_QTY, n);
}

/**
 * The calculator's maths, with no page code in it. Everything is added up in whole cents
 * so totals never show rounding errors like $0.30000000000000004.
 * Extras are per keyboard (so 2 keyboards + a deskmat = 2 deskmats); shipping is once per order.
 */
export function calculateTotal({
  unitPrice, qty, addonIds = [], shippingId, addons = ADDONS, shipping = SHIPPING, taxRate = TAX_RATE,
}) {
  const q = clampQty(qty);
  const boardCents = toCents(unitPrice) * q;

  const addonLines = addons
    .filter((a) => addonIds.includes(a.id))
    .map((a) => ({ id: a.id, label: a.label, cents: toCents(a.price) * q }));
  const addonCents = addonLines.reduce((sum, line) => sum + line.cents, 0);

  const ship = shipping.find((s) => s.id === shippingId) || shipping[0];
  const shippingCents = ship ? toCents(ship.price) : 0;

  const taxCents = Math.round((boardCents + addonCents) * (Number(taxRate) || 0)); // tax on goods, not shipping
  const totalCents = boardCents + addonCents + shippingCents + taxCents;

  return {
    qty: q,
    boardCents,
    addonLines,
    addonCents,
    shippingLabel: ship ? ship.label : '',
    shippingCents,
    taxCents,
    totalCents,
  };
}

const money = (cents) => formatPrice(cents / 100);

export function initCalculator({ toast }) {
  const root = document.getElementById('calculator');
  if (!root) return { setProducts() {}, select() {} };

  const boardSelect = document.getElementById('calcBoard');
  const qtyInput = document.getElementById('calcQty');
  const addonsBox = document.getElementById('calcAddons');
  const shippingBox = document.getElementById('calcShipping');
  const linesBox = document.getElementById('calcLines');
  const totalEl = document.getElementById('calcTotal');
  const photo = document.getElementById('calcPhoto');
  const nameEl = document.getElementById('calcName');
  const addBtn = document.getElementById('calcAdd');

  let products = [];
  const chosenAddons = new Set();
  let shippingId = SHIPPING[0] ? SHIPPING[0].id : '';

  const currentProduct = () => products.find((p) => String(p.id) === boardSelect.value) || null;
  const currentQty = () => clampQty(qtyInput.value);

  // ---- build the extras and shipping choices from the settings at the top of this file ----
  addonsBox.replaceChildren(...ADDONS.map((a) => h('label', { class: 'calc-opt' },
    h('input', {
      type: 'checkbox',
      value: a.id,
      onchange: (event) => {
        if (event.target.checked) chosenAddons.add(a.id);
        else chosenAddons.delete(a.id);
        render();
      },
    }),
    h('span', { class: 'calc-opt-label' }, a.label),
    h('span', { class: 'calc-opt-price' }, `+${formatPrice(a.price)}`),
  )));

  shippingBox.replaceChildren(...SHIPPING.map((s, i) => h('label', { class: 'calc-opt' },
    h('input', {
      type: 'radio',
      name: 'calcShipping',
      value: s.id,
      checked: i === 0,
      onchange: () => {
        shippingId = s.id;
        render();
      },
    }),
    h('span', { class: 'calc-opt-label' }, s.label),
    h('span', { class: 'calc-opt-price' }, s.price ? formatPrice(s.price) : 'Free'),
  )));

  // ---- quantity ----
  const setQty = (n) => {
    qtyInput.value = String(clampQty(n));
    render();
  };
  document.getElementById('calcQtyDec').addEventListener('click', () => setQty(currentQty() - 1));
  document.getElementById('calcQtyInc').addEventListener('click', () => setQty(currentQty() + 1));
  qtyInput.addEventListener('input', render);
  qtyInput.addEventListener('change', () => setQty(qtyInput.value)); // tidies "", "0", "500" or "2.7" once typing is done
  boardSelect.addEventListener('change', render);

  photo.addEventListener('error', () => { photo.hidden = true; });

  // ---- show the result ----
  function render() {
    const product = currentProduct();
    const line = (label, value, extra = '') => h('div', { class: `calc-line ${extra}`.trim() },
      h('span', {}, label), h('span', { class: 'val' }, value));

    if (!product) {
      nameEl.textContent = 'YOUR ESTIMATE';
      photo.hidden = true;
      linesBox.replaceChildren(h('p', { class: 'calc-empty' }, 'No keyboards to calculate yet.'));
      totalEl.textContent = formatPrice(0);
      addBtn.disabled = true;
      return;
    }

    const result = calculateTotal({
      unitPrice: product.price,
      qty: qtyInput.value,
      addonIds: [...chosenAddons],
      shippingId,
    });

    nameEl.textContent = product.name.toUpperCase();
    const src = safeImageSrc(product.image);
    photo.hidden = !src;
    if (src) {
      photo.alt = product.name;
      if (!photo.src.endsWith(src)) photo.src = src;
    }

    const rows = [line(`${product.name} × ${result.qty}`, money(result.boardCents))];
    result.addonLines.forEach((a) => rows.push(line(`${a.label} × ${result.qty}`, money(a.cents))));
    rows.push(line(`Shipping: ${result.shippingLabel}`, result.shippingCents ? money(result.shippingCents) : 'Free'));
    if (TAX_RATE > 0) rows.push(line(`Tax (${Math.round(TAX_RATE * 100)}%)`, money(result.taxCents)));
    linesBox.replaceChildren(...rows);

    totalEl.textContent = money(result.totalCents);
    addBtn.disabled = false;
  }

  addBtn.addEventListener('click', () => {
    const product = currentProduct();
    if (!product) return;
    const qty = currentQty();
    cart.addItem({
      id: `product:${product.id}`,
      name: product.name,
      detail: `${product.layout} · ${product.switchLabel}`,
      price: product.price,
      qty,
    });
    ADDONS.filter((a) => chosenAddons.has(a.id)).forEach((a) => {
      cart.addItem({ id: `addon:${a.id}`, name: a.label, detail: 'Add-on', price: a.price, qty });
    });
    toast(`${qty} × ${product.name} added to cart`);
  });

  return {
    // Called by script.js once the keyboards have loaded from the server.
    setProducts(list) {
      products = Array.isArray(list) ? list : [];
      const previous = boardSelect.value;
      boardSelect.replaceChildren(...products.map((p) => h('option', { value: String(p.id) }, `${p.name} — ${formatPrice(p.price)}`)));
      boardSelect.disabled = products.length === 0;
      if (previous && products.some((p) => String(p.id) === previous)) boardSelect.value = previous;
      render();
    },
    // Used by the details popup's "price calculator" link.
    select(productId) {
      if (products.some((p) => String(p.id) === String(productId))) boardSelect.value = String(productId);
      render();
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  };
}
