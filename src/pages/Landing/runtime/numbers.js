// Eigi in numbers: the figures count with the scroll. They start at 0 as the band enters the screen and reach their
// value once it is well in view (40% up from the bottom); scrolling back counts them down again.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function numbers() {
(function () {
  var els = [].slice.call(document.querySelectorAll('.rbl b[data-count]')); if (!els.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) return;
  function fmt(el, v) { return (el.dataset.prefix || '').replace('&lt;', '<') + Math.round(v).toLocaleString('en-US') + (el.dataset.suffix || ''); }
  // only the visible copy (.rb-n, hidden from screen readers) counts; the real figure stays in the page for everyone else
  var items = els.map(function (el) { return { el: el, n: el.querySelector('.rb-n') || el, to: +el.dataset.count, last: -1 }; });
  var band = els[0].closest('section') || els[0], queued = false;
  function paint() {
    queued = false;
    var r = band.getBoundingClientRect(), vh = innerHeight;
    // 0 when the band's top meets the bottom of the screen, 1 when it is 40% of the way up
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.4))), ease = 1 - Math.pow(1 - p, 3);
    items.forEach(function (it, i) {
      // each figure trails the one before it a little, so they don't all land at once
      var k = Math.min(1, Math.max(0, ease * 1.15 - i * 0.075)), v = Math.round(it.to * k);
      if (v !== it.last) { it.last = v; it.n.textContent = fmt(it.el, v); }
    });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); paint();
})();
}
