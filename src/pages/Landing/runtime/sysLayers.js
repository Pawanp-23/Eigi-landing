// How it is built: one job walks the five layers in the window, and the annotated list follows.
// On a computer the section pins under the top bar and the scroll walks the layers: each stretch of scroll is one
// layer, and once the fifth has shown the page moves on. A layer in the list jumps the scroll to it.
// Phones (and reduced motion) keep the cycle: hover, focus, click or Enter picks a layer; the button pauses it.
/* eslint-disable */
export default function sysLayers() {
  var sec = document.getElementById('layers'); if (!sec || !sec.classList.contains('sys')) return;
  var panels = [].slice.call(sec.querySelectorAll('.sys-panel'));
  var layers = [].slice.call(sec.querySelectorAll('.sys-layer'));
  var nameEl = document.getElementById('sysName');
  var stepEl = document.getElementById('sysStep');
  var countEl = document.getElementById('sysCount');
  var playEl = document.getElementById('sysPlay');
  if (!panels.length || !layers.length) return;

  var i = 0, timer = 0, playing = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sync() {
    if (!playEl) return;
    playEl.setAttribute('data-paused', playing ? 'false' : 'true');
    playEl.setAttribute('aria-label', playing ? 'Pause the layer cycle' : 'Play the layer cycle');
  }
  function go(n) {
    i = (n + panels.length) % panels.length;
    panels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    layers.forEach(function (l, k) { l.classList.toggle('on', k === i); });
    var title = layers[i].querySelector('h3');
    if (nameEl && title) nameEl.textContent = title.textContent;
    if (stepEl) stepEl.textContent = 'Step ' + (i + 1) + ' of ' + panels.length;
    if (countEl) countEl.textContent = '0' + (i + 1) + ' / 0' + panels.length;
  }
  function stop() { if (timer) { clearInterval(timer); timer = 0; } playing = false; sync(); }
  function start() {
    if (reduce) { sync(); return; }
    if (timer) clearInterval(timer);
    playing = true; sync();
    timer = setInterval(function () { if (!document.hidden) go(i + 1); }, 4200);
  }

  // computers: the scroll drives the layers
  var wide = window.matchMedia && window.matchMedia('(min-width: 900px)');
  if (wide && wide.matches && !reduce) {
    sec.classList.add('sys-scroll');
    var queued = false;
    var spot = function (k) {   // where in the page layer k is shown
      var travel = sec.offsetHeight - innerHeight;
      return sec.getBoundingClientRect().top + scrollY + travel * (k + 0.5) / panels.length;
    };
    var paint = function () {
      queued = false;
      var r = sec.getBoundingClientRect(), travel = sec.offsetHeight - innerHeight;
      var p = travel > 0 ? Math.min(0.9999, Math.max(0, -r.top / travel)) : 0;
      var k = Math.floor(p * panels.length);
      if (k !== i) go(k);
    };
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    layers.forEach(function (l, k) {
      var jump = function () { scrollTo({ top: spot(k), behavior: 'smooth' }); };
      l.addEventListener('click', jump);
      l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
    });
    if (playEl) playEl.hidden = true;
    go(0); paint();
    return;
  }

  layers.forEach(function (l, k) {
    var pick = function () { go(k); stop(); };
    l.addEventListener('mouseenter', pick);
    l.addEventListener('focus', pick);
    l.addEventListener('click', pick);
    l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  if (playEl) playEl.addEventListener('click', function () { if (playing) stop(); else start(); });
  sec.addEventListener('mouseleave', start);

  go(0); start();
}
