# Podgląd dla Kamila (4.12 22:18: „kilka pomysłów na wyróżnienie badań, może liczniki profesjonalne, skoro mamy w procentach wszystko”).
# Pięć wariantów kafla badań na prawdziwych danych z list (tools/strony/lista/gen.py). Tylko podgląd /podglad/…, noindex, strona główna bez zmian.
# Użycie: python3 tools/strony/liczniki/gen.py <katalog w public/podglad/>
import re, os, sys, html
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'lista', 'gen.py')).read()
ns = {}
exec(src[src.index('PL=['):src.index('def card')], ns)   # same słowniki PL/EN, bez uruchamiania generatora list
PL = ns['PL']
e = html.escape
nb = lambda x: e(x).replace(' ', '&nbsp;')
tx = lambda x: re.sub(r'(\d) (?=[a-ząćęłńóśźż])', r'\1&nbsp;', re.sub(r'(?<![^\s(])([aiouwzAIOUWZ]) ', r'\1&nbsp;', e(x))).replace('e-mail', '<span class="nw">e-mail</span>')
num = lambda r: int(re.match(r'\d+', r['v']).group())

def tail(r):
    return (f'<span class="rc-t">{tx(r["t"])}</span>'
            f'<span class="rc-m"><span>próba: {nb(r.get("hn", r["n"]))}</span><span>pomiar: {nb(r.get("hdate", r["date"]))}</span></span>'
            f'<span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span>')

def cn(p, cls='rc-n'):
    return f'<b class="{cls} cn" data-n="{p}">{p}&nbsp;%</b>'

def ring(p, r=50, sw=12, size=120):
    c = size / 2
    return (f'<svg viewBox="0 0 {size} {size}" aria-hidden="true"><circle class="tr" cx="{c}" cy="{c}" r="{r}" stroke-width="{sw}"/>'
            f'<circle class="fl" cx="{c}" cy="{c}" r="{r}" stroke-width="{sw}" pathLength="100" transform="rotate(-90 {c} {c})"/></svg>')

def tileA(r):
    p = num(r)
    return (f'<li><a class="rc" href="{r["u"]}" draggable="false"><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gA" data-g style="--p:{p}">{ring(p)}{cn(p)}</span>'
            f'<span class="rc-c">{tx(r["c"])}</span>{tail(r)}</a></li>')

def tileB(r):
    p = num(r)
    ticks = ''.join(f'<line class="tk" x1="100" y1="12" x2="100" y2="{18 if a % 90 == 0 else 16}" transform="rotate({a} 100 100)"/>' for a in (-90, -45, 0, 45, 90))
    svg = (f'<svg viewBox="0 0 200 122" aria-hidden="true">{ticks}'
           '<path class="tr" d="M30 100A70 70 0 0 1 170 100" stroke-width="14"/>'
           '<path class="fl" d="M30 100A70 70 0 0 1 170 100" stroke-width="14" pathLength="100"/>'
           '<g class="nd"><path d="M100 42 96.5 100h7z"/></g><circle class="hub" cx="100" cy="100" r="8"/><circle class="hub2" cx="100" cy="100" r="3"/>'
           '<text x="30" y="120" text-anchor="middle">0</text><text x="170" y="120" text-anchor="middle">100</text></svg>')
    return (f'<li><a class="rc" href="{r["u"]}" draggable="false"><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gB" data-g style="--p:{p}">{svg}{cn(p)}</span>'
            f'<span class="rc-c">{tx(r["c"])}</span>{tail(r)}</a></li>')

def tileC(r):
    p = num(r)
    return (f'<li><a class="rc" href="{r["u"]}" draggable="false"><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gC" data-g style="--p:{p}">{cn(p)}<span class="bar" aria-hidden="true"><i></i></span>'
            f'<span class="sc" aria-hidden="true"><span>0</span><span>50</span><span>100&nbsp;%</span></span></span>'
            f'<span class="rc-c">{tx(r["c"])}</span>{tail(r)}</a></li>')

def tileD(r):
    p = num(r)
    col = ''.join(f'<i>{d}</i>' for d in range(10))
    cells = ''.join(f'<span class="od" style="--d:{d};--i:{i}"><span class="col">{col}</span></span>' for i, d in enumerate(str(p)))
    return (f'<li><a class="rc" href="{r["u"]}" draggable="false"><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gD" data-g role="img" aria-label="{p} %">{cells}<span class="pc" aria-hidden="true">%</span></span>'
            f'<span class="rc-c">{tx(r["c"])}</span>{tail(r)}</a></li>')

def car(tile):
    return ('<div class="rcar"><ul class="rcar-track" tabindex="0" aria-label="Badania Webskan">\n' + '\n'.join(tile(r) for r in PL) + '\n</ul>'
            '<div class="rcar-nav" hidden><div class="rcar-dots" aria-hidden="true"></div><div class="rcar-btns">'
            '<button type="button" class="rcar-b" data-d="-1" aria-label="Poprzednie badanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
            '<button type="button" class="rcar-b" data-d="1" aria-label="Następne badanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div></div>')

