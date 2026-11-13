// The film thumbnail scene: each device buzzes when its notification lands.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function filmDevices() {
(function () {
  var p = document.querySelector('#lf .lf-poster'); if (!p) return;
  var L = window.__LOGOS || {};
  function ic(k) { return (L[k] || '').replace('<svg', '<svg aria-hidden="true"'); }
  var st = document.createElement('span'); st.className = 'lf-stage'; st.setAttribute('aria-hidden', 'true');
  st.innerHTML =
    '<span class="lf-d d-imac"><img src="/lp/film/a/dev-imac.webp" alt=""></span>' +
    '<span class="lf-d d-mac"><img src="/lp/film/a/dev-mac.webp" alt=""></span>' +
    '<span class="lf-d d-ph"><img src="/lp/film/a/dev-phone.webp" alt=""></span>' +
    '<span class="lf-n n-sl"><i>' + ic('slack') + '</i><span><b>Buddy in #ops</b><span>6 reminders ready, $8,240. Approve?</span></span><small>now</small></span>' +
    '<span class="lf-n n-dc"><i>' + ic('discord') + '</i><span><b>Buddy &middot; #support</b><span>Order 3318 ships today.</span></span></span>' +
    '<span class="lf-n n-wa"><i>' + ic('whatsapp') + '</i><span><b>Buddy</b><span>Booked for Thursday at 4:00.</span></span></span>';
  p.appendChild(st);
  var mid = document.createElement('span'); mid.className = 'lf-mid'; mid.setAttribute('aria-hidden', 'true');
  mid.innerHTML = '<i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg></i>'; p.appendChild(mid);
  var cap = document.createElement('span'); cap.className = 'lf-cap'; cap.setAttribute('aria-hidden', 'true');
  cap.innerHTML = '<b>Watch Eigi answer a lead and book the call.</b><span>0:31 &middot; with sound</span>'; p.appendChild(cap);
})();
}
