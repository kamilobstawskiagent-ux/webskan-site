#!/usr/bin/env python3
# Okruszki na stronach badań: „Badania › tytuł” z linkiem do listy badań (Kamil 2.12: z każdego badania ma być powrót na listę).
# Idempotentne. Uruchamiać po każdym wygenerowaniu strony badania; nowe badanie dopisać do PAGES.
import re, os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
PAGES=[
 ('blog/prestashop-woocommerce-shopify-wizyta-przed-kliknieciem','pl','Platformy sklepowe'),
 ('en/blog/prestashop-woocommerce-shopify-what-a-shop-sends-before-any-click','en','Shop platforms'),
 ('blog/szukasz-psychiatry-kto-wie-o-wizycie-na-stronie-poradni','pl','Kto wie, że szukasz lekarza'),
 ('en/blog/looking-for-a-psychiatrist-who-knows-you-visited-the-clinic-website','en','Who knows you are looking for a doctor'),
 ('blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad','pl','Urzędy i poczta'),
 ('badania/freemius-sdk-wersje','pl','Biblioteka Freemius we wtyczkach'),
 ('blog/kto-wie-ze-ogladasz-sklep-internetowy','pl','Kto wie, że oglądasz sklep'),
 ('badania','pl','Małe polskie sklepy w liczbach'),
 ('en/blog/can-someone-send-email-pretending-to-be-your-local-office','en','Local offices and e-mail'),
 ('en/research/freemius-sdk-versions','en','Freemius SDK in plugins'),
 ('en/blog/who-knows-you-are-browsing-an-online-shop','en','Who knows you are browsing a shop'),
 ('en/research/small-polish-online-shops','en','Small Polish online shops in numbers'),
 ('en/research','en','WordPress vulnerabilities in numbers'),
]
L={'pl':('/badania/lista/','Badania','Ścieżka'),'en':('/en/research/list/','Research','Breadcrumb')}
for path,lang,title in PAGES:
    f=os.path.join(S,path,'index.html'); s=open(f).read()
    s=re.sub(r'<nav class="crumb".*?</nav>\n?','',s,flags=re.S)
    href,name,aria=L[lang]
    nav=f'<nav class="crumb" aria-label="{aria}"><a href="{href}">{name}</a><span aria-hidden="true">›</span><b>{title}</b></nav>\n'
    i=s.index('<p class="eyebrow">'); s=s[:i]+nav+s[i:]
    open(f,'w').write(s); print('ok',path)
