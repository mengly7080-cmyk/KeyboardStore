// Small helpers shared by the storefront and the admin page.

// Shown whenever a request can't reach our own API - almost always because this page
// wasn't opened from the KeyCraft server itself (e.g. the HTML was opened as a file,
// or a different dev server / port is serving it instead of `npm start`).
const SERVER_HINT = "Make sure the KeyCraft server is running (cd backend, then npm start) and that you opened this page from its address (usually http://localhost:3000) - not a different port or a file opened directly.";

/**
 * fetch() wrapped so that "this page isn't actually talking to our backend" produces a
 * clear message instead of a bare "Request failed (404)" or a generic network error.
 * Returns { res, data } like a normal JSON fetch when the server answered.
 */
export async function apiFetch(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error(`Can't reach the KeyCraft server. ${SERVER_HINT}`);
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  if (!isJson) {
    // Our API always replies with JSON. Anything else answering on this path/port
    // (a static file server's own 404 page, for example) means it isn't our server.
    throw new Error(`This page isn't reaching the KeyCraft server (got a ${res.status} reply that wasn't from our API). ${SERVER_HINT}`);
  }
  const data = await res.json().catch(() => null);
  return { res, data };
}

/**
 * Build a DOM element without innerHTML.
 *   h('a', { href: '/x', class: 'link', onclick: fn }, 'Text', otherElement)
 * Text is always inserted as plain text, so a product called
 *   <img src=x onerror=alert(1)>
 * is shown literally instead of being executed. (The old code used innerHTML,
 * and its escapeHtml() did not escape quotes - which allowed script injection.)
 */
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

// 199 -> "$199", 199.5 -> "$199.50", 1249 -> "$1,249"
export function formatPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const digits = Number.isInteger(n) ? 0 : 2;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// Only photos from this site itself are allowed as image sources.
export function safeImageSrc(src) {
  // photos uploaded through the admin page (/uploads/...) or photos in the frontend images folder (images/...)
  return typeof src === 'string' && /^(?:\/uploads\/|images\/(?:[\w-]+\/)?)[\w.-]+$/.test(src) ? src : '';
}

export const SWITCH_TYPES = ['linear', 'tactile', 'clicky'];

// Turns the admin's "Label: value" lines into [{ label, value }] for the spec table.
// A line with no colon becomes a value on its own (empty label).
export function parseSpecs(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = /^([^:]{1,40}):\s*(.+)$/.exec(line);
      return match ? { label: match[1].trim(), value: match[2].trim() } : { label: '', value: line };
    });
}
