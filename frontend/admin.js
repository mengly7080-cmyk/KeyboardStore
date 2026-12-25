// Admin page: add, edit and delete keyboards.
// The browser asks for the admin username/password when this page opens (see server.js).

import { h, formatPrice, safeImageSrc, apiFetch } from './utils.js';
import { initThemeSwitch } from './theme.js';

const API_BASE = '';
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const form = document.getElementById('productForm');
const msg = document.getElementById('formMsg');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelEdit');
const formTitle = document.getElementById('formTitle');
const photoLabel = document.getElementById('photoLabel');
const photoInput = document.getElementById('image');
const preview = document.getElementById('photoPreview');
const productList = document.getElementById('productList');

let products = [];
let editingId = null;
let previewUrl = null;

// ---------------- API ----------------

async function api(path, options) {
  const { res, data } = await apiFetch(`${API_BASE}${path}`, options);

  if (res.status === 401) throw new Error('Not signed in. Reload this page and enter the admin password.');
  if (res.status === 429) throw new Error('Too many wrong passwords. Wait a few minutes and try again.');
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data;
}

// ---------------- Messages ----------------

function showMessage(text, kind = '') {
  msg.textContent = text;
  msg.className = kind ? `form-msg ${kind}` : 'form-msg';
}

// ---------------- Product list ----------------

async function loadProductList() {
  productList.replaceChildren(h('div', { class: 'empty-state' }, 'Loading…'));
  try {
    products = await api('/api/products');
    renderProductList();
  } catch (err) {
    productList.replaceChildren(h('div', { class: 'empty-state' }, `Couldn't load keyboards: ${err.message}`));
  }
}

function renderProductList() {
  if (!products.length) {
    productList.replaceChildren(h('div', { class: 'empty-state' }, 'No keyboards added yet.'));
    return;
  }

  productList.replaceChildren(...products.map((p) => {
    const src = safeImageSrc(p.image);
    return h('div', { class: 'admin-list-item', dataset: { id: p.id } },
      src ? h('img', { class: 'thumb', src, alt: p.name }) : h('div', { class: 'thumb' }),
      h('div', { class: 'info' },
        h('h4', {}, p.name),
        h('span', {}, `${p.layout} · ${p.switchLabel} · ${formatPrice(p.price)}`),
      ),
      h('button', { type: 'button', class: 'edit-btn', onclick: () => startEdit(p) }, 'Edit'),
      h('button', {
        type: 'button',
        class: 'delete-btn',
        onclick: (event) => deleteProduct(p, event.currentTarget),
      }, 'Delete'),
    );
  }));
}

async function deleteProduct(product, button) {
  if (!confirm(`Remove "${product.name}" from the store?`)) return;
  button.disabled = true;
  try {
    await api(`/api/products/${product.id}`, { method: 'DELETE' });
    if (editingId === product.id) stopEdit();
    await loadProductList();
  } catch (err) {
    button.disabled = false;
    alert('Could not delete: ' + err.message);
  }
}

// ---------------- Add / edit form ----------------

function clearPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  preview.hidden = true;
  preview.removeAttribute('src');
}

photoInput.addEventListener('change', () => {
  clearPreview();
  const file = photoInput.files[0];
  if (!file) return;
  if (file.size > MAX_IMAGE_BYTES) {
    photoInput.value = '';
    showMessage('That photo is larger than 8 MB. Please choose a smaller one.', 'error');
    return;
  }
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.hidden = false;
  showMessage('');
});

function startEdit(product) {
  editingId = product.id;
  form.elements.name.value = product.name;
  form.elements.layout.value = product.layout;
  form.elements.price.value = product.price;
  form.elements.switchType.value = product.switchType;
  form.elements.switchLabel.value = product.switchLabel;
  form.elements.description.value = product.description || '';
  form.elements.specs.value = product.specs || '';
  photoInput.value = '';
  clearPreview();

  formTitle.textContent = `Edit ${product.name}`;
  photoLabel.textContent = 'REPLACE PHOTO (optional — leave empty to keep the current one)';
  submitBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  showMessage('');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  form.elements.name.focus({ preventScroll: true });
}

function stopEdit() {
  editingId = null;
  form.reset(); // also puts the layout select back to its default
  clearPreview();
  formTitle.textContent = 'Add a keyboard';
  photoLabel.textContent = 'PHOTO (jpg, png, webp, gif — optional)';
  submitBtn.textContent = 'Add keyboard';
  cancelBtn.hidden = true;
}

cancelBtn.addEventListener('click', () => {
  stopEdit();
  showMessage('');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showMessage('');
  submitBtn.disabled = true;
  const idleLabel = submitBtn.textContent;
  submitBtn.textContent = editingId ? 'Saving…' : 'Adding…';

  try {
    const body = new FormData(form);
    if (!photoInput.files.length) body.delete('image'); // no empty file part

    const wasEditing = editingId !== null;
    const saved = wasEditing
      ? await api(`/api/products/${editingId}`, { method: 'PATCH', body })
      : await api('/api/products', { method: 'POST', body });

    stopEdit();
    showMessage(wasEditing ? `"${saved.name}" updated.` : `"${saved.name}" added.`, 'success');
    await loadProductList();
  } catch (err) {
    submitBtn.textContent = idleLabel;
    showMessage(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

initThemeSwitch();
loadProductList();
