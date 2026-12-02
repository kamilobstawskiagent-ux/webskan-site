#!/usr/bin/env python3
# Angielska wersja /badania/ (małe sklepy): tłumaczenie 1:1 przez słownik zdań nakładany na polski HTML,
# żeby liczby i struktura pochodziły wprost z polskiej strony. python3 build.py  → public/en/research/small-polish-online-shops/
import re, os, json, sys
S=os.path.expanduser('~/projects/site/public/')
pl=open(S+'badania/index.html').read()
m=pl[pl.index('<main'):pl.index('</main>')+7]
m=re.sub(r'<nav class="crumb".*?</nav>\n?','',m,flags=re.S)   # okruszki dokłada tools/crumbs.py
# część o rejestrze luk WordPressa ma własną stronę EN (/en/research/)
a=m.index('<h2 id="rejestr">'); b=m.index('<h2 id="metoda">')
m=m[:a]+'<h2 id="register">WordPress vulnerability register</h2>\n<p class="sub">Our recount of 12 months of plugin and theme records in a public vulnerability register is on a separate page: <a href="/en/research/">WordPress plugin and theme vulnerabilities in numbers</a>.</p>\n\n'+m[b:]
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dict.json')))
miss=[]
for k,v in sorted(D.items(), key=lambda kv:-len(kv[0])):
    if k not in m: miss.append(k)
    m=m.replace(k,v)
if miss: print('NIEUŻYTE:',miss)
# opracowania, które mają wersję angielską → link do niej; pozostałe zostają polskie z dopiskiem
for plu,enu in (('/blog/php-po-koncu-wsparcia/','/en/blog/php-end-of-life-on-live-shops/'),('/blog/strony-nie-ma-a-serwer-mowi-ok/','/en/blog/missing-page-returns-200/'),('/blog/17-sklepow-odsloniety-plik-po-tygodniu/','/en/blog/we-reported-exposed-files-to-17-shops/')):
    x=f'<a href="{plu}">Full write-up and caveats (in Polish) →'; assert x in m, plu
    m=m.replace(x,f'<a href="{enu}">Full write-up and caveats →')
m=m.replace('<a href="/blog/analityka-przed-kliknieciem-526-sklepow/">Full write-up and caveats (in Polish) →</a>','<a href="/en/blog/who-knows-you-are-browsing-an-online-shop/">Plain-language article →</a> <a href="/blog/analityka-przed-kliknieciem-526-sklepow/" hreflang="pl">Full write-up and caveats (in Polish) →</a>')
m=re.sub(r'<a href="(/blog/[^"]+)">Full write-up and caveats \(in Polish\)', r'<a href="\1" hreflang="pl">Full write-up and caveats (in Polish)', m)
# liczby i daty
MON=['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
m=re.sub(r'(\d{1,2}(?:–\d{1,2})?)\.(\d\d)\.(20\d\d)', lambda x:f'{x.group(1)} {MON[int(x.group(2))]} {x.group(3)}', m)
m=re.sub(r'(\d{1,2}(?:–\d{1,2})?) listopada (20\d\d)', r'\1 November \2', m)
m=re.sub(r'(\d{1,2}(?:–\d{1,2})?) listopada', r'\1 November', m)
m=re.sub(r'(?<![\d.])(\d+),(\d)(?!\d)', r'\1.\2', m)      # 8,7 → 8.7
m=re.sub(r'(\d)[  ]%', r'\1%', m)
m=re.sub(r'(\d+) (?:z|ze) (\d+)', r'\1 of \2', m)
m=re.sub(r'<small>z (\d+)</small>', r'<small>of \1</small>', m)
m=m.replace('12× phpinfo','12× phpinfo').replace('×',' ×').replace('12 ×','12×').replace('10 ×','10×').replace('2 ×','2×').replace('1 ×','1×').replace('1200  × 1200','1200 × 1200')
left=sorted(set(re.findall(r'[^<>]*[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ][^<>]*', m)))
if left:
    print('ZOSTAŁO PO POLSKU:'); [print('  ',x[:160]) for x in left]; 
T='Small Polish online shops in numbers'
DESC='Our own measurements from November 2026: speed, security, updates and SEO basics in small Polish online shops. Every number comes with its sample, measurement date and method.'
U='https://webskan.com/en/research/small-polish-online-shops/'
ld={"@context":"https://schema.org","@type":"Dataset","name":T,"description":DESC,"url":U,"inLanguage":"en","datePublished":"2026-12-02","dateModified":"2026-12-02","creator":{"@type":"Organization","name":"Webskan","url":"https://webskan.com/"},"keywords":["online shops","Poland","page speed","security headers","DMARC","WordPress","PHP"],"isBasedOn":"https://webskan.com/badania/"}
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{T} – Webskan research</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{U}">
<link rel="alternate" hreflang="en" href="{U}">
<link rel="alternate" hreflang="pl" href="https://webskan.com/badania/">
<meta property="og:title" content="{T}">
<meta property="og:description" content="{DESC}">
<meta property="og:type" content="website">
<meta property="og:url" content="{U}">
<meta property="og:image" content="{U}chart-shops-2026-11.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#0E3B43">
<script type="application/ld+json">{json.dumps(ld)}</script>
<link rel="stylesheet" href="/style.css">
</head>
<body><div class="wrap"><header><a class="logo" href="/en/">web<span>skan</span></a><nav><a href="/en/blog/">Blog</a><a href="/en/research/list/">Research</a><a href="/en/#pricing">Pricing</a><a href="/en/#faq">FAQ</a><a href="/badania/" hreflang="pl">PL</a></nav></header>
{m}
<footer>© 2026 Webskan · <a href="/en/blog/">Blog</a> · <a href="/en/research/list/">Research</a> · <a href="/en/terms/">Terms</a> · <a href="/en/privacy/">Privacy policy</a> · <a href="/developers/">For developers</a> · <a href="https://www.linkedin.com/company/webskan-com/" rel="noopener">LinkedIn</a> · contact: <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer></div><script src="/badania.js"></script>
</body>
</html>
'''
out=S+'en/research/small-polish-online-shops/'; os.makedirs(out,exist_ok=True); open(out+'index.html','w').write(html); print('ok',out)
