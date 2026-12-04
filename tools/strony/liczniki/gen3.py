# Runda 3 podglądu dla Kamila (4.12 23:02: „Świetne, dużo lepiej. A może by spróbować trochę zmienić treść
# i zrobić coś bardziej kraftowego?”). Trzy warianty rzemieślnicze (J–L) z krótszą treścią kafli.
# Tylko podgląd /podglad/…, noindex. Użycie: python3 tools/strony/liczniki/gen3.py <katalog w public/podglad/>
import re, os, sys, html, random, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'lista', 'gen.py')).read()
ns = {}
exec(src[src.index('PL=['):src.index('def card')], ns)
PL = ns['PL']
e = html.escape
nb = lambda x: e(x).replace(' ', '&nbsp;')
tx = lambda x: re.sub(r'(\d) (?=[a-ząćęłńóśźż])', r'\1&nbsp;', re.sub(r'(?<![^\s(])([aiouwzAIOUWZ]) ', r'\1&nbsp;', e(x)))
num = lambda r: int(re.match(r'\d+', r['v']).group())
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

# Nowa treść: krótkie zdanie po liczbie (c), odręczny dopisek „po ludzku” (a), tytuł-pytanie (q).
# Kolejność jak w PL (lista/gen.py). Dopiski to zaokrąglenia wyniku, nie nowe pomiary.
NEW = (
 dict(c='poradni zdrowia psychicznego daje znać Google albo Facebookowi, zanim się zgodzisz', a='prawie co trzecia', q='Kto wie, że wszedłeś na stronę poradni?'),
 dict(c='urzędów nie każe odrzucać maili, które się pod nie podszywają', a='co czwarty urząd', q='Czy ktoś może wysłać maila, udając Twój urząd?'),
 dict(c='wtyczek z biblioteką Freemius ma jej kopię sprzed poprawki bezpieczeństwa', a='6 na 10 wtyczek', q='Ile wtyczek nosi w sobie starą bibliotekę?'),
 dict(c='sklepów daje znać Google albo Facebookowi o wizycie, zanim się zgodzisz', a='6 na 10 sklepów', q='Kto wie, że oglądasz sklep internetowy?'),
 dict(c='sklepów pokazuje na telefonie główną treść dopiero po ponad 4 sekundach', a='4 na 5 sklepów', q='Jak długo czekasz na sklep w telefonie?'),
 dict(c='luk we wtyczkach WordPressa da się użyć bez konta i bez niczyjej pomocy', a='ponad 4 na 10 luk', q='Ile luk we wtyczkach jest otwartych dla każdego?'),
)
ROWS = [dict(r, **n) for r, n in zip(PL, NEW)]

def cn(p, cls=''):
    return f'<b class="cn {cls}" data-n="{p}"><span class="cv">{p}</span><span class="pc">%</span></b>'

def meta(r):
    return f'{nb(r.get("hn", r["n"]))} · {nb(r.get("hdate", r["date"]))}'

def wob(x0, x1, y, rnd, step=14, amp=1.1):
    """Odręczna linia pozioma: łamana z lekkim drżeniem, wygładzona krzywymi."""
    pts = []
    x = x0
    while x < x1:
        pts.append((x, y + rnd.uniform(-amp, amp)))
        x += step
    pts.append((x1, y + rnd.uniform(-amp, amp)))
    d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        d += f' Q{(ax + bx) / 2:.1f} {ay + rnd.uniform(-amp, amp):.1f} {bx:.1f} {by:.1f}'
    return d

def handruler(p, seed):
    """Odręczna skala 0–100: linia, pięć kresek, zakreślacz dociągnięty do wyniku."""
    rnd = random.Random(seed)
    X = lambda v: 6 + 2.28 * v
    tk = ''.join(f'<path d="M{X(v) + rnd.uniform(-.6, .6):.1f} {19 + rnd.uniform(-1, 1):.1f} L{X(v) + rnd.uniform(-.8, .8):.1f} {29 + rnd.uniform(-1, 1):.1f}"/>' for v in (0, 25, 50, 75, 100))
    return (f'<svg class="hr" viewBox="0 0 240 44" aria-hidden="true">'
            f'<path class="hl draw" pathLength="1" d="{wob(X(0), X(p), 16, rnd, 18, 1.6)}"/>'
            f'<g class="ln"><path d="{wob(X(0) - 3, X(100) + 3, 24, rnd)}"/>{tk}</g>'
            f'<text x="{X(0)}" y="42" text-anchor="middle">0</text><text x="{X(50)}" y="42" text-anchor="middle">50</text><text x="{X(100)}" y="42" text-anchor="middle">100</text></svg>')

