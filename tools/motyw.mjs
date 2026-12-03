// Obrazki do wpisów dla zwykłych ludzi – motyw „telefon” (wybrany przez Kamila 30.11.2026).
// node tools/motyw.mjs <klucz|all> [katalog wyjściowy]  → <nazwa>-og.png (1200×630), <nazwa>-tel.png (800×1000, do wpisu na telefonie)
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(`${root}/public/fonts/${f}`).toString('base64');
const base = `
@font-face{font-family:Bricolage;src:url(${font('bricolage.woff2')});font-weight:500 800;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Bricolage;src:url(${font('bricolage-ext.woff2')});font-weight:500 800;unicode-range:U+0100-02BA}
@font-face{font-family:Plex;src:url(${font('plexsans.woff2')});font-weight:400 600;unicode-range:U+0000-00FF,U+2000-206F,U+2192}
@font-face{font-family:Plex;src:url(${font('plexsans-ext.woff2')});font-weight:400 600;unicode-range:U+0100-02BA}
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#0E3B43 radial-gradient(90% 110% at 100% 0,rgba(233,185,73,.22),transparent 60%);font-family:Plex,system-ui,sans-serif;color:#EAF2F1;position:relative}
.logo{position:absolute;left:64px;top:44px;display:flex;align-items:center;gap:12px;font:700 34px/1 Bricolage;letter-spacing:-1px;color:#fff}.logo span{color:#E9B949}
.logo i{width:38px;height:38px;border:5px solid #E9B949;border-radius:9px;background:linear-gradient(#fff,#fff) center/19px 5px no-repeat}
.foot{position:absolute;left:64px;bottom:36px;font:500 20px Plex;color:#9DBDB9}
h1{font:800 76px/0.98 Bricolage;letter-spacing:-2.5px;color:#E9B949;margin:0}
p{font:500 30px/1.25 Plex;margin:18px 0 0;color:#fff}
.txt{position:absolute;left:64px;top:150px;width:560px}
.phone{position:absolute;right:70px;top:54px;width:430px;height:640px;border-radius:44px;background:#F6F3EC;border:10px solid #072B31;box-shadow:0 30px 60px rgba(0,0,0,.35);padding:34px 24px;color:#17323A;transform:rotate(3deg);transform-origin:50% 50%}
.bar{font:600 17px Plex;color:#6A7F84;margin-bottom:16px}
.mail{background:#fff;border-radius:18px;padding:20px 20px 22px;box-shadow:0 2px 0 rgba(0,0,0,.06)}
.from{display:flex;gap:12px;align-items:center}.av{width:46px;height:46px;border-radius:50%;background:#0E3B43;color:#E9B949;font:700 20px Bricolage;display:grid;place-items:center;flex:none}
.nm{font:600 20px Plex}.ad{font:500 15px Plex;color:#6A7F84}
.sub{font:700 23px/1.2 Bricolage;margin:16px 0 8px}.body{font:400 17px/1.4 Plex;color:#3C555B}
.btn{margin-top:14px;background:#E4573D;color:#fff;font:600 17px Plex;border-radius:10px;padding:11px 0;text-align:center}
.btn.calm{background:#0E3B43}
.stamp{position:absolute;right:-30px;top:318px;transform:rotate(-12deg);border:5px solid #E4573D;color:#E4573D;font:800 30px Bricolage;padding:6px 16px;border-radius:10px;background:rgba(246,243,236,.94);letter-spacing:1px;white-space:nowrap}
.mail2{margin-top:14px;background:#fff;border-radius:18px;padding:16px 20px;opacity:.55}
.prod{height:150px;border-radius:12px;background:#E7E1D3;display:grid;place-items:center;margin-bottom:14px}
.price{font:700 22px Bricolage;margin-top:4px}
.chip{position:absolute;left:-46px;display:flex;align-items:center;gap:10px;background:#fff;border:4px solid #E4573D;color:#B23A24;font:700 21px Bricolage;padding:9px 16px 9px 12px;border-radius:999px;box-shadow:0 10px 24px rgba(0,0,0,.28);white-space:nowrap}
.chip i{width:14px;height:14px;border-radius:50%;background:#E4573D;flex:none}
/* wariant pionowy: sam telefon, większy, do wpisu oglądanego na telefonie */
body.tel .logo,body.tel .txt{display:none}
body.tel .phone{left:50%;right:auto;top:70px;margin-left:-215px;transform:scale(1.62) rotate(2deg);transform-origin:50% 0}
body.tel .chip{left:2px!important}
body.tel .foot{left:0;right:0;text-align:center;font-size:26px;bottom:30px}
.cookie{position:absolute;left:14px;right:14px;top:398px;background:#17323A;color:#fff;border-radius:18px;padding:15px 16px 16px;box-shadow:0 -8px 24px rgba(0,0,0,.22)}
.cookie div{font:500 15.5px/1.3 Plex}.cookie p{display:flex;gap:10px;margin:12px 0 0}
.cookie span{flex:1;text-align:center;font:600 16px Plex;border-radius:10px;padding:9px 0;border:2px solid #fff}.cookie span+span{background:#E9B949;border-color:#E9B949;color:#17323A}
.head{display:none}
/* sklepy (2.12, uwagi Kamila): okienko zgód w telefonie, liczba u góry, jaśniejsza i większa stopka */
.k-sklepy .foot{bottom:32px;font-size:25px;color:#EAF2F1}.foot b{font:700 1.08em Bricolage;color:#fff;letter-spacing:-.5px}.foot b span{color:#E9B949}
.k-sklepy .mail2,.k-sklepy .btn{display:none}
.k-sklepy .c1{top:118px}.k-sklepy .c2{top:186px;left:-18px}.k-sklepy .stamp{top:292px}
body.tel.k-sklepy .head{display:block;position:absolute;left:0;right:0;top:34px;text-align:center}
body.tel.k-sklepy .head h1{font-size:74px}body.tel.k-sklepy .head p{margin-top:10px;font-size:28px}
body.tel.k-sklepy .phone{top:196px;height:462px;transform:scale(1.5) rotate(0deg)}
body.tel.k-sklepy .prod{height:104px}
body.tel.k-sklepy .cookie{top:auto;bottom:14px}
body.tel.k-sklepy .c1{top:96px}body.tel.k-sklepy .c2{top:154px}body.tel.k-sklepy .stamp{top:236px;right:-22px}
body.tel.k-sklepy .foot{font-size:31px;bottom:34px}

/* zdrowie (3.12 wieczór): ilustracja od Kamila (Grok, scena „próg poradni”) jako tło, napisy nakładam ja */
.k-zdrowie{background:#144450}
.ill{position:absolute;left:0;top:0;width:1200px;height:675px}
.k-zdrowie .txt{top:132px;width:540px}.k-zdrowie .txt h1{font-size:62px;letter-spacing:-2px}.k-zdrowie .txt p{font-size:26px;line-height:1.32}
.k-zdrowie .foot{z-index:2;bottom:26px;font-size:23px;color:#EAF2F1}
.ill2{display:none}body.tel.k-zdrowie .ill{display:none}body.tel.k-zdrowie .ill2{display:block;position:absolute;left:0;bottom:-40px;width:800px}
body.tel.k-zdrowie .shade{position:absolute;left:0;right:0;top:0;height:380px;background:linear-gradient(#144450 0,#144450 300px,rgba(20,68,80,0) 100%)}
body.tel.k-zdrowie .shade2{position:absolute;left:0;right:0;bottom:0;height:130px;background:linear-gradient(rgba(14,50,58,0),rgba(14,50,58,.92) 62%)}
body.tel.k-zdrowie .head{display:block;position:absolute;z-index:2;left:44px;right:44px;top:40px;text-align:center}
body.tel.k-zdrowie .head h1{font-size:68px}body.tel.k-zdrowie .head p{margin-top:16px;font-size:30px;line-height:1.28}
body.tel.k-zdrowie .foot{font-size:27px;bottom:24px}

/* facebook (4.12): ilustracja od Kamila (Grok, scena „but z wystawy na tablicy reklamowej”), plik poziomy + pionowy (pionowy doszedł 4.12 00:40) */
.k-facebook{background:#143642}
.k-facebook .ill{position:absolute;left:0;top:auto;bottom:-78px;width:1200px;height:auto}
.k-facebook .txt{top:112px;width:1072px}.k-facebook .txt h1{font-size:54px;line-height:1.02;letter-spacing:-1.8px}.k-facebook .txt p{font-size:25px;line-height:1.3;margin-top:12px}
.k-facebook .foot{z-index:2;left:auto;right:64px;bottom:auto;top:52px;font-size:21px;color:#EAF2F1}
.k-facebook .head{display:none}.k-facebook .foot u{text-decoration:none}body:not(.tel).k-facebook .foot b,body:not(.tel).k-facebook .foot u{display:none}
.k-facebook .shade{position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(#143642 30%,rgba(20,54,66,0))}
body.tel.k-facebook .ill{display:none}body.tel.k-facebook .ill2{display:block;position:absolute;left:0;top:0;width:800px}
.k-facebook .logo,.k-facebook .txt{z-index:2}
body.tel.k-facebook .shade{display:none}
body.tel.k-facebook .txt{display:none}
body.tel.k-facebook .head{display:block;position:absolute;z-index:2;left:40px;right:40px;top:150px;text-align:center}
body.tel.k-facebook .head h1{font-size:72px;line-height:1}body.tel.k-facebook .head p{margin-top:22px;font-size:32px;line-height:1.28}
body.tel.k-facebook .logo{display:flex;left:50%;transform:translateX(-50%)}
body.tel.k-facebook .foot{left:0;right:0;top:auto;bottom:26px;text-align:center;font-size:27px}
/* google (3.12 noc): ilustracja od Kamila (Grok, scena „sortownia”) jako tło; wolne miejsce jest u góry, więc napis idzie szerokim pasem */
.k-google{background:#144450}
.k-google .txt{top:112px;width:1072px}.k-google .txt h1{font-size:54px;line-height:1.02;letter-spacing:-1.8px}.k-google .txt p{font-size:25px;line-height:1.3;margin-top:12px}
.k-google .foot{z-index:2;left:auto;right:64px;bottom:auto;top:52px;font-size:21px;color:#EAF2F1}
.k-google .head{display:none}.k-google .foot u{text-decoration:none}body:not(.tel).k-google .foot b,body:not(.tel).k-google .foot u{display:none}
body.tel.k-google .ill{display:none}body.tel.k-google .ill2{display:block;position:absolute;left:0;bottom:-250px;width:800px}
body.tel.k-google .txt{display:none}
body.tel.k-google .head{display:block;position:absolute;z-index:2;left:44px;right:44px;top:118px;text-align:center}
body.tel.k-google .head h1{font-size:66px;line-height:1}body.tel.k-google .head p{margin-top:18px;font-size:30px;line-height:1.28}
body.tel.k-google .logo{left:50%;transform:translateX(-50%)}
body.tel.k-google .foot{left:0;right:0;top:auto;bottom:26px;text-align:center;font-size:27px}
`;
const logo = `<div class="logo"><i></i><div>web<span>skan</span></div></div>`;
const mug = `<svg viewBox="0 0 120 100" width="120" height="100"><rect x="22" y="18" width="56" height="66" rx="8" fill="#0E3B43"/><path d="M78 34h10a14 14 0 0 1 0 28H78" fill="none" stroke="#0E3B43" stroke-width="9"/><rect x="34" y="38" width="32" height="6" rx="3" fill="#E9B949"/></svg>`;
const heart = `<svg viewBox="0 0 120 100" width="120" height="100"><circle cx="60" cy="50" r="38" fill="#0E3B43"/><path d="M44 42a9 9 0 0 1 16-5a9 9 0 0 1 16 5c0 12-16 22-16 22s-16-10-16-22z" fill="#E9B949"/></svg>`;
export const pages = {
  // wpis /blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad/
  urzedy: { foot: 'webskan.com · 2 746 urzędów, 30.11.2026', html: `
<div class="txt"><h1>Ten e‑mail nie jest z urzędu</h1><p>Adres nadawcy zgadza się co do litery. Co czwarty urząd w Polsce nie każe zatrzymywać takich podróbek.</p></div>
<div class="phone"><div class="bar">Odebrane</div>
<div class="mail"><div class="from"><div class="av">UG</div><div><div class="nm">Urząd Gminy</div><div class="ad">sekretariat@gmina-przykladowa.pl</div></div></div>
<div class="sub">Niedopłata za odbiór odpadów</div><div class="body">Prosimy o dopłatę 38,40 zł do piątku. Po terminie naliczymy odsetki.</div><div class="btn">Zapłać teraz</div></div>
<div class="mail2"><div class="nm">Biblioteka</div><div class="ad">Przypomnienie o zwrocie książek</div></div>
<div class="stamp">PODRÓBKA</div></div>` },
  // wpis /en/blog/can-someone-send-email-pretending-to-be-your-local-office/ (tłumaczenie obrazka „urzedy”)
  urzedy_en: { cls: 'urzedy', foot: 'webskan.com · 2,746 Polish local offices, 30 Nov 2026', html: `
<div class="txt"><h1>This e‑mail is not from the office</h1><p>The sender's address matches letter for letter. One in four local offices in Poland does not tell mailboxes to stop such fakes.</p></div>
<div class="phone"><div class="bar">Inbox</div>
<div class="mail"><div class="from"><div class="av">MO</div><div><div class="nm">Municipal Office</div><div class="ad">office@example-municipality.pl</div></div></div>
<div class="sub">Underpayment for waste collection</div><div class="body">Please pay the outstanding PLN 38.40 by Friday. Interest will be charged after the deadline.</div><div class="btn">Pay now</div></div>
<div class="mail2"><div class="nm">Library</div><div class="ad">Reminder to return your books</div></div>
<div class="stamp">FAKE</div></div>` },
  // wpis /blog/kto-wie-ze-ogladasz-sklep-internetowy/
  sklepy: { foot: '<b>web<span>skan</span>.com</b> · 526 sklepów, 27.11.2026', html: `
<div class="head"><h1>6 na 10 sklepów</h1><p>zgłasza wizytę użytkownika, zanim ten cokolwiek kliknie</p></div>
<div class="txt"><h1>Wchodzisz tylko popatrzeć</h1><p>W 6 sklepach na 10 informacja o wizycie idzie do Google albo Facebooka, zanim cokolwiek klikniesz.</p></div>
<div class="phone"><div class="bar">Sklep internetowy</div>
<div class="mail"><div class="prod">${mug}</div><div class="nm">Kubek ceramiczny</div><div class="price">49,00 zł</div><div class="btn calm">Do koszyka</div></div>
<div class="mail2"><div class="nm">Podobne produkty</div><div class="ad">Filiżanka, dzbanek, podstawka</div></div>
<div class="cookie"><div>Ta strona używa plików cookie. Zgadzasz się?</div><p><span>Odrzucam</span><span>Akceptuję</span></p></div>
<div class="chip c1"><i></i>Google już wie</div>
<div class="chip c2"><i></i>Facebook już wie</div>
<div class="stamp">0 KLIKNIĘĆ</div></div>` },
  // wpis /en/blog/who-knows-you-are-browsing-an-online-shop/ (tłumaczenie 1:1 obrazka „sklepy”)
  sklepy_en: { cls: 'sklepy', foot: '<b>web<span>skan</span>.com</b> · 526 Polish shops, 27 Nov 2026', html: `
<div class="head"><h1>6 in 10 shops</h1><p>report the visit before the visitor clicks anything</p></div>
<div class="txt"><h1>You are just looking</h1><p>In 6 shops out of 10, word of your visit goes to Google or Facebook before you click anything.</p></div>
<div class="phone"><div class="bar">Online shop</div>
<div class="mail"><div class="prod">${mug}</div><div class="nm">Ceramic mug</div><div class="price">$12.00</div><div class="btn calm">Add to cart</div></div>
<div class="mail2"><div class="nm">Similar products</div><div class="ad">Cup, jug, coaster</div></div>
<div class="cookie"><div>This site uses cookies. Do you agree?</div><p><span>Reject</span><span>Accept</span></p></div>
<div class="chip c1"><i></i>Google already knows</div>
<div class="chip c2"><i></i>Facebook already knows</div>
<div class="stamp">0 CLICKS</div></div>` },
  // wpis o stronach zdrowia (pomiar 3.12.2026) – ten sam układ co „sklepy”
  // liczby (110 z 339) muszą się zgadzać z research-zdrowie/wpis/nums.json – page.py to sprawdza
  zdrowie: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/zdrowie-prog.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/zdrowie-prog-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · 339 stron poradni, pomiar 3.12.2026', html: `
<div class="head"><h1>Zero kliknięć. Google albo Facebook już wie</h1><p>Co trzecia strona poradni zdrowia psychicznego (110 z 339) daje im znać, że na nią wszedłeś, zanim cokolwiek klikniesz.</p></div>
<div class="txt"><h1>Zero kliknięć. Google albo Facebook już wie</h1><p>Co trzecia strona poradni zdrowia psychicznego (110 z 339) daje im znać, że na nią wszedłeś, zanim cokolwiek klikniesz.</p></div>
<div class="shade"></div><div class="shade2"></div>` },
  // wpis EN o stronach zdrowia (tłumaczenie obrazka „zdrowie”; liczby jak wyżej – page_en.py to sprawdza)
  zdrowie_en: { cls: 'zdrowie', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/zdrowie-prog.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/zdrowie-prog-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · 339 clinic websites, 3 Dec 2026', html: `
<div class="head"><h1>Zero clicks.<br>Google or Facebook already knows</h1><p>One in three mental health clinic websites in Poland (110 of 339) lets them know you opened it before you click anything.</p></div>
<div class="txt"><h1>Zero clicks. Google or Facebook already knows</h1><p>One in three mental health clinic websites in Poland (110 of 339) lets them know you opened it before you click anything.</p></div>
<div class="shade"></div><div class="shade2"></div>` },
  // wpis „Co Google robi z informacją…” (objaśniający; liczby 353 z 1 426 z research-zdrowie/wpis/nums.json – wpis-google/page.py to sprawdza)
  google: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/google-sortownia.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/google-sortownia-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b><u> · </u>wyjaśniamy, grudzień 2026', html: `
<div class="head"><h1>Co Google robi z informacją, że wszedłeś na stronę?</h1><p>Trzy możliwości: liczy odwiedziny, używa danych dla siebie, kieruje do Ciebie reklamy.</p></div>
<div class="txt"><h1>Co Google robi z informacją,<br>że wszedłeś na stronę?</h1><p>Trzy możliwości: liczy odwiedziny, używa danych dla siebie, kieruje do Ciebie reklamy.</p></div>` },
  // wpis EN o Google (tłumaczenie 1:1 obrazka „google”)
  google_en: { cls: 'google', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/google-sortownia.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/google-sortownia-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b><u> · </u>explainer, December 2026', html: `
<div class="head"><h1>What does Google do with the information that you visited a website?</h1><p>Three possibilities: it counts visits, uses the data for itself, targets ads at you.</p></div>
<div class="txt"><h1>What does Google do with the information<br>that you visited a website?</h1><p>Three possibilities: it counts visits, uses the data for itself, targets ads at you.</p></div>` },
  // wpis „Co Facebook robi z informacją…” (objaśniający, bez liczb na obrazku)
  facebook: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/facebook-but.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/facebook-but-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b><u> · </u>wyjaśniamy, grudzień 2026', html: `
<div class="shade"></div><div class="head"><h1>Co Facebook robi z informacją, że wszedłeś na stronę?</h1><p>Jego narzędzie służy reklamom. To, co oglądałeś, może wrócić do Ciebie w reklamie.</p></div>
<div class="txt"><h1>Co Facebook robi z informacją,<br>że wszedłeś na stronę?</h1><p>Jego narzędzie służy reklamom. To, co oglądałeś, może wrócić do Ciebie w reklamie.</p></div>` },
  // wpis EN o Facebooku (tłumaczenie 1:1 obrazka „facebook”)
  facebook_en: { cls: 'facebook', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/facebook-but.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/facebook-but-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b><u> · </u>explainer, December 2026', html: `
<div class="shade"></div><div class="head"><h1>What does Facebook do with the information that you visited a website?</h1><p>Its tool is built for advertising. What you looked at can come back to you in an ad.</p></div>
<div class="txt"><h1>What does Facebook do with the information<br>that you visited a website?</h1><p>Its tool is built for advertising. What you looked at can come back to you in an ad.</p></div>` },
};
if (process.argv[1] && process.argv[1].endsWith('motyw.mjs')) {
  const which = process.argv[2] || 'all', out = process.argv[3] || '.';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [k, v] of Object.entries(pages)) {
    if (which !== 'all' && which !== k) continue;
    for (const [suf, w, h, cls] of [['og', 1200, 630, ''], ['tel', 800, 1000, 'tel']]) {
      const pg = await b.newPage({ viewport: { width: w, height: h } });
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${base}body{width:${w}px;height:${h}px}</style></head><body class="${cls} k-${v.cls || k}">${v.pre || ''}${logo}${v.html}<div class="foot">${v.foot}</div></body></html>`);
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(out, `${k}-${suf}.png`) });
      await pg.close();
    }
  }
  await b.close();
}
