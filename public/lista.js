// Wyszukiwarka na listach badań (/badania/lista/, /en/research/list/). Osobny plik, bo CSP strony nie wykonuje skryptów wpisanych w HTML.
(function () {
  var q = document.getElementById('rs-q'), n = document.getElementById('rs-none');
  var rows = document.querySelectorAll('#rs-l>li');
  if (!q || !rows.length) return;
  // bez polskich znaków i wielkości liter: „urzad” znajduje „urząd”; każde wpisane słowo musi wystąpić
  function norm(x) { return (x || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  var keys = [].map.call(rows, function (t) { return norm(t.dataset.k); });
  function run() {
    var words = norm(q.value).split(/\s+/).filter(Boolean), c = 0;
    rows.forEach(function (t, i) { var k = keys[i], ok = words.every(function (w) { return k.indexOf(w) > -1; }); t.hidden = !ok; if (ok) c++; });
    if (n) n.hidden = c > 0;
  }
  q.addEventListener('input', run); q.addEventListener('search', run);
  if (q.value) run();
})();
