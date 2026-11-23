// How it is built: one job walks the five layers in the window, and the annotated list follows.
// Each layer in the list can take over on hover, focus, click or Enter; the button pauses the cycle.
/* eslint-disable */
export default function sysLayers() {
  var sec = document.getElementById('layers'); if (!sec || !sec.classList.contains('sys')) return;
  var panels = [].slice.call(sec.querySelectorAll('.sys-panel'));
  var layers = [].slice.call(sec.querySelectorAll('.sys-layer'));
  var nameEl = document.getElementById('sysName');
  var stepEl = document.getElementById('sysStep');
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
  }
  function stop() { if (timer) { clearInterval(timer); timer = 0; } playing = false; sync(); }
  function start() {
    if (reduce) { sync(); return; }
    if (timer) clearInterval(timer);
    playing = true; sync();
    timer = setInterval(function () { if (!document.hidden) go(i + 1); }, 4200);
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
