// Karuzela badań na stronie głównej. Bez skryptu lista przewija się palcem lub paskiem; skrypt dodaje strzałki i kropki.
// Osobny plik, bo CSP strony nie wykonuje skryptów wpisanych w HTML.
(function () {
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.querySelectorAll('.rcar').forEach(function (box) {
    var tr = box.querySelector('.rcar-track'), nav = box.querySelector('.rcar-nav'), dots = box.querySelector('.rcar-dots');
    if (!tr || !nav) return;
    box.classList.add('js'); // pasek przewijania chowamy dopiero, gdy są strzałki
    var items = tr.children, btns = nav.querySelectorAll('.rcar-b'), stops = 0, tick = false, want = null, idle = 0;
    function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth; }
    function max() { return tr.scrollWidth - tr.clientWidth; }
    function pos() { return Math.min(stops - 1, Math.max(0, Math.round(tr.scrollLeft / step()))); }
    function go(i) { tr.scrollTo({ left: Math.min(max(), i * step()), behavior: calm ? 'auto' : 'smooth' }); }
    function build() {
      var m = max();
      nav.hidden = m < 8;
      stops = m < 8 ? 1 : Math.round(m / step()) + 1;
      if (dots.children.length !== stops) {
        dots.textContent = '';
        for (var i = 0; i < stops; i++) dots.appendChild(document.createElement('i'));
      }
      upd();
    }
    function upd() {
      tick = false;
      var p = tr.scrollLeft >= max() - 4 ? stops - 1 : pos();
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === p); });
      var a = tr.scrollLeft < 4, z = tr.scrollLeft >= max() - 4, f = document.activeElement;
      // wyłączany przycisk gubi fokus – przenosimy go na drugą strzałkę
      if (a && f === btns[0] && !z) { btns[1].disabled = false; btns[1].focus(); }
      if (z && f === btns[1] && !a) { btns[0].disabled = false; btns[0].focus(); }
      btns[0].disabled = a; btns[1].disabled = z;
    }
    [].forEach.call(btns, function (b) { b.addEventListener('click', function () {
      // szybkie kliknięcia liczymy od celu poprzedniego, nie od położenia w trakcie przewijania
      want = Math.min(stops - 1, Math.max(0, (want === null ? pos() : want) + (+b.dataset.d))); go(want); }); });
    tr.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(function () { want = null; }, 160); if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', build);
    build();
  });
})();