def feature():
    r = PL[0]; p = num(r)
    rows = ''.join(
        f'<li><a class="ml" href="{x["u"]}" data-g style="--p:{num(x)}">{cn(num(x), "ml-n")}'
        f'<span class="ml-b"><span class="ml-t">{tx(x["t"])}</span><span class="bar" aria-hidden="true"><i></i></span></span>'
        f'<i class="ml-go" aria-hidden="true">→</i></a></li>' for x in PL[1:])
    return ('<div class="fx">'
            f'<a class="ft" href="{r["u"]}"><span class="ft-k">Najnowsze badanie · {e(r["topic"])}</span>'
            f'<span class="ft-g" data-g style="--p:{p}">{ring(p, 84, 18, 200)}{cn(p, "ft-n")}</span>'
            f'<span class="ft-c">{tx(r["c"])}</span><span class="ft-t">{tx(r["t"])}</span>'
            f'<span class="ft-m"><span>próba: {nb(r["n"])}</span><span>pomiar: {nb(r["date"])}</span></span>'
            f'<span class="ft-go">Czytaj badanie<i aria-hidden="true">→</i></span></a>'
            f'<ul class="mlist">{rows}</ul></div>')

VAR = (
 ('A', 'Pierścień', 'Wynik w środku pierścienia, który wypełnia się, gdy kafel pojawia się na ekranie. Najspokojniejszy z „zegarowych”.', car(tileA)),
 ('B', 'Zegar ze wskazówką', 'Półokrągły licznik ze skalą 0–100 i wskazówką, która dojeżdża do wyniku. Najbardziej „licznikowy”.', car(tileB)),
 ('C', 'Liczba i pasek ze skalą', 'Duża liczba jak dziś, pod nią pasek ze skalą. Najmniejsza zmiana, najwięcej miejsca na tekst.', car(tileC)),
 ('D', 'Licznik bębenkowy', 'Cyfry przewijają się jak w liczniku i zatrzymują na wyniku. Bez wykresu, sama liczba, ale z ruchem.', car(tileD)),
 ('E', 'Najnowsze badanie na ciemnym tle i lista z paskami', 'Zamiast karuzeli: najnowsze badanie duże, z pierścieniem, a pozostałe widać od razu obok, każde ze swoim paskiem.', feature()),
)

