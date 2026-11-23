// Eigi in numbers: the figures count up when they come into view.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function numbers() {
(function () {
  var els = [].slice.call(document.querySelectorAll('.rbl b[data-count]')); if (!els.length || !('IntersectionObserver' in window)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
  function fmt(el, v) { return (el.dataset.prefix || '').replace('&lt;', '<') + Math.round(v).toLocaleString('en-US') + (el.dataset.suffix || ''); }
  // only the visible copy (.rb-n, hidden from screen readers) counts; the real figure stays in the page for everyone else
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (!e.isIntersecting) return; io.unobserve(e.target); var el = e.target, n = el.querySelector('.rb-n') || el, to = +el.dataset.count, t0 = performance.now();
    (function tick(now) { var k = Math.min(1, (now - t0) / 1400), ease = 1 - Math.pow(1 - k, 3); n.textContent = fmt(el, to * ease); if (k < 1) requestAnimationFrame(tick); })(t0);
  }); }, { threshold: .4 });
  els.forEach(function (el) { (el.querySelector('.rb-n') || el).textContent = fmt(el, 0); io.observe(el); });
})();
}
