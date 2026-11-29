// Grafika wpisu LinkedIn 1200x1200: trzy liczby z /badania/ (te same co w tekście wpisu).
//   node tools/linkedin-post.mjs → docs/brand/linkedin/wpis-sklepy-2026-11.png
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const out = '/home/agent/projects/site/docs/brand/linkedin/wpis-sklepy-2026-11.png';
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync('/home/agent/projects/site/public/fonts/' + f).toString('base64');
const rows = [
  ['8,7 s', 'tyle klient czeka na główną treść typowego sklepu na telefonie', 'mediana z 526 sklepów · Google: słabo od 4 s'],
  ['3 z 4', 'sklepów nie każe skrzynkom zatrzymywać maili podszywających się pod sklep', '432 z 565 domen · brak blokującej reguły DMARC'],
  ['1 z 11', 'sklepów ma na serwerze plik widoczny dla każdego, choć nie powinien', '24 z 255 sklepów · pomiar 9–11 listopada'],
];
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Bricolage;src:url(${font('bricolage.woff2')});font-weight:500 800;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Bricolage;src:url(${font('bricolage-ext.woff2')});font-weight:500 800;unicode-range:U+0100-02BA}
@font-face{font-family:Plex;src:url(${font('plexsans.woff2')});font-weight:400 600;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Plex;src:url(${font('plexsans-ext.woff2')});font-weight:400 600;unicode-range:U+0100-02BA}
@font-face{font-family:PlexMono;src:url(${font('plexmono.woff2')});font-weight:500;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:PlexMono;src:url(${font('plexmono-ext.woff2')});font-weight:500;unicode-range:U+0100-02BA}
*{box-sizing:border-box}body{margin:0;width:1200px;height:1200px;overflow:hidden;background:#F3F5F4;font-family:Plex,sans-serif;color:#12262A}
.h{background:#0E3B43;padding:56px 72px 52px;color:#fff}
.k{font:500 21px PlexMono;letter-spacing:.1em;text-transform:uppercase;color:#E9B949;margin:0 0 16px}
.t{font:700 58px/1.05 Bricolage;letter-spacing:-1.5px;margin:0}
.r{display:flex;align-items:center;gap:44px;padding:62px 72px;border-bottom:1px solid #D9E0DE}
.n{font:800 118px/1 Bricolage;letter-spacing:-4px;color:#14666B;width:400px;flex:none;white-space:nowrap}
.d{font:600 33px/1.22 Bricolage;margin:0 0 10px;text-wrap:balance}
.s{font:500 19px/1.4 PlexMono;color:#5A6B6B;margin:0}
.f{position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;align-items:center;font:500 20px PlexMono;color:#5A6B6B}
.l{font:700 40px Bricolage;letter-spacing:-1px;color:#0E3B43}.l span{color:#14666B}
</style><div class="h"><p class="k">Pomiary własne · listopad 2026</p><p class="t">Małe polskie sklepy internetowe<br>w trzech liczbach</p></div>
${rows.map(([n, d, s]) => `<div class="r"><div class="n">${n}</div><div><p class="d">${d}</p><p class="s">${s}</p></div></div>`).join('')}
<div class="f"><span>Źródło: webskan.com/badania/ · to nie jest próba losowa</span><span class="l">web<span>skan</span></span></div>`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 1200, height: 1200 } })).newPage();
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({ path: out }); await b.close(); console.log('ok');
