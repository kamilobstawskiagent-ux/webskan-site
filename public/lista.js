// Wyszukiwarka na listach badań (/badania/lista/, /en/research/list/). Osobny plik, bo CSP strony nie wykonuje skryptów wpisanych w HTML.
(function () {
  var q = document.getElementById('rs-q'), n = document.getElementById('rs-none');
  var rows = document.querySelectorAll('#rs-l>li');
  if (!q || !rows.length) return;
  function run() {
    var v = q.value.trim().toLowerCase(), c = 0;
    rows.forEach(function (t) { var ok = !v || (t.dataset.k || '').indexOf(v) > -1; t.hidden = !ok; if (ok) c++; });
    if (n) n.hidden = c > 0;
  }
  q.addEventListener('input', run); q.addEventListener('search', run);
  if (q.value) run();
})();
