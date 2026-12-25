// The cart drawer. It uses the browser's built-in <dialog> element, which gives us
// focus trapping, the Escape key and a dimmed backdrop without any extra code.

import * as cart from './cart.js';
import { h, formatPrice } from './utils.js';

export function initCartUI() {
  const dialog = document.getElementById('cartDialog');
  const openBtn = document.getElementById('cartBtn');
  const closeBtn = document.getElementById('cartClose');
  const badge = document.getElementById('cartCount');
  const list = document.getElementById('cartList');
  const empty = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const clearBtn = document.getElementById('cartClear');
  const note = document.getElementById('cartNote');
  if (!dialog || !openBtn) return;

  function qtyButton(item, label, symbol, action, nextQty) {
    return h('button', {
      type: 'button',
      class: 'qty-btn',
      'aria-label': `${label} ${item.name}`,
      dataset: { focusKey: `${item.id}|${action}` },
      onclick: () => cart.setQty(item.id, nextQty),
    }, symbol);
  }

  function lineItem(item) {
    return h('li', { class: 'cart-item' },
      h('div', { class: 'cart-item-info' },
        h('strong', {}, item.name),
        item.detail ? h('span', {}, item.detail) : null,
        h('span', { class: 'cart-item-unit' }, `${formatPrice(item.price)} each`),
      ),
      h('div', { class: 'qty', role: 'group', 'aria-label': `Quantity of ${item.name}` },
        qtyButton(item, 'Decrease quantity of', '−', 'dec', item.qty - 1),
        h('span', { class: 'qty-value', 'aria-live': 'polite' }, String(item.qty)),
        qtyButton(item, 'Increase quantity of', '+', 'inc', item.qty + 1),
      ),
      h('span', { class: 'cart-item-price' }, formatPrice(item.price * item.qty)),
      h('button', {
        type: 'button',
        class: 'link-btn',
        'aria-label': `Remove ${item.name} from cart`,
        dataset: { focusKey: `${item.id}|remove` },
        onclick: () => cart.removeItem(item.id),
      }, 'Remove'),
    );
  }

  function render() {
    const items = cart.getItems();
    const count = cart.getCount();

    badge.textContent = String(count);
    badge.hidden = count === 0;
    openBtn.setAttribute('aria-label', count ? `Open cart, ${count} item${count === 1 ? '' : 's'}` : 'Open cart');

    // Re-rendering replaces the buttons, so remember which one had focus and put it back.
    const focusKey = document.activeElement?.dataset?.focusKey;

    list.replaceChildren(...items.map(lineItem));
    empty.hidden = items.length > 0;
    totalEl.textContent = formatPrice(cart.getTotal());
    checkoutBtn.disabled = items.length === 0;
    clearBtn.hidden = items.length === 0;

    if (focusKey) {
      const same = [...list.querySelectorAll('[data-focus-key]')].find((el) => el.dataset.focusKey === focusKey);
      (same || closeBtn).focus();
    }
  }

  openBtn.addEventListener('click', () => {
    note.textContent = '';
    render();
    dialog.showModal();
  });
  closeBtn.addEventListener('click', () => dialog.close());
  // A click on the dimmed backdrop lands on the <dialog> element itself.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  clearBtn.addEventListener('click', () => cart.clear());

  checkoutBtn.addEventListener('click', () => {
    // No payment provider is connected yet, so be honest instead of pretending to take an order.
    note.textContent = "Checkout isn't connected yet. Hook this button up to a payment provider (for example Stripe Checkout).";
  });

  cart.subscribe(render);
  render();
}
