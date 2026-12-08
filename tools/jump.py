#!/usr/bin/env python3
# Tagi nawigacji pod leadem (p.postjump) + strzałka „do góry” (/totop.js) na stronach badań i wpisach.
# Kamil 2.12: tagi są cenne, mają być też na innych wpisach; brakowało strzałki do góry; odstępy mają być równe.
# Idempotentne. Nowa strona = nowy wpis w JUMP (etykieta, id; trzeci element = początek tekstu h2, któremu nadać id).
# Uruchamiać po każdym generowaniu strony (razem z crumbs.py). --totop-all dodaje samą strzałkę do wszystkich wpisów bloga.
import re, os, sys, glob, html
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
JUMP={
 'blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad':[('Sprawdź swój urząd','sprawdz'),('Od czego to zależy','firmy'),('Co mówi prawo','prawo'),('Mapa województw','mapa'),('Dane do pobrania','dane')],
 'en/blog/can-someone-send-email-pretending-to-be-your-local-office':[('Check an office','check'),('What it depends on','companies'),('What the law says','law'),('Map of regions','map'),('Data to download','data')],
 'blog/prestashop-woocommerce-shopify-wizyta-przed-kliknieciem':[('Wynik','wynik'),('Czego nie mówi','nie-mowi'),('Sprawdź u siebie','u-siebie'),('Co piszą platformy','platformy'),('Metoda','metoda')],
 'en/blog/prestashop-woocommerce-shopify-what-a-shop-sends-before-any-click':[('Result','result'),('What it does not say','does-not-say'),('Check your shop','your-shop'),('What the platforms say','platforms'),('Method','method')],
 'blog/szukasz-psychiatry-kto-wie-o-wizycie-na-stronie-poradni':[('Wynik','wynik'),('Podstrony','podstrony'),('„Odrzuć”','odrzuc'),('Dla Ciebie','dla-ciebie'),('Co zrobić','co-zrobic'),('Sprawdź stronę','sprawdz'),('Prawo','prawo')],
 'en/blog/looking-for-a-psychiatrist-who-knows-you-visited-the-clinic-website':[('Result','result'),('Subpages','subpages'),('“Reject”','reject'),('For you','for-you'),('What to do','what-to-do'),('Check a site','check'),('Law','law')],
 'blog/kto-wie-ze-ogladasz-sklep-internetowy':[('Co sprawdziliśmy','co-sprawdzilismy','Co sprawdziliśmy'),('Przykład','przyklad','Jak to wygląda'),('Co to znaczy dla Ciebie','dla-ciebie','Co to znaczy'),('Co możesz zrobić','co-zrobic','Co możesz zrobić'),('Sprawdź sklep','sprawdz-sklep','Sprawdź dowolny sklep')],
 'en/blog/who-knows-you-are-browsing-an-online-shop':[('What we checked','what-we-checked','What we checked'),('Example','example','What it looks like'),('What it means for you','for-you','What this means'),('What you can do','what-to-do','What you can do'),('Check a shop','check-a-shop','Check any shop')],
 'badania/freemius-sdk-wersje':[('Dla właściciela strony','owner-h'),('Co jest w paczkach','result'),('Wersje','versions'),('Popularne wtyczki','top'),('CVE-2024-13362','cve'),('Metoda','method'),('Dane','data')],
 'en/research/freemius-sdk-versions':[('For site owners','owner-h'),('What the packages contain','result'),('Versions','versions'),('Popular plugins','top'),('CVE-2024-13362','cve'),('Method','method'),('Data','data')],
 'badania':[('Zestawienie','zestawienie'),('Pomiary sklepów','pomiary'),('Rejestr luk WordPressa','rejestr'),('Metoda','metoda'),('Cytowanie','cytowanie')],
 'en/research/small-polish-online-shops':[('Summary','zestawienie'),('Shop measurements','pomiary'),('WordPress vulnerabilities','register'),('Method','metoda'),('Citing','cytowanie')],
 'en/research':[('Summary','summary'),('Last 12 months','record'),('Used in attacks','exploited'),('Bundled libraries','bundled'),('Method','method'),('Citing','citing')],
}
# Zwykłe wpisy bloga: etykiety w tools/jump-labels.json ({"posts":{ścieżka:[{label,id,h2,has_id}]}}), h2 dopasowywane po pełnym tekście.
import json
_lab=os.path.join(os.path.dirname(os.path.abspath(__file__)),'jump-labels.json')
H2TXT={}
if os.path.exists(_lab):
    for p,its in json.load(open(_lab))['posts'].items():
        if p in JUMP: continue
        JUMP[p]=[(it['label'],it['id']) for it in its]
        H2TXT[p]={it['id']:it['h2'] for it in its}
def _plain(x): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',x))).strip()
def setids(s,path):
    for i,txt in H2TXT.get(path,{}).items():
        if f'id="{i}"' in s: continue
        ms=[m for m in re.finditer(r'<h2([^>]*)>(.*?)</h2>',s,flags=re.S) if _plain(m.group(2))==_plain(txt)]
        assert len(ms)==1,(path,txt,len(ms))
        m=ms[0]; assert 'id=' not in m.group(1),(path,txt)
        s=s[:m.start()]+f'<h2 id="{i}"{m.group(1)}>'+s[m.start()+3+len(m.group(1))+1:]
    return s
TOTOP='<script src="/totop.js" defer></script>'
def totop(s):
    if TOTOP in s: return s
    return s.replace('</body>',TOTOP+'</body>',1)
for path,items in JUMP.items():
    f=os.path.join(S,path,'index.html'); s=open(f).read()
    s=re.sub(r'\n?<p class="postjump"[^>]*>.*?</p>','',s,flags=re.S)
    s=setids(s,path)
    for it in items:
        if len(it)==3:
            label,i,start=it
            if f'id="{i}"' in s: continue
            m=re.search(r'<h2>(?='+re.escape(start)+')',s)
            assert m,(path,start)
            s=s[:m.start()]+f'<h2 id="{i}">'+s[m.end():]
    for it in items: assert f'id="{it[1]}"' in s,(path,it[1])
    aria='Na tej stronie' if not path.startswith('en/') else 'On this page'
    nav='\n<p class="postjump" role="navigation" aria-label="'+aria+'">'+''.join(f'<a href="#{it[1]}">{html.escape(it[0])}</a>' for it in items)+'</p>'
    m=re.search(r'<p class="lead">.*?</p>',s,flags=re.S); assert m,path
    s=s[:m.end()]+nav+s[m.end():]
    s=totop(s); open(f,'w').write(s); print('ok',path)
if '--totop-all' in sys.argv:
    n=0
    for f in glob.glob(S+'/blog/*/index.html')+glob.glob(S+'/en/blog/*/index.html')+[S+'/badania/lista/index.html',S+'/en/research/list/index.html']:
        s=open(f).read(); t=totop(s)
        if t!=s: open(f,'w').write(t); n+=1
    print('totop dodane:',n)
