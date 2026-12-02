import re,os,html
SITE=os.path.expanduser('~/projects/site/public')
# 2.12 12:20 (Kamil: obie listy mają wyglądać tak samo): te same pozycje w tej samej kolejności (najnowszy pomiar na górze).
PL=[
 dict(u='/badania/freemius-sdk-wersje/',t='Stare wersje biblioteki Freemius we wtyczkach z WordPress.org',v='61 %',c='wtyczek z biblioteką Freemius ma jej kopię starszą niż październikowe wydanie bezpieczeństwa',d='1 146 z 1 865 wtyczek z katalogu WordPress.org, które mają w sobie tę bibliotekę.',topic='WordPress',n='1 865 wtyczek',date='29.11.2026',k='wordpress wtyczki freemius sdk biblioteka bezpieczeństwo'),
 dict(u='/blog/kto-wie-ze-ogladasz-sklep-internetowy/',t='Kto wie, że oglądasz sklep internetowy',v='6 na 10',c='sklepów zgłasza wizytę do Google albo Facebooka, zanim klient cokolwiek kliknie',d='Sprawdziliśmy, co strona główna sklepu wysyła na zewnątrz przy samym wejściu, przed jakąkolwiek zgodą.',topic='Sklepy i prywatność',n='526 sklepów',date='27.11.2026',k='sklepy prywatność google facebook zgoda cookies piksel analityka'),
 dict(u='/badania/',t='Małe polskie sklepy internetowe w liczbach',v='80 %',c='sklepów pokazuje na telefonie główną treść dopiero po ponad 4 sekundach',d='To jeden z trzynastu pomiarów. W zestawieniu są też zabezpieczenia, aktualizacje, poczta i podstawy SEO, z wykresem i metodą.',topic='Sklepy',n='do 565 sklepów',date='listopad 2026',k='sklepy szybkość bezpieczeństwo aktualizacje poczta seo wordpress php dmarc'),
 dict(u='/badania/#rejestr',t='Luki we wtyczkach i motywach WordPressa, 12 miesięcy',v='44 %',c='luk we wtyczkach da się wykorzystać bez konta i bez udziału innej osoby',d='Przeliczenie publicznego rejestru luk: 5 225 z 11 932 luk we wtyczkach. Do tego: ile luk przybyło i ile ma poprawkę.',topic='WordPress',n='13 102 wpisy',date='23.11.2026',k='wordpress wtyczki motywy luki bezpieczeństwo rejestr'),
]
EN=[
 dict(u='/en/research/freemius-sdk-versions/',t='Freemius SDK versions bundled in WordPress.org plugins',v='61%',c='of plugins bundling the Freemius SDK contain no copy as new as its October security release',d='1,146 of the 1,865 WordPress.org plugins that ship the library.',topic='WordPress',n='1,865 plugins',date='29 Nov 2026',k='wordpress security plugins library freemius sdk'),
 dict(u='/en/blog/who-knows-you-are-browsing-an-online-shop/',t='Who knows you are browsing an online shop',v='6 in 10',c='shops report the visit to Google or Facebook before the customer clicks anything',d='We checked what a shop\'s home page sends out the moment you enter, before any consent.',topic='Shops and privacy',n='526 shops',date='27 Nov 2026',k='shops privacy google facebook consent cookies pixel analytics poland'),
 dict(u='/en/research/small-polish-online-shops/',t='Small Polish online shops in numbers',v='80%',c='of shops show their main content on a phone only after more than 4 seconds',d='One of thirteen measurements. The summary also covers security settings, updates, e-mail and SEO basics, with a chart and method.',topic='Online shops',n='up to 565 shops',date='November 2026',k='shops speed security updates e-mail seo poland wordpress php dmarc'),
 dict(u='/en/research/',t='WordPress plugin and theme vulnerabilities in numbers',v='44%',c='of plugin vulnerabilities can be exploited without an account and without another person taking part',d='A recount of the public vulnerability register over 12 months: 5,225 of 11,932 plugin vulnerabilities. Also: how many were added and how many have a fix.',topic='WordPress',n='13,102 records',date='23 Nov 2026',k='wordpress security plugins themes register vulnerabilities'),
]
def card(r,L):
    e=html.escape
    lang=f'<span class="rlang">{e(r["lang"])}</span>' if r.get('lang') else ''
    hl=f' hreflang="{r["hl"]}"' if r.get('hl') else ''
    k=' '.join([r['t'],r['topic'],r['c'],r['d'],r['k']]).lower()
    lab=L
    return (f'<li data-k="{e(k)}"><a class="rcard" href="{r["u"]}"{hl}>'
      f'<span class="rres"><b>{e(r["v"]).replace(" %","&nbsp;%").replace(" na ","&nbsp;na&nbsp;").replace(" in ","&nbsp;in&nbsp;")}</b><span>{e(r["c"])}</span></span>'
      f'<span class="rbody"><span class="rt">{e(r["t"])}</span><span class="rd">{e(r["d"])}</span>'
      f'<span class="rmeta"><span>{e(r["topic"])}</span><span>{lab[0]}: {e(r["n"]).replace(" ","&nbsp;")}</span><span>{lab[1]}: {e(r["date"]).replace(" ","&nbsp;")}</span>{lang}</span></span>'
      f'<span class="rgo" aria-hidden="true">→</span></a></li>')
JS="<script>(function(){var q=document.getElementById('rs-q'),r=document.querySelectorAll('#rs-l>li'),n=document.getElementById('rs-none');q.addEventListener('input',function(){var v=q.value.trim().toLowerCase(),c=0;r.forEach(function(t){var ok=!v||t.dataset.k.indexOf(v)>-1;t.hidden=!ok;if(ok)c++});n.hidden=c>0})})();</script>"
for path,rows,L in (('badania/lista/index.html',PL,('próba','pomiar')),('en/research/list/index.html',EN,('sample','measured'))):
    p=os.path.join(SITE,path); s=open(p).read()
    new='<ol class="rlist" id="rs-l">\n'+'\n'.join(card(r,L) for r in rows)+'\n</ol>'
    s,n1=re.subn(r'(<table class="sum why plain" id="rs-t">.*?</table>|<ol class="rlist" id="rs-l">.*?</ol>)',lambda m:new,s,flags=re.S)
    s,n2=re.subn(r'<script>\(function\(\)\{var q=document.getElementById\(\'rs-q\'\).*?</script>',lambda m:JS,s,flags=re.S)
    import json
    items=[{"@type":"ListItem","position":i+1,"name":r['t']+(f" ({r['lang']})" if r.get('lang') else ''),"url":"https://webskan.com"+r['u']} for i,r in enumerate(rows)]
    s,n3=re.subn(r'"itemListElement": \[.*?\]\}\}</script>',lambda m:'"itemListElement": '+json.dumps(items,ensure_ascii=False)+'}}</script>',s,flags=re.S); assert n3==1
    assert n1==1 and n2==1,(n1,n2)
    open(p,'w').write(s)
print('ok')
