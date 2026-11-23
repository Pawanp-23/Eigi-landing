// One system: draws the wires between the boxes; pause stops the flow.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function systemMap() {
// v29: draw the wires between the boxes; rows light their wire on hover; pause stops the flow
(function () {
  var sec = document.getElementById('system'); if (!sec) return;
  var st = sec.querySelector('.sm-stage'), svg = sec.querySelector('.sm-wires'), core = sec.querySelector('.sm-core'), pp = sec.querySelector('.sm-pp');
  // the memory ring: three rings of dots
  var R = '', N = [[24, 46], [16, 34], [10, 22]]; N.forEach(function (n, k) { for (var i = 0; i < n[0]; i++) { var a = i / n[0] * Math.PI * 2, r = n[1], x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a); R += k === 1 && i % 4 === 0 ? '<rect x="' + (x - 1.4) + '" y="' + (y - 1.4) + '" width="2.8" height="2.8" fill="#2fa36f"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + (k === 0 ? .9 : 1.3) + '" fill="#2fa36f" opacity="' + (k === 0 ? .55 : .8) + '"/>'; } });
  for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2; R += '<line x1="' + (50 + 12 * Math.cos(a)) + '" y1="' + (50 + 12 * Math.sin(a)) + '" x2="' + (50 + 44 * Math.cos(a)) + '" y2="' + (50 + 44 * Math.sin(a)) + '" stroke="#2fa36f" stroke-width=".25" opacity=".45" stroke-dasharray=".8 1.6"/>'; }
  sec.querySelector('.sm-ring').innerHTML = '<svg viewBox="0 0 100 100">' + R + '</svg>';
  // positions in the stage's own (unscaled) units, so the wires land right however much the stage is scaled down
  function box(el) { var a = el.getBoundingClientRect(), b = st.getBoundingClientRect(), k = b.width / st.offsetWidth || 1; return { l: (a.left - b.left) / k, r: (a.right - b.left) / k, t: (a.top - b.top) / k, b: (a.bottom - b.top) / k, cx: ((a.left + a.right) / 2 - b.left) / k, cy: ((a.top + a.bottom) / 2 - b.top) / k }; }
  // the map is drawn for 1256px. With 1000px or more of room it keeps that layout and scales down to fit; with less,
  // the stylesheet takes over (a narrower layout, then a stacked list on phones)
  var DESIGN = 1256;
  function fit() {
    var host = st.parentElement, hs = getComputedStyle(host), w = host.clientWidth - parseFloat(hs.paddingLeft) - parseFloat(hs.paddingRight);
    st.style.width = st.style.transform = st.style.transformOrigin = st.style.marginBottom = '';
    if (w < 1000 || w >= DESIGN) return;
    var k = w / DESIGN;
    st.style.width = DESIGN + 'px'; st.style.transformOrigin = '0 0'; st.style.transform = 'scale(' + k + ')';
    st.style.marginBottom = (st.offsetHeight * (k - 1)) + 'px';
  }
  function draw() {
    fit();
    if (getComputedStyle(svg).display === 'none') { svg.innerHTML = ''; return; }
    var c = box(core), p = '', tops = [].slice.call(sec.querySelectorAll('.sm-top')).map(box), s = box(sec.querySelector('.sm-studio')), f = box(sec.querySelector('.sm-found'));
    function path(d, cls, k) { return '<path d="' + d + '"' + (k ? ' data-k="' + k + '"' : '') + '/><path class="fl" d="' + d + '"' + (k ? ' data-k="' + k + '"' : '') + '/>'; }
    var mid = (tops[0].b + s.t) / 2;
    tops.forEach(function (t) { p += path('M' + t.cx + ' ' + t.b + ' V' + (mid - 12) + ' Q' + t.cx + ' ' + mid + ' ' + (t.cx + (s.cx > t.cx ? 12 : -12)) + ' ' + mid + ' H' + s.cx + ' V' + s.t); });
    p += path('M' + s.cx + ' ' + s.b + ' V' + f.t) + path('M' + f.cx + ' ' + f.b + ' V' + (c.cy - 30));
    [].slice.call(sec.querySelectorAll('.sm-row')).forEach(function (row) { var r = box(row), L = row.dataset.side === 'l', x0 = L ? r.r : r.l, x1 = L ? c.cx - 32 : c.cx + 32, mx = L ? x0 + (x1 - x0) * .45 : x0 - (x0 - x1) * .45, k = row.dataset.side + row.dataset.i;
      p += path('M' + x0 + ' ' + r.cy + ' C' + mx + ' ' + r.cy + ' ' + mx + ' ' + c.cy + ' ' + x1 + ' ' + c.cy, '', k); });
    [['.sm-cl2', 'r', '.sm-l'], ['.sm-cr2', 'l', '.sm-r']].forEach(function (q) { var a = sec.querySelector(q[0]); if (!a || getComputedStyle(a).display === 'none') return; var b1 = box(a), b2 = box(sec.querySelector(q[2] + ' ul')); var y = b1.cy, x0 = q[1] === 'r' ? b1.r : b1.l, x1 = q[1] === 'r' ? b2.l - 6 : b2.r + 6; p += '<path d="M' + x0 + ' ' + y + ' H' + x1 + '" stroke-dasharray="2 4"/>'; });
    svg.innerHTML = p;
  }
  [].slice.call(sec.querySelectorAll('.sm-row')).forEach(function (row) { var k = row.dataset.side + row.dataset.i;
    row.addEventListener('mouseenter', function () { svg.querySelectorAll('[data-k="' + k + '"]').forEach(function (e) { e.classList.add('hot'); }); });
    row.addEventListener('mouseleave', function () { svg.querySelectorAll('.hot').forEach(function (e) { e.classList.remove('hot'); }); }); });
  var PAUSE = pp.innerHTML, PLAY = '<svg class="sm-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  pp.addEventListener('click', function () { var on = sec.classList.toggle('paused'); pp.innerHTML = on ? PLAY : PAUSE; pp.setAttribute('aria-label', on ? 'Play the animation' : 'Pause the animation'); });
  var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 120); });
  new IntersectionObserver(function (es) { if (es[0].isIntersecting) draw(); sec.classList.toggle('off', !es[0].isIntersecting); }).observe(sec);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(draw);
})();
}
