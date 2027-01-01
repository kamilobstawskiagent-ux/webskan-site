import re,os,html
SITE=os.path.expanduser('~/projects/site/public')
# 2.12 12:20 (Kamil: obie listy mają wyglądać tak samo): te same pozycje w tej samej kolejności (najnowszy pomiar na górze).
PL=[
 dict(u='/blog/przekreslona-cena-najnizsza-cena-z-30-dni-sklepy/',t='Przekreślona cena: w 76 % ze 165 promocji nie zgadzała się z dopiskiem o najniższej cenie z 30 dni albo dopisku nie było',v='76 %',c='promocji: przekreślona cena nie zgadzała się z dopiskiem o najniższej cenie z 30 dni albo dopisku nie było',d='Sprawdziliśmy po jednym przecenionym produkcie w 165 polskich sklepach internetowych. W 46 dopisku o najniższej cenie nie było, w 44 powtarzał cenę, którą się płaci, w 33 podawał kwotę niższą od przekreślonej. Z przykładem i danymi do pobrania.',topic='Promocje',n='165 promocji',date='14.12.2026',k='promocje przekreślona cena najniższa cena z 30 dni obniżka rabat sklepy internetowe omnibus święta wyprzedaż'),
 dict(u='/blog/okienko-z-ciasteczkami-odmowa-trudniejsza-niz-zgoda/',t='Okienko z ciasteczkami: na 70 % z 37 dużych polskich serwisów trudniej odmówić, niż się zgodzić',v='70 %',c='dużych polskich serwisów ma okienko z ciasteczkami, w którym trudniej odmówić, niż się zgodzić',d='Zgoda to wszędzie jedno kliknięcie. Odmowa na 26 z 37 serwisów wymaga dwóch kliknięć albo jest płatna. Sprawdziliśmy też, z iloma firmami reklamowymi strona łączy się po odmowie, a z iloma po zgodzie. Z listą serwisów i danymi do pobrania.',topic='Okienka z ciasteczkami',n='37 serwisów',date='8.12.2026',k='ciasteczka cookies okienko zgoda odmowa odrzuć baner onet wp interia kliknięcia reklamy prywatność'),
 dict(u='/blog/falszywe-strony-znane-nazwy-lista-ostrzezen-cert/',t='Gdy fałszywy link ma w sobie znaną nazwę, w 69 % jest to Allegro, OLX albo Vinted',v='69 %',c='fałszywych linków ze znaną nazwą udaje Allegro, OLX albo Vinted',d='Policzyliśmy prawie pół miliona adresów stron wyłudzających dane z listy ostrzeżeń CERT Polska. Co piąty ma w sobie znaną nazwę. Sklepów jest mało, ale kilka razy więcej niż rok temu. Z wykresem i danymi do pobrania.',topic='Fałszywe linki',n='489 460 fałszywych linków',date='9.12.2026',k='fałszywe linki strony oszustwo phishing cert lista ostrzeżeń allegro olx vinted sklepy adres'),
 dict(u='/blog/falszywe-e-maile-94-znane-marki/',t='17 z 94 znanych marek nie prosi skrzynek o zatrzymywanie fałszywych e-maili',v='18 %',c='znanych marek nie prosi skrzynek o zatrzymywanie fałszywych e-maili z adresem marki',d='Sprawdziliśmy, o co 94 znane marki, banki i serwisy państwowe proszą skrzynki pocztowe: 28 prosi o odrzucanie fałszywych e-maili, 47 o odkładanie do spamu, 17 o to nie prosi. Lista z nazwami i danymi do pobrania.',topic='Marki i poczta',n='94 marki',date='11.12.2026',k='marki banki poczta e-mail dmarc podszywanie fałszywe wiadomości phishing spam'),
 dict(u='/blog/prestashop-woocommerce-shopify-wizyta-przed-kliknieciem/',t='PrestaShop, WooCommerce, Shopify: co sklep wysyła przed kliknięciem',v='54 %',c='sklepów na PrestaShop zgłasza wizytę do Google bez znaku o zgodzie albo do Facebooka, zanim klient cokolwiek kliknie',d='Te same 526 sklepów policzone osobno dla platform: PrestaShop 49 z 91, WooCommerce 51 ze 149, Shopify 5 z 37. Z zastrzeżeniami i danymi do pobrania.',topic='Sklepy i prywatność',n='526 sklepów',hn='91 sklepów na PrestaShop',date='27.11.2026',k='sklepy platformy prestashop woocommerce shopify prywatność google facebook zgoda cookies piksel analityka'),
 dict(u='/blog/szukasz-psychiatry-kto-wie-o-wizycie-na-stronie-poradni/',t='Kto wie, że wszedłeś na stronę poradni',v='32 %',c='stron poradni zdrowia psychicznego daje znać Google albo Facebookowi o wejściu, zanim cokolwiek klikniesz',d='Otworzyliśmy strony 1 426 szpitali, przychodni, poradni i aptek internetowych: 380 daje znać o wejściu przed jakimkolwiek kliknięciem. Z podziałem na rodzaje placówek i danymi do pobrania.',topic='Zdrowie i prywatność',n='1 426 stron placówek',hn='339 stron poradni',date='3.12.2026',k='zdrowie szpitale przychodnie poradnie psychiatra apteki niepłodność prywatność google facebook zgoda cookies piksel analityka'),
 dict(u='/blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad/',t='Czy ktoś może wysłać maila, udając Twój urząd?',v='26 %',c='urzędów nie każe skrzynkom odbiorców zatrzymywać wiadomości, które tylko udają urząd',d='Sprawdziliśmy ochronę adresów e-mail urzędów gmin, starostw i urzędów marszałkowskich: 723 z 2 746 bez pełnej ochrony. Z mapą województw i danymi do pobrania.',topic='Urzędy i poczta',n='2 746 urzędów',date='30.11.2026',k='urzędy gminy starostwa poczta e-mail dmarc spf podszywanie samorząd'),
 dict(u='/badania/freemius-sdk-wersje/',t='Stare wersje biblioteki Freemius we wtyczkach z WordPress.org',v='61 %',c='wtyczek z biblioteką Freemius ma jej kopię starszą niż październikowe wydanie bezpieczeństwa',d='1 146 z 1 865 wtyczek z katalogu WordPress.org, które mają w sobie tę bibliotekę.',topic='WordPress',n='1 865 wtyczek',date='29.11.2026',k='wordpress wtyczki freemius sdk biblioteka bezpieczeństwo'),
 dict(u='/blog/kto-wie-ze-ogladasz-sklep-internetowy/',t='Kto wie, że oglądasz sklep internetowy?',v='60 %',c='sklepów zgłasza wizytę do Google albo Facebooka, zanim klient cokolwiek kliknie',d='Sprawdziliśmy, co strona główna sklepu wysyła na zewnątrz przy samym wejściu, przed jakąkolwiek zgodą.',topic='Sklepy i prywatność',n='526 sklepów',date='27.11.2026',k='sklepy prywatność google facebook zgoda cookies piksel analityka'),
 dict(u='/badania/',t='Małe polskie sklepy internetowe w liczbach',v='80 %',c='sklepów pokazuje na telefonie główną treść dopiero po ponad 4 sekundach',d='To jeden z trzynastu pomiarów. W zestawieniu są też zabezpieczenia, aktualizacje, poczta i podstawy SEO, z wykresem i metodą.',topic='Sklepy',n='do 565 sklepów',date='listopad 2026',hn='526 sklepów',hdate='27.11.2026',k='sklepy szybkość bezpieczeństwo aktualizacje poczta seo wordpress php dmarc'),
 dict(u='/badania/#rejestr',t='Luki we wtyczkach i motywach WordPressa, 12 miesięcy',v='44 %',c='luk we wtyczkach da się wykorzystać bez konta i bez udziału innej osoby',d='Przeliczenie publicznego rejestru luk: 5 225 z 11 932 luk we wtyczkach. Do tego: ile luk przybyło i ile ma poprawkę.',topic='WordPress',n='11 932 luki we wtyczkach',date='23.11.2026',k='wordpress wtyczki motywy luki bezpieczeństwo rejestr'),
]
EN=[
 dict(u='/en/blog/crossed-out-prices-30-day-lowest-price-polish-online-shops/',t='Crossed-out prices: in 76% of 165 promotions, the crossed-out price did not match the 30-day lowest-price note, or there was no note',v='76%',c='of promotions: the crossed-out price did not match the 30-day lowest-price note, or there was no note',d='We checked one discounted product in each of 165 Polish online shops. In 46 there was no lowest-price note, in 44 it repeated the price you pay, in 33 it gave an amount below the crossed-out price. With an example and data to download.',topic='Promotions',n='165 promotions',date='14 Dec 2026',k='promotions crossed-out price lowest price 30 days discount sale online shops omnibus poland'),
 dict(u='/en/blog/cookie-banners-refusing-harder-than-accepting-polish-sites/',t='Cookie banners: on 70% of 37 major Polish websites, refusing is harder than accepting',v='70%',c='of major Polish websites have a cookie banner where refusing is harder than accepting',d='Accepting takes one click everywhere. Refusing takes two clicks or costs money on 26 of 37 websites. We also counted how many advertising companies the page connects to after a refusal and after consent. With the list of websites and data to download.',topic='Cookie banners',n='37 websites',date='8 Dec 2026',k='cookies cookie banner consent refuse reject onet wp interia clicks advertising privacy poland'),
 dict(u='/en/blog/well-known-names-cert-polska-warning-list/',t='When a scam link on Poland\'s warning list uses a well-known name, 69% of the time it\'s Allegro, OLX or Vinted',v='69%',c='of scam links with a well-known name imitate Allegro, OLX or Vinted',d='We counted nearly half a million addresses of phishing pages on CERT Polska\'s warning list. One in five contains a well-known name. Shops are a small share, but there are several times as many as a year ago. With a chart and data to download.',topic='Scam links',n='489,460 scam links',date='9 Dec 2026',k='scam links fake pages phishing cert polska warning list allegro olx vinted shops address poland'),
 dict(u='/en/blog/fake-emails-94-well-known-brands-in-poland/',t='17 of 94 well-known brands in Poland do not ask mailboxes to stop fake emails',v='18%',c='of well-known brands in Poland do not ask mailboxes to stop fake emails that use the brand\'s address',d='We checked what 94 well-known brands, banks and government services in Poland ask mailboxes to do: 28 ask to reject fake emails, 47 to put them in spam, 17 do not ask. Full list with names and data to download.',topic='Brands and email',n='94 brands',date='11 Dec 2026',k='brands banks email dmarc spoofing fake emails phishing spam poland'),
 dict(u='/en/blog/prestashop-woocommerce-shopify-what-a-shop-sends-before-any-click/',t='PrestaShop, WooCommerce, Shopify: what a shop sends before any click',v='54%',c='of shops on PrestaShop report the visit to Google with no sign of consent, or to Facebook, before the customer clicks anything',d='The same 526 Polish shops counted separately by platform: PrestaShop 49 of 91, WooCommerce 51 of 149, Shopify 5 of 37. With caveats and data to download.',topic='Shops and privacy',n='526 shops',hn='91 shops on PrestaShop',date='27 Nov 2026',k='shops platforms prestashop woocommerce shopify privacy google facebook consent cookies pixel analytics poland'),
 dict(u='/en/blog/looking-for-a-psychiatrist-who-knows-you-visited-the-clinic-website/',t='Who knows you opened the clinic\'s website',v='32%',c='of mental health clinic websites in Poland let Google or Facebook know about the visit before you click anything',d='We opened the websites of 1,426 Polish hospitals, clinics and online pharmacies: 380 let Google or Facebook know about the visit before any click. With a breakdown by kind of facility and data to download.',topic='Health and privacy',n='1,426 facility websites',hn='339 clinic websites',date='3 Dec 2026',k='health hospitals clinics psychiatrist pharmacies fertility privacy google facebook consent cookies pixel analytics poland'),
 dict(u='/en/blog/can-someone-send-email-pretending-to-be-your-local-office/',t='Can someone send an e-mail pretending to be your local office?',v='26%',c='of Polish local government offices do not tell mailboxes to stop messages that only pretend to come from the office',d='We checked the e-mail protection of municipal, county and regional offices in Poland: 723 of 2,746 without full protection. With a map of regions and data to download.',topic='Offices and e-mail',n='2,746 offices',date='30 Nov 2026',k='offices municipalities counties e-mail dmarc spf spoofing impersonation local government poland'),
 dict(u='/en/research/freemius-sdk-versions/',t='Freemius SDK versions bundled in WordPress.org plugins',v='61%',c='of plugins bundling the Freemius SDK contain no copy as new as its October security release',d='1,146 of the 1,865 WordPress.org plugins that ship the library.',topic='WordPress',n='1,865 plugins',date='29 Nov 2026',k='wordpress security plugins library freemius sdk'),
 dict(u='/en/blog/who-knows-you-are-browsing-an-online-shop/',t='Who knows you are browsing an online shop?',v='60%',c='of shops report the visit to Google or Facebook before the customer clicks anything',d='We checked what a shop\'s home page sends out the moment you enter, before any consent.',topic='Shops and privacy',n='526 shops',date='27 Nov 2026',k='shops privacy google facebook consent cookies pixel analytics poland'),
 dict(u='/en/research/small-polish-online-shops/',t='Small Polish online shops in numbers',v='80%',c='of shops show their main content on a phone only after more than 4 seconds',d='One of thirteen measurements. The summary also covers security settings, updates, e-mail and SEO basics, with a chart and method.',topic='Online shops',n='up to 565 shops',date='November 2026',hn='526 shops',hdate='27 Nov 2026',k='shops speed security updates e-mail seo poland wordpress php dmarc'),
 dict(u='/en/research/',t='WordPress plugin and theme vulnerabilities in numbers',v='44%',c='of plugin vulnerabilities can be exploited without an account and without another person taking part',d='A recount of the public vulnerability register over 12 months: 5,225 of 11,932 plugin vulnerabilities. Also: how many were added and how many have a fix.',topic='WordPress',n='11,932 plugin vulnerabilities',date='23 Nov 2026',k='wordpress security plugins themes register vulnerabilities'),
]
# ---------- 5.12.2026 (Kamil 09:04, 09:05): strona główna = tarcza N w kształcie logo, lista badań = mozaika F ----------
# Kolor kresek zależy od miejsca na skali 0–100, a nie od wyniku: im wyższy wynik, tym dalej w stronę koloru krytycznego
# (wcześniej każda tarcza kończyła się tą samą ochrą – uwaga Kamila „teraz jest chyba zawsze tak samo”).
import math
e=html.escape
nb=lambda x:e(x).replace(' ','&nbsp;')
tx=lambda x:re.sub(r'(\d) (?=[a-ząćęłńóśźż])',r'\1&nbsp;',re.sub(r'(?<![^\s(])([aiouwzAIOUWZ]) ',r'\1&nbsp;',e(x))).replace('e-mail','<span class="nw">e-mail</span>')
num=lambda r:int(re.match(r'\d+',r['v']).group())
SCALE=((0,'#58CFC2'),(.35,'#E9B949'),(.68,'#F0883E'),(1,'#E5484D'))
def crit(t):
    t=max(0,min(1,t))
    for (t0,c0),(t1,c1) in zip(SCALE,SCALE[1:]):
        if t<=t1:
            k=(t-t0)/(t1-t0)
            return '#'+''.join(f'{round(int(c0[i:i+2],16)+(int(c1[i:i+2],16)-int(c0[i:i+2],16))*k):02x}' for i in (1,3,5))
