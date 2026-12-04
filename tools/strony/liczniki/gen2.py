# Runda 2 podglądu dla Kamila (4.12 22:33: „A coś bardziej designerskiego? Chciałem zobaczyć styl nowoczesny”).
# Cztery odważniejsze warianty (F–I) na tych samych danych co runda 1 (gen.py). Tylko podgląd /podglad/…, noindex.
# Użycie: python3 tools/strony/liczniki/gen2.py <katalog w public/podglad/>
import re, os, sys, html, math
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'lista', 'gen.py')).read()
ns = {}
exec(src[src.index('PL=['):src.index('def card')], ns)
PL = ns['PL']
e = html.escape
nb = lambda x: e(x).replace(' ', '&nbsp;')
tx = lambda x: re.sub(r'(\d) (?=[a-ząćęłńóśźż])', r'\1&nbsp;', re.sub(r'(?<![^\s(])([aiouwzAIOUWZ]) ', r'\1&nbsp;', e(x))).replace('e-mail', '<span class="nw">e-mail</span>')
num = lambda r: int(re.match(r'\d+', r['v']).group())
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def cn(p, cls=''):
    return f'<b class="cn {cls}" data-n="{p}"><span class="cv">{p}</span><span class="pc">%</span></b>'

def mix(a, b, t):
    return '#' + ''.join(f'{round(int(a[i:i+2], 16) + (int(b[i:i+2], 16) - int(a[i:i+2], 16)) * t):02x}' for i in (1, 3, 5))

def ticks(p, n=60, r1=78, r2=96, size=200, c1='#58CFC2', c2='#E9B949', sw=3.2):
    """Pierścień z kresek: zapalone do wyniku, kolor przechodzi od c1 do c2."""
    c = size / 2
    lit = round(p * n / 100)
    out = []
    for i in range(n):
        a = math.radians(i * 360 / n - 90)
        x1, y1, x2, y2 = (c + r1 * math.cos(a), c + r1 * math.sin(a), c + r2 * math.cos(a), c + r2 * math.sin(a))
        on = i < lit
        st = f' style="--c:{mix(c1, c2, i / max(1, lit - 1))};--i:{i}"' if on else ''
        out.append(f'<line class="tk{" on" if on else ""}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"{st}/>')
    return f'<svg class="tks" viewBox="0 0 {size} {size}" stroke-width="{sw}" aria-hidden="true">{"".join(out)}</svg>'

def meta(r, short=False):
    return f'<span>próba: {nb(r.get("hn", r["n"]) if short else r["n"])}</span><span>pomiar: {nb(r.get("hdate", r["date"]) if short else r["date"])}</span>'

def meta2(r):
    d = lambda v: re.sub(r'(\d) (?=\d)', r'\1&nbsp;', e(v))
    return f'<span>próba: {d(r["n"])}</span><span>pomiar: {nb(r["date"])}</span>'

# ---------- F: mozaika ----------
def bento():
    r = PL[0]; p = num(r)
    hero = (f'<a class="bn bn-h" href="{r["u"]}" data-g>'
            f'<span class="bn-ring">{ticks(p, n=90, r1=80, r2=97, sw=2.4)}</span>'
            f'<span class="bn-k">Najnowsze badanie · {e(r["topic"])}</span>'
            f'{cn(p, "bn-n")}<span class="bn-c">{tx(r["c"])}</span>'
            f'<span class="bn-f"><span class="bn-t">{tx(r["t"])}</span><span class="bn-go">{ARROW}</span></span></a>')
    skins = ('s-och', 's-pale', 's-white w2', 's-teal w2', 's-cream w2')
    rest = ''.join(
        f'<a class="bn {sk}" href="{x["u"]}" data-g style="--p:{num(x)}"><i class="lvl" aria-hidden="true"></i>'
        f'<span class="bn-k">{e(x["topic"])}</span>{cn(num(x), "bn-n")}'
        f'<span class="bn-c">{tx(x["c"])}</span><span class="bn-go">{ARROW}</span></a>' for x, sk in zip(PL[1:], skins))
    return f'<div class="bento">{hero}{rest}</div>'