LOOP = '<svg class="lp" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true"><path class="draw" pathLength="1" d="M52 86 C30 34 112 6 186 12 C268 18 296 58 272 100 C250 140 128 148 66 126 C16 108 20 56 84 30"/></svg>'
HARROW = '<svg class="ha" viewBox="0 0 44 34" aria-hidden="true"><path d="M41 30 C26 31 12 24 7 7 M2 15 L7 5 L15 12"/></svg>'

# ---------- J: szkicownik ----------
def tileJ(i, r):
    p = num(r)
    return (f'<li><a class="sk sk{i % 3}" href="{r["u"]}" data-g><i class="tape" aria-hidden="true"></i>'
            f'<span class="sk-k">{e(r["topic"])}</span>'
            f'<span class="sk-n"><span class="sk-b">{LOOP}{cn(p)}</span><span class="sk-a">{HARROW}<em>{e(r["a"])}</em></span></span>'
            f'<span class="sk-c">{tx(r["c"])}</span>{handruler(p, i + 7)}'
            f'<span class="sk-f"><span class="sk-m">{meta(r)}</span><span class="sk-go">Czytaj<i aria-hidden="true">→</i></span></span></a></li>')

def sketch():
    return '<ul class="sks">' + ''.join(tileJ(i, r) for i, r in enumerate(ROWS)) + '</ul>'

# ---------- K: sitodruk ----------
def printed():
    r = ROWS[0]; p = num(r)
    hero = (f'<a class="pr pr-h" href="{r["u"]}" data-g style="--p:{p}"><i class="ht" aria-hidden="true"></i>'
            f'<span class="pr-st" aria-hidden="true">nowe<br>badanie</span>'
            f'<span class="pr-k">{e(r["topic"])}</span>{cn(p, "pr-n")}<span class="pr-c">{tx(r["c"])}</span>'
            f'<span class="pr-f"><span class="pr-t">{tx(r["q"])}</span><span class="pr-go">{ARROW}</span></span></a>')
    skins = ('p-och', 'p-pale', 'p-cream w2', 'p-teal w2', 'p-cream2 w2')
    rest = ''.join(
        f'<a class="pr {sk}" href="{x["u"]}" data-g style="--p:{num(x)}"><i class="ht" aria-hidden="true"></i>'
        f'<span class="pr-k">{e(x["topic"])}</span>{cn(num(x), "pr-n")}<span class="pr-c">{tx(x["c"])}</span>'
        f'<span class="pr-go">{ARROW}</span></a>' for x, sk in zip(ROWS[1:], skins))
    return f'<div class="prs">{hero}{rest}</div>'

# ---------- L: metki z papieru kraft ----------
def ruler(p):
    X = lambda v: 4 + 2 * v
    tk = ''.join(f'<path d="M{X(v)} 9v{9 if v % 10 == 0 else 5}"/>' for v in range(0, 101, 2))
    lab = ''.join(f'<text x="{X(v)}" y="28" text-anchor="middle">{v}</text>' for v in (0, 50, 100))
    return (f'<svg class="ru" viewBox="0 0 208 30" aria-hidden="true" style="--p:{p}"><rect class="ru-b" x="4" y="1" width="{2 * p}" height="5"/>'
            f'<path class="ru-m" d="M{X(p) - 4} 0h8l-4 7z" style="--x:{2 * p}px"/><g class="ru-t">{tk}</g>{lab}</svg>')

def stamp(r, i):
    d = r.get('hdate', r['date'])
    m = re.match(r'(\d+\.\d+)\.(\d+)', d)
    return (f'<svg class="stp" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="sp{i}" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"/></defs>'
            f'<circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="27" class="in"/>'
            f'<text class="rt"><textPath href="#sp{i}" startOffset="0" textLength="220">ZMIERZONE · WEBSKAN · </textPath></text>'
            f'<text x="50" y="48" text-anchor="middle" class="d1">{m.group(1)}</text><text x="50" y="62" text-anchor="middle" class="d2">{m.group(2)}</text></svg>')

