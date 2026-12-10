// Formularz „Sprawdź pocztę swojego urzędu”: pyta /api/poczta i pokazuje wynik prostym językiem (PL; EN, gdy <html lang="en">).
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
  var T = {
    partial: function (n) { return ' Ustawienie obejmuje jednak tylko ' + n + ' % wiadomości.'; },
    nx: 'Uwaga: taka domena nie istnieje. Sprawdź, czy w adresie nie ma literówki.',
    note: 'Wynik dotyczy dokładnie tej domeny. Oszust może też użyć adresu łudząco podobnego, dlatego w wiadomościach o płatnościach zawsze czytaj adres nadawcy litera po literze.',
    checking: 'Sprawdzam…', format: 'To nie wygląda na adres e-mail ani domenę. Wpisz na przykład: urzad@gmina.pl',
    err: 'Nie udało się teraz sprawdzić tej domeny. Spróbuj ponownie za chwilę.', conn: 'Nie udało się połączyć. Spróbuj ponownie za chwilę.'
  };
  if (document.documentElement.lang === 'en') {
    V = {
      chroni: ['ok', 'Good: a fake message from this domain should be stopped'],
      tylko_raporty: ['mid', 'Halfway: the protection is switched on in observation mode only'],
      brak: ['bad', 'No instruction: the domain does not say what to do with a fake message'],
      niepelne: ['mid', 'There is a record, but it is faulty or covers only part of the messages']
    };
    D = {
      reject: 'The domain tells recipients\' mailboxes to reject messages that only pretend to come from it.',
      quarantine: 'The domain tells recipients\' mailboxes to send to spam messages that only pretend to come from it.',
      none: 'A DMARC record exists, but with the “do nothing” setting (p=none). Reports go to whoever is named in the record (if anyone is), and a fake message is not stopped because of it.',
      brak: 'The domain has no DMARC record. The fate of a fake message is then decided by the recipient\'s mailbox alone.',
      wiele: 'The domain has more than one DMARC record, and in that case recipients\' mailboxes ignore all of them.',
      bledny: 'There is a DMARC record, but the setting cannot be read from it.'
    };
    S = {
      twardy: 'The list of servers allowed to send mail from this domain (SPF) is published and ends with a hard “reject the rest”.',
      miekki: 'The list of servers allowed to send mail from this domain (SPF) is published, with the soft ending “treat the rest with suspicion”.',
      neutralny: 'The list of servers (SPF) is published, but does not say what to do with messages from outside the list.',
      bez_all: 'The list of servers (SPF) is published, but does not say what to do with messages from outside the list.',
      przepuszcza: 'The SPF record allows sending from any server, so it restricts nothing.',
      wiele: 'The domain has more than one SPF record, which is an error: recipients\' mailboxes may ignore both.',
      brak: 'The domain has no list of servers allowed to send mail from it (SPF).'
    };
    T = {
      partial: function (n) { return ' However, the setting covers only ' + n + '% of messages.'; },
      nx: 'Note: this domain does not exist. Check the address for a typo.',
      note: 'The result concerns exactly this domain. A fraudster can also use a deceptively similar address, so in messages about payments always read the sender\'s address letter by letter.',
      checking: 'Checking…', format: 'This does not look like an e-mail address or a domain. Enter, for example: office@municipality.pl',
      err: 'The domain could not be checked right now. Try again in a moment.', conn: 'Could not connect. Try again in a moment.'
    };
  }
  // Wpis o markach (form data-slownik="marki"): to samo słownictwo co w tekście – „prosi”, „instrukcja”, „fałszywy e-mail”, nazwy ustawień.
  if (form.getAttribute('data-slownik') === 'marki') {
    if (document.documentElement.lang === 'en') {
      V.chroni = ['ok', 'The company asks mailboxes to stop fake emails that use this address'];
      V.tylko_raporty = ['mid', 'Monitor only: the company does not ask mailboxes to stop fake emails'];
      V.brak = ['mid', 'No instruction: the company does not tell mailboxes what to do with a fake email'];
      V.niepelne = ['mid', 'There is an instruction, but it is faulty or covers only some messages'];
      D.reject = 'Setting “reject”: the company asks mailboxes not to accept messages that use its address but cannot be confirmed as coming from it.';
      D.quarantine = 'Setting “to spam”: the company asks mailboxes to put in spam messages that use its address but cannot be confirmed as coming from it.';
      D.none = 'Setting “monitor only” (p=none): the company only asks for reports; what to do with a fake email is up to the mailbox.';
      D.brak = 'There is no instruction (DMARC). What to do with a fake email is up to the mailbox.';
      D.wiele = 'There is more than one instruction at once, and in that case mailboxes ignore all of them.';
      D.bledny = 'There is an instruction, but the setting cannot be read from it.';
      T.format = 'This does not look like an email address or a domain. Enter, for example: support@your-supplier.com';
    } else {
      V.chroni = ['ok', 'Firma prosi skrzynki o zatrzymywanie fałszywych e-maili z tym adresem'];
      V.tylko_raporty = ['mid', 'Tylko obserwuje: firma nie prosi o zatrzymywanie fałszywych e-maili'];
      V.brak = ['mid', 'Brak instrukcji: firma nie mówi skrzynkom, co zrobić z fałszywym e-mailem'];
      V.niepelne = ['mid', 'Instrukcja jest, ale błędna albo obejmuje tylko część wiadomości'];
      D.reject = 'Ustawienie „odrzucaj”: firma prosi skrzynki, żeby nie przyjmowały wiadomości, które mają jej adres, ale których nie da się potwierdzić.';
      D.quarantine = 'Ustawienie „do spamu”: firma prosi skrzynki, żeby odkładały do spamu wiadomości, które mają jej adres, ale których nie da się potwierdzić.';
      D.none = 'Ustawienie „tylko obserwuje” (p=none): firma prosi tylko o raporty, a co zrobić z fałszywym e-mailem, skrzynka decyduje sama.';
      D.brak = 'Nie ma instrukcji (DMARC). Co zrobić z fałszywym e-mailem, skrzynka decyduje sama.';
      D.wiele = 'Jest więcej niż jedna instrukcja naraz, a wtedy skrzynki pomijają wszystkie.';
      D.bledny = 'Instrukcja jest, ale nie da się z niej odczytać ustawienia.';
      T.format = 'To nie wygląda na adres e-mail ani domenę. Wpisz na przykład: bok@twoj-dostawca.pl';
    }
  }
  function show(r) {
    out.textContent = '';
    var v = V[r.verdict] || V.niepelne;
    var box = el('div', 'mc-res mc-' + v[0]);
    box.appendChild(el('p', 'mc-dom', r.domain));
    box.appendChild(el('p', 'mc-verdict', v[1]));
    var d = D[r.dmarc] || '';
    if (r.partial !== undefined) d += T.partial(r.partial);
    box.appendChild(el('p', '', d));
    box.appendChild(el('p', '', S[r.spf] || ''));
    if (!r.exists) box.appendChild(el('p', '', T.nx));
    box.appendChild(el('p', 'mc-note', T.note));
    out.appendChild(box);
  }
  function fail(msg) { out.textContent = ''; out.appendChild(el('p', 'mc-err', msg)); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = (input.value || '').trim();
    if (!q) { input.focus(); return; }
    btn.disabled = true; out.textContent = T.checking;
    fetch('/api/poczta?q=' + encodeURIComponent(q)).then(function (r) { return r.json().then(function (j) { return [r.status, j]; }); }).then(function (a) {
      if (a[1].error === 'format') fail(T.format);
      else if (a[1].error) fail(T.err);
      else show(a[1]);
    }).catch(function () { fail(T.conn); }).then(function () { btn.disabled = false; });
  });
})();
