// Marks sections as seen once they scroll into view.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function seen() {
(function () {
  if (!('IntersectionObserver' in window)) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); document.body.classList.toggle('tk-off', seen.size > 0); }, { rootMargin: '0px 0px -10% 0px' });
  ['explore', 'book'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();
}
