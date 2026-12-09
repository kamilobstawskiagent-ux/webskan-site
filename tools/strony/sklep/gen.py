#!/usr/bin/env python3
"""Strona oferty „Audyt sklepu internetowego” – PODGLĄD (nie strona publiczna; nazwy, cen i strony głównej nie ruszamy
do decyzji Kamila). Liczby i obrazy bierze wprost z gotowego raportu przykładowego, żeby strona nie obiecywała
niczego, czego w raporcie nie ma.
Użycie: python3 -I tools/strony/sklep/gen.py <katalog raportu z wlasciciel.pdf/.txt i wykonawca.pdf> <nazwa katalogu podglądu>
Wynik: public/podglad/<nazwa>/index.html + wlasciciel.pdf, wykonawca.pdf, s1..s3.webp (strony raportu)."""
import os, re, sys, subprocess, shutil, html

SITE = os.path.expanduser('~/projects/site/public')
src, name = os.path.abspath(sys.argv[1]), sys.argv[2]
out = os.path.join(SITE, 'podglad', name); os.makedirs(out, exist_ok=True)
txt = open(os.path.join(src, 'wlasciciel.txt')).read().replace('\u00a0', ' ').replace('\u202f', ' ')   # twarde spacje z raportu → zwykłe (wzorce niżej)
e = html.escape

def pages(pdf):
    o = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    return int(re.search(r'Pages:\s+(\d+)', o).group(1))

def one(rx, what):
    m = re.search(rx, txt)
    if not m: raise SystemExit(f'w wlasciciel.txt nie znalazłem: {what}')
    return m

# ── liczby z raportu (każda z asercją; brak = stop, nie zgadujemy) ──
m = one(r'Sprawdziliśmy (\d+) rzeczy?, które sklep powinien pokazać klientowi: (\d+) (?:jest|są) w porządku, (\d+) warto uzupełnić', 'zdanie „Sprawdziliśmy N rzeczy”')
N_ALL, N_OK, N_FIX = map(int, m.groups())
m = one(r'Wszystkie zadania dla wykonawcy \(1–(\d+)\): ([\d ]+)–([\d ]+) zł, (\d+)–(\d+) godz\.', 'zdanie „Wszystkie zadania dla wykonawcy”')
N_TASKS, ZL_LO, ZL_HI, H_LO, H_HI = m.group(1), m.group(2).strip().replace(' ', '&nbsp;'), m.group(3).strip().replace(' ', '&nbsp;'), m.group(4), m.group(5)
m = one(r'(\d+)–(\d+) zł za godzinę', 'stawka godzinowa')
RATE = f'{m.group(1)}–{m.group(2)}'
date = one(r'AUDYT SKLEPU · ([\d.]+)', 'data raportu').group(1)
host = one(r'CZĘŚĆ DLA WŁAŚCICIELA\s+(\S+)', 'adres sklepu').group(1).lower()
P_OWNER, P_TECH = pages(os.path.join(src, 'wlasciciel.pdf')), pages(os.path.join(src, 'wykonawca.pdf'))
assert N_OK + N_FIX <= N_ALL and 1 <= int(N_TASKS) <= 30

def page_of(title):
    """numer strony sekcji ze spisu treści w pliku tekstowym: „str. N\\n<tytuł>”"""
    m = re.search(r'str\. (\d+)\n' + re.escape(title), txt)
    if not m: raise SystemExit(f'w spisie raportu nie ma sekcji: {title}')
    return int(m.group(1))
PG_LIST, PG_TASKS = page_of('Czy masz to, co sklep mieć powinien?'), page_of('Co zlecić i za ile?')