def cn(p,cls='',end=False):
    st=f' style="color:{crit((p-1)/99)}"' if end else ''
    return f'<b class="cn {cls}" data-n="{p}"><span class="cv">{p}</span><span class="pc"{st}>%</span></b>'
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M9 6h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
LOGO=('<svg class="lg" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#092B31"/>'
      '<rect x="14" y="14" width="36" height="36" rx="9" fill="none" stroke="#E9B949" stroke-width="5"/>'
      '<path d="M23 32h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>')
# Czasownik w znaczniku zgodny z metodą: rejestr luk przeliczyliśmy, nie skanowaliśmy.
COUNTED={'/badania/#rejestr','/en/research/'}
def mark(r,L):
    return (f'<span class="zs dk">{LOGO}<span class="zs-b"><b>{L["counted"] if r["u"] in COUNTED else L["scanned"]}</b>'
            f'<i>{nb(r.get("hn",r["n"]))} · {nb(r.get("hdate",r["date"]))}</i></span></span>')
def squircle(p,S=200,pad=10,R=46,ln=13,n=100):
    """100 kresek po obwodzie ramki z logo, od środka górnej krawędzi zgodnie z zegarem. 1 kreska = 1 %."""
    a=S-2*pad-2*R; q=math.pi*R/2; lo,hi=pad,S-pad
    segs=[('L',(S/2,lo),(1,0),(0,-1),a/2),('A',(hi-R,lo+R),-90,None,q),('L',(hi,lo+R),(0,1),(1,0),a),('A',(hi-R,hi-R),0,None,q),
          ('L',(hi-R,hi),(-1,0),(0,1),a),('A',(lo+R,hi-R),90,None,q),('L',(lo,hi-R),(0,-1),(-1,0),a),('A',(lo+R,lo+R),180,None,q),
          ('L',(lo+R,lo),(1,0),(0,-1),a/2)]
    P=4*a+4*q; out=[]; gl=[]
    for i in range(n):
        s=(i+.5)*P/n
        for kind,o,d,nrm,Ln in segs:
            if s<=Ln+1e-9: break
            s-=Ln
        if kind=='L':
            x,y,nx,ny=o[0]+d[0]*s,o[1]+d[1]*s,nrm[0],nrm[1]
        else:
            th=math.radians(d+90*s/Ln); nx,ny=math.cos(th),math.sin(th); x,y=o[0]+R*nx,o[1]+R*ny
        on=i<p
        st=f' style="--c:{crit(i/(n-1))};--i:{i}"' if on else ''
        if on: gl.append(f'<line stroke="{crit(i/(n-1))}" x1="{x:.1f}" y1="{y:.1f}" x2="{x-nx*ln:.1f}" y2="{y-ny*ln:.1f}"/>')
        out.append(f'<line class="sk{" on" if on else ""}" x1="{x:.1f}" y1="{y:.1f}" x2="{x-nx*ln:.1f}" y2="{y-ny*ln:.1f}"{st}/>')
    # 1.01.2027 (Kamil: strona zacina się na słabszym tablecie): poświata to osobna, nieruchoma warstwa (.sgl = rozmyta kopia zapalonych
    # kresek w kolorach końcowych), która pojawia się samą przezroczystością po zapaleniu kresek. Wcześniej każda kreska miała własny
    # drop-shadow (590 filtrów na stronie głównej, przeliczanych co klatkę animacji).
    glow=f'<svg class="sq sgl" viewBox="0 0 {S} {S}" aria-hidden="true" style="--p:{p}">{"".join(gl)}</svg>' if p>0 else ''
    return f'{glow}<svg class="sq" viewBox="0 0 {S} {S}" aria-hidden="true">{"".join(out)}</svg>'
