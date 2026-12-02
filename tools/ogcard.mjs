// Karty Open Graph 1200×630 dla stron badań (styl karty Freemius EN): node tools/ogcard.mjs
// Powód (2.12): polska strona Freemius miała angielską kartę, a listy badań i /en/research/ ogólną kartę z ceną audytu.
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
const CARDS = [
  { out: 'public/badania/freemius-sdk-wersje/og-freemius-pl-2026-11-29.png', eyebrow: 'Badanie · 1 146 z 1 865 wtyczek · 29 lis 2026', big: '61 %',
    text: 'wtyczek z WordPress.org z biblioteką Freemius ma jej kopię starszą niż październikowe wydanie z poprawkami bezpieczeństwa' },
  { out: 'public/en/research/og-wp-vulns-2026-11.png', eyebrow: 'Research · 11,932 plugin records · 23 Nov 2026', big: '44%',
    text: 'of WordPress plugin vulnerabilities can be exploited without an account and without another person taking part' },
  { out: 'public/badania/lista/og-badania.png', eyebrow: 'Badania własne', title: 'Badania Webskan',
    text: 'Własne pomiary sklepów internetowych, urzędów i oprogramowania stron. Przy każdym badaniu: próba, data pomiaru i metoda.' },
  { out: 'public/en/research/list/og-research.png', eyebrow: 'Our own research', title: 'Webskan research',
    text: 'Our own measurements of online shops, public offices and website software. Every study states its sample, date and method.' },
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = c => `<style>
html,body{margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0E3B43;position:relative;color:#fff;font-family:"Plex",sans-serif}
.g{position:absolute;inset:0;background:radial-gradient(900px 520px at 100% 0,rgba(233,185,73,.20),rgba(233,185,73,0) 70%)}
.d1{position:absolute;left:860px;top:310px;width:520px;height:520px;border:46px solid rgba(233,185,73,.10);border-radius:110px}
.d2{position:absolute;left:980px;top:502px;width:190px;height:46px;border-radius:23px;background:rgba(255,255,255,.07)}
.in{position:absolute;left:72px;top:44px;right:72px;bottom:0}
.lg{display:flex;align-items:center;font:700 40px/1 "Bricolage";letter-spacing:-.02em}.lg i{box-sizing:border-box;width:44px;height:44px;border:5px solid #E9B949;border-radius:10px;margin-right:16px;background:linear-gradient(#fff,#fff) center/22px 5px no-repeat}.lg span{color:#E9B949}
.ey{font:500 21px/1 "PlexMono";letter-spacing:.08em;text-transform:uppercase;color:#9DBBB8;margin-top:36px}
.big{font:800 164px/1 "Bricolage";letter-spacing:-.04em;color:#E9B949;margin:14px 0 0 -6px;white-space:nowrap}
.tt{font:800 104px/1 "Bricolage";letter-spacing:-.03em;margin:34px 0 0 -3px}
.tx{font:700 ${c.big ? 36 : 34}px/1.2 "Bricolage";letter-spacing:-.01em;max-width:${c.big ? 720 : 760}px;margin-top:${c.big ? 10 : 30}px;text-wrap:balance}
.tx.s{font:500 30px/1.35 "Plex";letter-spacing:0;color:#DCE9E7}
.ft{position:absolute;left:0;right:0;bottom:40px;border-top:1px solid rgba(255,255,255,.18);padding-top:20px;font:500 19px/1 "PlexMono";color:#9DBBB8}
</style><div class="g"></div><div class="d1"></div><div class="d2"></div><div class="in">
<div class="lg"><i></i>web<span>skan</span></div><div class="ey">${esc(c.eyebrow)}</div>
${c.big ? `<div class="big">${esc(c.big).replace(' ', '&#8239;')}</div><div class="tx">${esc(c.text)}</div>` : `<div class="tt">${esc(c.title)}</div><div class="tx s">${esc(c.text)}</div>`}
<div class="ft">webskan.com</div></div>`;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto('https://webskan.com/badania/lista/', { waitUntil: 'load' });   // fonty i @font-face ze strony
for (const c of CARDS) {
  await page.evaluate(h => { document.body.innerHTML = h; document.body.className = ''; }, html(c));
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
  await page.screenshot({ path: c.out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log('ok', c.out);
}
await browser.close();
