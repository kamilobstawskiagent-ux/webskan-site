// Liczniki w kaflach badań (strona główna, listy badań): bez skryptu widać stan końcowy; skrypt cofa licznik do zera i puszcza go,
// gdy element pojawi się na ekranie. Osobny plik, bo CSP strony nie wykonuje skryptów wpisanych w HTML.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var all = document.querySelectorAll('[data-g]');
  function count(el) {
    var end = +el.getAttribute('data-n'), v = el.querySelector('.cv'), t0 = null, dur = 1400;
    function f(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      v.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.remove('wait');
      e.target.querySelectorAll('.cn').forEach(count);
    });
  }, { threshold: 0.15 });
  all.forEach(function (g) {
    g.classList.add('wait');
    g.querySelectorAll('.cn .cv').forEach(function (n) { n.textContent = '0'; });
    io.observe(g);
  });
})();