def ring(p,n=100,r1=80,r2=97,size=200):
    """Pierścień z kresek w dużym kaflu mozaiki: 1 kreska = 1 %, ta sama skala koloru co tarcza na stronie głównej."""
    c=size/2; out=[]
    for i in range(n):
        a=math.radians(i*360/n-90); on=i<p
        st=f' style="--c:{crit(i/(n-1))};--i:{i}"' if on else ''
        out.append(f'<line class="tk{" on" if on else ""}" x1="{c+r1*math.cos(a):.1f}" y1="{c+r1*math.sin(a):.1f}" x2="{c+r2*math.cos(a):.1f}" y2="{c+r2*math.sin(a):.1f}"{st}/>')
    return f'<svg class="tks" viewBox="0 0 {size} {size}" stroke-width="2.4" aria-hidden="true">{"".join(out)}</svg>'
SKINS=(('s-och',''),('s-pale',''),('s-white','w2'),('s-teal','w2'),('s-cream','w2'))
def widths(n):
    """Szerokości małych kafli (1 albo 2 kolumny z 4) dobrane tak, żeby żaden rząd nie został niepełny.
    Duży kafel zajmuje 2×2, więc dwa pierwsze rzędy mają po 2 wolne kolumny, kolejne po 4.
    Wybieramy układ najbliższy wzorowi SKINS (9.12: przy 7 badaniach ostatni kafel zostawał sam w rzędzie)."""
    base=[2 if SKINS[i%len(SKINS)][1] else 1 for i in range(n)]
    def full(ws):
        cap=[2,2]; row=0; free=cap[0]
        for w in ws:
            if w>free:
                if free!=(cap[row] if row<2 else 4): return False   # rząd zostałby z dziurą
                row+=1; free=cap[row] if row<2 else 4
                if w>free: return False
            free-=w
            if free==0: row+=1; free=cap[row] if row<2 else 4
        return free==(cap[row] if row<2 else 4)
    best=None
    for mask in range(1<<n):
        ws=[2 if mask>>i&1 else 1 for i in range(n)]
        if not full(ws): continue
        d=sum(a!=b for a,b in zip(ws,base))
        if best is None or d<best[0]: best=(d,ws)
    return best[1] if best else base
