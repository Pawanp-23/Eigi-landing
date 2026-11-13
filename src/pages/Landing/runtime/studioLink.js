// "Studio tour" links scroll to See it work and open the Studio tab.
// Imported from the Halo Pro v3 design (see ../README.md). Runs once, after the markup is in the page.
/* eslint-disable */
export default function studioLink() {
// v20: "New: the Studio tour" scrolls to See it work and opens the Studio tab
document.addEventListener('click', function (e) { var a = e.target.closest('[data-studio]'); if (!a) return; setTimeout(function () { var t = document.querySelector('.sk-tabs [data-v="studio"]'); if (t) t.click(); }, 900); });
}
