// How it is built: scroll walks the five layers; hover or tap picks one.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function layers() {
// v26: scroll walks the steps (the bar fills through each); hover or tap jumps to one
(function () {
  var sec = document.getElementById('layers'); if (!sec || !sec.classList.contains('hs')) return;
  var pin = sec.querySelector('.hs-pin'), steps = [].slice.call(sec.querySelectorAll('.hs-s')), imgs = [].slice.call(sec.querySelectorAll('.hs-imgs img'));
  var stats = [].slice.call(sec.querySelectorAll('.hs-stat')), caps = [].slice.call(sec.querySelectorAll('.hs-cap')), n = steps.length, cur = -1, hold = -1, raf = 0, timer = 0, small = function () { return innerWidth < 900; };
  function go(i, f) { if (i !== cur) { cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); s.querySelector('button').setAttribute('aria-expanded', k === i ? 'true' : 'false'); if (k !== i) s.style.setProperty('--f', k < i ? 1 : 0); });
      [imgs, stats, caps].forEach(function (g) { g.forEach(function (el, k) { el.classList.toggle('on', k === i); }); }); }
    steps[i].style.setProperty('--f', (f == null ? 1 : f).toFixed(3)); }
  function upd() { raf = 0; if (small() || hold > -1) return;
    var r = pin.getBoundingClientRect(), span = Math.max(1, r.height - (innerHeight - 96)), p = Math.min(.9999, Math.max(0, -r.top / span)) * n, i = Math.floor(p);
    go(i, p - i); }
  addEventListener('scroll', function () { if (hold > -1) { clearTimeout(hold); hold = -1; } if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', function () { if (!raf) raf = requestAnimationFrame(upd); });
  steps.forEach(function (s, k) { var b = s.querySelector('button');
    function pick() { go(k, 1); if (!small()) { clearTimeout(hold); hold = setTimeout(function () { hold = -1; }, 1600); } else auto(); }
    b.addEventListener('click', pick); b.addEventListener('mouseenter', function () { if (!small()) pick(); }); });
  // phones: no pinning; the steps advance on their own while on screen
  var vis = false;
  function auto() { clearTimeout(timer); if (!small() || !vis) return; var t0 = performance.now();
    (function fill(now) { if (!small() || !vis) return; var f = Math.min(1, (now - t0) / 4200); steps[cur].style.setProperty('--f', f.toFixed(3)); if (f < 1) timer = requestAnimationFrame(fill); else { go((cur + 1) % n, 0); auto(); } })(t0); }
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) auto(); }, { threshold: .3 }).observe(sec);
  go(0, 0); upd();
})();
}
