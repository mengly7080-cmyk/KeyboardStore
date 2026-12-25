// If someone double-clicks index.html (so the address starts with file://), browsers refuse to run
// the page's scripts, and the page would just look empty. This tiny script (it is not a module, so
// it still runs) explains how to open the page properly instead.
(function () {
  if (location.protocol !== 'file:') return;
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.createElement('div');
    box.className = 'file-warning';
    box.setAttribute('role', 'alert');
    box.textContent =
      'This page was opened straight from the file, so the browser blocks its scripts and the keyboards cannot show. ' +
      'In WebStorm, open index.html with the browser icons at the top right of the editor (that starts a small local server). ' +
      'Or start the KeyCraft server and go to http://localhost:3000.';
    document.body.insertBefore(box, document.body.firstChild);
  });
})();
