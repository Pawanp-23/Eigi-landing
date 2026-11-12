// Window frames, and the light/dark theme toggle.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function frames() {
(function () {
  [['.sk-view', 'bz-sk'], ['.fm-box', 'bz-fm'], ['.of-st', 'bz-of']].forEach(function (p) {
    document.querySelectorAll(p[0]).forEach(function (el) { var w = document.createElement('div'); w.className = 'bz ' + p[1]; el.parentNode.insertBefore(w, el); w.appendChild(el); });
  });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); }); }); document.querySelectorAll('.bz').forEach(function (b) { io.observe(b); }); }
  var b = document.getElementById('thm'), h = document.documentElement;
  function label() { b.setAttribute('aria-label', h.getAttribute('data-theme') === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); }
  b.addEventListener('click', function () {
    var t = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; if (window.__eigiTrack) window.__eigiTrack('theme_toggle', { theme: t });
    h.classList.add('thm-anim'); h.setAttribute('data-theme', t); try { localStorage.setItem('eigi-theme', t); } catch (e) {}
    label(); setTimeout(function () { h.classList.remove('thm-anim'); }, 600);
  });
  label();
})();
}
