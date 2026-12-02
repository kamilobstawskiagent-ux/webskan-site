// Strzałka „do góry” na długich stronach (wpisy, badania). Pojawia się po przewinięciu o ponad jeden ekran.
(function () {
  var en = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'totop';
  b.setAttribute('aria-label', en ? 'Back to top' : 'Wróć na górę strony');
  b.title = en ? 'Back to top' : 'Do góry';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5.5 11.5 12 5l6.5 6.5"/></svg>';
  document.body.appendChild(b);
  var on = false, tick = false;
  function upd() {
    tick = false;
    var want = window.scrollY > Math.max(600, window.innerHeight);
    if (want !== on) { on = want; b.classList.toggle('on', on); }
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  b.addEventListener('click', function () {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    var h = document.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  upd();
})();