def tileL(i, r):
    p = num(r)
    return (f'<li class="tg-w tg{i % 3}"><svg class="tg-s" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 68 C26 44 14 30 22 4 M30 68 C36 46 48 32 40 2"/></svg>'
            f'<a class="tg" href="{r["u"]}" data-g><i class="tg-o" aria-hidden="true"></i>'
            f'<span class="tg-k">{e(r["topic"])}</span><span class="tg-q">{tx(r["q"])}</span>'
            f'<span class="tg-r">{cn(p, "tg-n")}{stamp(r, i)}</span><span class="tg-c">{tx(r["c"])}</span>{ruler(p)}'
            f'<span class="tg-f"><span class="tg-m">próba: {nb(r.get("hn", r["n"]))}</span><span class="tg-go">Czytaj<i aria-hidden="true">→</i></span></span></a></li>')

def tags():
    return '<div class="board"><ul class="tgs">' + ''.join(tileL(i, r) for i, r in enumerate(ROWS)) + '</ul></div>'

VAR = (
 ('J', 'Szkicownik', 'Kartki przyklejone taśmą. Wynik obwiedziony odręcznie flamastrem, obok dopisek „po ludzku”, pod spodem skala narysowana od ręki i zakreślacz dociągnięty do wyniku. Kreska rysuje się, gdy kartka wjedzie na ekran.', sketch()),
 ('K', 'Sitodruk', 'Mozaika z poprzedniej rundy, ale jak odbita w pracowni: dwa tusze na kremowym papierze, lekko przesunięty drugi kolor, nierówne brzegi, a poziom wyniku pokazuje raster z kropek.', printed()),
 ('L', 'Metki z papieru', 'Zawieszki z szarego papieru na ciemnej tablicy: pytanie, wynik odbity jak stemplem, miarka z zaznaczonym wynikiem i okrągła pieczątka z datą pomiaru.', tags()),
)

