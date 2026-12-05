# Runda 4 podglądu dla Kamila (5.12 08:27: „jeszcze nie to… brandowy znacznik typu zeskanowane przez Webskan.
# Tarcze bardzo mi się podobają, ale pasują bardziej do prędkości niż do procentów – wszystko musi się zgadzać”).
# Pomysł: licznik zbudowany z logo (ramka + linia skanu), pełny obwód = cała próba, 1 kreska = 1 %.
# Tylko podgląd /podglad/…, noindex.  Użycie: python3 tools/strony/liczniki/gen4.py <katalog w public/podglad/>
import re, os, sys, html, math
HERE = os.path.dirname(os.path.abspath(__file__))
g2 = open(os.path.join(HERE, 'gen2.py')).read()
ns = {'__file__': os.path.join(HERE, 'gen2.py')}
exec(g2[:g2.index('# ---------- F: mozaika')], ns)
PL, e, nb, tx, num, cn, mix = (ns[k] for k in ('PL', 'e', 'nb', 'tx', 'num', 'cn', 'mix'))
car_src = g2[g2.index('def car(tile):'):g2.index('def dark():')]
exec(car_src, ns)
car = ns['car']

# Czasownik w znaczniku musi się zgadzać z tym, co zrobiliśmy: rejestr luk przeliczyliśmy, nie skanowaliśmy.
VERB = {'/badania/#rejestr': 'Policzone'}
verb = lambda r: VERB.get(r['u'], 'Zeskanowane')
samp = lambda r: r.get('hn', r['n'])
date = lambda r: r.get('hdate', r['date'])

LOGO = ('<svg class="lg" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0E3B43"/>'
        '<rect x="14" y="14" width="36" height="36" rx="9" fill="none" stroke="#E9B949" stroke-width="5"/>'
        '<path d="M23 32h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>')

def mark(r, cls=''):
    """Znacznik marki: logo + czasownik + próba i dzień pomiaru."""
    return (f'<span class="zs {cls}">{LOGO}<span class="zs-b"><b>{verb(r)} przez Webskan</b>'
            f'<i>{nb(samp(r))} · {nb(date(r))}</i></span></span>')

# ---------- M: logo jako miarka ----------
def meter(p):
    """Logo w powiększeniu: ramka = cała próba, linia skanu stoi na poziomie wyniku."""
    lo, h = 101.5, 75.0
    y = lo - h * p / 100
    return (f'<svg class="mt" viewBox="0 0 128 128" style="--d:{h * p / 100:.2f}px" aria-hidden="true">'
            '<defs><clipPath id="mtc"><rect x="26.5" y="26.5" width="75" height="75" rx="13.5"/></clipPath><linearGradient id="mtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A9D97"/><stop offset="1" stop-color="#13696B"/></linearGradient></defs>'
            '<rect width="128" height="128" rx="28" fill="#0E3B43"/>'
            f'<g clip-path="url(#mtc)"><rect class="mt-f" x="26.5" y="{y:.2f}" width="75" height="{h * p / 100:.2f}" fill="url(#mtg)"/></g>'
            + ''.join(f'<path d="M{97 - w} {lo - h * q / 100:.1f}h{w}" stroke="#fff" stroke-opacity=".38" stroke-width="1.6"/>' for q, w in ((25, 6), (50, 10), (75, 6)))
            + '<rect x="22" y="22" width="84" height="84" rx="18" fill="none" stroke="#E9B949" stroke-width="9"/>'
            f'<path class="mt-l" d="M37 {y:.2f}h54" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>')

def tileM(r):
    p = num(r)
    return (f'<li><a class="rc gM" href="{r["u"]}" draggable="false" data-g><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gM-g">{meter(p)}{cn(p, "gM-n")}</span>'
            f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
            f'{mark(r)}<span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span></a></li>')

