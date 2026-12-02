# Strona „Przydatne narzędzia” (/narzedzia/) i „Useful tools” (/en/tools/). Zlecenie Kamila 2.12.2026 14:40:
# zebrać w jednym miejscu wszystko, co da się u nas sprawdzić samemu (skan strony, sklep z wpisu o analityce [Kamil 2.12 15:19], poczta ze strony o urzędach, zależności, MCP).
# Nowe narzędzie = nowy słownik w T[...] w OBU językach. Formularze: skan → /api/scan, poczta → /poczta.js (identyfikatory mc-*).
# Style .tools* na końcu style.css. Po zmianie: python3 tools/strony/narzedzia/gen.py
import os,json,html,re
SITE=os.path.expanduser('~/projects/site/public')
HONEY='<input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">'
P=dict(
 pl=dict(path='narzedzia/',alt='/en/tools/',url='https://webskan.com/narzedzia/',alturl='https://webskan.com/en/tools/',og='https://webskan.com/og-pl-6eb22e56.png',
  title='Przydatne narzędzia – Webskan',h1='Przydatne narzędzia',eyebrow='Bezpłatne narzędzia',
  desc='Bezpłatne narzędzia Webskan w jednym miejscu: skan strony, kto wie o wizycie w sklepie, ochrona adresu e-mail, luki w zależnościach aplikacji i audyt dla agentów AI.',
  lead='Wszystko, co można u nas sprawdzić od ręki, zebrane w jednym miejscu. Bez konta i bez opłat.',
  nav='<nav><a href="/blog/">Blog</a><a href="/badania/lista/">Badania</a><a href="/#cena">Cennik</a><a class="m-hide" href="/#faq">FAQ</a><a href="/en/tools/" hreflang="en">EN</a></nav>',
  home='/',jump='Na tej stronie',
  more='Narzędzia powstają przy naszych badaniach. <a href="/badania/lista/">Zobacz listę badań</a>.',
  tools=[
   dict(id='strona',k='Strona internetowa',h='Sprawdź swoją stronę',short='Skan strony',
    p='Wpisz adres. Za 30 sekund zobaczysz cztery oceny: szybkość, dostępność, bezpieczeństwo i widoczność w Google, a pod nimi najważniejsze usterki.',
    form='<form class="scanform" action="/api/scan" method="post"><input type="hidden" name="lang" value="pl">'+HONEY+'<input type="text" name="url" inputmode="url" placeholder="twojafirma.pl" aria-label="Adres strony" required maxlength="500"><button class="btn" type="submit">Sprawdź stronę</button></form>',
    facts=['za darmo','bez rejestracji','bez dostępu do strony']),
   dict(id='sklep',k='Sklep internetowy',h='Sprawdź, komu sklep mówi o&nbsp;Twojej wizycie',short='Kto wie o wizycie w sklepie',
    p='Wpisz adres dowolnego sklepu. Skan otwiera jego stronę główną bez klikania i pokazuje, co w tym czasie wyszło do Google Analytics i do piksela Mety. Jeśli to Twój sklep, przy okazji zobaczysz jego szybkość na telefonie, ochronę poczty i podstawowe zabezpieczenia.',
    form='<form class="scanform" action="/api/scan" method="post"><input type="hidden" name="lang" value="pl">'+HONEY+'<input type="text" name="url" inputmode="url" placeholder="ulubionysklep.pl" aria-label="Adres sklepu" required maxlength="500"><button class="btn" type="submit">Sprawdź sklep</button></form>',
    src='Narzędzie z badania: <a href="/blog/kto-wie-ze-ogladasz-sklep-internetowy/">w 6 sklepach na 10 Google albo Facebook wie o wizycie, zanim cokolwiek klikniesz</a>'),
   dict(id='poczta',k='Poczta e-mail',h='Sprawdź, czy ktoś może podszyć się pod Twój adres <span class="nw">e-mail</span>',short='Ochrona adresu e-mail',
    p='Wpisz adres e-mail urzędu albo firmy. Wystarczy sama końcówka po znaku @. Zobaczysz, czy fałszywa wiadomość z tej domeny powinna zostać zatrzymana. Niczego nie wysyłamy na ten adres: odczytujemy tylko publiczne instrukcje.',
    form='<form class="scanform" id="mc-form" action="#poczta"><input type="text" id="mc-q" name="q" inputmode="email" autocomplete="off" placeholder="urzad@gmina-przykladowa.pl" required maxlength="254" aria-label="Adres e-mail albo domena"><button class="btn" type="submit">Sprawdź</button></form>\n<div id="mc-out" class="mc-out" aria-live="polite"></div>\n<noscript><p>Formularz wymaga włączonego JavaScriptu. To samo sprawdzisz w serwisie CERT Polska: <a href="https://bezpiecznapoczta.cert.pl/">bezpiecznapoczta.cert.pl</a>.</p></noscript>',
    src='Narzędzie z badania: <a href="/blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad/">723 z 2&nbsp;746 urzędów bez pełnej ochrony adresu e-mail</a>'),
   dict(id='zaleznosci',k='Dla programistów',h='Sprawdź zależności aplikacji',short='Zależności aplikacji',
    p='Wyślij plik zależności aplikacji w Pythonie albo Node.js, na przykład <code>requirements.txt</code> lub <code>package-lock.json</code>. Po kilku sekundach zobaczysz, które pakiety mają znane luki bezpieczeństwa i do jakiej wersji je zaktualizować.',
    btn=('Sprawdź zależności','/zaleznosci/',None)),
   dict(id='mcp',k='Dla programistów · po angielsku',h='Audyt strony dla agenta AI',short='Audyt dla agenta AI',
    p='Serwer MCP: agent programujący, na przykład Claude Code albo Cursor, sam sprawdza stronę, którą właśnie wdrożył, a po poprawkach sprawdza ją ponownie. Plan darmowy działa bez rejestracji i bez klucza.',
    btn=('Instrukcja podłączenia','/developers/','en')),
  ]),
 en=dict(path='en/tools/',alt='/narzedzia/',url='https://webskan.com/en/tools/',alturl='https://webskan.com/narzedzia/',og='https://webskan.com/og-en-ece907e5.png',
  title='Useful tools – Webskan',h1='Useful tools',eyebrow='Free tools',
  desc='Free Webskan tools in one place: a website scan, a check of who a shop tells about your visit, an e-mail spoofing protection check, known vulnerabilities in application dependencies and an audit for AI agents.',
  lead='Everything you can check here right away, in one place. No account, no charge.',
  nav='<nav><a href="/en/blog/">Blog</a><a href="/en/research/list/">Research</a><a href="/en/#pricing">Pricing</a><a class="m-hide" href="/en/#faq">FAQ</a><a href="/narzedzia/" hreflang="pl">PL</a></nav>',
  home='/en/',jump='On this page',
  more='We build these tools alongside our research. <a href="/en/research/list/">See the list of studies</a>.',
  tools=[
   dict(id='site',k='Website',h='Check your own site',short='Website scan',
    p='Enter the address. In 30 seconds you will see four scores: speed, accessibility, security and visibility in Google, with the most important problems listed below them.',
    form='<form class="scanform" action="/api/scan" method="post"><input type="hidden" name="lang" value="en">'+HONEY+'<input type="text" name="url" inputmode="url" placeholder="yourcompany.com" aria-label="Website address" required maxlength="500"><button class="btn" type="submit">Check the site</button></form>',
    facts=['free','no sign-up','no access to your site needed']),
   dict(id='shop',k='Online shop',h='Check who a shop tells about your visit',short='Who knows about a shop visit',
    p='Enter the address of any shop. The scan opens its home page without clicking and shows what went to Google Analytics and to the Meta Pixel in that time. If it is your shop, you will also see its speed on a phone, its e-mail protection and its basic security.',
    form='<form class="scanform" action="/api/scan" method="post"><input type="hidden" name="lang" value="en">'+HONEY+'<input type="text" name="url" inputmode="url" placeholder="favouriteshop.com" aria-label="Shop address" required maxlength="500"><button class="btn" type="submit">Check the shop</button></form>',
    src='A tool from our study: <a href="/en/blog/who-knows-you-are-browsing-an-online-shop/">in 6 shops out of 10, Google or Facebook knows about your visit before you click anything</a>'),
   dict(id='email',k='E-mail',h='Check whether someone can send <span class="nw">e-mail</span> pretending to be&nbsp;you',short='E-mail address protection',
    p='Enter an e-mail address of a company or a public office. The part after the @ sign is enough. You will see whether a fake message from this domain should be stopped. We send nothing to this address: we only read the domain’s public settings.',
    form='<form class="scanform" id="mc-form" action="#email"><input type="text" id="mc-q" name="q" inputmode="email" autocomplete="off" placeholder="office@example.com" required maxlength="254" aria-label="E-mail address or domain"><button class="btn" type="submit">Check</button></form>\n<div id="mc-out" class="mc-out" aria-live="polite"></div>\n<noscript><p>The form requires JavaScript. You can check the same thing in the CERT Polska service: <a href="https://bezpiecznapoczta.cert.pl/">bezpiecznapoczta.cert.pl</a>.</p></noscript>',
    src='A tool from our study: <a href="/en/blog/can-someone-send-email-pretending-to-be-your-local-office/">723 of 2,746 Polish local government offices without full protection of their <span class="nw">e-mail</span> address</a>'),
   dict(id='dependencies',k='For developers',h='Check your application dependencies',short='Application dependencies',
    p='Upload the dependency file of a Python or Node.js application, for example <code>requirements.txt</code> or <code>package-lock.json</code>. A few seconds later you will see which packages have known security vulnerabilities and which version to update to.',
    btn=('Check dependencies','/en/dependencies/',None)),
   dict(id='mcp',k='For developers',h='A website audit for your AI agent',short='Audit for an AI agent',
    p='An MCP server: a coding agent such as Claude Code or Cursor checks the site it has just deployed, and checks it again after the fixes. The free plan works with no sign-up and no key.',
    btn=('How to connect it','/developers/',None)),
  ]),
)
FOOT=dict(
 pl='<footer>© 2026 Webskan · <a href="/blog/">Blog</a> · <a href="/badania/lista/">Badania</a> · <a href="/narzedzia/">Narzędzia</a> · <a href="/regulamin/">Regulamin</a> · <a href="/prywatnosc/">Polityka prywatności</a> · <a href="/developers/" hreflang="en">Dla programistów (EN)</a> · <a href="https://www.linkedin.com/company/webskan-com/" rel="noopener">LinkedIn</a> · kontakt: <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer>',
 en='<footer>© 2026 Webskan · <a href="/en/blog/">Blog</a> · <a href="/en/research/list/">Research</a> · <a href="/en/tools/">Tools</a> · <a href="/en/terms/">Terms</a> · <a href="/en/privacy/">Privacy policy</a> · <a href="/developers/">For developers</a> · <a href="https://www.linkedin.com/company/webskan-com/" rel="noopener">LinkedIn</a> · contact: <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer>')
