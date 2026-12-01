#!/usr/bin/env python3
# Podgląd strony głównej z nowym produktem „Tajemniczy klient” (1.12, prośba Kamila: zobaczyć stronę główną z produktem,
# bez płatności, i móc samemu wpisać adres). Bierze aktualne public/index.html i dokłada: sekcję #klient z formularzem,
# pozycję w menu, kartę w cenniku, dwa pytania w FAQ. Wynik: public/podglad/glowna-<token>/index.html (noindex).
# Użycie: python3 tools/preview-klient.py <katalog przykładowego spaceru> <kroki do pokazania, np. 1,3,6>
import json, os, re, shutil, sys, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src_dir = sys.argv[1]; show = [int(x) for x in sys.argv[2].split(',')]
tok_file = os.path.expanduser('~/.secrets/walk_preview_page.txt')
if not os.path.exists(tok_file):
    import secrets; open(tok_file, 'w').write(secrets.token_hex(4)); os.chmod(tok_file, 0o600)
tok = open(tok_file).read().strip()
key = open(os.path.expanduser('~/.secrets/walk_preview_key.txt')).read().strip()
slug = f'glowna-{tok}'; out = os.path.join(ROOT, 'public', 'podglad', slug); os.makedirs(out, exist_ok=True)
sample = os.path.join(out, 'przyklad'); os.makedirs(sample, exist_ok=True)
e = html.escape

# przykładowy raport: statyczna kopia sprawdzonego spaceru (index.html z walkreport.mjs --sample + zrzuty)
w = json.load(open(f'{src_dir}/walk.json')); v = json.load(open(f'{src_dir}/verified.json'))
for f in os.listdir(src_dir):
    if f.endswith('.jpg') or f == 'index.html': shutil.copy(f'{src_dir}/{f}', f'{sample}/{f}')
host = w['url'].split('/')[2].replace('www.', '')
steps = {s['n']: s for s in w['steps']}
obs = v['obstacles']
top = obs[0] if obs else None
flag_step = min(top['steps']) if top else None
if flag_step and flag_step not in show: show[0] = flag_step; show.sort()
HIT = ' class="hit"'
phones = ''.join(f'<figure{HIT if n == flag_step else ""}><img src="przyklad/{steps[n]["shot"]}" alt="Krok {n}: ekran telefonu" width="412" height="839" loading="lazy"><figcaption>krok {n}</figcaption></figure>' for n in show)
card = f'<div class="tk-card"><span>przeszkoda · krok {flag_step}</span><b>{e(top["title"])}</b><p><i>Co zmienić</i>{e(top["fix"])}</p></div>' if top else ''
nobs = len(obs)
obs_word = 'przeszkoda' if nobs == 1 else 'przeszkody' if 2 <= nobs <= 4 else 'przeszkód'

section = f'''
<section id="klient"><div class="w tk">
  <div class="txt">
    <p class="tk-k">Nowość · Tajemniczy klient</p>
    <h2>Zobacz, gdzie nowy klient gubi się na Twojej stronie</h2>
    <p class="sub">Nasz program wchodzi na Twoją stronę z telefonu jak ktoś, kto jest tu pierwszy raz, i próbuje kupić albo napisać. Dostajesz zdjęcie każdego kroku i krótką listę: co przeszkadzało i co zmienić.</p>
    <form class="tkform" action="/api/walk" method="post">
      <input type="hidden" name="k" value="{key}"><input type="hidden" name="back" value="/podglad/{slug}/">
      <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <label>Adres strony<input type="text" name="url" inputmode="url" placeholder="twojsklep.pl" required maxlength="500"></label>
      <label>Co ma zrobić klient?<select name="goal"><option value="shop">Kupić produkt (sklep)</option><option value="service">Zamówić usługę lub poprosić o wycenę</option><option value="contact">Skontaktować się z firmą</option></select></label>
      <button class="btn deep" type="submit">Wyślij tajemniczego klienta</button>
    </form>
    <p class="price"><b>99 zł</b>jednorazowo · raport po kilku minutach</p>
    <p class="tk-prev">Podgląd: teraz bez płatności. Niczego nie kupujemy i nie wysyłamy żadnego formularza.</p>
  </div>
  <div class="tk-show" data-rv>
    <div class="tk-phones">{phones}</div>
    {card}
    <p class="tk-cap">Prawdziwy wynik: {e(host)}, {len(w["steps"])} kroków, {nobs} {obs_word}. <a href="przyklad/">Zobacz cały raport</a></p>
  </div>
</div></section>
'''