nbn=lambda x:re.sub(r'(\d) (?=\d)',r'\1&nbsp;',e(x))   # wąski kafel: próba może się złamać między słowami (nie nachodzi na strzałkę)
def bento(rows,L):
    out=[]; W=widths(len(rows)-1)
    for i,r in enumerate(rows):
        p=num(r); k=e(' '.join([r['t'],r['topic'],r['c'],r['d'],r['k']]).lower())
        hl=f' hreflang="{r["hl"]}"' if r.get('hl') else ''
        m=f'<span class="bn-m"><span>{L[0]}: {nb(r.get("hn",r["n"]))}</span><span>{L[1]}: {nb(r.get("hdate",r["date"]))}</span></span>'
        if i==0:
            out.append(f'<li class="bh" data-k="{k}"><a class="bn bn-h" href="{r["u"]}"{hl} data-g>'
                f'<span class="bn-ring">{ring(p)}</span><span class="bn-k">{L[2]} · {e(r["topic"])}</span>'
                f'{cn(p,"bn-n",True)}<span class="bn-c">{tx(r["c"])}</span>{m}'
                f'<span class="bn-f"><span class="bn-t">{tx(r["t"])}</span><span class="bn-go">{ARROW}</span></span></a></li>')
        else:
            sk=SKINS[(i-1)%len(SKINS)][0]; w='w2' if W[i-1]==2 else ''
            if not w: m=f'<span class="bn-m"><span>{L[0]}: {nbn(r.get("hn",r["n"]))}</span><span>{L[1]}: {nb(r.get("hdate",r["date"]))}</span></span>'
            out.append(f'<li{f" class=\"{w}\"" if w else ""} data-k="{k}"><a class="bn {sk}" href="{r["u"]}"{hl} data-g style="--p:{p}"><i class="lvl" aria-hidden="true"></i>'
                f'<span class="bn-k">{e(r["topic"])}</span><span class="bn-t">{tx(r["t"])}</span>{cn(p,"bn-n")}'
                f'<span class="bn-c">{tx(r["c"])}</span>{m}<span class="bn-go">{ARROW}</span></a></li>')
    return '<ol class="bento" id="rs-l">\n'+'\n'.join(out)+'\n</ol>'