# ── pliki: PDF + trzy strony jako obrazy ──
for f in ('wlasciciel.pdf', 'wykonawca.pdf'): shutil.copy(os.path.join(src, f), os.path.join(out, f))
tmp = os.path.join(out, '.tmp'); os.makedirs(tmp, exist_ok=True)
shots = []
for i, pg in enumerate((1, PG_LIST, PG_TASKS), 1):
    base = os.path.join(tmp, f's{i}')
    subprocess.run(['pdftoppm', '-scale-to-x', '720', '-scale-to-y', '-1', '-f', str(pg), '-l', str(pg), '-png', '-singlefile', os.path.join(src, 'wlasciciel.pdf'), base], check=True)
    subprocess.run(['python3', '-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");im.save(sys.argv[2],"WEBP",quality=82);print(im.size[0],im.size[1])', base + '.png', os.path.join(out, f's{i}.webp')], check=True, capture_output=True)
    o = subprocess.run(['python3', '-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);print(im.size[0],im.size[1])', os.path.join(out, f's{i}.webp')], capture_output=True, text=True).stdout.split()
    shots.append((f's{i}.webp', o[0], o[1], pg))
shutil.rmtree(tmp)
mb = lambda f: ('%.1f' % (os.path.getsize(os.path.join(out, f)) / 1e6)).replace('.', ',')

PRICE = '249&nbsp;zł'   # propozycja robocza (cena dzisiejszego audytu pogłębionego); decyzja o cenie i nazwie należy do Kamila
LOGO = '<a class="logo" href="/"><svg viewBox="0 0 28 28" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="25" rx="6" fill="none" stroke="#E9B949" stroke-width="3"/><path d="M7 14h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg><span>web<b>skan</b></span></a>'
caps = ('1 · odpowiedź', f'{PG_LIST} · lista sklepu', f'{PG_TASKS} · zadania i koszt')
alts = ('Pierwsza strona raportu: trzy pytania i zadania do zlecenia najpierw', 'Strona raportu: lista rzeczy, które sklep powinien pokazać klientowi', 'Strona raportu: zadania dla wykonawcy z widełkami kosztu')
figs = ''.join(f'<figure><a href="wlasciciel.pdf"><img src="{f}" alt="{a}" width="{w}" height="{h}" loading="lazy"></a><figcaption>{c}</figcaption></figure>' for (f, w, h, _), c, a in zip(shots, caps, alts))