css = '''<style>
/* PODGLĄD: sekcja „Tajemniczy klient” – po akceptacji przenieść do v5.css */
#klient{background:#F6F3EC}
.tk{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
.tk-k{font:500 13px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:#8A6A12;margin-bottom:10px}
.tkform{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
.tkform label{display:grid;gap:6px;font:600 14px var(--text);color:var(--mute)}
.tkform input[type=text],.tkform select{height:56px;border:2px solid var(--line);border-radius:10px;padding:0 14px;font:400 17px var(--text);background:#fff;color:var(--ink);width:100%}
.tkform input[type=text]:focus,.tkform select:focus{outline:3px solid var(--ochre);outline-offset:1px;border-color:var(--brand)}
.tkform .btn{grid-column:1/-1}
.tk-prev{margin-top:10px;font-size:14px;color:var(--mute)}
.tk-show{min-width:0}
.tk-phones{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:end}
.tk-phones figure{margin:0;position:relative;border:5px solid var(--brand);border-radius:22px;overflow:hidden;background:#fff;aspect-ratio:412/780;box-shadow:0 18px 40px -22px rgba(14,59,67,.5)}
.tk-phones figure.hit{border-color:var(--ochre)}
.tk-phones img{width:100%;height:100%;object-fit:cover;object-position:top}
.tk-phones figcaption{position:absolute;left:8px;bottom:8px;background:var(--brand);color:#fff;font:500 12px var(--mono);padding:4px 8px;border-radius:6px}
.tk-phones figure.hit figcaption{background:var(--ochre);color:var(--brand)}
.tk-card{background:#fff;border:1px solid #E3DED1;border-left:5px solid var(--ochre);border-radius:14px;padding:14px 16px;margin-top:16px}
.tk-card span{font:500 11px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.tk-card b{display:block;font:700 18px/1.25 var(--disp);margin:3px 0 6px}
.tk-card p{font-size:15px}.tk-card i{font:500 11px var(--mono);font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);margin-right:8px}
.tk-cap{font:500 13px var(--mono);color:var(--mute);margin-top:12px}
.plans.four{grid-template-columns:repeat(4,1fr)}
.plans.four .amt{white-space:nowrap;font-size:36px}.plans.four .amt small{font-size:13px}
.pv-bar{background:var(--ochre);color:var(--brand);font:500 13px var(--mono);text-align:center;padding:7px 12px}
@media (max-width:1100px){.plans.four{grid-template-columns:1fr 1fr}}
@media (max-width:900px){.tk{grid-template-columns:1fr;gap:34px}}
@media (max-width:640px){.tkform{grid-template-columns:1fr}.plans.four{grid-template-columns:1fr}.tk-phones{gap:8px}.tk-phones figure{border-width:4px;border-radius:16px}}
</style>'''

s = open(os.path.join(ROOT, 'public', 'index.html')).read()
def rep(a, b, count=1):
    global s
    assert a in s, a[:60]
    s = s.replace(a, b, count)
rep('<link rel="canonical" href="https://webskan.com/">', '<meta name="robots" content="noindex,nofollow">')
rep('<link rel="stylesheet" href="/v5.css">', '<link rel="stylesheet" href="/v5.css">\n' + css)
rep('<body id="top">', '<body id="top">\n<div class="pv-bar">Podgląd roboczy strony głównej · nowy produkt: Tajemniczy klient</div>')
rep('<a class="h" href="#co">Co sprawdzamy</a>', '<a href="#klient">Tajemniczy klient</a><a class="h" href="#co">Co sprawdzamy</a>')
rep('Audyt z planem napraw: <b>249&nbsp;zł</b> ·', 'Tajemniczy klient: <b>99&nbsp;zł</b> · Audyt z planem napraw: <b>249&nbsp;zł</b> ·')
rep('</section>\n</div>\n\n<section id="pomiary">', '</section>\n</div>\n' + section + '\n<section class="band" id="pomiary">')
rep('<h2>Skan, audyt czy monitor?</h2>\n  <div class="plans">', '<h2>Skan, tajemniczy klient, audyt czy monitor?</h2>\n  <div class="plans four">')
plan = '''    <div class="plan" data-rv><h3>Tajemniczy klient</h3><p class="who">Jedno przejście strony oczami nowego klienta.</p><p class="amt">99 zł<small>jednorazowo</small></p>
      <ul class="feat"><li>Jedna droga: zakup, zamówienie albo kontakt</li><li>Zrzut ekranu każdego kroku na telefonie</li><li>Lista przeszkód i co zmienić</li><li>Raport online po kilku minutach</li><li class="no">Bezpieczeństwo, szybkość, linki, Google</li><li class="no">Plan napraw z gotowym kodem</li></ul>
      <a class="btn line" href="#klient">Wyślij klienta</a></div>
'''
rep('    <div class="plan hot" data-tag="Pełna diagnoza" data-rv>', plan + '    <div class="plan hot" data-tag="Pełna diagnoza" data-rv>')
faq = '''    <details><summary>Czym tajemniczy klient różni się od audytu?</summary><p>Audyt mierzy całą witrynę: bezpieczeństwo, szybkość, linki, widoczność w Google. Tajemniczy klient robi jedną rzecz: przechodzi drogę do zakupu albo kontaktu i pokazuje na zrzutach, co na niej przeszkadza.</p></details>
    <details><summary>Czy tajemniczy klient to człowiek?</summary><p>Nie. Stronę przechodzi program z modelem AI, a drugi model sprawdza każdą uwagę na zrzutach ekranu, zanim trafi do raportu. Dlatego raport jest gotowy po kilku minutach. To ocena jednego przejścia, a nie pomiar sprzedaży.</p></details>
'''
rep('  <div class="faq">\n', '  <div class="faq">\n' + faq)
# po dodaniu sekcji na jasnym tle sekcje „band” muszą się dalej przeplatać: pomiary=band (wyżej), #co zostaje jasne
open(os.path.join(out, 'index.html'), 'w').write(s)
print(f'/podglad/{slug}/')
