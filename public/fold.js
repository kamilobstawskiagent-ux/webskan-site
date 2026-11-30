// Zwijane sekcje (details.fold): odnośnik do kotwicy w zwiniętej sekcji otwiera ją; przed drukiem wszystko rozwinięte. Bez skryptu sekcje otwiera się kliknięciem.
(function () {
  function openFor(hash, scroll) {
    if (!hash || hash.length < 2) return;
    var el = null; try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) {}
    var d = el && el.closest ? el.closest('details') : null;
    if (!d) return;
    d.open = true;
    if (scroll) el.scrollIntoView();
  }
  openFor(location.hash, true);
  window.addEventListener('hashchange', function () { openFor(location.hash, true); });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (a) openFor(a.getAttribute('href'), false);
  });
  window.addEventListener('beforeprint', function () {
    [].forEach.call(document.querySelectorAll('details.fold'), function (d) { d.open = true; });
  });
})();