# ---------- N: tarcza w kształcie logo ----------
def squircle(p, S=200, pad=10, R=46, ln=13, n=100):
    """100 kresek po obwodzie ramki z logo, od środka górnej krawędzi zgodnie z zegarem. 1 kreska = 1 %."""
    a = S - 2 * pad - 2 * R
    q = math.pi * R / 2
    lo, hi = pad, S - pad
    segs = [('L', (S / 2, lo), (1, 0), (0, -1), a / 2), ('A', (hi - R, lo + R), -90, None, q),
            ('L', (hi, lo + R), (0, 1), (1, 0), a), ('A', (hi - R, hi - R), 0, None, q),
            ('L', (hi - R, hi), (-1, 0), (0, 1), a), ('A', (lo + R, hi - R), 90, None, q),
            ('L', (lo, hi - R), (0, -1), (-1, 0), a), ('A', (lo + R, lo + R), 180, None, q),
            ('L', (lo + R, lo), (1, 0), (0, -1), a / 2)]
    P = 4 * a + 4 * q
    out = []
    for i in range(n):
        s = (i + .5) * P / n
        for kind, o, d, nrm, L in segs:
            if s <= L + 1e-9:
                break
            s -= L
        if kind == 'L':
            x, y, nx, ny = o[0] + d[0] * s, o[1] + d[1] * s, nrm[0], nrm[1]
        else:
            th = math.radians(d + 90 * s / L)
            nx, ny = math.cos(th), math.sin(th)
            x, y = o[0] + R * nx, o[1] + R * ny
        on = i < p
        st = f' style="--c:{mix("#58CFC2", "#E9B949", i / max(1, p - 1))};--i:{i}"' if on else ''
        out.append(f'<line class="sk{" on" if on else ""}" x1="{x:.1f}" y1="{y:.1f}" x2="{x - nx * ln:.1f}" y2="{y - ny * ln:.1f}"{st}/>')
    return f'<svg class="sq" viewBox="0 0 {S} {S}" aria-hidden="true">{"".join(out)}</svg>'

def tileN(r):
    p = num(r)
    return (f'<li><a class="rc gN" href="{r["u"]}" draggable="false" data-g><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gN-g">{squircle(p)}<span class="gN-c">{cn(p, "gN-n")}<i class="gN-l" aria-hidden="true"></i></span></span>'
            f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
            f'{mark(r, "dk")}<span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span></a></li>')

# ---------- O: pieczęć ----------
def seal(r, i, small=False):
    p = num(r)
    c, n = 100, 100
    tk = []
    for k in range(n):
        a = math.radians((k + .5) * 360 / n - 90)
        on = k < p
        tk.append(f'<line class="pk{" on" if on else ""}" x1="{c + 59 * math.cos(a):.1f}" y1="{c + 59 * math.sin(a):.1f}" '
                  f'x2="{c + 70 * math.cos(a):.1f}" y2="{c + 70 * math.sin(a):.1f}"{f" style=\"--i:{k}\"" if on else ""}/>')
    txt = f'{verb(r)} przez Webskan · {samp(r)} · {date(r)} ·'.upper()
    return (f'<svg class="pz" viewBox="0 0 200 200" role="img" aria-label="{e(verb(r))} przez Webskan, {e(samp(r))}, {e(date(r))}">'
            f'<defs><path id="pzp{i}" d="M100 17a83 83 0 1 1-.01 0"/></defs>'
            '<circle cx="100" cy="100" r="97" class="pz-o"/><circle cx="100" cy="100" r="75.5" class="pz-i"/>'
            f'<text class="pz-t"><textPath href="#pzp{i}" textLength="514" lengthAdjust="spacing">{e(txt)}</textPath></text>'
            f'{"".join(tk)}</svg>')

def tileO(i, r):
    p = num(r)
    return (f'<li><a class="rc gO" href="{r["u"]}" draggable="false" data-g><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gO-g">{seal(r, i)}{cn(p, "gO-n")}</span>'
            f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
            f'<span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span></a></li>')

def carO():
    it = iter(enumerate(PL))
    return car(lambda r: tileO(*next(it)))

def marks():
    a, b = PL[3], PL[5]
    return ('<div class="zz"><div class="zz-c">' + mark(a) + '<span class="zz-n">na jasnym tle</span></div>'
            '<div class="zz-c zz-d">' + mark(a, 'dk') + '<span class="zz-n">na ciemnym tle i na obrazkach do wpisów</span></div>'
            '<div class="zz-c">' + mark(b) + '<span class="zz-n">badanie z rejestru: „policzone”, bo tu niczego nie skanowaliśmy</span></div>'
            '<div class="zz-c zz-s"><span class="gO-g">' + seal(a, 90) + cn(num(a), 'gO-n') + '</span>' + '<span class="zz-n">jako pieczęć (wariant O)</span></div></div>')

