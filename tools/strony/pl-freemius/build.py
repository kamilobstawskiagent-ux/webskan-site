#!/usr/bin/env python3
# Polska wersja badania Freemius (tłumaczenie 1:1 strony /en/research/freemius-sdk-versions/).
# Podgląd: build.py preview <hash>;  publikacja: build.py publish  → public/badania/freemius-sdk-wersje/
import sys, re, os, json
site=os.path.expanduser('~/projects/site/public')
en=open(f'{site}/en/research/freemius-sdk-versions/index.html').read()
mode=sys.argv[1]
ENURL='/en/research/freemius-sdk-versions/'
CSV=ENURL+'freemius-sdk-wordpress-org-2026-11-29.csv'
OG='https://webskan.com/badania/freemius-sdk-wersje/og-freemius-pl-2026-11-29.png'  # polska karta: node tools/ogcard.mjs
if mode=='preview':
    h=sys.argv[2]; path=f'/podglad/freemius-pl-{h}/'; robots='<meta name="robots" content="noindex,nofollow">'
else:
    path='/badania/freemius-sdk-wersje/'; robots=f'<link rel="alternate" hreflang="pl" href="https://webskan.com{path}"><link rel="alternate" hreflang="en" href="https://webskan.com{ENURL}">'
url='https://webskan.com'+path
N=' '
def num(s):  # 1,146 -> 1 146 ; 61% -> 61 %
    s=re.sub(r'(\d),(\d{3})', lambda m: m.group(1)+N+m.group(2), s)
    s=re.sub(r'(\d),(\d{3})', lambda m: m.group(1)+N+m.group(2), s)
    return re.sub(r'(\d)%', lambda m: m.group(1)+N+'%', s)
MON={'Jan':1,'Feb':2,'Mar':3,'Apr':4,'May':5,'Jun':6,'Jul':7,'Aug':8,'Sep':9,'Oct':10,'Nov':11,'Dec':12}
def dates(s): return re.sub(r'(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})', lambda m: f'{int(m.group(1))}.{MON[m.group(2)]:02d}.{m.group(3)}', s)
def cut(a,b):
    i=en.index(a); j=en.index(b,i)+len(b); return en[i:j]
# --- tabele przenoszone z wersji EN (liczby bez przepisywania ręcznego)
t1=cut('<table class="sum plain lab">','</table>')
for a,b in [('Newest SDK copy in the package','Najnowsza kopia SDK w paczce'),('Share of the 1,865 plugins','Udział wśród 1 865 wtyczek'.replace(' 865',N+'865')),('Active installs of those plugins','Aktywne instalacje tych wtyczek'),('>Plugins<','>Wtyczki<'),('data-l="Plugins"','data-l="Wtyczki"'),('SDK older than 2.5.10','SDK starsze niż 2.5.10')]:
    t1=t1.replace(a,b)
t1=num(t1)
t2=cut('<table class="sum plain"><thead><tr><th scope="col">Plugin<','</table>')
for a,b in [('>Plugin<','>Wtyczka<'),('Active installs','Aktywne instalacje'),('Newest SDK copy in the package','Najnowsza kopia SDK w paczce'),('Plugin last updated','Ostatnia aktualizacja wtyczki')]:
    t2=t2.replace(a,b)
t2=dates(re.sub(r'(\d),000\+', lambda m: m.group(1)+N+'000+', t2))
T='61 % wtyczek z katalogu WordPress.org, które zawierają bibliotekę Freemius, ma jej kopię starszą niż październikowe wydanie z poprawkami bezpieczeństwa'.replace('61 %','61'+N+'%')
OGT='61 % wtyczek z WordPress.org z biblioteką Freemius ma kopię starszą niż wydanie z poprawkami bezpieczeństwa'.replace('61 %','61'+N+'%')
DESC='29 listopada 2026 r. pobraliśmy aktualną paczkę każdej wtyczki z katalogu WordPress.org, która zawiera bibliotekę Freemius SDK. 1 146 z 1 865 nie ma żadnej kopii tak nowej jak 2.13.5, czyli wydanie z poprawkami bezpieczeństwa z 22 października 2026 r. Próba, metoda, zastrzeżenia i pełna lista.'.replace('1 146','1'+N+'146').replace('1 865','1'+N+'865')
ld={"@context":"https://schema.org","@type":"Dataset","name":"Wersje Freemius SDK dołączone do wtyczek i motywów w katalogu WordPress.org","description":DESC,"url":url,"inLanguage":"pl","datePublished":"__ISO__","dateModified":"__ISO__","keywords":["WordPress","Freemius SDK","dołączone biblioteki","bezpieczeństwo wtyczek","CVE-2024-13362"],"creator":{"@type":"Organization","name":"Webskan","url":"https://webskan.com/"},"isBasedOn":["https://wordpress.org/plugins/","https://github.com/Freemius/wordpress-sdk/releases/tag/2.13.5"],"measurementTechnique":"Pobranie aktualnej paczki każdej wtyczki i motywu z WordPress.org jednego dnia; wersja odczytana z pliku start.php dołączonej biblioteki","distribution":[{"@type":"DataDownload","encodingFormat":"text/csv","contentUrl":"https://webskan.com"+CSV}]}
iso = '2026-12-02' if mode=='preview' else sys.argv[2]
lds=json.dumps(ld,ensure_ascii=False).replace('__ISO__',iso)
body=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'body.html')).read()
body=body.replace('__T1__',t1).replace('__T2__',t2).replace('__CSV__',CSV).replace('__H1__',T)
# twarde spacje w liczbach i procentach w treści
body=re.sub(r'(\d) (\d{3})(?!\d)', lambda m: m.group(1)+N+m.group(2), body)
body=re.sub(r'(\d) %', lambda m: m.group(1)+N+'%', body)
html=f'''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{T} – badanie Webskan</title>
<meta name="description" content="{DESC}"><link rel="canonical" href="{url}">{robots}
<meta property="og:title" content="{OGT}"><meta property="og:description" content="{DESC}"><meta property="og:type" content="article"><meta property="og:url" content="{url}"><meta property="og:image" content="{OG}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0E3B43">
<script type="application/ld+json">{lds}</script>
<link rel="stylesheet" href="/style.css"></head><body><div class="wrap"><header><a class="logo" href="/">web<span>skan</span></a><nav><a href="/blog/">Blog</a><a href="/badania/lista/">Badania</a><a href="/#cena">Cennik</a><a href="/#faq">FAQ</a><a href="{ENURL}" hreflang="en">EN</a></nav></header>
{body}
<script src="/fold.js" defer></script>
<footer>© 2026 Webskan · <a href="/blog/">Blog</a> · <a href="/blog/feed.xml">RSS</a> · <a href="/badania/lista/">Badania</a> · <a href="/regulamin/">Regulamin</a> · <a href="/prywatnosc/">Polityka prywatności</a> · <a href="/developers/" hreflang="en">Dla programistów (EN)</a> · <a href="https://www.linkedin.com/company/webskan-com/" rel="noopener">LinkedIn</a> · kontakt: <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer></div></body></html>
'''
out=site+path; os.makedirs(out,exist_ok=True); open(out+'index.html','w').write(html); print(out,url)
