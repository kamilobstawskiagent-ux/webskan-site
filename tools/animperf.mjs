// Pomiar kosztu animacji liczników: node measure.mjs <url> [throttle] [extraCssFile]
// Ładuje stronę przy spowolnionym CPU, przewija do sceny badań, przez 4 s zbiera odstępy klatek i ślad (malowanie, rasteryzacja).
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const [url, thr = '6', cssFile] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
await page.goto(url, { waitUntil: 'load' });
if (cssFile) await page.addStyleTag({ content: fs.readFileSync(cssFile, 'utf8') });
await page.waitForTimeout(1500);
const events = [];
cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,gpu,viz', transferMode: 'ReportEvents' });
await page.evaluate(() => {
  window.__f = []; let last = performance.now();
  (function f(t) { window.__f.push(t - last); last = t; requestAnimationFrame(f); })(last);
  document.querySelector('.rscene').scrollIntoView({ block: 'center' });
});
await page.waitForTimeout(4000);
const frames = await page.evaluate(() => window.__f.slice(1));
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
await cdp.send('Tracing.end'); await done;
const sum = {};
for (const e of events) if (e.ph === 'X' && e.dur) sum[e.name] = (sum[e.name] || 0) + e.dur / 1000;
const pick = ['Paint', 'PrePaint', 'Layout', 'UpdateLayoutTree', 'RasterTask', 'Layerize', 'Commit', 'FunctionCall', 'RunTask', 'GPUTask'];
const long = frames.filter((x) => x > 50).length, worst = Math.max(...frames);
const s = [...frames].sort((a, b) => a - b);
console.log(JSON.stringify({
  url, throttle: +thr, css: cssFile || null, frames: frames.length, over50ms: long, worstMs: Math.round(worst),
  p95Ms: Math.round(s[Math.floor(s.length * 0.95)]),
  traceMs: Object.fromEntries(pick.map((k) => [k, Math.round(sum[k] || 0)])),
}));
await browser.close();