JS='<script src="/lista.js" defer></script>\n<script src="/liczniki.js" defer></script>'   # zewnętrzny plik: CSP (script-src self) blokuje skrypty wpisane w HTML – 2.12 wyszukiwarka nie działała
for path,rows,L in (('badania/lista/index.html',PL,('próba','pomiar','Najnowsze badanie')),('en/research/list/index.html',EN,('sample','measured','Latest study'))):
    p=os.path.join(SITE,path); s=open(p).read()
    new=bento(rows,L)
    s,n1=re.subn(r'(<table class="sum why plain" id="rs-t">.*?</table>|<ol class="(?:rlist|bento)" id="rs-l">.*?</ol>)',lambda m:new,s,flags=re.S)
    s,n2=re.subn(r'<script>\(function\(\)\{var q=document.getElementById\(\'rs-q\'\).*?</script>|<script src="/lista.js" defer></script>(?:\n<script src="/liczniki.js" defer></script>)?',lambda m:JS,s,flags=re.S)
    import json
    items=[{"@type":"ListItem","position":i+1,"name":r['t']+(f" ({r['lang']})" if r.get('lang') else ''),"url":"https://webskan.com"+r['u']} for i,r in enumerate(rows)]
    s,n3=re.subn(r'"itemListElement": \[.*?\]\}\}</script>',lambda m:'"itemListElement": '+json.dumps(items,ensure_ascii=False)+'}}</script>',s,flags=re.S); assert n3==1
    assert n1==1 and n2==1,(n1,n2)
    open(p,'w').write(s)
