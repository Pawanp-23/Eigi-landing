// The film thumbnail: devices, notifications and the play button.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function filmPoster() {
(function () {
  var box = document.getElementById('lf'); if (!box) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'lf-poster'; b.setAttribute('aria-label', 'Play the 31 second Eigi film with sound');
  b.innerHTML = '<span><span class="lf-pk">The 31 second tour</span><span class="lf-ph">Watch Eigi answer a lead and book the call.</span><span class="lf-pp"><i><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg></i><span><b>Play the film</b><small>0:31 &middot; with sound</small></span></span></span><img src="/lp/film/a/poster-phone.webp" alt="" loading="lazy" decoding="async">';
  box.appendChild(b);
  b.addEventListener('click', function () { var big = box.querySelector('.lf-big'); if (big) big.click(); });
})();

(function () {
  var p = document.querySelector('#lf .lf-poster'); if (!p) return;
  var d = document.createElement('span'); d.className = 'lf-dev'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML =
   '<span class="lf-win lf-sl" style="display:block"><span class="lf-bar" style="display:flex"><i></i><i></i><i></i></span><span class="lf-in" style="display:grid"><aside><b>Eigi Studio</b><span># new-leads</span><span class="on"># ops</span><span># finance</span></aside><main><span class="lf-msg" style="display:grid"><u style="background:#e8912d">A</u><span><b>Aman</b><em>@Buddy can you chase last month&rsquo;s invoices?</em></span></span><span class="lf-msg" style="display:grid"><u style="background:#141414">e</u><span><b>Buddy</b><em>6 reminders ready, $8,240 in total.</em><span class="lf-chip">Approve</span></span></span></main></span></span>' +
   '<span class="lf-win lf-dc" style="display:block"><span class="lf-bar" style="display:flex"><i></i><i></i><i></i></span><span class="lf-in" style="display:grid"><span class="sv"><i></i><i></i><i></i></span><aside><b>Eigi Studio</b><span># general</span><span class="on"># support</span></aside><main><span class="lf-msg" style="display:grid"><u style="background:#3ba55c">K</u><span><b>Kai</b><em>Where is order 3318?</em></span></span><span class="lf-msg" style="display:grid"><u style="background:#141414">e</u><span><b>Buddy<small>APP</small></b><em>It ships today. Tracking link sent.</em></span></span></main></span></span>' +
   '<img class="lf-wa" src="/lp/film/a/poster-phone.webp" alt="" loading="lazy" decoding="async">';
  p.appendChild(d);
})();

(function () { var d = document.querySelector('#lf .lf-dev'); if (!d) return; var i = document.createElement('img'); i.className = 'lf-lineup'; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = '/lp/film/a/poster-devices.webp'; d.appendChild(i); })();
}
