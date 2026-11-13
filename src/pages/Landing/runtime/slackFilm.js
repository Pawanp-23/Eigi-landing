// See it work, in Slack: the film plays as you scroll.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function slackFilm() {
/* Eigi in Slack: scroll plays the film. Text types, the camera follows the work, steps tick, you approve. */
(function () {
  var sec = document.getElementById('slack'); if (!sec || !window.gsap) return;
  var G = gsap, $ = function (s) { return document.getElementById(s); };
  var view = sec.querySelector('.sk-view'), cam = $('skCam'), cur = $('skCur'), steps = [].slice.call(sec.querySelectorAll('.sk-step')), caps = [].slice.call(sec.querySelectorAll('#skSteps li'));
  var T = ['can you chase last month’s unpaid invoices and post a summary here?', 'On it. I’ll post each step here.', '6 reminders are ready, $8,240 in total. They go out as you, from your Gmail.', 'Sent. 6 reminders out, 2 clients already replied. I’ll follow up again Friday.'];
  function fit() { var k = Math.min(view.clientWidth / 1100, view.clientHeight / 640); G.set(cam, { '--k': k }); return k; }
  var K = fit(); addEventListener('resize', function () { K = fit(); });
  function camTo(tl, s, x, y, at, d) { tl.to(cam, { scale: function () { return K * s; }, x: function () { return x * K; }, y: function () { return y * K; }, duration: d || 1, ease: 'power2.inOut' }, at); }
  function type(tl, el, text, at, d) { var o = { n: 0 }; tl.to(o, { n: text.length, duration: d, ease: 'none', onUpdate: function () { el.textContent = text.slice(0, Math.round(o.n)); } }, at); }
  function cap(tl, i, at) { tl.call(function () { caps.forEach(function (c, k) { c.classList.toggle('on', k === i); }); }, null, at); }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)').matches;
  function finalState() {
    $('skT1').textContent = T[0]; $('skT2').textContent = T[1]; $('skT3').textContent = T[2]; $('skT4').textContent = T[3];
    steps.forEach(function (s) { s.classList.add('done'); }); $('skState').textContent = 'DONE'; $('skWait').textContent = 'Sent after your tap'; $('skApprove').textContent = 'Sent'; $('skApprove').classList.add('sent');
    caps.forEach(function (c) { c.classList.add('on'); }); G.set(cam, { scale: K * .92 }); G.set('#skM4', { display: 'none' });
  }
  if (reduce) { finalState(); return; }
  var tl = G.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  // start: whole window, then push into the first message
  tl.set(['#skM2', '#skM3', '#skM4', '#skCard', '#skAp'], { autoAlpha: 0, y: 14 }, 0).set(cur, { opacity: 0 }, 0)
    .call(function () { steps.forEach(function (s) { s.classList.remove('done', 'wait'); }); $('skState').textContent = 'WORKING'; $('skApprove').textContent = 'Approve and send'; $('skApprove').classList.remove('sent'); $('skWait').textContent = 'Waiting for your tap'; }, null, 0);
  tl.fromTo(cam, { scale: function () { return K * .86; }, x: 0, y: 30 }, { scale: function () { return K * .92; }, y: 0, duration: 1, ease: 'none' }, 0);
  cap(tl, 0, .2);
  camTo(tl, 1.55, 160, 190, 1, 1.2);
  type(tl, $('skT1'), T[0], 1.4, 2.2);
  // Buddy answers and works: camera follows the step card
  tl.to('#skM2', { autoAlpha: 1, y: 0, duration: .5 }, 3.8);
  type(tl, $('skT2'), T[1], 4.0, .8);
  camTo(tl, 1.45, 120, 10, 4.6, 1.2);
  tl.to('#skCard', { autoAlpha: 1, y: 0, duration: .5 }, 4.9);
  cap(tl, 1, 5);
  steps.forEach(function (s, i) { if (i === 2) { tl.call(function () { s.classList.add('wait'); s.classList.remove('done'); }, null, 6 + i * .8); } else if (i < 2) { tl.call(function () { s.classList.add('done'); }, null, 6 + i * .8); } });
  tl.call(function () {}, null, 8.4);
  // it checks with you
  camTo(tl, 1.4, 120, -170, 8.4, 1.2);
  tl.to('#skM3', { autoAlpha: 1, y: 0, duration: .5 }, 8.8);
  type(tl, $('skT3'), T[2], 9.0, 1.4);
  tl.to('#skAp', { autoAlpha: 1, y: 0, duration: .4 }, 10.3);
  cap(tl, 2, 9);
  tl.fromTo(cur, { opacity: 0, x: function () { return view.clientWidth * .82; }, y: function () { return view.clientHeight * .9; } }, { opacity: 1, duration: .3 }, 10.6);
  tl.to(cur, { x: function () { var r = $('skApprove').getBoundingClientRect(), v = view.getBoundingClientRect(); return r.left - v.left + r.width * .5; }, y: function () { var r = $('skApprove').getBoundingClientRect(), v = view.getBoundingClientRect(); return r.top - v.top + r.height * .5; }, duration: 1, ease: 'power2.inOut' }, 10.8);
  tl.to(cur, { scale: .85, duration: .08, yoyo: true, repeat: 1 }, 11.9);
  tl.call(function () { $('skApprove').textContent = 'Sent'; $('skApprove').classList.add('sent'); steps[2].classList.remove('wait'); steps[2].classList.add('done'); steps[3].classList.add('done'); $('skWait').textContent = 'Sent after your tap'; $('skState').textContent = 'DONE'; }, null, 12);
  tl.to(cur, { opacity: 0, duration: .3 }, 12.3);
  tl.to('#skM4', { autoAlpha: 1, y: 0, duration: .5 }, 12.5);
  type(tl, $('skT4'), T[3], 12.6, 1.2);
  camTo(tl, 1.25, 80, -230, 12.4, 1);
  // pull back to the whole window
  camTo(tl, .9, 0, 10, 14.2, 1.3);
  tl.call(function () { caps.forEach(function (c) { c.classList.add('on'); }); }, null, 15.3);
  tl.to({}, { duration: .6 }, 15.5);
  // plays by itself while on screen, loops with a short rest
  var skVis = false; sec.__tl = tl; function skStudio() { var e = document.getElementById('skSt'); return e && !e.hidden; }
  new IntersectionObserver(function (es) { skVis = es[0].isIntersecting; if (skVis && !skStudio()) tl.play(); else tl.pause(); }, { threshold: .35 }).observe(sec);
  tl.eventCallback('onComplete', function () { setTimeout(function () { if (skVis && !skStudio() && !document.hidden) tl.restart(); }, 3000); });
})();
}
