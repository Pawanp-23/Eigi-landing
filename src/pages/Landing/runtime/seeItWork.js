// See it work: the Slack and Studio tabs; the Studio tour loads only when opened.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function seeItWork() {
// v19: See it work. Tabs swap the Slack film and the Studio tour in one window. The tour's page (and the real Studio app inside it)
// loads only after Play, and is unloaded again when the tab changes or the section leaves the screen.
(function () {
  var sec = document.getElementById('slack'); if (!sec) return;
  var tabs = [].slice.call(sec.querySelectorAll('.sk-tabs button')), st = document.getElementById('skSt'), cam = document.getElementById('skCam');
  var play = st.querySelector('.sk-st-play'), fr = st.querySelector('iframe');
  var label = play.innerHTML;
  // play/pause while the tour plays, the same button as the launch film's
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var ctl = document.createElement('div'); ctl.className = 'lf-ctl sk-st-ctl'; var pp = document.createElement('button'); pp.type = 'button'; pp.className = 'lf-pp'; pp.setAttribute('aria-label', 'Play the Studio tour'); pp.innerHTML = PLAY; ctl.appendChild(pp); st.appendChild(ctl);
  var running = false;
  function ui() { pp.innerHTML = running ? PAUSE : PLAY; pp.setAttribute('aria-label', running ? 'Pause the Studio tour' : 'Play the Studio tour'); }
  pp.addEventListener('click', function () { running = !running; if (fr.contentWindow) fr.contentWindow.postMessage(running ? 'eigi-play' : 'eigi-pause', '*'); ui(); });
  function unload() { st.classList.remove('playing', 'loading'); play.innerHTML = label; fr.hidden = true; fr.src = 'about:blank'; running = false; ui(); }
  function start() { if (window.__eigiTrack) window.__eigiTrack('studio_tour', {}); if (st.classList.contains('loading') || st.classList.contains('playing')) return; st.classList.add('loading'); play.innerHTML = '<i class="sk-spin"></i>Loading the tour'; fr.hidden = false; fr.src = '/lp/studio/index.html#autoplay-embed'; }
  function pick(v) {
    tabs.forEach(function (t) { var on = t.dataset.v === v; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    var studio = v === 'studio';
    st.hidden = !studio; if (cam) cam.style.visibility = studio ? 'hidden' : ''; sec.querySelector('.sk-view').classList.toggle('st-on', studio);
    if (sec.__tl) { if (studio) sec.__tl.pause(); else sec.__tl.play(); }
    if (!studio) unload(); else start();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t.dataset.v); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); pick(n.dataset.v); } });
  });
  play.addEventListener('click', start);
  addEventListener('message', function (e) { if (e.source !== fr.contentWindow) return; if (e.data === 'eigi-film-close') unload(); else if (e.data === 'eigi-film-ready') { st.classList.remove('loading'); st.classList.add('playing'); running = true; ui(); } });
  new IntersectionObserver(function (es) { if (!es[0].isIntersecting) unload(); }, { threshold: 0 }).observe(sec);
})();
}