VAR = (
 ('Z', 'Znacznik „Zeskanowane przez Webskan”', 'Nasze logo to ramka i linia skanu. Znacznik łączy je z podpisem, wielkością próby i dniem pomiaru, czyli mówi od razu, kto to zmierzył, na ilu stronach i kiedy. Ten sam znaczek może stać w kaflu, pod wykresem, na obrazku do wpisu i na LinkedIn.', marks()),
 ('M', 'Logo jako miarka', 'Ramka z logo to cała próba, czyli 100 %. Linia skanu zatrzymuje się na poziomie wyniku, a pod nią ramka jest wypełniona. Żadnej wskazówki i żadnej prędkości: widać po prostu, jaka część całości.', car(tileM)),
 ('N', 'Tarcza w kształcie logo', 'Tarcza zostaje, ale znaczy udział: 100 kresek biegnie dookoła ramki z logo, jedna kreska to 1 % sprawdzonych stron. Zapalają się po kolei, jakby skan obchodził ramkę, i stają na wyniku. Pełny obwód to wszystkie strony.', '<div class="dk4">' + car(tileN) + '</div>'),
 ('O', 'Pieczęć', 'Okrągła pieczęć: na obwodzie podpis, próba i data, w środku wynik i 100 kresek (jedna to 1 %). Znacznik i licznik są tu jednym elementem.', carO()),
)

