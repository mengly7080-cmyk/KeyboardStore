// Applies the saved colour theme before the page paints, so there's no flash of the wrong theme.
// Kept tiny and external (not inline) so it works under the site's script-src CSP.
(function () {
  try {
    var t = localStorage.getItem('keycraft.theme');
    if (t === 'violet' || t === 'aqua') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