print('ok')

# 2.12 14:07 (Kamil): strona główna pokazuje badania jako karuzelę – po jednym kafelku z każdego badania (te same słowniki co listy)
# + wyraźny przycisk do listy. Sekcja między <section id="pomiary"|"research"> a </section>; style .rcar* w v5.css, strzałki w /karuzela.js.
def tile(r,L):
    p=num(r)
    return (f'    <li><a class="rc gN" href="{r["u"]}" draggable="false" data-g><span class="rc-k">{e(r["topic"])}</span>'
      f'<span class="gN-g">{squircle(p)}<span class="gN-c">{cn(p,"gN-n",True)}<i class="gN-l" aria-hidden="true"></i></span></span>'
      f'<span class="rc-c">{tx(r["c"])}</span><span class="rc-t">{tx(r["t"])}</span>'
      f'{mark(r,L)}<span class="rc-go">{L["go"]}<i aria-hidden="true">→</i></span></a></li>')
HOME=(
 ('index.html','pomiary',PL,dict(scanned='Zeskanowane przez Webskan',counted='Policzone przez Webskan',go='Czytaj badanie',h='Nasze badania',
   sub='Sami mierzymy polskie sklepy, urzędy, strony placówek zdrowia i&nbsp;oprogramowanie stron. Każde badanie ma próbę, datę pomiaru i opis&nbsp;metody.',
   aria='Badania Webskan',prev='Poprzednie badanie',next='Następne badanie',all='Wszystkie badania',list='/badania/lista/',
   scan='Sprawdź swoją stronę',scanh='#skan',tools='Przydatne narzędzia',toolsh='/narzedzia/')),
 ('en/index.html','research',EN,dict(scanned='Scanned by Webskan',counted='Counted by Webskan',go='Read the study',h='Our research',
   sub='We run our own measurements of Polish online shops, public offices, health websites and website software. Every study has a sample, a measurement date and a&nbsp;method.',
   aria='Webskan research',prev='Previous study',next='Next study',all='All studies',list='/en/research/list/',
   scan='Check your own site',scanh='#scan',tools='Useful tools',toolsh='/en/tools/')),
)
for path,sid,rows,L in HOME:
    p=os.path.join(SITE,path); s=open(p).read()
    sec=(f'<section id="{sid}"><div class="w">\n'
      f'  <div class="rcar-head"><div><h2>{L["h"]}</h2>\n  <p class="sub">{L["sub"]}</p></div>\n'
      f'  <a class="rcar-all" href="{L["list"]}">{L["all"]}&nbsp;({len(rows)})<i aria-hidden="true">→</i></a></div>\n'
      f'  <div class="rscene" data-rv><div class="rcar">\n  <ul class="rcar-track" tabindex="0" aria-label="{L["aria"]}">\n'+'\n'.join(tile(r,L) for r in rows)+'\n  </ul>\n'
      f'  <div class="rcar-nav" hidden><div class="rcar-dots" aria-hidden="true"></div>'
      f'<div class="rcar-btns"><button type="button" class="rcar-b" data-d="-1" aria-label="{L["prev"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
      f'<button type="button" class="rcar-b" data-d="1" aria-label="{L["next"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>\n  </div></div>\n'
      f'  <p class="stakes-cta"><a class="btn" href="{L["scanh"]}">{L["scan"]}</a><a class="rcar-more" href="{L["toolsh"]}">{L["tools"]}<i aria-hidden="true">→</i></a></p>\n'
      f'</div></section>')
    s,n=re.subn(r'<section id="'+sid+r'">.*?</section>',lambda m:sec,s,count=1,flags=re.S); assert n==1,path
    if '/karuzela.js' not in s:
        s,n=re.subn(r'(<script src="/v5\.js" defer></script>)',r'\1\n<script src="/karuzela.js" defer></script>',s,count=1); assert n==1,path
    if '/liczniki.js' not in s:
        s,n=re.subn(r'(<script src="/karuzela\.js" defer></script>)',r'\1\n<script src="/liczniki.js" defer></script>',s,count=1); assert n==1,path
    open(p,'w').write(s)
print('home ok')
