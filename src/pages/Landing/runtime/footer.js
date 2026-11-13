// Footer links roll on hover.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function footer() {
(function () {
  [].slice.call(document.querySelectorAll('footer.fx .fx-c a, footer.fx .fx-up')).forEach(function (a) {
    var n = a.firstChild; if (!n || n.nodeType !== 3 || !n.nodeValue.trim()) return;
    var t = n.nodeValue.replace(/\s+$/, ''), w = document.createElement('span'); w.className = 'fx-roll';
    var x = document.createElement('span'); x.textContent = t; var y = x.cloneNode(true); y.setAttribute('aria-hidden', 'true');
    w.appendChild(x); w.appendChild(y); a.replaceChild(w, n); if (/\s$/.test(n.nodeValue)) a.insertBefore(document.createTextNode(' '), w.nextSibling);
  });
})();
}
