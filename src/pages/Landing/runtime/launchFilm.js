// The launch film in About: still frame, play with sound, pause, mute, restart.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function launchFilm() {
// v15-v23: the launch film in About. It loads near view and shows a still; the visitor presses play (with sound), can pause, mute and restart.
(function () {
  var box = document.getElementById('lf'); if (!box) return;
  var f = box.querySelector('iframe'), snd = document.getElementById('lfSnd'), re = document.getElementById('lfRe'), ctl = box.querySelector('.lf-ctl');
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var big = document.createElement('button'); big.type = 'button'; big.className = 'lf-big'; big.setAttribute('aria-label', 'Play the film with sound'); big.innerHTML = PLAY; box.appendChild(big);
  var pp = document.createElement('button'); pp.type = 'button'; pp.className = 'lf-pp'; pp.setAttribute('aria-label', 'Play'); pp.innerHTML = PLAY; ctl.insertBefore(pp, ctl.firstChild);
  var loaded = false, ready = false, started = false, playing = false, sound = true, want = false;
  var ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
  function post(m) { if (ready && f.contentWindow) f.contentWindow.postMessage(m, '*'); }
  function ui() { box.classList.toggle('playing', playing); box.classList.toggle('started', started);
    pp.innerHTML = playing ? PAUSE : PLAY; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    snd.innerHTML = sound ? ON + 'Sound on' : OFF + 'Muted'; snd.setAttribute('aria-pressed', sound ? 'true' : 'false'); }
  function play() { if (window.__eigiTrack && !started) window.__eigiTrack('film_play', { film: 'launch' }); if (!ready) { want = true; if (!loaded) load(); return; } post(started ? 'eigi-resume' : 'eigi-sound'); if (!sound) post('eigi-mute'); started = true; playing = true; ui(); }
  function pause() { post('eigi-pause'); playing = false; ui(); }
  function load() { loaded = true; f.src = '/lp/film/index.html#inline'; }
  big.addEventListener('click', play);
  pp.addEventListener('click', function () { playing ? pause() : play(); });
  re.addEventListener('click', function () { post('eigi-sound'); if (!sound) post('eigi-mute'); started = true; playing = true; ui(); });
  snd.addEventListener('click', function () { sound = !sound; post(sound ? 'eigi-unmute' : 'eigi-mute'); ui(); });
  addEventListener('message', function (e) { if (e.source !== f.contentWindow) return;
    if (e.data === 'eigi-film-ready') { ready = true; f.classList.add('on'); post('eigi-pause'); post('eigi-poster'); if (want) { want = false; play(); } } });
  new IntersectionObserver(function (es) { if (es[0].isIntersecting && !loaded) load(); }, { rootMargin: '400px 0px' }).observe(box);
  new IntersectionObserver(function (es) { if (!es[0].isIntersecting && playing) pause(); }, { threshold: 0 }).observe(box);
  ui();
})();

// v17: tilted back while it peeks under the hero; flat and full size exactly when it locks
(function () {
  var box = document.getElementById('lf'); if (box && box.parentElement.classList.contains('bz')) box = box.parentElement;
  var pin = document.querySelector('#about .lf-pin'), stick = document.querySelector('#about .lf-stick');
  if (!box || !pin || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0;
  function upd() { raf = 0; var vh = innerHeight, top = pin.getBoundingClientRect().top, lock = parseFloat(getComputedStyle(stick).top) || 0;
    var p = Math.min(1, Math.max(0, (vh - top) / Math.max(1, vh - lock))), e = p * p * (3 - 2 * p);
    box.style.setProperty('--lf-rx', (24 * (1 - e)).toFixed(2) + 'deg'); box.style.setProperty('--lf-sc', (.9 + .1 * e).toFixed(4)); box.style.setProperty('--lf-d', (1 - e).toFixed(3)); }
  function req() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
})();
}
