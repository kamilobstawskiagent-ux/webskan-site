// Liczniki w kaflach badań (strona główna, listy badań): bez skryptu widać stan końcowy; skrypt cofa licznik do zera i puszcza go,
// gdy element pojawi się na ekranie. Osobny plik, bo CSP strony nie wykonuje skryptów wpisanych w HTML.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var all = document.querySelectorAll('[data-g]');
  function count(el) {
    var end = +el.getAttribute('data-n'), v = el.querySelector('.cv'), t0 = null, dur = 1400, shown = 0;
    function f(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var n = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (n !== shown) { shown = n; v.textContent = n; } // piszemy tylko przy zmianie liczby – każdy zapis to ponowny układ kafla
      if (k < 1) requestAnimationFrame(f);
      else { v.removeAttribute('aria-hidden'); var h = el.querySelector('.cv-sr'); if (h) h.remove(); }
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
    g.querySelectorAll('.cn .cv').forEach(function (n) {
      // Czytnik ekranu i roboty mają dostać wynik, nie chwilowe zero: wynik zostaje w ukrytym wizualnie elemencie do końca odliczania.
      var h = document.createElement('span'); h.className = 'cv-sr'; h.textContent = n.textContent;
      h.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      n.parentNode.insertBefore(h, n); n.setAttribute('aria-hidden', 'true'); n.textContent = '0';
    });
    io.observe(g);
  });
})();
