// Karuzela badań na stronie głównej. Bez skryptu lista przewija się palcem lub paskiem; skrypt dodaje strzałki, kropki
// i przeciąganie myszką (2.12, Kamil: na komputerze karuzelę przesuwa się też chwytem; kafelków nie da się zaznaczyć ani wyciągnąć).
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
    // Przeciąganie myszką. Dotyk i pióro przewijają natywnie, więc obsługujemy tylko mysz.
    // W trakcie chwytu przyciąganie do kafelków jest wyłączone (klasa .drag), po puszczeniu jedziemy do najbliższego kafelka
    // z uwzględnieniem rozpędu. Kliknięcie kończące przeciągnięcie nie otwiera badania.
    var d = null, moved = false, unsnap = 0;
    function settle() { clearTimeout(unsnap); tr.removeEventListener('scrollend', settle); tr.classList.remove('drag'); }
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    tr.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || max() < 8) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, left: tr.scrollLeft, on: false, px: e.clientX, pt: e.timeStamp, v: 0 };
      moved = false;
    });
    tr.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x;
      if (!d.on) {
        if (Math.abs(e.clientY - d.y) > 10) moved = true; // ruch pionowy też nie jest kliknięciem
        if (Math.abs(dx) < 6) return;
        d.on = true; moved = true; want = null; settle();
        tr.classList.add('drag');
        try { tr.setPointerCapture(d.id); } catch (err) {}
        var sel = window.getSelection && getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges();
      }
      var dt = e.timeStamp - d.pt;
      if (dt > 0) { d.v = 0.7 * ((d.px - e.clientX) / dt) + 0.3 * d.v; d.px = e.clientX; d.pt = e.timeStamp; }
      tr.scrollLeft = d.left - dx;
      e.preventDefault();
    });
    function end(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null;
      if (!was.on) return;
      try { tr.releasePointerCapture(was.id); } catch (err) {}
      var v = e.timeStamp - was.pt > 80 ? 0 : was.v; // postój przed puszczeniem = bez rozpędu
      var aim = tr.scrollLeft + Math.max(-1.2, Math.min(1.2, v)) * 260;
      want = Math.min(stops - 1, Math.max(0, Math.round(aim / step())));
      var to = Math.min(max(), want * step());
      if (Math.abs(to - tr.scrollLeft) < 2) { settle(); return; } // nic do przewinięcia: scrollend by nie przyszedł
      go(want);
      // przyciąganie wraca dopiero po dojechaniu, inaczej przeglądarka przeskakuje do kafelka bez animacji
      unsnap = setTimeout(settle, calm ? 30 : 700);
      if ('onscrollend' in window) tr.addEventListener('scrollend', settle);
    }
    tr.addEventListener('pointerup', end);
    tr.addEventListener('pointercancel', end);
    // kafelek z fokusem klawiatury ma być cały widoczny (przyciąganie potrafi cofnąć przewinięcie przeglądarki)
    tr.addEventListener('focusin', function (e) {
      var li = e.target.closest && e.target.closest('li'); if (!li || d) return;
      var a = li.getBoundingClientRect(), t = tr.getBoundingClientRect();
      if (a.left >= t.left - 1 && a.right <= t.right + 1) return;
      want = Math.min(stops - 1, [].indexOf.call(items, li)); go(want);
    });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    tr.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(function () { want = null; }, 160); if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', build);
    build();
  });
})();
