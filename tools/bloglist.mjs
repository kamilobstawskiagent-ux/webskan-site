// Dzieli listę wpisów na indeksie bloga na dwie części: pomiary (własne dane) i poradniki.
// Użycie: node tools/bloglist.mjs   (idempotentne; nowy wpis z danymi dopisać do DATA)
import fs from 'node:fs';
const DATA = {
  pl: ['przekreslona-cena-najnizsza-cena-z-30-dni-sklepy', 'okienko-z-ciasteczkami-odmowa-trudniejsza-niz-zgoda', 'falszywe-strony-znane-nazwy-lista-ostrzezen-cert', 'falszywe-e-maile-94-znane-marki', 'prestashop-woocommerce-shopify-wizyta-przed-kliknieciem', 'szukasz-psychiatry-kto-wie-o-wizycie-na-stronie-poradni', 'czy-ktos-moze-wyslac-maila-udajac-twoj-urzad', 'kto-wie-ze-ogladasz-sklep-internetowy', 'analityka-przed-kliknieciem-526-sklepow', 'pomiar-526-sklepow-internetowych', 'dmarc-spf-565-sklepow', 'wordpress-luki-aktywnie-wykorzystywane-2026', 'luki-w-motywach-wordpressa-12-miesiecy', 'luki-we-wtyczkach-wordpressa-12-miesiecy', 'strony-nie-ma-a-serwer-mowi-ok', 'security-txt-527-sklepow', 'php-po-koncu-wsparcia', '17-sklepow-odsloniety-plik-po-tygodniu', 'skan-255-sklepow-internetowych'],
  en: ['crossed-out-prices-30-day-lowest-price-polish-online-shops', 'cookie-banners-refusing-harder-than-accepting-polish-sites', 'well-known-names-cert-polska-warning-list', 'fake-emails-94-well-known-brands-in-poland', 'prestashop-woocommerce-shopify-what-a-shop-sends-before-any-click', 'looking-for-a-psychiatrist-who-knows-you-visited-the-clinic-website', 'can-someone-send-email-pretending-to-be-your-local-office', 'who-knows-you-are-browsing-an-online-shop', 'wordpress-plugin-vulnerabilities-12-months', 'missing-page-returns-200', 'php-end-of-life-on-live-shops', 'we-reported-exposed-files-to-17-shops'],
};
const T = {
  pl: { file: 'public/blog/index.html', a: ['pomiary', 'Nasze pomiary'], b: ['poradniki', 'Poradniki'] },
  en: { file: 'public/en/blog/index.html', a: ['measurements', 'Our measurements'], b: ['guides', 'Guides'] },
};
for (const lang of ['pl', 'en']) {
  const t = T[lang]; let h = fs.readFileSync(t.file, 'utf8');
  const lis = [...h.matchAll(/<li><a href="\/(?:en\/)?blog\/([^"\/]+)\/">[\s\S]*?<\/li>/g)];
  const first = h.search(/<nav class="postjump"|<ul class="postlist">/);
  const end = h.lastIndexOf('</ul>', h.indexOf('<section class="fullbox">')) + 5;
  if (!lis.length || first < 0 || end < first) throw new Error('nie znam układu: ' + t.file);
  const A = lis.filter(m => DATA[lang].includes(m[1])), B = lis.filter(m => !DATA[lang].includes(m[1]));
  const missing = DATA[lang].filter(s => !lis.some(m => m[1] === s)); if (missing.length) throw new Error('brak wpisów: ' + missing);
  const sec = ([id, name], arr) => `<h2 class="posthead" id="${id}">${name} <span class="muted">${arr.length}</span></h2>\n<ul class="postlist">\n${arr.map(m => m[0]).join('\n')}\n</ul>`;
  const out = `<nav class="postjump" aria-label="${lang === 'pl' ? 'Działy bloga' : 'Blog sections'}"><a href="#${t.a[0]}">${t.a[1]} (${A.length})</a><a href="#${t.b[0]}">${t.b[1]} (${B.length})</a></nav>\n${sec(t.a, A)}\n${sec(t.b, B)}`;
  fs.writeFileSync(t.file, h.slice(0, first) + out + h.slice(end));
  console.log(lang, A.length, B.length);
}
