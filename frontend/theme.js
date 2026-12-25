// Colour theme switch (violet / aqua). Applied as data-theme on <html> so style.css can key off it.
const KEY = 'keycraft.theme';
const THEMES = ['violet', 'aqua'];

export function getTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (THEMES.includes(saved)) return saved;
  } catch {
    // storage blocked — fall through to the default
  }
  return 'violet';
}

export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // private browsing etc. — the choice just won't persist
  }
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === theme));
  });
}

export function initThemeSwitch() {
  setTheme(getTheme());
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeChoice));
  });
}