# ---------- G: liczba jest licznikiem ----------
def tileG(r):
    p = num(r)
    return (f'<li><a class="rc gG" href="{r["u"]}" draggable="false" data-g style="--p:{p}"><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gG-n">{cn(p, "big")}<span class="gG-s" aria-hidden="true"><i>100</i><i>50</i><i>0</i></span></span>'
            f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
            f'<span class="rc-m">{meta(r, True)}</span><span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span></a></li>')

# ---------- H: ciemna scena ----------
def tileH(r):
    p = num(r)
    return (f'<li><a class="rc gH" href="{r["u"]}" draggable="false" data-g><span class="rc-k">{e(r["topic"])}</span>'
            f'<span class="gH-g">{ticks(p)}{cn(p, "gH-n")}</span>'
            f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
            f'<span class="rc-m">{meta(r, True)}</span><span class="rc-go">Czytaj badanie<i aria-hidden="true">→</i></span></a></li>')

def car(tile):
    return ('<div class="rcar"><ul class="rcar-track" tabindex="0" aria-label="Badania Webskan">\n' + '\n'.join(tile(r) for r in PL) + '\n</ul>'
            '<div class="rcar-nav" hidden><div class="rcar-dots" aria-hidden="true"></div><div class="rcar-btns">'
            '<button type="button" class="rcar-b" data-d="-1" aria-label="Poprzednie badanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
            '<button type="button" class="rcar-b" data-d="1" aria-label="Następne badanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div></div>')

def dark():
    return ('<div class="dk"><div class="dk-h"><span class="dk-k">Nasze badania</span>'
            '<span class="dk-t">Sprawdzamy to, czego nie widać na stronie</span></div>' + car(tileH) + '</div>')

# ---------- I: lista redakcyjna ----------
def rows():
    li = ''.join(
        f'<li><a class="rw" href="{x["u"]}" data-g style="--p:{num(x)}"><span class="rw-i">{i:02d}</span>{cn(num(x), "rw-n")}'
        f'<span class="rw-b"><span class="rw-t">{tx(x["t"])}</span><span class="rw-c">{num(x)}&nbsp;% {tx(x["c"])}</span></span>'
        f'<span class="rw-m">{meta2(x)}</span><span class="rw-go">{ARROW}</span>'
        f'<i class="rw-l" aria-hidden="true"><i></i></i></a></li>' for i, x in enumerate(PL, 1))
    return f'<ol class="rws">{li}</ol>'

VAR = (
 ('F', 'Mozaika', 'Kafle różnej wielkości i w różnych kolorach marki. Najnowsze badanie największe, z pierścieniem z kresek; w pozostałych tło podnosi się do poziomu wyniku. Wszystkie badania widać naraz, bez przewijania.', bento()),
 ('G', 'Liczba jest licznikiem', 'Bez wykresu: sama wielka liczba napełnia się kolorem do poziomu wyniku, obok cienka skala. Najprostsze i najbardziej typograficzne.', car(tileG)),
 ('H', 'Ciemna scena', 'Cała sekcja na ciemnym tle z poświatą, kafle półprzezroczyste, wynik w pierścieniu z kresek, które zapalają się po kolei.', dark()),
 ('I', 'Lista redakcyjna', 'Zamiast kafli duże wiersze jak w spisie treści magazynu: numer, wielki wynik, tytuł. Linia pod wierszem dojeżdża do wyniku; po najechaniu wiersz ciemnieje.', rows()),
)

