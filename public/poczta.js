// Formularz „Sprawdź pocztę swojego urzędu”: pyta /api/poczta i pokazuje wynik prostym językiem.
(function () {
  var form = document.getElementById('mc-form');
  if (!form) return;
  var input = document.getElementById('mc-q');
  var out = document.getElementById('mc-out');
  var btn = form.querySelector('button');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var V = {
    chroni: ['ok', 'Dobrze: fałszywa wiadomość z tej domeny powinna zostać zatrzymana'],
    tylko_raporty: ['mid', 'Połowicznie: zabezpieczenie jest włączone tylko w trybie obserwacji'],
    brak: ['bad', 'Brak instrukcji: domena nie mówi, co zrobić z fałszywą wiadomością'],
    niepelne: ['mid', 'Wpis jest, ale błędny albo obejmuje tylko część wiadomości']
  };
  var D = {
    reject: 'Domena każe skrzynkom odbiorców odrzucać wiadomości, które tylko udają, że z niej pochodzą.',
    quarantine: 'Domena każe skrzynkom odbiorców kierować do spamu wiadomości, które tylko udają, że z niej pochodzą.',
    none: 'Wpis DMARC istnieje, ale z ustawieniem „nic nie rób” (p=none). Raporty dostaje ten, kogo wskazano we wpisie (jeśli ktoś jest wskazany), a fałszywa wiadomość nie jest z tego powodu zatrzymywana.',
    brak: 'Domena nie ma wpisu DMARC. O losie fałszywej wiadomości decyduje wtedy sama skrzynka odbiorcy.',
    wiele: 'Domena ma więcej niż jeden wpis DMARC, a wtedy skrzynki odbiorców pomijają wszystkie.',
    bledny: 'Wpis DMARC jest, ale nie da się z niego odczytać ustawienia.'
  };
  var S = {
    twardy: 'Lista serwerów, które mogą wysyłać pocztę z tej domeny (SPF), jest opublikowana i kończy się twardym „resztę odrzuć”.',
    miekki: 'Lista serwerów, które mogą wysyłać pocztę z tej domeny (SPF), jest opublikowana, z łagodnym zakończeniem „resztę traktuj podejrzliwie”.',
    neutralny: 'Lista serwerów (SPF) jest opublikowana, ale nie mówi, co zrobić z wiadomościami spoza listy.',
    bez_all: 'Lista serwerów (SPF) jest opublikowana, ale nie mówi, co zrobić z wiadomościami spoza listy.',
    przepuszcza: 'Wpis SPF dopuszcza wysyłkę z dowolnego serwera, więc niczego nie ogranicza.',
    wiele: 'Domena ma więcej niż jeden wpis SPF, a to jest błąd: skrzynki odbiorców mogą pominąć oba.',
    brak: 'Domena nie ma listy serwerów, które mogą wysyłać z niej pocztę (SPF).'
  };
  function show(r) {
    out.textContent = '';
    var v = V[r.verdict] || V.niepelne;
    var box = el('div', 'mc-res mc-' + v[0]);
    box.appendChild(el('p', 'mc-dom', r.domain));
    box.appendChild(el('p', 'mc-verdict', v[1]));
    var d = D[r.dmarc] || '';
    if (r.partial !== undefined) d += ' Ustawienie obejmuje jednak tylko ' + r.partial + ' % wiadomości.';
    box.appendChild(el('p', '', d));
    box.appendChild(el('p', '', S[r.spf] || ''));
    if (!r.exists) box.appendChild(el('p', '', 'Uwaga: taka domena nie istnieje. Sprawdź, czy w adresie nie ma literówki.'));
    box.appendChild(el('p', 'mc-note', 'Wynik dotyczy dokładnie tej domeny. Oszust może też użyć adresu łudząco podobnego, dlatego w wiadomościach o płatnościach zawsze czytaj adres nadawcy litera po literze.'));
    out.appendChild(box);
  }
  function fail(msg) { out.textContent = ''; out.appendChild(el('p', 'mc-err', msg)); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = (input.value || '').trim();
    if (!q) { input.focus(); return; }
    btn.disabled = true; out.textContent = 'Sprawdzam…';
    fetch('/api/poczta?q=' + encodeURIComponent(q)).then(function (r) { return r.json().then(function (j) { return [r.status, j]; }); }).then(function (a) {
      if (a[1].error === 'format') fail('To nie wygląda na adres e-mail ani domenę. Wpisz na przykład: urzad@gmina.pl');
      else if (a[1].error) fail('Nie udało się teraz sprawdzić tej domeny. Spróbuj ponownie za chwilę.');
      else show(a[1]);
    }).catch(function () { fail('Nie udało się połączyć. Spróbuj ponownie za chwilę.'); }).then(function () { btn.disabled = false; });
  });
})();
