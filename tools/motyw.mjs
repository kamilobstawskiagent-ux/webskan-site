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
/* platformy (5.12): tło z Groka (trzy sklepy bez kopert); koperty rysuje kod w proporcji do procentów (1 koperta ≈ 5 % sklepów: 11 / 7 / 3) */
.k-platformy{background:#153B44}
.k-platformy .ill{position:absolute;left:75px;top:44px;width:1050px;height:auto;-webkit-mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent);mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent)}
.k-platformy .band{position:absolute;left:0;right:0;bottom:0;height:72px;background:#14353C;z-index:1}
.k-platformy .logo,.k-platformy .txt,.k-platformy .head,.k-platformy .lab,.k-platformy .env{z-index:2}
.k-platformy .txt{left:auto;right:56px;top:36px;width:760px;text-align:right}.k-platformy .txt h1{font-size:46px;line-height:1.02;letter-spacing:-1.5px}.k-platformy .txt p{font-size:22px;line-height:1.28;margin-top:10px}
.k-platformy .head{display:none}
.k-platformy .foot{display:none}
.k-platformy .lab{position:absolute;bottom:14px;width:290px;margin-left:-145px;text-align:center;font:600 21px/1 Plex;color:#EAF2F1;white-space:nowrap}.k-platformy .lab b{font:800 40px/1 Bricolage;color:#E9B949;margin-left:10px;letter-spacing:-1px}
.k-platformy .l1{left:404px}.k-platformy .l2{left:673px}.k-platformy .l3{left:940px}
.k-platformy .env{position:absolute;left:0;top:0}.k-platformy .env.t{display:none}
body.tel.k-platformy .env.o{display:none}body.tel.k-platformy .env.t{display:block}
body.tel.k-platformy .ill{display:none}body.tel.k-platformy .ill2{display:block;position:absolute;left:0;top:-85px;width:800px}
body.tel.k-platformy{background:#1B3C45}body.tel.k-platformy .band{height:128px;background:#22393E}
body.tel.k-platformy .txt{display:none}
body.tel.k-platformy .head{display:block;position:absolute;left:30px;right:30px;top:104px;text-align:center}
body.tel.k-platformy .head h1{font-size:50px;line-height:1;white-space:nowrap}body.tel.k-platformy .head p{margin-top:12px;font-size:25px;line-height:1.26}
body.tel.k-platformy .logo{display:flex;left:50%;transform:translateX(-50%)}
body.tel.k-platformy .foot{display:block;z-index:2;left:0;right:0;top:auto;bottom:10px;text-align:center;font-size:20px}
body.tel.k-platformy .lab{bottom:42px;width:250px;margin-left:-125px;font-size:21px;line-height:1.1}body.tel.k-platformy .lab b{display:block;font-size:46px;margin:5px 0 0}
body.tel.k-platformy .l1{left:237px}body.tel.k-platformy .l2{left:456px}body.tel.k-platformy .l3{left:673px}
/* marki (10.12): scena z Groka „koperta w masce w szczelinie na listy”; puste miejsce po lewej (og) i u góry (tel) na napis; liczby 17 z 94 sprawdza research-podszycie/wpis/page.py */
.k-marki{background:#063D4C}.k-marki .ill{left:0;top:-22px;width:1200px;height:675px}
.k-marki .txt{top:168px;width:560px}.k-marki .txt h1{font-size:112px;line-height:.95;letter-spacing:-4px}.k-marki .txt p{font-size:31px;line-height:1.26;margin-top:20px}
.k-marki .head{display:none}.k-marki .foot{z-index:2}
body.tel.k-marki .ill{display:none}body.tel.k-marki .ill2{display:block;position:absolute;left:0;top:-67px;width:800px}
body.tel.k-marki .txt{display:none}body.tel.k-marki .logo{display:flex;left:50%;top:34px;transform:translateX(-50%)}
body.tel.k-marki .head{display:block;position:absolute;z-index:2;left:40px;right:40px;top:96px;text-align:center}
/* odrzuc (14.12): scena z Groka „dwa takie same przyciski: jeden pod ręką, drugi wysoko, drabinka o dwóch stopniach”; puste miejsce po lewej (og) i u góry (tel) na napis; liczbę 70 % sprawdza research-odrzuc/wpis/page.py */
.k-odrzuc{background:#05434E}body.tel.k-odrzuc{background:#093C49}.k-odrzuc .ill{left:0;top:-22px;width:1200px;height:675px}
.k-odrzuc .txt{top:150px;width:540px}.k-odrzuc .txt h1{font-size:128px;line-height:.95;letter-spacing:-4px}.k-odrzuc .txt p{font-size:31px;line-height:1.26;margin-top:20px}
.k-odrzuc .head{display:none}.k-odrzuc .foot{z-index:2}
body.tel.k-odrzuc .ill{display:none}body.tel.k-odrzuc .ill2{display:block;position:absolute;left:0;top:-34px;width:800px}
body.tel.k-odrzuc .txt{display:none}body.tel.k-odrzuc .logo{display:flex;left:44px;top:34px;transform:none}
body.tel.k-odrzuc .head{display:block;position:absolute;z-index:2;left:44px;right:60px;top:98px;text-align:left}body.tel.k-odrzuc .head h1{font-size:104px;line-height:1}body.tel.k-odrzuc .head p{font-size:28px;line-height:1.25;margin-top:4px}
body.tel.k-odrzuc .foot{left:0;right:0;bottom:16px;text-align:center;font-size:21px;white-space:nowrap;color:#EAF2F1}
/* promocje (15.12, po uwadze Kamila „dopracuj ilustracje”): scena z Groka „kobieta z lupą przy wielkiej PUSTEJ metce”; ceny i dopisek na metce rysuje kod (kwoty umowne z przykładu we wpisie: 200 / 144 / 158); liczbę 76 % sprawdza research-liczniki/wpis/page.py */
.k-promocje{background:#1C3C49}body.tel.k-promocje{background:#234551}.k-promocje .ill{left:140px;top:-22px;width:1200px;height:675px;-webkit-mask-image:linear-gradient(to right,transparent,#000 12%);mask-image:linear-gradient(to right,transparent,#000 12%)}
.k-promocje .txt{top:150px;width:570px}.k-promocje .txt h1{font-size:128px;line-height:.95;letter-spacing:-4px}.k-promocje .txt p{font-size:26px;line-height:1.26;margin-top:20px}
.k-promocje .head{display:none}.k-promocje .foot{z-index:2}
.k-promocje .tg{position:absolute;z-index:2;color:#17323A;font-family:Plex}.k-promocje .tg s{display:block;font:500 36px/1 Plex;color:#8A7C62;text-decoration-thickness:3px}.k-promocje .tg b{display:block;font:800 66px/1 Bricolage;letter-spacing:-2.5px;margin-top:8px;white-space:nowrap}
.k-promocje .tg small{display:block;font:500 20px/1.3 Plex;color:#3C4F52}.k-promocje .tg small u{text-decoration:none;font-weight:600;background:#E9B949;color:#17323A;border-radius:3px;padding:0 4px;white-space:nowrap}
.k-promocje .tg i{display:block;height:44px;background:repeating-linear-gradient(90deg,#17323A 0 3px,transparent 3px 7px,#17323A 7px 8px,transparent 8px 13px,#17323A 13px 17px,transparent 17px 20px);opacity:.55}
.k-promocje .tg.o{left:918px;top:122px;width:180px}.k-promocje .tg.o small{margin-top:34px}.k-promocje .tg.o i{margin-top:70px}
.k-promocje .tg.t{display:none}body.tel.k-promocje .tg.o{display:none}body.tel.k-promocje .tg.t{display:block;left:424px;top:428px;width:250px}body.tel.k-promocje .tg.t s{font-size:46px}body.tel.k-promocje .tg.t b{font-size:78px}body.tel.k-promocje .tg.t small{font-size:29px;margin-top:40px}body.tel.k-promocje .tg.t i{margin-top:76px;height:54px}
body.tel.k-promocje .ill{display:none}body.tel.k-promocje .ill2{display:block;position:absolute;left:0;top:0;width:800px}
body.tel.k-promocje .txt{display:none}body.tel.k-promocje .logo{display:flex;left:44px;top:34px;transform:none}
body.tel.k-promocje .head{display:block;position:absolute;z-index:2;left:44px;right:60px;top:86px;text-align:left}body.tel.k-promocje .head h1{font-size:86px;line-height:1}body.tel.k-promocje .head p{font-size:24px;line-height:1.25;margin-top:4px}
body.tel.k-promocje .foot{left:0;right:0;bottom:16px;text-align:center;font-size:21px;white-space:nowrap;color:#EAF2F1}
/* szkoly (16.12, wpis o stronach szkół): scena z Groka „matka i dziecko przed drzwiami szkoły, w środku automat do gry i ruletka” (tools/img/szkoly-drzwi*.jpg); liczbę 32 % (42 ze 131) i zdanie sprawdza research-szkoly/wpis/page.py */
.k-szkoly{background:#0c3a47}body.tel.k-szkoly{background:#184757}.k-szkoly .ill{left:0;top:-22px;width:1200px;height:675px}
.k-szkoly .txt{top:150px;width:560px}.k-szkoly .txt h1{font-size:128px;line-height:.95;letter-spacing:-4px}.k-szkoly .txt p{font-size:27px;line-height:1.26;margin-top:20px}
.k-szkoly .head{display:none}.k-szkoly .foot{z-index:2}
body.tel.k-szkoly .ill{display:none}body.tel.k-szkoly .ill2{display:block;position:absolute;left:0;top:-67px;width:800px}
body.tel.k-szkoly .txt{display:none}body.tel.k-szkoly .logo{display:flex;left:44px;top:34px;transform:none}
body.tel.k-szkoly .head{display:block;position:absolute;z-index:2;left:44px;right:60px;top:86px;text-align:left}body.tel.k-szkoly .head h1{font-size:86px;line-height:1}body.tel.k-szkoly .head p{font-size:24px;line-height:1.25;margin-top:4px}
body.tel.k-szkoly .foot{left:0;right:0;bottom:16px;text-align:center;font-size:21px;white-space:nowrap;color:#EAF2F1}
/* certlista (13.12): scena z Groka „kurtka z metką złapaną na haczyk”; puste miejsce po lewej (og) i u góry (tel) na napis; liczbę 69 % sprawdza research-cert-lista/wpis/page.py */
.k-certlista{background:#20424C}.k-certlista .ill{left:0;top:-22px;width:1200px;height:675px}
.k-certlista .txt{top:160px;width:590px}.k-certlista .txt h1{font-size:128px;line-height:.95;letter-spacing:-4px}.k-certlista .txt p{font-size:31px;line-height:1.26;margin-top:20px}
.k-certlista .head{display:none}.k-certlista .foot{z-index:2}
body.tel.k-certlista .ill{display:none}body.tel.k-certlista .ill2{display:block;position:absolute;left:0;top:-67px;width:800px}
body.tel.k-certlista .txt{display:none}body.tel.k-certlista .logo{display:flex;left:50%;top:34px;transform:translateX(-50%)}
body.tel.k-certlista .head{display:block;position:absolute;z-index:2;left:44px;right:200px;top:104px;text-align:left}body.tel.k-certlista .head h1{font-size:120px}body.tel.k-certlista .head p{font-size:29px;line-height:1.26}body.tel.k-certlista .logo{left:44px;transform:none}
body.tel.k-certlista .foot{left:0;right:0;bottom:16px;text-align:center;font-size:21px;white-space:nowrap;color:#EAF2F1}
body.tel.k-marki .head h1{font-size:92px;line-height:1;letter-spacing:-3px}body.tel.k-marki .head p{margin-top:10px;font-size:29px;line-height:1.24}
body.tel.k-marki .foot{left:0;right:0;bottom:12px;text-align:center;font-size:28px;color:#EAF2F1}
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
/* siłownie (29.12, uwaga Kamila „zrób zdjęcie nasze, pod Webskan”): scena z Groka „kobieta z torbą przy PUSTYM kalendarzu”; kalendarz rysuje kod: 1 lipca → 31 sierpnia = 61 dni (przykład z wpisu); liczby 28–61 pilnuje research-silownie/wpis/build.py */
.k-silownie{background:#214951}body.tel.k-silownie{background:#224851}.k-silownie .ill{left:30px;top:-22px;width:1200px;height:675px}
.k-silownie .txt{top:168px;width:500px}.k-silownie .txt h1{font-size:104px;line-height:.95;letter-spacing:-3.5px;white-space:nowrap}.k-silownie .txt p{font-size:26px;line-height:1.26;margin-top:20px}
.k-silownie .head{display:none}.k-silownie .foot{z-index:2}
.k-silownie .cal{position:absolute;z-index:2;color:#17323A;font-family:Plex}.k-silownie .cal h2{margin:0 0 5px;font:700 19px/1 Bricolage;letter-spacing:.5px;text-transform:uppercase;color:#17323A}
.k-silownie .cal .g{display:grid;grid-template-columns:repeat(7,1fr);row-gap:4px;margin-bottom:14px}
.k-silownie .cal .g span{height:var(--ch);display:grid;place-items:center;font:500 var(--cf)/1 Plex;background:#F1D9A0;color:#17323A}
.k-silownie .cal .g span.l{border-radius:99px 0 0 99px}.k-silownie .cal .g span.r{border-radius:0 99px 99px 0}
.k-silownie .cal .g span.s,.k-silownie .cal .g span.e{background:none;position:relative;font-weight:700;z-index:0}
.k-silownie .cal .g span.s::before,.k-silownie .cal .g span.e::before{content:"";position:absolute;inset:0;z-index:-2;background:#F1D9A0}
.k-silownie .cal .g span.s::before{border-radius:99px 0 0 99px}.k-silownie .cal .g span.e::before{border-radius:0 99px 99px 0}
.k-silownie .cal .g span.s::after,.k-silownie .cal .g span.e::after{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:calc(var(--ch) + 6px);height:calc(var(--ch) + 6px);margin:calc(var(--ch) / -2 - 3px) 0 0 calc(var(--ch) / -2 - 3px);border-radius:50%}
.k-silownie .cal .g span.s::after{background:#E9B949}.k-silownie .cal .g span.e{color:#fff}.k-silownie .cal .g span.e::after{background:#0E3B43}
.k-silownie .cal .lg{margin-top:2px;font:500 var(--lf)/1.45 Plex;color:#17323A}.k-silownie .cal .lg div{white-space:nowrap;display:flex;align-items:center;gap:9px}.k-silownie .cal .lg i{width:15px;height:15px;border-radius:50%;flex:none}.k-silownie .cal .lg b{font-weight:600}.k-silownie .cal .lg small{display:block;margin:3px 0 0 24px;font:500 calc(var(--lf) - 1px)/1.3 Plex;color:#3C4F52}
.k-silownie .cal.o{left:760px;top:96px;width:356px;--ch:30px;--cf:17px;--lf:18px}
.k-silownie .cal.t{display:none}body.tel.k-silownie .cal.o{display:none}body.tel.k-silownie .cal.t{display:block;left:330px;top:350px;width:376px;--ch:35px;--cf:19px;--lf:20px}body.tel.k-silownie .cal.t h2{font-size:22px}
body.tel.k-silownie .ill{display:none}body.tel.k-silownie .ill2{display:block;position:absolute;left:0;top:0;width:800px}
body.tel.k-silownie .txt{display:none}body.tel.k-silownie .logo{display:flex;left:44px;top:34px;transform:none}
body.tel.k-silownie .head{display:block;position:absolute;z-index:2;left:44px;right:60px;top:86px;text-align:left}body.tel.k-silownie .head h1{font-size:86px;line-height:1}body.tel.k-silownie .head p{font-size:24px;line-height:1.25;margin-top:4px}
body.tel.k-silownie .foot{left:0;right:0;bottom:16px;text-align:center;font-size:21px;white-space:nowrap;color:#EAF2F1}
`;
const logo = `<div class="logo"><i></i><div>web<span>skan</span></div></div>`;
const mug = `<svg viewBox="0 0 120 100" width="120" height="100"><rect x="22" y="18" width="56" height="66" rx="8" fill="#0E3B43"/><path d="M78 34h10a14 14 0 0 1 0 28H78" fill="none" stroke="#0E3B43" stroke-width="9"/><rect x="34" y="38" width="32" height="6" rx="3" fill="#E9B949"/></svg>`;
const heart = `<svg viewBox="0 0 120 100" width="120" height="100"><circle cx="60" cy="50" r="38" fill="#0E3B43"/><path d="M44 42a9 9 0 0 1 16-5a9 9 0 0 1 16 5c0 12-16 22-16 22s-16-10-16-22z" fill="#E9B949"/></svg>`;
export // koperty nad dachami sklepów (motyw „platformy”): n kopert nad punktem (cx, baseY), układane od dołu po `cols` w rzędzie; stałe przesunięcia zamiast losu, żeby obrazek był powtarzalny
function koperty(cls, shops, baseY, w, cols, dx, dy) {
  const h = Math.round(w * 0.68), jit = [[-3, -9], [4, 7], [-5, 12], [2, -6], [5, 10], [-2, -12], [3, 5], [-4, 8], [1, -7], [-3, 11], [4, -5]];
  let s = `<svg class="env ${cls}" width="${cls === 'o' ? 1200 : 800}" height="${cls === 'o' ? 630 : 1000}" xmlns="http://www.w3.org/2000/svg">`;
  for (const [cx, n] of shops) for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols, [jx, rot] = jit[i % jit.length];
    const x = cx + (col - (inRow - 1) / 2) * dx + jx + (row % 2 ? dx * 0.18 : 0), y = baseY - h - row * dy + (col % 2 ? -dy * 0.22 : 0);
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})"><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="3" fill="#E9B949"/><path d="M${-w / 2 + 1} 1.5 L0 ${h * 0.56} L${w / 2 - 1} 1.5" fill="none" stroke="#B9882A" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  }
  return s + '</svg>';
}
// siłownie: kalendarz lipiec + sierpień rysowany w kodzie; zaznaczone dni od 1 lipca (wypowiedzenie) do 31 sierpnia (koniec umowy) = 61 dni
const silPre = `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/silownie-kalendarz.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/silownie-kalendarz-tel.jpg').toString('base64')}">`;
function silCal(v, lang) {
  const days = (Date.UTC(2027, 7, 31) - Date.UTC(2027, 6, 1)) / 864e5; if (days !== 61) throw new Error('kalendarz: ' + days);
  const T = lang === 'pl' ? { m: ['lipiec', 'sierpień'], a: '<b>1 lipca:</b> wypowiadasz', b: '<b>31 sierpnia:</b> koniec umowy (61 dni)', c: 'przykład: Well Fitness, Just GYM, CityFit' } : { m: ['July', 'August'], a: '<b>1 July:</b> you give notice', b: '<b>31 August:</b> contract ends (61 days)', c: 'example: Well Fitness, Just GYM, CityFit' };
  const month = (mi) => `<h2>${T.m[mi]}</h2><div class="g">` + Array.from({ length: 31 }, (_, i) => { const d = i + 1; const c = mi === 0 && d === 1 ? 's' : mi === 1 && d === 31 ? 'e' : d % 7 === 1 ? 'l' : d % 7 === 0 || d === 31 ? 'r' : ''; return `<span${c ? ` class="${c}"` : ''}>${d}</span>`; }).join('') + '</div>';
  return `<div class="cal ${v}">${month(0)}${month(1)}<div class="lg"><div><i style="background:#E9B949"></i><span>${T.a}</span></div><div><i style="background:#0E3B43"></i><span>${T.b}</span></div><small>${T.c}</small></div></div>`;
}
const pages = {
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
  // wpis o platformach sklepowych (liczby 54/34/14 z research-platformy/wpis/nums.json – wpis/page.py to sprawdza; koperty: 1 ≈ 5 % sklepów)
  platformy: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/platformy-sklepy.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/platformy-sklepy-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · pomiar 27.11.2026', html: `
<div class="band"></div><div class="head"><h1>Zanim klient cokolwiek kliknie</h1><p>W naszej próbie tyle sklepów zgłosiło wizytę do Google<br>bez znaku o zgodzie albo do Facebooka.</p></div>
<div class="txt"><h1>Zanim klient cokolwiek kliknie</h1><p>W naszej próbie tyle sklepów zgłosiło wizytę do Google bez znaku o zgodzie<br>albo do Facebooka. Pomiar 27.11.2026.</p></div>
${koperty('o', [[404, 11], [673, 7], [940, 3]], 272, 34, 4, 40, 30)}${koperty('t', [[237, 11], [456, 7], [673, 3]], 572, 44, 3, 58, 46)}
<div class="lab l1">PrestaShop<b>54 %</b></div><div class="lab l2">WooCommerce<b>34 %</b></div><div class="lab l3">Shopify<b>14 %</b></div>` },
  // wpis o poczcie znanych marek (liczby z research-podszycie/wpis/nums.json; page.py pilnuje zgodności przez wpis/obrazek.json)
  marki: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/marki-maska.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/marki-maska-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · stan z 11.12.2026', html: `
<div class="head"><h1>17 z 94</h1><p>znanych marek nie prosi skrzynek o zatrzymywanie<br>fałszywych e-maili z adresem marki.</p></div>
<div class="txt"><h1>17 z 94</h1><p>znanych marek nie prosi skrzynek<br>o zatrzymywanie fałszywych e-maili<br>z adresem marki.</p></div>` },
  // wpis o liście ostrzeżeń CERT Polska (13.12): liczba główna 69 % – pilnuje research-cert-lista/wpis/page.py
  certlista: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/certlista-hak.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/certlista-hak-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · lista ostrzeżeń CERT Polska, 1.01.2025–9.12.2026', html: `
<div class="head"><h1>69 %</h1><p>fałszywych linków<br>ze znaną nazwą udaje<br>Allegro, OLX albo Vinted.</p></div>
<div class="txt"><h1>69 %</h1><p>fałszywych linków ze znaną nazwą<br>udaje Allegro, OLX albo Vinted.</p></div>` },
  // wpis o przekreślonych cenach (pomiar 14.12): liczba główna 24 % – pilnuje research-liczniki/wpis/page.py
  promocje: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/promocje-metka.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/promocje-metka-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · pomiar 14.12.2026, jeden produkt na sklep', html: `
<div class="tg o"><s>200 zł</s><b>144 zł</b><small>Najniższa cena z 30 dni przed obniżką: <u>158 zł</u></small><i></i></div><div class="tg t"><s>200 zł</s><b>144 zł</b><small>Najniższa cena z 30 dni przed obniżką: <u>158 zł</u></small><i></i></div>
<div class="head"><h1>76 %</h1><p>ze 165 promocji: przekreślona cena<br>nie zgadzała się z dopiskiem o najniższej<br>cenie z 30 dni albo dopisku nie było</p></div>
<div class="txt"><h1>76 %</h1><p>ze 165 promocji: przekreślona cena<br>nie zgadzała się z dopiskiem o najniższej<br>cenie z 30 dni albo dopisku nie było</p></div>` },
  // wpis EN o przekreślonych cenach (tłumaczenie 1:1 obrazka „promocje”; napis pilnuje research-liczniki/wpis/page_en.py)
  promocje_en: { cls: 'promocje', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/promocje-metka.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/promocje-metka-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · measured 14 Dec 2026, one product per shop', html: `
<div class="tg o"><s>PLN 200</s><b style="font-size:52px">PLN 144</b><small>Lowest price in the 30 days before the discount: <u>PLN 158</u></small><i></i></div><div class="tg t"><s>PLN 200</s><b style="font-size:66px">PLN 144</b><small>Lowest price in the 30 days before the discount: <u>PLN 158</u></small><i></i></div>
<div class="head"><h1>76%</h1><p>of 165 promotions: the crossed-out<br>price did not match the 30-day lowest-price<br>note, or there was no note</p></div>
<div class="txt"><h1>76%</h1><p>of 165 promotions: the crossed-out<br>price did not match the 30-day lowest-price<br>note, or there was no note</p></div>` },
  // wpis o stronach szkół (pobranie 15.12.2026): liczba główna 32 % (42 ze 131) – pilnuje research-szkoly/wpis/page.py
  szkoly: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/szkoly-drzwi.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/szkoly-drzwi-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · pomiar 15.12.2026', html: `
<div class="head"><h1>32 %</h1><p>cudzych stron pod adresami szkół<br>z oficjalnej listy szkół to hazard<br>(42 ze 131 adresów)</p></div>
<div class="txt"><h1>32 %</h1><p>cudzych stron pod adresami szkół<br>z oficjalnej listy szkół to hazard<br>(42 ze 131 adresów)</p></div>` },
  // wersja EN wpisu o szkołach – liczby pilnuje research-szkoly/wpis/page_en.py
  szkoly_en: { cls: 'szkoly', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/szkoly-drzwi.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/szkoly-drzwi-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · measured 15 Dec 2026', html: `
<div class="head"><h1>32%</h1><p style="font-size:30px;line-height:1.22">of someone else's sites at addresses<br>on Poland's official list of schools<br>show gambling (42 of 131 addresses)</p></div>
<div class="txt"><h1>32%</h1><p>of someone else's sites at addresses<br>on Poland's official list of schools<br>show gambling (42 of 131 addresses)</p></div>` },
  // wpis o okienkach z ciasteczkami (pomiar 8.12): liczba główna 70 % – pilnuje research-odrzuc/wpis/page.py
  odrzuc: { pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/odrzuc-drabinka.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/odrzuc-drabinka-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · pomiar 8.12.2026, widok telefonu', html: `
<div class="head"><h1>70 %</h1><p>z 37 dużych polskich serwisów:<br>w okienku z ciasteczkami trudniej<br>odmówić, niż się zgodzić</p></div>
<div class="txt"><h1>70 %</h1><p>z 37 dużych polskich serwisów:<br>w okienku z ciasteczkami trudniej<br>odmówić, niż się zgodzić</p></div>` },
  // wpis EN o okienkach z ciasteczkami (tłumaczenie 1:1 obrazka „odrzuc”; napis pilnuje research-odrzuc/wpis/page_en.py)
  odrzuc_en: { cls: 'odrzuc', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/odrzuc-drabinka.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/odrzuc-drabinka-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · measured 8 Dec 2026, phone view', html: `
<div class="head"><h1>70%</h1><p>of 37 major Polish websites:<br>in the cookie banner, refusing<br>is harder than accepting</p></div>
<div class="txt"><h1>70%</h1><p>of 37 major Polish websites:<br>in the cookie banner, refusing<br>is harder than accepting</p></div>` },
  // wpis EN o liście ostrzeżeń CERT Polska (tłumaczenie 1:1 obrazka „certlista”; napis pilnuje research-cert-lista/wpis/page_en.py)
  certlista_en: { cls: 'certlista', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/certlista-hak.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/certlista-hak-tel.jpg').toString('base64')}">`, foot: "<b>web<span>skan</span>.com</b> · CERT Polska's warning list, 1 Jan 2025–9 Dec 2026", html: `
<div class="head"><h1>69%</h1><p>of scam links with<br>a well-known name imitate<br>Allegro, OLX or Vinted.</p></div>
<div class="txt"><h1>69%</h1><p>of scam links with a well-known name<br>imitate Allegro, OLX or Vinted.</p></div>` },
  // wpis EN o poczcie znanych marek (tłumaczenie 1:1 obrazka „marki”; liczby pilnuje research-podszycie/wpis/page_en.py)
  marki_en: { cls: 'marki', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/marki-maska.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/marki-maska-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · as of 11 Dec 2026', html: `
<div class="head"><h1>17 of 94</h1><p>well-known brands in Poland do not ask mailboxes<br>to stop fake emails that use the brand’s address.</p></div>
<div class="txt"><h1>17 of 94</h1><p>well-known brands in Poland<br>do not ask mailboxes to stop fake<br>emails that use the brand’s address.</p></div>` },
  // wpis EN o platformach (tłumaczenie 1:1 obrazka „platformy”; te same liczby i koperty)
  platformy_en: { cls: 'platformy', pre: `<img class="ill" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/platformy-sklepy.jpg').toString('base64')}"><img class="ill2" src="data:image/jpeg;base64,${fs.readFileSync(root+'/tools/img/platformy-sklepy-tel.jpg').toString('base64')}">`, foot: '<b>web<span>skan</span>.com</b> · measured 27 Nov 2026', html: `
<div class="band"></div><div class="head"><h1 style="font-size:44px">Before the customer clicks anything</h1><p>In our sample, this share of shops reported the visit<br>to Google with no sign of consent, or to Facebook.</p></div>
<div class="txt"><h1>Before the customer clicks anything</h1><p>In our sample, this share of shops reported the visit to Google with no sign<br>of consent, or to Facebook. Measured 27 Nov 2026.</p></div>
${koperty('o', [[404, 11], [673, 7], [940, 3]], 272, 34, 4, 40, 30)}${koperty('t', [[237, 11], [456, 7], [673, 3]], 572, 44, 3, 58, 46)}
<div class="lab l1">PrestaShop<b>54%</b></div><div class="lab l2">WooCommerce<b>34%</b></div><div class="lab l3">Shopify<b>14%</b></div>` },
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
  // wpis o rezygnacji z siłowni (odczyt dokumentów 1.01.2027): 28–61 dni – pilnuje research-silownie/wpis/build.py
  silownie: { pre: silPre, foot: '<b>web<span>skan</span>.com</b> · dokumenty przeczytane 1.01.2027', html: `${silCal('o', 'pl')}${silCal('t', 'pl')}
<div class="head"><h1>28–61 dni</h1><p>trwa jeszcze umowa po wypowiedzeniu<br>karnetu bez terminu. Tak wynika<br>z dokumentów 5 sieci siłowni.</p></div>
<div class="txt"><h1>28–61 dni</h1><p>trwa jeszcze umowa po wypowiedzeniu karnetu bez terminu. Tak wynika z dokumentów 5 sieci siłowni.</p></div>` },
  silownie_en: { cls: 'silownie', pre: silPre, foot: '<b>web<span>skan</span>.com</b> · documents read on 1 Jan 2027', html: `${silCal('o', 'en')}${silCal('t', 'en')}
<div class="head"><h1>28–61 days</h1><p>is how long a rolling gym membership<br>still runs after you give notice, according<br>to the documents of 5 chains in Poland.</p></div>
<div class="txt"><h1 style="font-size:92px">28–61 days</h1><p>is how long a rolling gym membership still runs after you give notice, according to the documents of 5 chains in Poland.</p></div>` },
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
