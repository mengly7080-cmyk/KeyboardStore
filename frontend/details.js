// The details popup that opens when someone clicks a keyboard, a switch, a keycap set or an accessory.
// It uses the browser's built-in <dialog> element (Esc to close, focus handled for us),
// and every piece of text goes in as plain text - never as HTML.

import { h, formatPrice, safeImageSrc, parseSpecs, SWITCH_TYPES } from './utils.js';
import * as cart from './cart.js';
import { clampQty } from './calculator.js';

/**
 * show() takes one "item" described like this:
 *   cartId       id used in the cart, for example "product:3" or "part:sw1"
 *   name, price, image, description, specs
 *   tags         small labels at the top: [{ text, dot }]  (dot = 'linear' | 'tactile' | 'clicky' for a coloured dot)
 *   cartDetail   the grey line under the name in the cart
 *   listenType   'linear' | 'tactile' | 'clicky' to show the "Hear the switch" button (leave out for none)
 *   calcId       keyboard id to show the "price calculator" link (leave out for none)
 */
export function initDetails({ toast, listen, onOpenCalculator }) {
  const dialog = document.getElementById('productDialog');
  const panel = document.getElementById('pdPanel');
  if (!dialog || !panel) return { open() {}, openItem() {} };

  // A click on the dimmed backdrop lands on the <dialog> element itself.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  function show(item) {
    const src = safeImageSrc(item.image);
    const unitCents = Math.round(Number(item.price) * 100) || 0;
    let qty = 1;

    // ---- photo (or a keycap picture if there is none / it can't load) ----
    const media = h('div', { class: `pd-media${src ? '' : ' no-photo'}` });
    if (src) {
      media.append(h('img', {
        src,
        alt: item.name,
        onerror: (event) => {
          console.warn(`Photo not found for "${item.name}": ${src} - check that the photo file exists`);
          media.classList.add('no-photo');
          event.target.remove();
        },
      }));
    }

    // ---- quantity + live total ----
    const qtyValue = h('span', { class: 'qty-value', 'aria-live': 'polite' }, '1');
    const totalValue = h('strong', {}, formatPrice(unitCents / 100));
    function setQty(n) {
      qty = clampQty(n);
      qtyValue.textContent = String(qty);
      totalValue.textContent = formatPrice((unitCents * qty) / 100);
    }

    const addBtn = h('button', { type: 'button', class: 'btn-primary pd-add' }, 'Add to cart');
    addBtn.addEventListener('click', () => {
      const ok = cart.addItem({
        id: item.cartId,
        name: item.name,
        detail: item.cartDetail || '',
        price: item.price,
        qty,
      });
      // (the toast would sit behind an open popup, so the button itself confirms)
      addBtn.textContent = ok ? `Added ${qty} ✓` : "Can't add this item";
      setTimeout(() => { addBtn.textContent = 'Add to cart'; }, 1800);
    });

    const buttons = [addBtn];
    if (item.listenType && SWITCH_TYPES.includes(item.listenType)) {
      const listenBtn = h('button', { type: 'button', class: 'btn-secondary pd-listen' }, '▸ Hear the switch');
      listenBtn.addEventListener('click', () => listen(listenBtn, item.listenType));
      buttons.push(listenBtn);
    }

    // ---- specifications ----
    const specs = parseSpecs(item.specs);
    const specSection = specs.length
      ? h('div', { class: 'pd-section' },
        h('h3', {}, 'Specifications'),
        h('dl', { class: 'spec-list' }, specs.map((s) => h('div', { class: 'spec-row' },
          s.label ? h('dt', {}, s.label) : null,
          h('dd', { class: s.label ? '' : 'spec-only' }, s.value),
        ))),
      )
      : null;

    const tags = (item.tags || []).map((tag) => h('span', { class: 'pd-tag' },
      tag.dot && SWITCH_TYPES.includes(tag.dot) ? h('span', { class: `switch-dot dot-${tag.dot}` }) : null,
      tag.text,
    ));

    const calcLink = item.calcId !== undefined && item.calcId !== null
      ? h('button', {
        type: 'button',
        class: 'link-btn',
        onclick: () => {
          dialog.close();
          onOpenCalculator(item.calcId);
        },
      }, 'Add extras and shipping in the price calculator')
      : null;

    const info = h('div', { class: 'pd-info' },
      h('button', { type: 'button', class: 'icon-btn pd-close', 'aria-label': 'Close details', onclick: () => dialog.close() }, '✕'),
      h('div', { class: 'pd-tags' }, tags),
      h('h2', { id: 'pdTitle' }, item.name),
      h('div', { class: 'pd-price' }, formatPrice(item.price)),
      item.description ? h('p', { class: 'pd-desc' }, item.description) : null,
      specSection,
      h('div', { class: 'pd-buy' },
        h('div', { class: 'pd-qty-row' },
          h('div', { class: 'qty', role: 'group', 'aria-label': `Quantity of ${item.name}` },
            h('button', { type: 'button', class: 'qty-btn', 'aria-label': 'Decrease quantity', onclick: () => setQty(qty - 1) }, '−'),
            qtyValue,
            h('button', { type: 'button', class: 'qty-btn', 'aria-label': 'Increase quantity', onclick: () => setQty(qty + 1) }, '+'),
          ),
          h('div', { class: 'pd-total' }, 'Total ', totalValue),
        ),
        h('div', { class: 'pd-buttons' }, buttons),
        calcLink,
      ),
    );

    panel.replaceChildren(h('div', { class: 'pd-grid' }, media, info));
    panel.scrollTop = 0;
    dialog.scrollTop = 0;
    dialog.showModal();
  }

  // A prebuilt keyboard
  function open(p) {
    const type = SWITCH_TYPES.includes(p.switchType) ? p.switchType : 'linear';
    show({
      cartId: `product:${p.id}`,
      name: p.name,
      price: p.price,
      image: p.image,
      description: p.description,
      specs: p.specs,
      tags: [{ text: p.layout }, { text: p.switchLabel, dot: type }],
      cartDetail: `${p.layout} · ${p.switchLabel}`,
      listenType: type,
      calcId: p.id,
    });
  }

  return { open, openItem: show };
}