CSS = '''
.pv-top{padding-block:40px 8px}.pv-top h1{font-size:clamp(28px,4vw,40px)}.pv-top p{margin-top:12px;max-width:680px;color:var(--mute);font-size:18px}
.pv{padding-block:48px}.pv+.pv{border-top:1px solid #E1E7E6}
.pv-h{display:flex;gap:14px;align-items:baseline}.pv-h b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--brand);color:#fff;font:800 19px/1 var(--disp);align-self:center}
.pv-h h2{font-size:clamp(24px,3vw,32px)}.pv-d{text-wrap:pretty;margin-top:10px;max-width:720px;color:var(--mute);font-size:17px}
.cn{font-variant-numeric:tabular-nums;white-space:nowrap}.cn .pc{font-size:.5em;margin-left:.08em;letter-spacing:0}
.rc:focus-visible{outline:3px solid var(--ochre);outline-offset:3px}

/* znacznik */
.zs{display:inline-flex;align-items:center;gap:10px;max-width:100%;color:var(--brand)}
.zs .lg{flex:none;width:34px;height:34px}
.zs-b{display:flex;flex-direction:column;gap:3px;min-width:0}
.zs-b b{font:600 11.5px/1.15 var(--mono);letter-spacing:.07em;text-transform:uppercase}
.zs-b i{font:400 12.5px/1.2 var(--mono);font-style:normal;color:var(--mute)}
.zs.dk{color:#fff}.zs.dk .zs-b i{color:#A9C6C2}.zs.dk .lg rect:first-child{fill:#092B31}
.rc .zs{margin-top:auto;padding-top:16px}.rc .zs+.rc-go{margin-top:16px}.gO .rc-go{padding-top:14px}
.zz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:28px}
.zz-c{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:16px;min-height:150px;padding:26px 28px;border-radius:24px;background:#fff;box-shadow:var(--lift)}
.zz-d{background:radial-gradient(110% 100% at 100% 0,#1B7F7C 0,rgba(27,127,124,0) 60%),var(--brand)}
.zz-n{font-size:14.5px;line-height:1.4;color:var(--mute)}.zz-d .zz-n{color:#B9D3D0}
@media (max-width:700px){.zz{grid-template-columns:minmax(0,1fr)}.zz-c{padding:22px 20px}}

/* M logo jako miarka */
.rc.gM,.rc.gO{border-top:0;border-radius:24px;padding:24px 26px 22px;box-shadow:var(--lift)}
.gM-g{display:flex;align-items:center;gap:18px;margin-top:14px}
.mt{flex:none;width:122px;height:122px}
.mt-l{transition:transform 1.5s cubic-bezier(.2,.7,.2,1)}
.mt-f{transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.5s cubic-bezier(.2,.7,.2,1)}
.wait .mt-l{transform:translateY(var(--d))}.wait .mt-f{transform:scaleY(0)}
.gM-n{font:800 clamp(58px,5.4vw,68px)/.9 var(--disp);letter-spacing:-.05em;color:var(--brand)}.gM-n .pc{color:var(--brand2)}
.gM .rc-c,.gO .rc-c{margin-top:16px}

/* N tarcza w kształcie logo */
.dk4{margin-top:28px;padding:34px 34px 28px;border-radius:30px;background:radial-gradient(60% 80% at 8% 0,rgba(40,160,150,.45) 0,rgba(40,160,150,0) 70%),radial-gradient(50% 70% at 100% 100%,rgba(233,185,73,.18) 0,rgba(233,185,73,0) 70%),#092B31}
.dk4 .rcar{margin-top:0}
.rc.gN{border:0;border-radius:24px;padding:22px 24px 22px;color:#fff;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.035));box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.gN .rc-k{color:#8FD3CB}
.gN-g{position:relative;display:grid;place-items:center;width:172px;height:172px;margin:16px 0 2px -4px}
.sq{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke-width:2.6;stroke-linecap:round;overflow:visible;filter:drop-shadow(0 0 5px rgba(88,207,194,.3))}
.sk{stroke:rgba(255,255,255,.17)}.sk.on{stroke:var(--c);transition:stroke .25s ease;transition-delay:calc(var(--i)*14ms + .15s)}
.wait .sk.on{stroke:rgba(255,255,255,.17)}
.gN-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
.gN-n{font:800 48px/1 var(--disp);letter-spacing:-.04em;color:#fff}.gN-n .pc{color:var(--ochre)}
.gN-l{width:46px;height:5px;border-radius:3px;background:#fff}
.gN .rc-c{color:#CFE0DE}.gN .rc-t{border-top-color:rgba(255,255,255,.14);color:#fff}.gN .rc-go{color:var(--ochre)}
.dk4 .rcar-dots i{background:rgba(255,255,255,.25)}.dk4 .rcar-dots i.on{background:var(--ochre)}
.dk4 .rcar-b{background:rgba(255,255,255,.1);color:#fff}
@media (hover:hover){.dk4 .rcar-b:hover:not(:disabled){background:var(--ochre);border-color:var(--ochre);color:var(--brand)}}
@media (max-width:600px){.dk4{margin-inline:-20px;padding:28px 20px 22px;border-radius:0}}

/* O pieczęć */
.gO-g{position:relative;display:grid;place-items:center;width:184px;height:184px;margin:14px 0 0 -4px}
.pz{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.pz-o{fill:var(--brand)}.pz-i{fill:#fff}
.pz-t{font:600 11.6px var(--mono);letter-spacing:.04em;fill:#fff}
.pk{stroke:#D3E2E0;stroke-width:2.4;stroke-linecap:round}.pk.on{stroke:var(--brand2);transition:stroke .25s ease;transition-delay:calc(var(--i)*14ms + .15s)}
.wait .pk.on{stroke:#D3E2E0}
.gO-n{position:relative;font:800 44px/1 var(--disp);letter-spacing:-.04em;color:var(--brand)}.gO-n .pc{color:var(--brand2)}
.zz-s .gO-g{margin:0}
@media (prefers-reduced-motion:reduce){.mt-l,.mt-f,.sk.on,.pk.on{transition:none}}
'''

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
body = ''.join(f'<section class="pv" id="{k.lower()}"><div class="w"><div class="pv-h"><b>{k}</b><h2>{e(h)}</h2></div><p class="pv-d">{e(d)}</p>\n{c}\n</div></section>\n' for k, h, d, c in VAR)
page = f'''<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Liczniki w kaflach badań – runda 4</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43">
<link rel="stylesheet" href="/v5.css"><style>{CSS}</style></head><body>
<div class="pv-top"><div class="w"><h1>Liczniki w kaflach badań, runda 4</h1>
<p>Znacznik marki i trzy liczniki zbudowane z naszego logo. Zasada wspólna: cały kształt to cała próba, wynik to jej część. Ruch startuje, gdy sekcja pojawi się na ekranie. Roboczy podgląd, strona główna jest bez zmian.</p></div></div>
{body}<script src="/karuzela.js" defer></script><script src="liczniki4.js" defer></script>
</body></html>'''
open(os.path.join(out, 'index.html'), 'w').write(page)
open(os.path.join(out, 'liczniki4.js'), 'w').write(open(os.path.join(HERE, 'liczniki2.js')).read().replace('runda 2', 'runda 4'))
print('ok', out)
