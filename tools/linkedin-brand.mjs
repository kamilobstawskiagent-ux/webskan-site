// Grafiki strony firmowej LinkedIn w stylu v5: logo 400x400 i baner 1128x191 (x2 = 2256x382).
//   node tools/linkedin-brand.mjs   → docs/brand/linkedin/{logo-400.png,baner-1128x191.png}
// Baner: lewe ~260 px wolne (na komputerze logo strony zasłania lewy dolny róg).
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const out = '/home/agent/projects/site/docs/brand/linkedin/';
fs.mkdirSync(out, { recursive: true });
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync('/home/agent/projects/site/public/fonts/' + f).toString('base64');
const logo = `<!doctype html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0E3B43"/><rect x="17" y="17" width="30" height="30" rx="7.5" fill="none" stroke="#E9B949" stroke-width="4.2"/><path d="M24.5 32h15" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/></svg></body>`;
const banner = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Bricolage;src:url(${font('bricolage.woff2')});font-weight:500 800;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:Bricolage;src:url(${font('bricolage-ext.woff2')});font-weight:500 800;unicode-range:U+0100-02BA}
@font-face{font-family:PlexMono;src:url(${font('plexmono.woff2')});font-weight:500;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:PlexMono;src:url(${font('plexmono-ext.woff2')});font-weight:500;unicode-range:U+0100-02BA}
body{margin:0;width:1128px;height:191px;overflow:hidden;background:#0E3B43 radial-gradient(60% 190% at 100% 0,rgba(233,185,73,.24),transparent 60%);position:relative;color:#fff}
.c{position:absolute;left:300px;right:60px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}
.w{font:700 58px/1 Bricolage;letter-spacing:-2px}.w span{color:#E9B949}
.t{font:500 18.5px/1.4 PlexMono;color:#CFE0DE;margin-top:12px;white-space:nowrap}
.d{position:absolute;right:-50px;bottom:-110px;width:230px;height:230px;border:27px solid rgba(233,185,73,.11);border-radius:56px}
</style><div class="d"></div><div class="c"><div class="w">web<span>skan</span></div><div class="t">audyt stron WWW · własne badania bezpieczeństwa stron</div></div>`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [html, W, H, name, dsf] of [[logo, 400, 400, 'logo-400.png', 1], [banner, 1128, 191, 'baner-1128x191.png', 2]]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf })).newPage();
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out + name }); await p.close();
  console.log('ok', name);
}
await b.close();