CSS = '''
.pv-top{padding-block:40px 8px}.pv-top h1{font-size:clamp(28px,4vw,40px)}.pv-top p{margin-top:12px;max-width:680px;color:var(--mute);font-size:18px}
.pv{padding-block:44px}.pv+.pv{border-top:1px solid #E1E7E6}
.pv-h{display:flex;gap:14px;align-items:baseline}.pv-h b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--brand);color:#fff;font:800 19px/1 var(--disp);align-self:center}
.pv-h h2{font-size:clamp(24px,3vw,32px)}.pv-d{text-wrap:pretty;margin-top:10px;max-width:680px;color:var(--mute);font-size:17px}
.pv .rcar{margin-top:26px}.rc{box-shadow:var(--lift)}
.cn{font-variant-numeric:tabular-nums}
.tr{fill:none;stroke:#D6E6E4}.fl{fill:none;stroke:var(--brand2);stroke-linecap:round;stroke-dasharray:var(--p) 100;transition:stroke-dasharray 1.3s cubic-bezier(.2,.7,.2,1),stroke-opacity .2s}
.wait .fl{stroke-dasharray:0 100;stroke-opacity:0}
.bar{display:block;height:12px;border-radius:6px;background:#D6E6E4;overflow:hidden}.bar i{display:block;height:100%;width:calc(var(--p)*1%);border-radius:6px;background:var(--brand2);transition:width 1.3s cubic-bezier(.2,.7,.2,1)}
.wait .bar i,.wait.bar i{width:0}
/* A */
.gA{position:relative;display:grid;place-items:center;width:148px;height:148px;margin-top:14px}.gA svg{position:absolute;inset:0;width:100%;height:100%}
.gA .rc-n{position:relative;margin:0;font-size:38px}
/* B */
.gB{display:flex;flex-direction:column;align-items:center;margin-top:12px}.gB svg{width:min(100%,232px);height:auto;overflow:visible}
.gB .tk{stroke:#9DB3B1;stroke-width:1.5}.gB text{font:500 11px var(--mono);fill:var(--mute)}
.gB .nd{transform-box:view-box;transform-origin:100px 100px;transform:rotate(calc(var(--p)*1.8deg - 90deg));transition:transform 1.5s cubic-bezier(.3,1.25,.4,1)}
.gB .nd path{fill:var(--brand)}.gB .hub{fill:var(--brand)}.gB .hub2{fill:var(--ochre)}
.gB.wait .nd{transform:rotate(-90deg)}
.gB .rc-n{margin-top:6px}
/* C */
.gC{display:block;margin-top:12px}.gC .rc-n{display:block;margin:0 0 14px}
.gC .sc{display:flex;justify-content:space-between;margin-top:6px;font:500 11.5px var(--mono);color:var(--mute)}
/* D */
.gD{display:flex;align-items:center;gap:6px;margin-top:14px;font:800 46px/1 var(--disp);color:#fff}
.gD .od{position:relative;display:block;width:.86em;height:1.34em;border-radius:10px;background:var(--brand);overflow:hidden;box-shadow:inset 0 10px 12px -8px rgba(0,0,0,.45),inset 0 -10px 12px -8px rgba(0,0,0,.45)}
.gD .od::after{content:"";position:absolute;inset:50% 0 auto;height:1px;background:rgba(255,255,255,.14)}
.gD .col{display:block;transform:translateY(calc(var(--d)*-1.34em));transition:transform 1.5s cubic-bezier(.2,.8,.2,1);transition-delay:calc(var(--i)*.18s)}
.gD .col i{display:block;height:1.34em;line-height:1.34em;text-align:center;font-style:normal}
.gD.wait .col{transform:none}
.gD .pc{margin-left:6px;color:var(--brand2);font-size:40px}
/* E */
.fx{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);gap:20px;margin-top:26px}
.ft{display:flex;flex-direction:column;padding:28px 30px 26px;border-radius:18px;background:var(--brand);color:#fff;text-decoration:none;box-shadow:0 26px 50px -34px rgba(14,59,67,.8)}
.ft-k{font:500 13px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#B9D3D0}
.ft-g{position:relative;display:grid;place-items:center;width:216px;height:216px;margin-top:18px}.ft-g svg{position:absolute;inset:0;width:100%;height:100%}
.ft-g .tr{stroke:rgba(255,255,255,.14)}.ft-g .fl{stroke:var(--ochre)}
.ft-n{position:relative;font:800 58px/1 var(--disp);letter-spacing:-.03em;color:#fff;white-space:nowrap}
.ft-c{text-wrap:balance;margin-top:18px;font-size:18px;line-height:1.45;color:#DCE9E7;max-width:440px}
.ft-t{margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,.16);font:700 23px/1.22 var(--disp)}
.ft-m{display:flex;flex-wrap:wrap;gap:2px 14px;margin-top:10px;margin-bottom:20px;font:400 12.5px/1.6 var(--mono);color:#B9D3D0}
.ft-go{margin-top:auto;font:700 17px var(--disp);color:var(--ochre)}.ft-go i,.ml-go{font-style:normal;margin-left:6px}
.mlist{list-style:none;margin:0;padding:6px 26px;display:flex;flex-direction:column;background:var(--paper);border-radius:18px;box-shadow:var(--lift)}
.mlist li{flex:1;display:flex}.mlist li+li{border-top:1px solid #E8EDEC}
.ml{flex:1;display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:6px 16px;align-items:center;padding:16px 0;color:var(--ink);text-decoration:none}
.ml-n{font:800 32px/1 var(--disp);letter-spacing:-.03em;color:var(--brand2);white-space:nowrap}
.ml-b{display:flex;flex-direction:column;gap:9px;min-width:0}.ml-t{font:700 16.5px/1.25 var(--disp)}.ml .bar{height:8px}
.ml-go{color:var(--brand2);font:700 18px var(--disp)}
@media (hover:hover){.ft:hover .ft-go,.ml:hover .ml-t{text-decoration:underline;text-underline-offset:3px}}
.ft:focus-visible,.ml:focus-visible{outline:3px solid var(--ochre);outline-offset:3px;border-radius:8px}
@media (max-width:900px){.fx{grid-template-columns:1fr}}
@media (max-width:600px){.ft{padding:24px 22px 22px}.ft-g{width:188px;height:188px}.ft-n{font-size:50px}.mlist{padding:4px 20px}.ml{grid-template-columns:78px minmax(0,1fr);}.ml-go{display:none}.ml-n{font-size:28px}}
@media (prefers-reduced-motion:reduce){.fl,.bar i,.gB .nd,.gD .col{transition:none}}
'''

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
body = ''.join(f'<section class="pv" id="{k.lower()}"><div class="w"><div class="pv-h"><b>{k}</b><h2>{e(h)}</h2></div><p class="pv-d">{e(d)}</p>\n{c}\n</div></section>\n' for k, h, d, c in VAR)
page = f'''<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Liczniki w kaflach badań – propozycje</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43">
<link rel="stylesheet" href="/v5.css"><style>{CSS}</style></head><body>
<div class="pv-top"><div class="w"><h1>Liczniki w kaflach badań</h1>
<p>Pięć propozycji na prawdziwych danych z sześciu badań. Liczniki ruszają, gdy kafel pojawi się na ekranie; po odświeżeniu strony ruszają od nowa. Roboczy podgląd, strona główna jest bez zmian.</p></div></div>
{body}<script src="/karuzela.js" defer></script><script src="liczniki.js" defer></script>
</body></html>'''
open(os.path.join(out, 'index.html'), 'w').write(page)
open(os.path.join(out, 'liczniki.js'), 'w').write(open(os.path.join(HERE, 'liczniki.js')).read())
print('ok', out)