def nb(x): return re.sub(r'(?<![\w<"=/#-])([aiouwzAIOUWZ]) (?![^<]*>)',r'\1&nbsp;',x)
def tool(t,i):
    global PL
    s=f'<section class="tool{" tool-main" if i==0 else ""}" id="{t["id"]}" aria-labelledby="{t["id"]}-h">\n<p class="tk">{t["k"]}</p>\n<h2 id="{t["id"]}-h">{t["h"]}</h2>\n<p>{nb(t["p"]) if PL else t["p"]}</p>\n'
    if 'form' in t: s+=t['form']+'\n'
    if 'facts' in t: s+='<p class="tfacts">'+''.join(f'<span>{f}</span>' for f in t['facts'])+'</p>\n'
    if 'btn' in t:
        lab,href,hl=t['btn']; s+=f'<p class="tgo"><a class="btn sec" href="{href}"'+(f' hreflang="{hl}"' if hl else '')+f'>{lab}</a></p>\n'
    if 'src' in t: s+=f'<p class="tsrc">{t["src"]}</p>\n'
    return s+'</section>'
for lang,L in P.items():
    PL=lang=='pl'
    if PL: L['lead']=nb(L['lead'])
    ld={"@context":"https://schema.org","@type":"CollectionPage","name":L['h1']+' – Webskan',"description":L['desc'],"url":L['url'],"inLanguage":lang,
        "publisher":{"@type":"Organization","name":"Webskan","url":"https://webskan.com/"},
        "mainEntity":{"@type":"ItemList","itemListElement":[{"@type":"ListItem","position":i+1,"name":re.sub('<[^>]+>','',t['h']),"url":L['url']+'#'+t['id']} for i,t in enumerate(L['tools'])]}}
    e=html.escape
    out=(f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{L["title"]}</title>\n'
     f'<meta name="description" content="{e(L["desc"])}"><link rel="canonical" href="{L["url"]}">\n'
     f'<meta property="og:title" content="{e(L["title"])}"><meta property="og:description" content="{e(L["desc"])}"><meta property="og:type" content="website"><meta property="og:url" content="{L["url"]}"><meta property="og:image" content="{L["og"]}"><meta name="twitter:card" content="summary_large_image">\n'
     '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0E3B43">\n'
     f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>\n'
     f'<link rel="alternate" hreflang="pl" href="{P["pl"]["url"]}"><link rel="alternate" hreflang="en" href="{P["en"]["url"]}"><link rel="alternate" hreflang="x-default" href="{P["en"]["url"]}">\n'
     f'<link rel="stylesheet" href="/style.css"></head><body><div class="wrap"><header><a class="logo" href="{L["home"]}">web<span>skan</span></a>{L["nav"]}</header>\n'
     '<main class="res tools"><section class="hero">\n'
     f'<p class="eyebrow">{L["eyebrow"]}</p>\n<h1>{L["h1"]}</h1>\n<p class="lead">{L["lead"]}</p>\n</section>\n'
     f'<nav class="tjump" aria-label="{L["jump"]}">'+''.join(f'<a href="#{t["id"]}">{t["short"]}</a>' for t in L['tools'])+'</nav>\n'
     '<div class="tgrid">\n'+'\n'.join(tool(t,i) for i,t in enumerate(L['tools']))+'\n</div>\n'
     f'<p class="tmore">{L["more"]}</p>\n'
     '<script src="/poczta.js" defer></script>\n</main>\n'
     f'{FOOT[lang]}</div><script src="/prefill.js" defer></script><script src="/totop.js" defer></script></body></html>\n')
    d=os.path.join(SITE,L['path']); os.makedirs(d,exist_ok=True); open(os.path.join(d,'index.html'),'w').write(out)
print('narzedzia ok')
