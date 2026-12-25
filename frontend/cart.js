// Shopping cart state. No DOM in here - see cart-ui.js for the drawer.
// The cart lives in localStorage so it survives a page refresh.
//
// IMPORTANT: prices in the cart are for display only. When you add real checkout,
// the server must look the prices up again itself - never trust prices sent by a browser.

const KEY = 'keycraft.cart.v1';
const MAX_QTY = 99;

let items = load();
const listeners = new Set();

function isValid(item) {
  return (
    item &&
    typeof item.id === 'string' && item.id &&
    typeof item.name === 'string' && item.name &&
    Number.isFinite(item.price) && item.price >= 0 &&
    Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= MAX_QTY
  );
}

// localStorage can be empty, corrupted, edited by hand or blocked (private mode) - never crash on it.
function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValid).map((i) => ({
      id: i.id.slice(0, 200),
      name: i.name.slice(0, 120),
      detail: String(i.detail || '').slice(0, 200),
      price: i.price,
      qty: i.qty,
    }));
  } catch {
    return [];
  }
}

function notify() {
  const snapshot = getItems();
  listeners.forEach((fn) => fn(snapshot));
}

function commit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage blocked or full: the cart still works until the page is closed.
  }
  notify();
}

export function getItems() {
  return items.map((i) => ({ ...i }));
}

// Returns true if the item was added, false if the data was unusable.
export function addItem({ id, name, detail = '', price, qty = 1 }) {
  const p = Number(price);
  const n = Math.floor(Number(qty));
  if (!id || !name || !Number.isFinite(p) || p < 0 || !(n >= 1)) return false;
  const existing = items.find((i) => i.id === id);
  if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + n);
  else items.push({ id: String(id), name: String(name), detail: String(detail), price: p, qty: Math.min(MAX_QTY, n) });
  commit();
  return true;
}

export function setQty(id, qty) {
  const item = items.find((i) => i.id === id);
  if (!item) return;
  const n = Math.floor(Number(qty));
  if (!(n >= 1)) return removeItem(id);
  item.qty = Math.min(MAX_QTY, n);
  commit();
}

export function removeItem(id) {
  items = items.filter((i) => i.id !== id);
  commit();
}

export function clear() {
  items = [];
  commit();
}

export function getCount() {
  return items.reduce((n, i) => n + i.qty, 0);
}

// Add up in whole cents so 0.1 + 0.2 style rounding errors can't show up in a total.
export function getTotal() {
  const cents = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.qty, 0);
  return cents / 100;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Keep several open tabs in sync.
window.addEventListener('storage', (event) => {
  if (event.key === KEY) {
    items = load();
    notify();
  }
});
