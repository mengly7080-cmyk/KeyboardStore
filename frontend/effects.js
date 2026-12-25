// Visual effects: GSAP fade-in animations as you scroll.
// GSAP comes from a CDN. If it fails to load (offline, blocked, old browser), or the visitor
// prefers reduced motion, the page simply shows everything without animation.

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initEffects() {
  const reduce = prefersReducedMotion();

  try {
    if (window.gsap && window.ScrollTrigger && !reduce) initGsap();
    else showEverything();
  } catch (err) {
    console.warn('Animations turned off:', err);
    showEverything();
  }
}

// The CSS hides these until an animation reveals them, so un-hide them by hand when there is none.
function showEverything() {
  document
    .querySelectorAll('.reveal, .section-head, #heroTitle, #heroText, #heroActions')
    .forEach((el) => { el.style.opacity = '1'; });
}

function initGsap() {
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo('#heroTitle', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7 }, 0.1)
    .fromTo('#heroText', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.3)
    .fromTo('#heroActions', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.45);

  document.querySelectorAll('.reveal').forEach((el) => {
    gsap.fromTo(el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
      });
  });
}

// The product list arrives after the page has loaded and changes the page height.
// ScrollTrigger measured positions earlier, so ask it to measure again.
export function refreshScrollTriggers() {
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
