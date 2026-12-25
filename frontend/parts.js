// The Switches, Keycaps and Accessories sections.
// The items themselves (names, prices, photos, specs) are in parts-data.js - edit them there.

import { h, formatPrice, safeImageSrc, SWITCH_TYPES } from './utils.js';
import * as cart from './cart.js';
import { SWITCHES, KEYCAPS, ACCESSORIES } from './parts-data.js';
import { refreshScrollTriggers } from './effects.js';

const SECTIONS = [
  {
    key: 'switches',
    items: SWITCHES,
    grid: 'switchesGrid',
    filtersBox: 'switchesFilters',
    count: 'countSwitches',
    unit: ['switch type', 'switch types'],
    listen: true, // switches get a "Listen" button that plays their sound
    fit: 'cover',
    filters: [
      { key: 'all', label: 'All' },
      { key: 'linear', label: 'Linear', dot: 'linear' },
      { key: 'tactile', label: 'Tactile', dot: 'tactile' },
    ],
  },
  {
    key: 'keycaps',
    items: KEYCAPS,
    grid: 'keycapsGrid',
    filtersBox: null,
    count: 'countKeycaps',
    unit: ['keycap set', 'keycap sets'],
    listen: false,
    fit: 'contain', // these photos are whole kit posters, so show all of each one
    filters: null,
  },
  {
    key: 'accessories',
    items: ACCESSORIES,
    grid: 'accessoriesGrid',
    filtersBox: 'accessoriesFilters',
    count: 'countAccessories',
    unit: ['item', 'items'],
    listen: false,
    fit: 'cover',
    filters: [
      { key: 'all', label: 'All' },
      { key: 'mat', label: 'Desk mats & pads' },
      { key: 'mouse', label: 'Mouse' },
    ],
  },
];

export function initParts({ toast, listen, details }) {
  for (const section of SECTIONS) {
    const grid = document.getElementById(section.grid);
    if (!grid) continue;
    let activeFilter = 'all';

    function card(part, index) {
      const src = safeImageSrc(part.image);
      const dotType = SWITCH_TYPES.includes(part.kind) && section.listen ? part.kind : null;

      const detailsBtn = h('button', {
        type: 'button',
        class: 'details-link',
        'aria-label': `View details for ${part.name}`,
      }, 'View details →');

      const addBtn = h('button', {
        type: 'button',
        class: 'add-btn',
        'aria-label': `Add ${part.name} to cart`,
        onclick: () => {
          const ok = cart.addItem({
            id: `part:${part.id}`,
            name: part.name,
            detail: part.subtitle,
            price: part.price,
          });
          toast(ok ? `${part.name} added to cart` : "Sorry, that item can't be added.");
        },
      }, 'Add');

      const actions = [];
      if (section.listen && dotType) {
        const listenBtn = h('button', {
          type: 'button',
          class: 'listen-btn',
          'aria-label': `Hear the ${part.name} sound`,
        }, '▸ Listen');
        listenBtn.addEventListener('click', () => listen(listenBtn, dotType));
        actions.push(listenBtn);
      }
      actions.push(addBtn);

      const img = src
        ? h('img', {
          src,
          alt: part.name,
          loading: 'lazy',
          onerror: (event) => {
            console.warn(`Photo not found for "${part.name}": ${src} - check that the photo file exists`);
            event.target.parentElement.classList.add('no-photo');
            event.target.remove();
          },
        })
        : null;

      const el = h('div', { class: 'product clickable part-card' },
        h('div', { class: `product-img fit-${section.fit}${src ? '' : ' no-photo'}` }, img, h('span', { class: 'layout-tag' }, part.badge)),
        h('div', { class: 'product-body' },
          h('h3', {}, part.name),
          h('div', { class: 'switch-tag' }, dotType ? h('span', { class: `switch-dot dot-${dotType}` }) : null, part.subtitle),
          part.description ? h('p', { class: 'product-desc' }, part.description) : null,
          detailsBtn,
          h('div', { class: 'product-footer' },
            h('span', { class: 'price' }, formatPrice(part.price)),
            h('div', { class: 'product-actions' }, actions),
          ),
        ),
      );

      const openDetails = () => details.openItem({
        cartId: `part:${part.id}`,
        name: part.name,
        price: part.price,
        image: part.image,
        description: part.description,
        specs: part.specs,
        tags: [{ text: part.badge }, { text: part.subtitle, dot: dotType }],
        cartDetail: part.subtitle,
        listenType: dotType,
      });
      detailsBtn.addEventListener('click', openDetails);
      el.addEventListener('click', (event) => {
        if (!event.target.closest('button, a')) openDetails();
      });

      el.style.setProperty('--i', String(Math.min(index, 8)));
      return el;
    }

    function render() {
      const visible = activeFilter === 'all' ? section.items : section.items.filter((p) => p.kind === activeFilter);
      if (!visible.length) grid.replaceChildren(h('div', { class: 'empty-state' }, 'Nothing here yet.'));
      else grid.replaceChildren(...visible.map(card));
      refreshScrollTriggers();
    }

    // filter buttons (only for sections that have them)
    const box = section.filtersBox ? document.getElementById(section.filtersBox) : null;
    if (box && section.filters) {
      const chips = section.filters.map((f, i) => h('button', {
        type: 'button',
        class: `chip${i === 0 ? ' selected' : ''}`,
        'aria-pressed': String(i === 0),
        dataset: { filter: f.key },
      }, f.dot ? h('span', { class: `switch-dot dot-${f.dot}` }) : null, f.label));
      chips.forEach((chip) => chip.addEventListener('click', () => {
        activeFilter = chip.dataset.filter;
        chips.forEach((c) => {
          const on = c === chip;
          c.classList.toggle('selected', on);
          c.setAttribute('aria-pressed', String(on));
        });
        render();
      }));
      box.replaceChildren(...chips);
    } else if (box) {
      box.hidden = true;
    }

    // the number on the "Shop by part" tile
    const count = document.getElementById(section.count);
    if (count) count.textContent = `${section.items.length} ${section.items.length === 1 ? section.unit[0] : section.unit[1]}`;

    render();
  }
}
