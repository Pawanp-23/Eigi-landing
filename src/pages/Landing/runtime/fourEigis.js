// Four Eigis: each card plays out a little of its job when the section comes into view. Its tasks tick off one by
// one, its status moves from Working to Waiting for you, and the line it waits on gets an Approve button that the
// visitor can press (it says Approved and the card is Done).
// Hovering a finished card plays it again. With reduced motion every card simply shows its finished state.
/* eslint-disable */
export default function fourEigis() {
  var sec = document.getElementById('build'); if (!sec) return;
  var cards = [].slice.call(sec.querySelectorAll('[data-eigi]')); if (!cards.length) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  cards.forEach(function (card, n) {
    var tasks = [].slice.call(card.querySelectorAll('ul li'));
    var st = card.querySelector('.eg-st'), ok = card.querySelector('.eg-ok');
    var timers = [], busy = false, doneAt = 0;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function state(s, label) { card.dataset.state = s; if (st) st.textContent = label; }
    function waiting() { state('waiting', 'Waiting for you'); busy = false; if (ok) { ok.disabled = false; ok.textContent = 'Approve'; } }
    function play(delay) {
      clear(); busy = true;
      tasks.forEach(function (li) { li.classList.remove('done'); });
      state('working', 'Working');
      if (ok) { ok.disabled = true; ok.textContent = 'Approve'; }
      tasks.forEach(function (li, k) { timers.push(setTimeout(function () { li.classList.add('done'); }, delay + 650 * (k + 1))); });
      timers.push(setTimeout(waiting, delay + 650 * (tasks.length + 1)));
    }
    card._play = play;
    if (ok) ok.addEventListener('click', function () {
      clear(); busy = false; doneAt = Date.now();
      ok.disabled = true; ok.textContent = 'Approved';
      state('done', 'Done');
    });
    card.addEventListener('mouseenter', function () { if (!reduce && card.dataset.state === 'done' && Date.now() - doneAt > 1500) play(0); });

    if (reduce) { tasks.forEach(function (li) { li.classList.add('done'); }); waiting(); }
    else { state('idle', 'Working'); if (ok) ok.disabled = true; }
  });

  if (reduce) return;
  if (!('IntersectionObserver' in window)) { cards.forEach(function (c, n) { c._play(n * 500); }); return; }
  var io = new IntersectionObserver(function (es) {
    if (!es.some(function (e) { return e.isIntersecting; })) return;
    io.disconnect();
    cards.forEach(function (c, n) { c._play(n * 500); });
  }, { threshold: 0.35 });
  io.observe(sec.querySelector('.spec') || sec);
}
