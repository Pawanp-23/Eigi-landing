// The light under the film stage rises as it scrolls into view.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function filmLight() {
// v27: the light under the film rises as the stage scrolls into view
(function () {
  var pin = document.querySelector('#about .lf-pin'); if (!pin) return; var raf = 0;
  function upd() { raf = 0; var r = pin.getBoundingClientRect(), vh = innerHeight, p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9))); pin.style.setProperty('--g', (p * p * (3 - 2 * p)).toFixed(3)); }
  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); addEventListener('resize', upd); upd();
})();
}