page = f'''<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Audyt sklepu internetowego – Webskan (podgląd)</title>
<meta name="description" content="Podgląd strony oferty audytu sklepu internetowego.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43">
<link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/v5.css">
<link rel="stylesheet" href="sklep.css">
</head>
<body id="top">
<div class="dark">
<header class="w top">
  {LOGO}
  <nav aria-label="Główne"><a href="#co">Co dostajesz</a><a class="h" href="#zakres">Co sprawdzamy</a><a href="#zamow">Zamów</a></nav>
</header>
<section class="w hero shophero">
  <div>
    <p class="eyebrow">Dla sklepów internetowych</p>
    <h1>Audyt sklepu internetowego</h1>
    <p class="lead">Przechodzimy Twój sklep tak jak klient, od strony głównej do kasy. Dostajesz listę: co poprawisz sam, co zlecić i&nbsp;ile to mniej więcej kosztuje.</p>
    <p class="prices"><strong>Raport dla Ciebie i&nbsp;osobny plik dla wykonawcy&nbsp;– <b>{PRICE}</b></strong><span class="acts"><a class="ord" href="#zamow">Zamów audyt</a><a class="go" href="wlasciciel.pdf">Zobacz przykładowy raport&nbsp;<i aria-hidden="true">→</i></a></span></p>
    <p class="facts"><span>raport do 24 h</span><span>bez haseł do sklepu</span><span>niczego nie kupujemy</span></p>
  </div>
  <div class="result" aria-label="Przykład z raportu sklepu pokazowego">
    <div class="bar"><strong>{e(host)}</strong><span>{e(date)}</span></div>
    <ul class="rows">
      <li><i class="st ok" aria-label="w porządku">✓</i><span>{N_OK} z {N_ALL} rzeczy, które sklep powinien pokazać klientowi, jest w&nbsp;porządku</span></li>
      <li><i class="st warn" aria-label="do uzupełnienia">!</i><span>{N_FIX} do uzupełnienia<small>Z gotowymi tekstami do wklejenia.</small></span></li>
      <li><i class="st bad" aria-label="do zlecenia">✕</i><span>{N_TASKS} zadań dla wykonawcy<small>Razem {ZL_LO}–{ZL_HI} zł netto, {H_LO}–{H_HI} godzin pracy.</small></span></li>
    </ul>
    <p class="cap">liczby z przykładowego raportu sklepu pokazowego</p>
  </div>
</section>
</div>

<section class="band" id="co"><div class="w get">
  <div class="pages" data-rv>{figs}</div>
  <div class="txt">
    <p class="kick">Co dostajesz</p>
    <h2>Dwa pliki: jeden dla Ciebie, drugi dla wykonawcy</h2>
    <p class="sub">W pliku dla Ciebie nie ma kodu ani żargonu. Plik dla wykonawcy ma te same zadania z tymi samymi numerami, ze szczegółami technicznymi.</p>
    <ul class="ticks">
      <li>Odpowiedź na pierwszej stronie: czy klient może kupić, czego brakuje, co najpilniejsze</li>
      <li>Zmiany, które zrobisz bez wykonawcy, z&nbsp;gotowymi tekstami do wklejenia</li>
      <li>Zadania do zlecenia z&nbsp;szacunkiem godzin i&nbsp;kosztu ({RATE}&nbsp;zł netto za godzinę)</li>
      <li>Ponowne sprawdzenie po poprawkach, do 60 dni od raportu</li>
    </ul>
    <div class="cta"><a class="btn deep" href="wlasciciel.pdf">Plik dla właściciela (PDF)</a><a class="btn line" href="wykonawca.pdf">Plik dla wykonawcy (PDF)</a></div>
    <p class="note">Plik dla właściciela ma {P_OWNER} stron ({mb('wlasciciel.pdf')}&nbsp;MB), plik dla wykonawcy {P_TECH}. Przykład to audyt naszego sklepu pokazowego {e(host)} z {e(date)}. Zbudowaliśmy go z usterkami, które najczęściej widzimy w&nbsp;polskich sklepach, więc każdy punkt możesz sprawdzić sam.</p>
  </div>
</div></section>

<section id="zakres"><div class="w">
  <h2>Co sprawdzamy</h2>
  <p class="sub">Opisujemy to, co widać w&nbsp;sklepie z&nbsp;zewnątrz. Niczego nie zmieniamy i&nbsp;nie składamy zamówienia.</p>
  <div class="scope">
    <article><p class="n">01</p><h3>Czy masz to, co sklep mieć powinien</h3><p>Ponad 30 rzeczy, które klient powinien znaleźć: dane sprzedawcy, zwroty, reklamacje, dostawa, płatności, ceny po obniżce, prywatność. Przy każdym braku piszemy, gdzie szukaliśmy.</p></article>
    <article><p class="n">02</p><h3>Zakup oczami klienta</h3><p>Karta produktu, koszyk i&nbsp;pierwszy ekran kasy na telefonie. Sprawdzamy, czy cena, dostawa i&nbsp;przycisk zakupu są tam, gdzie klient ich szuka.</p></article>
    <article><p class="n">03</p><h3>Google i&nbsp;asystenci AI</h3><p>Jak sklep przedstawia się w&nbsp;wynikach Google i&nbsp;czy asystent AI zapytany o&nbsp;Twój sklep podaje prawdziwe informacje o&nbsp;dostawie, zwrotach i&nbsp;kontakcie.</p></article>
    <article><p class="n">04</p><h3>Szybkość i&nbsp;bezpieczeństwo</h3><p>Stronę główną mierzymy na telefonie trzy razy i&nbsp;bierzemy wynik środkowy. Sprawdzamy aktualizacje, certyfikat i&nbsp;pliki, których nie powinno być widać z&nbsp;zewnątrz.</p></article>
    <article><p class="n">05</p><h3>Na tle konkurentów</h3><p>Jeśli podasz jeden albo dwa sklepy, przejdziemy je tak samo i&nbsp;pokażemy, co klient widzi u&nbsp;nich, a&nbsp;czego nie ma u&nbsp;Ciebie.</p></article>
    <article><p class="n">06</p><h3>Co zlecić i&nbsp;za ile</h3><p>Każde zadanie dla wykonawcy ma szacunek godzin i&nbsp;kosztu oraz gotową wiadomość do wysłania. Sami tych prac nie wykonujemy.</p></article>
  </div>
</div></section>

<section id="zamow"><div class="w">
  <h2>Zamów audyt sklepu</h2>
  <p class="lead">Bez konta i&nbsp;bez haseł do sklepu. Wystarczy adres i&nbsp;e-mail.</p>
  <div class="orderbox" data-rv>
  <form class="order" action="#zamow" method="get">
    <p class="previewnote">To podgląd strony. Zamówień jeszcze nie przyjmujemy.</p>
    <label>Adres sklepu<input type="text" name="url" inputmode="url" placeholder="twojsklep.pl" maxlength="500"></label>
    <label>Twój e-mail<input type="email" name="email" placeholder="ty@twojsklep.pl" maxlength="254"></label>
    <fieldset><legend>Sklepy do porównania (opcjonalnie, najwyżej dwa)</legend>
      <label>Pierwszy sklep<input type="text" name="c1" inputmode="url" placeholder="konkurent.pl" maxlength="500"></label>
      <label>Drugi sklep<input type="text" name="c2" inputmode="url" placeholder="innysklep.pl" maxlength="500"></label>
    </fieldset>
    <label class="consent"><input type="checkbox" name="fill"><span><b>Opcjonalnie:</b> zgadzam się, żeby Webskan wpisał w&nbsp;kasie mojego sklepu dane testowe („Test Webskan”) i&nbsp;doszedł do ostatniego ekranu przed złożeniem zamówienia. Zamówienia nie złożymy. W&nbsp;sklepie zostanie porzucony koszyk gościa. Bez tej zgody oglądamy tylko pierwszy ekran kasy.</span></label>
    <label class="consent"><input type="checkbox" name="consent"><span>Akceptuję <a href="/regulamin/">regulamin</a> i&nbsp;<a href="/prywatnosc/">politykę prywatności</a>. Jestem właścicielem sklepu albo działam w&nbsp;jego imieniu.</span></label>
    <button class="btn" type="submit" disabled>Przejdź do płatności</button>
    <p class="pay">Płatność kartą na stronie operatora Polar. Cena brutto.</p>
  </form>
  <div class="sum">
    <p class="k">Twoje zamówienie</p>
    <div class="v-a">
      <div class="shot"><img src="{shots[2][0]}" alt="" loading="lazy" width="{shots[2][1]}" height="{shots[2][2]}"><img src="{shots[0][0]}" alt="Pierwsza strona przykładowego raportu" loading="lazy" width="{shots[0][1]}" height="{shots[0][2]}"></div>
      <h3>Audyt sklepu internetowego</h3><p class="amt">{PRICE}<small>jednorazowo</small></p>
      <h4>W cenie</h4><ul class="inc"><li>Raport dla właściciela i&nbsp;plik dla wykonawcy (PDF)</li><li>Lista ponad 30 rzeczy, które sklep powinien pokazać klientowi</li><li>Zakup oczami klienta na telefonie</li><li>Google i&nbsp;asystenci AI</li><li>Porównanie z&nbsp;najwyżej dwoma sklepami</li><li>Ponowne sprawdzenie do 60 dni</li></ul>
      <h4>Co dalej</h4><ol class="steps"><li><b>Płacisz kartą</b><small>Bez zakładania konta.</small></li><li><b>Przechodzimy sklep</b><small>Raz, spokojnie, tak jak klient. Każdy raport przeglądamy przed wysyłką.</small></li><li><b>Dostajesz dwa pliki PDF e-mailem</b><small>Najpóźniej w&nbsp;24 godziny.</small></li><li><b>Po poprawkach odpisujesz na e-mail</b><small>Sprawdzamy jeszcze raz, do 60 dni od raportu.</small></li></ol>
    </div>
  </div>
  </div>
</div></section>

<section class="band" id="uczciwie"><div class="w">
  <h2>Uczciwie: co&nbsp;to jest, a&nbsp;co&nbsp;nie</h2>
  <div class="honest">
    <div class="yes" data-rv><h3>Robimy</h3><ul><li>Przechodzimy sklep z&nbsp;zewnątrz, raz, tak jak klient na telefonie.</li><li>Przy każdym braku piszemy, gdzie szukaliśmy, i&nbsp;podajemy przepis, z&nbsp;którego wynika dana informacja.</li><li>Szacujemy godziny i&nbsp;koszt zadań, żebyś wiedział, czego się spodziewać u&nbsp;wykonawcy.</li></ul></div>
    <div class="no" data-rv><h3>Nie robimy</h3><ul><li>To nie jest opinia prawna.</li><li>Nie logujemy się do sklepu, nie składamy zamówienia i&nbsp;nie zakładamy konta.</li><li>Nie wykonujemy napraw i&nbsp;nic na nich nie zarabiamy.</li><li>To audyt dla sklepów. Dla strony firmowej bez koszyka lepszy będzie audyt pogłębiony ze strony głównej.</li></ul></div>
  </div>
</div></section>

<footer><div class="w"><span>© 2026 Webskan</span><a href="/">Strona główna</a><a href="/regulamin/">Regulamin</a><a href="/prywatnosc/">Polityka prywatności</a><a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></div></footer>
<script src="/v5.js" defer></script>
</body>
</html>
'''
open(os.path.join(out, 'index.html'), 'w').write(page)
css = '''/* Podgląd strony oferty audytu sklepu – tylko to, czego nie ma w v5.css */
.shophero .eyebrow{font:500 12.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#E9B949;margin:0 0 14px}
.shophero .result .bar span{font:500 12px var(--mono);color:var(--mute)}
.scope{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:28px}
.scope article{background:#fff;border-radius:18px;padding:24px 24px 22px;box-shadow:var(--lift,0 1px 2px rgba(14,59,67,.06),0 8px 24px rgba(14,59,67,.07))}
.scope .n{display:inline-block;margin:0 0 12px;padding:3px 9px;border-radius:7px;background:var(--ochre,#E9B949);font:500 13px var(--mono);color:var(--brand,#0E3B43)}
.scope h3{margin:0 0 8px;font:700 20px/1.2 var(--disp);letter-spacing:-.01em;color:var(--ink)}
.scope p{margin:0;font-size:15.5px;line-height:1.5}
.previewnote{margin:0 0 16px;padding:10px 14px;border-radius:10px;background:#FCEBCF;color:#7A3E06;font-size:14.5px;font-weight:600}
form.order fieldset label{margin-top:10px}
.get>*{min-width:0}
.get .txt .note{margin-top:16px}
form.order .btn[disabled]{opacity:.55;cursor:not-allowed}
@media (max-width:900px){.scope{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:600px){.scope{grid-template-columns:1fr;gap:12px}.scope article{padding:20px}}
'''
open(os.path.join(out, 'sklep.css'), 'w').write(css)
print(f'ok: {out}/index.html · rzeczy {N_ALL} ({N_OK} ok, {N_FIX} do uzupełnienia) · zadań {N_TASKS}: {ZL_LO}–{ZL_HI} zł, {H_LO}–{H_HI} h · stron {P_OWNER}+{P_TECH} · sekcje str. {PG_LIST}, {PG_TASKS}')