SVGDEFS = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="rough" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="ink" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.4 2.75" result="h"/><feComposite in="SourceGraphic" in2="h" operator="in" result="e"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="8" result="w"/><feDisplacementMap in="e" in2="w" scale="3"/></filter>
</defs></svg>'''

GRAIN = '''<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .1 0 0 0 .2 -.05"/></filter><rect width="240" height="240" filter="url(#g)"/></svg>'''
FIBRE = '''<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".012 .55" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .75 -.22"/></filter><rect width="300" height="300" filter="url(#g)"/></svg>'''

CSS = '''
@font-face{font-family:"Hand";src:url(caveat.woff2) format("woff2");font-weight:400 700;font-display:swap}
.pv-top{padding-block:40px 8px}.pv-top h1{font-size:clamp(28px,4vw,40px)}.pv-top p{margin-top:12px;max-width:680px;color:var(--mute);font-size:18px}
.pv{padding-block:48px}.pv+.pv{border-top:1px solid #E1E7E6}
.pv-h{display:flex;gap:14px;align-items:baseline}.pv-h b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--brand);color:#fff;font:800 19px/1 var(--disp);align-self:center}
.pv-h h2{font-size:clamp(24px,3vw,32px)}.pv-d{text-wrap:pretty;margin-top:10px;max-width:700px;color:var(--mute);font-size:17px}
.cn{font-variant-numeric:tabular-nums;white-space:nowrap}.cn .pc{font-size:.5em;margin-left:.08em;letter-spacing:0}
.draw{stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset 1.3s cubic-bezier(.3,.6,.2,1) .25s}.wait .draw{stroke-dashoffset:1}
.pv a{text-decoration:none}

/* J: szkicownik */
.sks{list-style:none;margin:34px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 26px}
.sks>li{display:flex;min-width:0}
.sk{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:34px 26px 22px;background:#FFFDF6 url(ziarno.svg);color:var(--ink);border-radius:3px;box-shadow:0 1px 1px rgba(14,59,67,.08),0 14px 26px -18px rgba(14,59,67,.4);transition:box-shadow .25s}
.sk0{transform:rotate(-.7deg)}.sk1{transform:rotate(.5deg)}.sk2{transform:rotate(-.25deg)}
.tape{position:absolute;top:-12px;left:50%;width:96px;height:26px;margin-left:-48px;background:rgba(233,185,73,.72);transform:rotate(-2.5deg);box-shadow:0 1px 2px rgba(14,59,67,.12);clip-path:polygon(0 12%,3% 0,6% 14%,9% 2%,12% 12%,100% 4%,97% 18%,100% 34%,97% 52%,100% 70%,97% 88%,100% 100%,12% 94%,9% 100%,6% 88%,3% 100%,0 86%)}
.sk1 .tape{transform:rotate(2deg);background:rgba(88,170,160,.55)}.sk2 .tape{transform:rotate(-1deg)}
.sk-k{font:500 12.5px/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--brand2)}
.sk-n{display:flex;align-items:center;gap:6px;margin-top:20px;min-height:104px}
.sk-b{position:relative;display:inline-grid;place-items:center;padding:8px 22px 10px 16px}
.sk-b .cn{position:relative;font:800 72px/1 var(--disp);letter-spacing:-.04em;color:var(--brand)}
.lp{position:absolute;inset:-6px -6px -8px -8px;width:calc(100% + 14px);height:calc(100% + 14px);overflow:visible}
.lp path{fill:none;stroke:var(--ochre);stroke-width:5;stroke-linecap:round;vector-effect:non-scaling-stroke}
.sk-a{display:flex;flex-direction:column;align-items:flex-start;gap:0;min-width:0;transform:rotate(-4deg);margin-top:22px}
.sk-a em{white-space:nowrap;font:600 25px/1 "Hand",cursive;font-style:normal;color:var(--brand2)}
.ha{width:34px;height:26px;margin-left:-6px;fill:none;stroke:var(--brand2);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transform:scaleY(-1) rotate(8deg)}
.sk-c{margin-top:18px;font:500 18px/1.42 var(--text);text-wrap:pretty;flex:1}
.hr{display:block;width:100%;max-width:300px;height:auto;margin-top:18px;overflow:visible}
.hr .ln{fill:none;stroke:var(--ink);stroke-width:1.5;stroke-linecap:round}
.hr .hl{fill:none;stroke:var(--ochre);stroke-width:11;stroke-linecap:round;opacity:.78;transition-duration:1.5s;transition-delay:.5s}
.hr text{font:600 13px "Hand",cursive;fill:var(--mute)}
.sk-f{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:14px;padding-top:12px;border-top:1.5px dashed rgba(14,59,67,.22)}
.sk-m{font:500 12px/1.4 var(--mono);color:var(--mute)}
.sk-go{font:700 23px/1 "Hand",cursive;color:var(--brand2);white-space:nowrap}.sk-go i{font-style:normal;display:inline-block;margin-left:5px;transition:transform .2s}
@media (hover:hover){.sk:hover{box-shadow:0 1px 1px rgba(14,59,67,.1),0 22px 34px -18px rgba(14,59,67,.55)}.sk:hover .sk-go i,.tg:hover .tg-go i{transform:translateX(4px)}.sk:hover .sk-go{color:var(--brand)}}
@media (max-width:1000px){.sks{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.sks{display:flex;gap:16px;margin-inline:-20px;padding:16px 20px 22px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:20px;scrollbar-width:none}.sks::-webkit-scrollbar{display:none}.sks>li{flex:0 0 82%;scroll-snap-align:start}.sk-b .cn{font-size:60px}.sk-b{padding:8px 16px 10px 10px}.sk{padding-inline:22px}.sk-a em{white-space:normal;font-size:23px}.sk-n{gap:2px}}

/* K: sitodruk */
.prs{margin-top:30px;padding:26px;border-radius:10px;background:#F4EBD9 url(ziarno.svg);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(200px,auto);gap:20px 22px}
.pr{position:relative;isolation:isolate;display:flex;flex-direction:column;padding:22px 24px 22px;min-width:0;color:var(--brand);--ink1:#FFF8E8;--ink2:var(--ochre);--dot:rgba(14,59,67,.2);--sh:var(--ochre)}
.pr::before,.pr::after{content:"";position:absolute;inset:0;border-radius:5px;filter:url(#rough);z-index:-1}
.pr::before{background:var(--ink1)}.pr::after{background:var(--ink2);transform:translate(7px,7px);z-index:-2;mix-blend-mode:multiply;transition:transform .25s}
.pr.w2{grid-column:span 2}.pr-h{grid-column:span 2;grid-row:span 2;padding:30px 32px 30px;--ink1:#0E3B43;--ink2:var(--ochre);--dot:rgba(255,248,232,.13);color:#FFF8E8}
.p-och{--ink1:#E9B949;--ink2:#13696B;--dot:rgba(14,59,67,.2);--sh:#FFF8E8}
.p-pale{--ink1:#CFE4DE;--ink2:#13696B}
.p-teal{--ink1:#13696B;--ink2:#0E3B43;--dot:rgba(255,248,232,.16);color:#FFF8E8}
.p-cream2{--ink2:#13696B}
.ht{position:absolute;inset:auto 0 0 0;height:calc(var(--p)*1%);z-index:-1;background:radial-gradient(circle,var(--dot) 0 2.3px,transparent 2.8px) 0 100%/9px 9px;transition:height 1.5s cubic-bezier(.3,.6,.2,1) .2s;border-top:1.5px dashed var(--dot)}
.wait .ht{height:0}
.pr-k{font:500 12.5px/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;opacity:.82}
.pr-n{margin-top:auto;padding-top:14px;font:800 66px/.95 var(--disp);letter-spacing:-.04em;text-shadow:3px 3px 0 var(--sh)}
.p-teal .pr-n,.pr-h .pr-n{text-shadow:4px 4px 0 var(--ochre)}.p-teal .pr-n{text-shadow:3px 3px 0 #0E3B43}
.pr-c{margin-top:10px;font:500 17px/1.4 var(--text);text-wrap:pretty;max-width:44ch;padding-right:52px}
.pr:not(.w2):not(.pr-h) .pr-c{padding-right:0;padding-bottom:40px;font-size:16px}
.pr-go{position:absolute;right:20px;bottom:20px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:currentColor;transition:transform .2s}
.pr-go svg{width:18px;height:18px;color:var(--ink1)}
.pr-h .pr-n{font-size:clamp(110px,13vw,168px);margin-top:auto}.pr-h .pr-c{font-size:21px;line-height:1.38;padding-right:0;max-width:26ch;margin-top:16px}
.pr-f{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:26px;padding-top:20px;border-top:1.5px dashed rgba(255,248,232,.35)}
.pr-t{font:700 21px/1.2 var(--disp)}.pr-h .pr-go{position:static;flex:none;width:48px;height:48px;background:var(--ochre)}.pr-h .pr-go svg{color:var(--brand)}
.pr-st{position:absolute;top:26px;right:28px;width:104px;height:104px;border-radius:50%;display:grid;place-items:center;text-align:center;color:var(--brand);font:800 17px/1.05 var(--disp);text-transform:uppercase;letter-spacing:.02em;transform:rotate(11deg);isolation:isolate}.pr-st::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--ochre);filter:url(#rough);z-index:-1}
@media (hover:hover){.pr:hover::after{transform:translate(11px,11px)}.pr:hover .pr-go{transform:rotate(45deg)}}
@media (max-width:1000px){.prs{grid-template-columns:repeat(2,minmax(0,1fr))}.pr-h{grid-row:auto;min-height:440px}}
@media (max-width:640px){.prs{grid-template-columns:minmax(0,1fr);padding:16px 20px 22px 14px;margin-inline:-8px;gap:18px}.pr,.pr.w2,.pr-h{grid-column:auto}.pr-h{min-height:400px;padding:24px}.pr-h .pr-n{font-size:112px}.pr-st{width:88px;height:88px;font-size:14.5px;top:20px;right:20px}.pr:not(.pr-h){padding:18px 20px}.pr:not(.w2):not(.pr-h) .pr-c{padding:0 48px 0 0;font-size:17px}.pr-n{font-size:60px}}

/* L: metki */
.board{margin-top:30px;padding:54px 34px 44px;border-radius:26px;background:#0E3B43 radial-gradient(120% 90% at 20% 0,#17525A 0,transparent 60%)}
.tgs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:56px 30px}
.tg-w{position:relative;display:flex;min-width:0;transform-origin:50% -30px}.tg0{transform:rotate(-1.1deg)}.tg1{transform:rotate(.8deg)}.tg2{transform:rotate(-.4deg)}
.tg-s{position:absolute;left:50%;top:-44px;width:54px;height:66px;margin-left:-27px;fill:none;stroke:#E8DCC3;stroke-width:1.6;stroke-linecap:round;z-index:2;pointer-events:none}
.tg{position:relative;flex:1;display:flex;flex-direction:column;padding:56px 24px 22px;color:#0E3B43;background:#D3B58A url(wlokna.svg);clip-path:polygon(34px 0,calc(100% - 34px) 0,100% 34px,100% 100%,0 100%,0 34px);transition:background-color .25s}
.tg::before{content:"";position:absolute;inset:9px;border:1.5px dashed rgba(14,59,67,.32);clip-path:polygon(27px 0,calc(100% - 27px) 0,100% 27px,100% 100%,0 100%,0 27px);pointer-events:none}
.tg-o{position:absolute;top:16px;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#0E3B43;box-shadow:0 0 0 6px rgba(255,248,232,.5)}
.tg-k{font:500 12px/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;text-align:center;opacity:.8}
.tg-q{margin-top:12px;font:700 21px/1.2 var(--disp);text-align:center;text-wrap:balance;min-height:2.4em}
.tg-r{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px}.tg-n{font:800 84px/.95 var(--disp);letter-spacing:-.04em;filter:url(#ink);transform:rotate(-2.5deg);transform-origin:0 100%}
.tg-c{margin-top:12px;font:500 17px/1.42 var(--text);text-wrap:pretty;flex:1;padding-right:8px}
.ru{display:block;width:100%;height:auto;margin-top:18px;overflow:visible}
.ru-t{fill:none;stroke:#0E3B43;stroke-width:.9}.ru text{font:500 7px var(--mono);fill:#0E3B43;opacity:.8}
.ru-b{fill:#0E3B43;transform-origin:4px 0;transition:transform 1.4s cubic-bezier(.3,.6,.2,1) .25s}.wait .ru-b{transform:scaleX(0)}
.ru-m{fill:#0E3B43;transition:transform 1.4s cubic-bezier(.3,.6,.2,1) .25s}.wait .ru-m{transform:translateX(calc(var(--x)*-1))}
.tg-f{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:14px}
.tg-m{font:500 12px/1.4 var(--mono);opacity:.82}
.tg-go{font:700 16px/1 var(--disp);white-space:nowrap}.tg-go i{font-style:normal;display:inline-block;margin-left:5px;transition:transform .2s}
.stp{flex:none;width:96px;height:96px;margin-right:2px;transform:rotate(-13deg);filter:url(#ink);opacity:.86;pointer-events:none}
.stp circle{fill:none;stroke:#13696B;stroke-width:2.6}.stp .in{stroke-width:1.4}
.stp text{fill:#13696B}.stp .rt{font:700 9.5px var(--mono);letter-spacing:.08em}.stp .d1{font:800 17px var(--disp)}.stp .d2{font:700 11px var(--mono)}
.tg-f{padding-right:0}
@media (hover:hover){.tg:hover{background-color:#DEC299}}
@media (max-width:1000px){.tgs{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.board{padding:0;margin-inline:-20px;border-radius:0}.tgs{display:flex;gap:18px;padding:58px 22px 36px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:22px;scrollbar-width:none}.tgs::-webkit-scrollbar{display:none}.tg-w{flex:0 0 80%;scroll-snap-align:start}.tg-n{font-size:76px}.tg{padding-inline:22px}}
@media (prefers-reduced-motion:reduce){.draw,.ht,.ru-b,.ru-m{transition:none}}
'''

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
body = ''.join(f'<section class="pv" id="{k.lower()}"><div class="w"><div class="pv-h"><b>{k}</b><h2>{e(h)}</h2></div><p class="pv-d">{e(d)}</p>\n{c}\n</div></section>\n' for k, h, d, c in VAR)
page = f'''<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Liczniki w kaflach badań – runda 3</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43">
<link rel="stylesheet" href="/v5.css"><style>{CSS}</style></head><body>
{SVGDEFS}
<div class="pv-top"><div class="w"><h1>Liczniki w kaflach badań, runda 3</h1>
<p>Trzy propozycje „ręcznej roboty” z krótszą treścią: jedno zdanie przy liczbie, dopisek po ludzku albo pytanie w tytule. Dane prawdziwe. Ruch startuje, gdy sekcja pojawi się na ekranie. Roboczy podgląd, strona główna jest bez zmian.</p></div></div>
{body}<script src="liczniki3.js" defer></script>
</body></html>'''
open(os.path.join(out, 'index.html'), 'w').write(page)
open(os.path.join(out, 'ziarno.svg'), 'w').write(GRAIN)
open(os.path.join(out, 'wlokna.svg'), 'w').write(FIBRE)
for f in ('liczniki3.js', 'caveat.woff2'):
    shutil.copy(os.path.join(HERE, f), os.path.join(out, f))
print('ok', out)