CSS = '''
@property --lv{syntax:"<number>";inherits:true;initial-value:0}
.pv-top{padding-block:40px 8px}.pv-top h1{font-size:clamp(28px,4vw,40px)}.pv-top p{margin-top:12px;max-width:680px;color:var(--mute);font-size:18px}
.pv{padding-block:48px}.pv+.pv{border-top:1px solid #E1E7E6}
.pv-h{display:flex;gap:14px;align-items:baseline}.pv-h b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--brand);color:#fff;font:800 19px/1 var(--disp);align-self:center}
.pv-h h2{font-size:clamp(24px,3vw,32px)}.pv-d{text-wrap:pretty;margin-top:10px;max-width:700px;color:var(--mute);font-size:17px}
.cn{font-variant-numeric:tabular-nums;white-space:nowrap}.cn .pc{font-size:.5em;margin-left:.08em;letter-spacing:0}
.tks{fill:none;stroke-linecap:round;overflow:visible}
.tk{stroke:rgba(255,255,255,.15)}.tk.on{stroke:var(--c);transition:stroke .3s ease;transition-delay:calc(var(--i)*16ms + .15s)}
.wait .tk.on{stroke:rgba(255,255,255,.15)}

/* F mozaika */
.bento{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(214px,auto);gap:16px;margin-top:28px}
.bn{position:relative;isolation:isolate;display:flex;flex-direction:column;overflow:hidden;padding:22px 24px 22px;border-radius:26px;color:var(--brand);text-decoration:none;-webkit-tap-highlight-color:transparent}
.bn.w2{grid-column:span 2}
.bn-k{font:500 12.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;opacity:.78}
.bn-n{margin-top:auto;padding-top:14px;font:800 clamp(60px,6.2vw,78px)/.9 var(--disp);letter-spacing:-.045em}
.bn-c{text-wrap:pretty;margin-top:12px;padding-right:44px;font-size:15.5px;line-height:1.4}
.bn-go{position:absolute;right:18px;bottom:18px;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(14,59,67,.1);color:inherit;transition:background .18s,color .18s}
.bn-go svg{width:20px;height:20px}
.lvl{position:absolute;z-index:-1;inset:auto 0 0;height:calc(var(--p)*1%);background:var(--f);transition:height 1.4s cubic-bezier(.2,.7,.2,1)}
.wait .lvl{height:0}
.s-och{background:var(--ochre);--f:#DDA72A}.s-pale{background:#DCEBE9;--f:#C2DDD9}
.s-white{background:#fff;--f:#E7F1EF;box-shadow:var(--lift)}.s-cream{background:#FBF1D6;--f:#F5E1A6}
.s-teal{background:var(--brand2);--f:#0F5759;color:#fff}.s-teal .bn-go{background:rgba(255,255,255,.14)}
.bn.w2 .bn-n{font-size:clamp(64px,7vw,92px)}.bn.w2 .bn-c{max-width:400px;font-size:16.5px}
.bn-h{grid-column:span 2;grid-row:span 2;padding:28px 30px 26px;color:#fff;background:radial-gradient(120% 90% at 100% 0,#1B7F7C 0,rgba(27,127,124,0) 55%),radial-gradient(70% 60% at 0 100%,rgba(233,185,73,.2) 0,rgba(233,185,73,0) 70%),var(--brand)}
.bn-h .bn-k{color:#B9D3D0;opacity:1}
.bn-ring{position:absolute;z-index:-1;top:-64px;right:-74px;width:340px;height:340px}.bn-ring svg{transform:rotate(172deg);filter:drop-shadow(0 0 6px rgba(88,207,194,.3))}.bn-ring .tk:not(.on){stroke:rgba(255,255,255,.2)}.bn-h.wait .bn-ring .tk.on{stroke:rgba(255,255,255,.2)}
.bn-h .bn-n{font-size:clamp(104px,12vw,156px);line-height:.86}.bn-h .bn-n .pc{color:var(--ochre)}
.bn-h .bn-c{margin-top:18px;padding-right:0;max-width:430px;font-size:19px;line-height:1.42;color:#DCE9E7}
.bn-f{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.16)}
.bn-t{font:700 21px/1.2 var(--disp);letter-spacing:-.01em}
.bn-h .bn-go{position:static;flex:none;width:48px;height:48px;background:var(--ochre);color:var(--brand)}
@media (hover:hover){.bn:hover .bn-go{background:var(--brand);color:#fff}.s-teal:hover .bn-go{background:#fff;color:var(--brand)}.bn-h:hover .bn-go{background:#fff;color:var(--brand)}}
.bn:focus-visible,.rw:focus-visible{outline:3px solid var(--ochre);outline-offset:3px}
@media (max-width:900px){.bento{grid-template-columns:repeat(2,minmax(0,1fr))}.bn-h{grid-row:auto;min-height:440px}}
@media (max-width:600px){.bento{gap:12px;grid-auto-rows:auto}.bn,.bn.w2{grid-column:span 2;min-height:188px;padding:20px 20px 20px;border-radius:22px}.bn-h{min-height:430px;padding:24px 22px 22px}
 .bn-ring{width:270px;height:270px;top:-48px;right:-70px}.bn-n,.bn.w2 .bn-n{font-size:68px}.bn-h .bn-n{font-size:112px}.bn-h .bn-c{font-size:17.5px}.bn-t{font-size:19px}}

/* G liczba jest licznikiem */
.rc.gG{border-top:0;border-radius:24px;padding:24px 26px 22px;box-shadow:var(--lift)}
.gG-n{--fs:clamp(96px,9.4vw,124px);display:flex;align-items:stretch;gap:14px;margin-top:10px}
.gG .big{--lv:var(--p);font:800 var(--fs)/1 var(--disp);letter-spacing:-.05em;color:var(--brand2);transition:--lv 1.5s cubic-bezier(.2,.7,.2,1)}
@supports ((-webkit-background-clip:text) or (background-clip:text)){
 .gG .big{background:linear-gradient(to top,var(--brand2) calc(var(--z0)*1% + var(--lv)*var(--zh)*.01%),#D3E2E0 calc(var(--z0)*1% + var(--lv)*var(--zh)*.01%));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}}
.gG .big{--z0:15;--zh:69}
.gG.wait .big{--lv:0}
.gG-s{display:flex;flex-direction:column;justify-content:space-between;margin-block:calc(var(--fs)*.158) calc(var(--fs)*.15);padding-left:10px;border-left:2px solid #D3E2E0;font:500 11px/1 var(--mono);color:var(--mute)}
.gG-s i{font-style:normal}
.gG .rc-c{margin-top:14px}

/* H ciemna scena */
.dk{position:relative;margin-top:28px;padding:38px 36px 30px;border-radius:30px;overflow:hidden;color:#fff;
 background:radial-gradient(60% 80% at 8% 0,rgba(40,160,150,.5) 0,rgba(40,160,150,0) 70%),radial-gradient(50% 70% at 100% 100%,rgba(233,185,73,.2) 0,rgba(233,185,73,0) 70%),#092B31}
.dk-h{display:flex;flex-direction:column;gap:10px}.dk-k{font:500 13px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:#8FD3CB}
.dk-t{max-width:560px;font:800 clamp(28px,3.4vw,40px)/1.08 var(--disp);letter-spacing:-.02em}
.dk .rcar{margin-top:26px}
.rc.gH{border:0;border-radius:24px;padding:22px 24px 22px;color:#fff;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.035));box-shadow:inset 0 1px 0 rgba(255,255,255,.14);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.gH .rc-k{color:#8FD3CB}
.gH-g{position:relative;display:grid;place-items:center;width:176px;height:176px;margin:16px 0 4px -6px}.gH-g svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 6px rgba(88,207,194,.35))}
.gH-n{position:relative;font:800 46px/1 var(--disp);letter-spacing:-.04em;color:#fff}.gH-n .pc{color:var(--ochre)}
.gH .rc-c{color:#CFE0DE}.gH .rc-t{border-top-color:rgba(255,255,255,.14);color:#fff}.gH .rc-m{color:#9DBDB9}.gH .rc-go{color:var(--ochre)}
.dk .rcar-dots i{background:rgba(255,255,255,.25)}.dk .rcar-dots i.on{background:var(--ochre)}
.dk .rcar-b{background:rgba(255,255,255,.1);color:#fff}
@media (hover:hover){.dk .rcar-b:hover:not(:disabled){background:var(--ochre);border-color:var(--ochre);color:var(--brand)}}
@media (max-width:600px){.dk{margin-inline:-20px;padding:30px 20px 24px;border-radius:0}}

/* I lista redakcyjna */
.rws{list-style:none;margin:28px 0 0;padding:0;counter-reset:none;border-radius:26px;background:#fff;box-shadow:var(--lift);overflow:hidden}
.rw{position:relative;display:grid;grid-template-columns:34px 216px minmax(0,1fr) 190px 48px;gap:8px 26px;align-items:center;padding:24px 30px 26px;color:var(--ink);text-decoration:none;-webkit-tap-highlight-color:transparent;transition:background .2s,color .2s}
.rw-i{align-self:start;padding-top:8px;font:500 13px var(--mono);color:var(--mute)}
.rw-n{font:800 clamp(64px,7vw,88px)/.9 var(--disp);letter-spacing:-.05em;color:var(--brand)}.rw-n .pc{color:var(--brand2)}
.rw-b{display:flex;flex-direction:column;gap:7px;min-width:0}.rw-t{font:700 22px/1.2 var(--disp);letter-spacing:-.01em}.rw-c{text-wrap:pretty;font-size:15.5px;line-height:1.42;color:var(--mute)}
.rw-m{display:flex;flex-direction:column;gap:2px;text-wrap:balance;font:400 12.5px/1.6 var(--mono);color:var(--mute)}
.rw-go{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:#EAF1F0;color:var(--brand);transition:background .2s,color .2s}.rw-go svg{width:22px;height:22px}
.rw-l{position:absolute;inset:auto 30px 0;height:3px;background:#E3EBEA}.rw-l i{display:block;height:100%;width:calc(var(--p)*1%);background:var(--brand2);transition:width 1.4s cubic-bezier(.2,.7,.2,1),background .2s}
.wait .rw-l i{width:0}
@media (hover:hover){.rw:hover{background:var(--brand);color:#fff}.rw:hover .rw-n,.rw:hover .rw-n .pc{color:#fff}.rw:hover .rw-n .pc{color:var(--ochre)}.rw:hover .rw-c,.rw:hover .rw-m,.rw:hover .rw-i{color:#C5DAD7}.rw:hover .rw-go{background:var(--ochre)}.rw:hover .rw-l{background:rgba(255,255,255,.16)}.rw:hover .rw-l i{background:var(--ochre)}}
@media (max-width:1000px){.rw{grid-template-columns:34px 190px minmax(0,1fr) 48px}.rw-m{display:none}}
@media (max-width:600px){.rws{border-radius:22px}.rw{grid-template-columns:minmax(0,1fr) 44px;gap:10px 12px;padding:20px 20px 24px}.rw-i{display:none}.rw-n{font-size:64px}.rw-b{grid-column:1/-1;grid-row:2}.rw-go{width:44px;height:44px;grid-column:2;grid-row:1}.rw-l{inset-inline:20px}.rw-t{font-size:20px}}
@media (prefers-reduced-motion:reduce){.tk.on,.lvl,.gG .big,.rw-l i{transition:none}}
'''

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
body = ''.join(f'<section class="pv" id="{k.lower()}"><div class="w"><div class="pv-h"><b>{k}</b><h2>{e(h)}</h2></div><p class="pv-d">{e(d)}</p>\n{c}\n</div></section>\n' for k, h, d, c in VAR)
page = f'''<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Liczniki w kaflach badań – runda 2</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43">
<link rel="stylesheet" href="/v5.css"><style>{CSS}</style></head><body>
<div class="pv-top"><div class="w"><h1>Liczniki w kaflach badań, runda 2</h1>
<p>Cztery odważniejsze propozycje na tych samych prawdziwych danych. Ruch startuje, gdy sekcja pojawi się na ekranie; po odświeżeniu strony rusza od nowa. Roboczy podgląd, strona główna jest bez zmian.</p></div></div>
{body}<script src="/karuzela.js" defer></script><script src="liczniki2.js" defer></script>
</body></html>'''
open(os.path.join(out, 'index.html'), 'w').write(page)
open(os.path.join(out, 'liczniki2.js'), 'w').write(open(os.path.join(HERE, 'liczniki2.js')).read())
print('ok', out)
