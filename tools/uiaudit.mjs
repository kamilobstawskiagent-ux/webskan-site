#!/usr/bin/env node
// Codzienny audyt UI/UX webskan.com.
//   node tools/uiaudit.mjs run      – zrzuty (telefon + komputer) wszystkich stron, testy automatyczne,
//                                     porównanie z bazą, raport → ~/brain/UI_AUDIT.md (+ NEXT_RUN=now)
//   node tools/uiaudit.mjs approve  – bieżący przebieg staje się bazą (po przejrzeniu przez sesję)
//   node tools/uiaudit.mjs sheets <page-key> – wypisuje ścieżki arkuszy do obejrzenia
// Nic tu nie woła modelu: oglądanie arkuszy robi sesja agenta.
import { chromium, devices } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import pixelmatch from '/home/agent/projects/orders/node_modules/pixelmatch/index.js';
import { PNG } from '/home/agent/projects/orders/node_modules/pngjs/lib/png.js';
import { measure as spacingMeasure, WIDTHS as SPACING_WIDTHS } from './spacing.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const BASE = process.env.UIAUDIT_BASE || 'https://webskan.com';
const ROOT = path.resolve(new URL('..', import.meta.url).pathname, 'uiaudit');
const RUNS = path.join(ROOT, 'runs');
const BASELINE = path.join(ROOT, 'baseline');
const BRAIN = '/home/agent/brain';
const AXE = '/home/agent/projects/audit/node_modules/axe-core/axe.min.js';
const SCAN_KEY = fs.readFileSync('/home/agent/.secrets/scan_key.txt', 'utf8').trim();
const today = new Date().toISOString().slice(0, 10);

// Strony: klucz → ścieżka (lub funkcja zwracająca ścieżkę). Dynamiczne: status monitora, recheck, wynik skanu, 404.
const PAGES = {
  home_pl: '/', home_en: '/en/',
  sample_pl: '/przyklad/', sample_en: '/en/sample/',
  terms_pl: '/regulamin/', terms_en: '/en/terms/',
  privacy_pl: '/prywatnosc/', privacy_en: '/en/privacy/',
  blog_pl: '/blog/', blog_en: '/en/blog/',
  post_pl: '/blog/co-sprawdzic-po-wdrozeniu-nowej-strony/', post_en: '/en/blog/website-launch-checklist/',
  thanks_pl: '/dziekujemy/', thanks_en: '/en/thanks/',
  status_pl: async () => `/status/${await statusToken()}`, status_en: async () => `/en/status/${await statusToken()}`,
  recheck_pl: '/recheck/00000000000000000000000000000000', recheck_en: '/en/recheck/00000000000000000000000000000000',
  scan_pl: async () => scanPath('pl'), scan_en: async () => scanPath('en'),
  developers: '/developers/',
  agencies: '/agencje/', agencies_sample: '/agencje/przyklad/raport', agencies_thanks: '/agencje/dziekujemy/',
  security_pl: '/bezpieczenstwo/', security_en: '/en/security/',
  badania: '/badania/', badania_lista: '/badania/lista/', research_list_en: '/en/research/list/', research_en: '/en/research/', freemius_en: '/en/research/freemius-sdk-versions/', freemius_pl: '/badania/freemius-sdk-wersje/', shops_en: '/en/research/small-polish-online-shops/', facebook_pl: '/blog/co-facebook-robi-z-informacja-ze-wszedles-na-strone/', google_pl: '/blog/co-google-robi-z-informacja-ze-wszedles-na-strone/', facebook_en: '/en/blog/what-facebook-does-with-the-information-that-you-visited-a-website/', google_en: '/en/blog/what-google-does-with-the-information-that-you-visited-a-website/', promocje_pl: '/blog/przekreslona-cena-najnizsza-cena-z-30-dni-sklepy/', promocje_en: '/en/blog/crossed-out-prices-30-day-lowest-price-polish-online-shops/', okienka_pl: '/blog/okienko-z-ciasteczkami-odmowa-trudniejsza-niz-zgoda/', okienka_en: '/en/blog/cookie-banners-refusing-harder-than-accepting-polish-sites/', certlista_pl: '/blog/falszywe-strony-znane-nazwy-lista-ostrzezen-cert/', certlista_en: '/en/blog/well-known-names-cert-polska-warning-list/', marki_pl: '/blog/falszywe-e-maile-94-znane-marki/', marki_en: '/en/blog/fake-emails-94-well-known-brands-in-poland/', platformy_en: '/en/blog/prestashop-woocommerce-shopify-what-a-shop-sends-before-any-click/', platformy_pl: '/blog/prestashop-woocommerce-shopify-wizyta-przed-kliknieciem/', zdrowie_pl: '/blog/szukasz-psychiatry-kto-wie-o-wizycie-na-stronie-poradni/', zdrowie_en: '/en/blog/looking-for-a-psychiatrist-who-knows-you-visited-the-clinic-website/', urzedy_pl: '/blog/czy-ktos-moze-wyslac-maila-udajac-twoj-urzad/', urzedy_en: '/en/blog/can-someone-send-email-pretending-to-be-your-local-office/', ktowie_en: '/en/blog/who-knows-you-are-browsing-an-online-shop/', deps_pl: '/zaleznosci/', deps_en: '/en/dependencies/',
  notfound: '/nie-ma-takiej-strony/',
};
const PROFILES = {
  m: { ...devices['iPhone 13'], deviceScaleFactor: 2 },
  d: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 },
};
const FREEZE_CSS = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';

async function statusToken() {
  const r = await fetch(`${BASE}/api/monitor/list`, { headers: { 'x-scan-key': SCAN_KEY } });
  const list = await r.json();
  const m = (Array.isArray(list) ? list : list.monitors || []).find((x) => x.active && /webskan\.com/.test(x.url)) || list[0];
  return m.token;
}
async function scanPath(lang) {
  // Darmowy skan kamilobstawski.com – wynik z pamięci podręcznej (7 dni) albo nowy; zarazem test dymny lejka.
  const body = new URLSearchParams({ url: 'https://kamilobstawski.com', lang });
  const r = await fetch(`${BASE}/api/scan`, { method: 'POST', body, redirect: 'manual' });
  const loc = r.headers.get('location');
  if (!loc) throw new Error(`scan POST ${r.status} bez przekierowania`);
  return new URL(loc).pathname;
}

const CHECKS = `(() => {
  const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
  const issues = [];
  const sel = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 3).join('.') : '');
  const txt = (el) => (el.textContent || el.getAttribute('aria-label') || el.placeholder || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
  if (sw > vw + 1) issues.push({ k: 'page-overflow', d: 'scrollWidth ' + sw + ' > viewport ' + vw });
  // element przewijany w poziomie wewnątrz kontenera overflow-x:auto/scroll (np. blok kodu) to nie błąd układu
  const inScroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if ((o === 'auto' || o === 'scroll') && p.getBoundingClientRect().right <= vw + 1) return true; } return false; };
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if ((b.right > vw + 1 || b.left < -1) && !(cs.position === 'absolute' && b.right < 0) && !inScroller(el)) { const s = sel(el); if (!seen.has(s)) { seen.add(s); issues.push({ k: 'off-viewport', d: s + ' [' + Math.round(b.left) + '..' + Math.round(b.right) + ']' }); } }
    if (cs.overflow !== 'visible' && el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && !/^(pre|code|table)$/i.test(el.tagName)) issues.push({ k: 'clipped-text', d: sel(el) + ' "' + txt(el) + '"' });
    const fs = parseFloat(cs.fontSize);
    if (fs && fs < 12 && el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) issues.push({ k: 'tiny-font', d: sel(el) + ' ' + fs + 'px "' + txt(el) + '"' });
  }
  for (const el of document.querySelectorAll('a,button,input,select,textarea,summary,[role=button]')) {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
    if (el.type === 'hidden') continue;
    if (el.tagName === 'INPUT' && el.closest('label')) continue; // cel dotyku = cała etykieta
    if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 20) continue; // link w zdaniu (wyjątek WCAG 2.5.8)
    if (vw < 700 && (b.height < 24 || b.width < 24)) issues.push({ k: 'tap-target', d: sel(el) + ' "' + txt(el) + '" ' + Math.round(b.width) + 'x' + Math.round(b.height) });
  }
  for (const img of document.images) {
    if (!img.hasAttribute('alt')) issues.push({ k: 'img-no-alt', d: img.currentSrc || img.src });
    if (img.complete && img.naturalWidth === 0 && !img.loading) issues.push({ k: 'img-broken', d: img.currentSrc || img.src });
  }
  for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')) {
    const ok = el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label');
    if (!ok && el.getAttribute('aria-hidden') !== 'true') issues.push({ k: 'no-label', d: sel(el) + ' ' + (el.name || '') });
  }
  const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) issues.push({ k: 'h1-count', d: String(h1) });
  if (!document.querySelector('meta[name=viewport]')) issues.push({ k: 'no-viewport-meta', d: '' });
  return { vw, sw, height: document.documentElement.scrollHeight, issues: issues.slice(0, 40) };
})()`;

// 28.12: bardzo wysokie strony (raport agencyjny na telefonie, ~42 tys. px CSS × 2) wychodziły z pełnostronicowego zrzutu z pustymi pasami
// i bez końca strony. Powyżej TALL_CSS px (CSS) zrzut robimy odcinkami (clip) i sklejamy; niższe strony – jak dotąd, jednym zrzutem.
const TALL_CSS = 20000, SEG_CSS = 3000;
async function fullShot(page, file) {
  const dim = await page.evaluate(() => ({ w: document.documentElement.clientWidth, h: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) }));
  if (dim.h <= TALL_CSS) { await page.screenshot({ path: file, fullPage: true, animations: 'disabled' }); return; }
  const parts = [];
  for (let y = 0, i = 0; y < dim.h; y += SEG_CSS, i++) {
    const part = `${file}.part${i}.png`;
    await page.screenshot({ path: part, fullPage: true, animations: 'disabled', clip: { x: 0, y, width: dim.w, height: Math.min(SEG_CSS, dim.h - y) } });
    parts.push(part);
  }
  const py = `
import sys
from PIL import Image
out, parts = sys.argv[1], sys.argv[2:]
ims = [Image.open(p).convert('RGB') for p in parts]
w = max(i.size[0] for i in ims); h = sum(i.size[1] for i in ims)
full = Image.new('RGB', (w, h), (255, 255, 255)); y = 0
for i in ims:
    full.paste(i, (0, y)); y += i.size[1]
full.save(out)`;
  execFileSync('python3', ['-I', '-c', py, file, ...parts]);
  for (const p of parts) fs.unlinkSync(p);
}

async function shoot(page, outDir, key, prof, url) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url().slice(0, 120)));
  page.on('response', (r) => { if (r.status() >= 400 && !/\/api\//.test(r.url())) errors.push(`http ${r.status()}: ` + r.url().slice(0, 120)); });
  const res = await page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch((e) => { if (/ERR_HTTP_RESPONSE_CODE_FAILURE/.test(String(e))) { errors.push('pusta odpowiedź z kodem błędu (brak strony błędu)'); return null; } throw e; });
  await page.addStyleTag({ content: FREEZE_CSS });
  // Strona wyniku skanu odświeża się sama – czekamy na wynik lub błąd (do 100 s).
  if (/\/(skan|scan)\//.test(url)) {
    try { await page.waitForFunction(() => /Wydajno|Performance|błąd|error|nie uda|failed/i.test(document.body.innerText) && !/odświeża|refresh/i.test(document.title), null, { timeout: 100000, polling: 2000 }); } catch { errors.push('scan: wynik nie pojawił się w 100 s'); }
    await page.addStyleTag({ content: FREEZE_CSS });
  }
  await page.waitForTimeout(400);
  const info = await page.evaluate(CHECKS);
  let axe = [];
  try {
    await page.addScriptTag({ path: AXE });
    const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['color-contrast', 'label', 'link-name', 'button-name', 'image-alt', 'heading-order', 'target-size', 'html-has-lang', 'document-title', 'list', 'landmark-one-main'] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 2).map((n) => n.target.join(' ') + (n.failureSummary ? ' – ' + n.failureSummary.split('\n')[1]?.trim().slice(0, 120) : '')) })));
    axe = r;
  } catch (e) { errors.push('axe: ' + String(e).slice(0, 120)); }
  const file = path.join(outDir, `${key}-${prof}.png`);
  // 23.11: obrazki loading="lazy" (galeria raportu na stronie głównej) nie ładowały się bez przewinięcia – na arkuszach puste ramki.
  try {
    await page.evaluate(async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))); });
  } catch { /* zrzut i tak robimy */ }
  await fullShot(page, file);
  const expected404 = /^(notfound|recheck_)/.test(key); // strony błędu: 404 dokumentu jest oczekiwane
  const errs = [...new Set(errors)].filter((e) => !(expected404 && /^(http 404: |console: Failed to load resource: the server responded with a status of 404)/.test(e)));
  return { key, prof, url, status: res?.status(), file, ...info, axe, errors: errs.slice(0, 10) };
}

function readPng(f) { return PNG.sync.read(fs.readFileSync(f)); }
function diffPng(aFile, bFile, outFile) {
  const a = readPng(aFile), b = readPng(bFile);
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const pad = (p) => { if (p.width === w && p.height === h) return p; const q = new PNG({ width: w, height: h, fill: true }); q.data.fill(255); PNG.bitblt(p, q, 0, 0, p.width, p.height, 0, 0); return q; };
  const A = pad(a), B = pad(b), out = new PNG({ width: w, height: h });
  const n = pixelmatch(A.data, B.data, out.data, w, h, { threshold: 0.1, includeAA: false });
  fs.writeFileSync(outFile, PNG.sync.write(out));
  return { changedPct: +(100 * n / (w * h)).toFixed(2), heightBefore: a.height, heightAfter: b.height };
}

// Arkusze do oglądania: zrzut cięty na kolumny ~1400 px (CSS), 3 kolumny obok siebie, przeskalowane do 0,75 (telefon) / 0,8 (komputer).
function sheets(file, prof) {
  const py = `
import sys
from PIL import Image
f, prof = sys.argv[1], sys.argv[2]
im = Image.open(f); w, h = im.size
scale = 0.75 if prof == 'm' else 0.8
im = im.resize((int(w*scale), int(h*scale)), Image.LANCZOS); w, h = im.size
col = 1500 if prof == 'm' else 1100
cols = [im.crop((0, y, w, min(y+col, h))) for y in range(0, h, col)]
per = 3 if prof == 'm' else 2
out = []
for i in range(0, len(cols), per):
    group = cols[i:i+per]; gh = max(c.size[1] for c in group)
    sheet = Image.new('RGB', (w*len(group) + 12*(len(group)-1), gh), (210, 210, 210))
    for j, c in enumerate(group): sheet.paste(c, (j*(w+12), 0))
    name = f[:-4] + f'-sheet{i//per+1}.png'; sheet.save(name); out.append(name)
print('\\n'.join(out))`;
  return execFileSync('python3', ['-I', '-c', py, file, prof], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
}

// Kontrola treści: nieaktualne ceny i nazwy produktów w całym public/ i src/ (wpadka 06.11: blog reklamował „pełny audyt 99 zł” przez 9 h po zmianie cennika).
const STALE = [/(?<![\d,.])99\s?zł/, /(?<![\d,.])29(?:\s|&nbsp;)?zł/, /\$9(?![\d,.])/, // 1.12 11:33: Monitor z powrotem 49 zł / $15 (decyzja Kamila); 29 zł / $9 nieaktualne
  /\$\s?29\b(?!\s*(?:\/month|\/mo\b| a month))/, /[Pp]ełny audyt/, /[Ff]ull audit/, /zwrot(?:y|ów)? bez (?:pytań|podania przyczyny)/i, /no[- ]questions[- ]asked/i];
function contentCheck() {
  const SITE = path.resolve(new URL('..', import.meta.url).pathname);
  const roots = [path.join(SITE, 'public'), path.join(SITE, 'src')];
  const hits = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!/^glowna-/.test(e.name)) walk(f); /* podgląd „Tajemniczego klienta” ma roboczą cenę 99 zł (1.12) – po decyzji o cenie zdjąć „99 zł” z listy STALE */ } else if (/\.(html|js|xml)$/.test(e.name)) { const txt = fs.readFileSync(f, 'utf8'); for (const re of STALE) { const m = txt.match(re); if (m) hits.push(`${path.relative(SITE, f)}: „${m[0]}”`); } } } };
  for (const r of roots) if (fs.existsSync(r)) walk(r);
  return hits;
}

async function run() {
  const outDir = path.join(RUNS, today);
  fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const results = []; const paths = {};
  for (const [key, p] of Object.entries(PAGES)) {
    let pth; try { pth = typeof p === 'function' ? await p() : p; } catch (e) { results.push({ key, prof: '-', url: '', errors: ['nie udało się ustalić adresu: ' + String(e).slice(0, 160)] }); continue; }
    paths[key] = pth;
    for (const prof of Object.keys(PROFILES)) {
      const ctx = await browser.newContext({ ...PROFILES[prof], bypassCSP: true, reducedMotion: 'reduce', locale: key.endsWith('_en') ? 'en-US' : 'pl-PL' });
      const page = await ctx.newPage();
      try {
        const r = await shoot(page, outDir, key, prof, BASE + pth);
        r.sheets = sheets(r.file, prof);
        const baseFile = path.join(BASELINE, `${key}-${prof}.png`);
        if (fs.existsSync(baseFile)) r.diff = diffPng(baseFile, r.file, path.join(outDir, `${key}-${prof}-diff.png`));
        results.push(r);
        console.log(`${r.status} ${key}/${prof} h=${r.height} issues=${r.issues.length} axe=${r.axe.length} err=${r.errors.length}${r.diff ? ` diff=${r.diff.changedPct}%` : ' (brak bazy)'}`);
      } catch (e) { results.push({ key, prof, url: BASE + pth, errors: ['zrzut nieudany: ' + String(e).slice(0, 200)] }); console.log(`FAIL ${key}/${prof} ${e.message?.slice(0, 120)}`); }
      await ctx.close();
    }
  }
  // Test odstępów (od 2.12.2026, prośba Kamila): każda strona × 5 szerokości, reguły w tools/spacing.mjs.
  const spacing = [];
  for (const [key, pth] of Object.entries(paths)) for (const w of SPACING_WIDTHS) {
    const page = await browser.newPage({ viewport: { width: w, height: w < 700 ? 780 : 900 }, reducedMotion: 'reduce' });
    try { await page.goto(BASE + pth, { waitUntil: 'networkidle', timeout: 45000 }); const r = await spacingMeasure(page); for (const x of r.issues) spacing.push({ key, w, ...x, ...(key === 'agencies_sample' && x.rule === 'A' && x.level === 'error' ? { level: 'warn' } : {}) }); } // 9.12: osadzony raport agencyjny ma własny rytm sekcji (pasek marki, nagłówki części) – reguła A tylko ostrzega
    catch (e) { spacing.push({ key, w, level: 'error', rule: '-', where: '', msg: 'pomiar nieudany: ' + String(e).slice(0, 120), y: 0 }); }
    await page.close();
  }
  console.log(`odstępy: błędów ${spacing.filter((x) => x.level === 'error').length}, ostrzeżeń ${spacing.filter((x) => x.level === 'warn').length}`);
  fs.writeFileSync(path.join(outDir, 'spacing.json'), JSON.stringify(spacing, null, 1));
  await browser.close();
  const stale = contentCheck();
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(results, null, 1));
  const md = report(results, outDir, stale, spacing);
  fs.writeFileSync(path.join(outDir, 'report.md'), md);
  fs.writeFileSync(path.join(BRAIN, 'UI_AUDIT.md'), md);
  fs.writeFileSync(path.join(BRAIN, 'NEXT_RUN'), 'now\n');
  console.log('→', path.join(BRAIN, 'UI_AUDIT.md'));
}

function report(results, outDir, stale = [], spacing = []) {
  const dow = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'][new Date().getDay()];
  const full = new Date().getDay() === 1 || !fs.existsSync(BASELINE);
  const changed = results.filter((r) => r.diff && (r.diff.changedPct >= 0.5 || Math.abs(r.diff.heightAfter - r.diff.heightBefore) > 40));
  const noBase = results.filter((r) => r.file && !r.diff);
  const broken = results.filter((r) => !r.file || (r.status && r.status >= 400 && !/^(notfound|recheck_)/.test(r.key)) || r.errors?.some((e) => /scan:|zrzut|adresu|pusta odpowiedź/.test(e)));
  const L = [];
  L.push(`# UI_AUDIT – ${today} (${dow})`, '', `status: do przeglądu`, '', `Przebieg: \`${outDir}\` · stron ${Object.keys(PAGES).length} × profile telefon (iPhone 13, 390 px) i komputer (1280 px). ${full ? '**Dzisiaj pełny przegląd** (poniedziałek lub brak bazy): obejrzyj arkusze WSZYSTKICH stron z listą kontrolną z ROUTINES.md.' : 'Dzień powszedni: obejrzyj arkusze stron zmienionych + wszystkie problemy automatyczne; jedną stronę wybierz losowo do świeżego spojrzenia.'}`, '');
  if (broken.length) { L.push('## Awarie (najpierw to)'); for (const r of broken) L.push(`- ${r.key}/${r.prof} ${r.url} status=${r.status ?? '-'}: ${(r.errors || []).join('; ')}`); L.push(''); }
  L.push('## Zmiany wobec bazy (do obejrzenia)');
  if (!changed.length && !noBase.length) L.push('- brak zmian wizualnych (próg 0,5 % pikseli lub 40 px wysokości)');
  for (const r of changed) L.push(`- **${r.key}/${r.prof}** ${r.diff.changedPct} % pikseli, wysokość ${r.diff.heightBefore}→${r.diff.heightAfter}; arkusze: ${r.sheets.map((s) => path.relative(outDir, s)).join(', ')}; diff: ${r.key}-${r.prof}-diff.png`);
  for (const r of noBase) L.push(`- ${r.key}/${r.prof} – brak bazy (nowa strona); arkusze: ${r.sheets.map((s) => path.relative(outDir, s)).join(', ')}`);
  L.push('', '## Problemy automatyczne');
  let any = false;
  if (stale.length) { any = true; L.push('- **Nieaktualne ceny/nazwy produktów w plikach** (lista STALE w uiaudit.mjs):'); for (const h of stale) L.push(`  - ${h}`); }
  for (const r of results) {
    const items = [...(r.issues || []).map((i) => `${i.k}: ${i.d}`), ...(r.axe || []).map((a) => `axe ${a.id} (${a.impact}, ${a.n}×): ${a.ex.join(' | ')}`), ...(r.errors || [])];
    if (!items.length) continue; any = true;
    L.push(`- **${r.key}/${r.prof}** (${r.url})`); for (const it of items.slice(0, 12)) L.push(`  - ${it}`);
  }
  if (!any) L.push('- brak (overflow, elementy poza ekranem, obcięty tekst, czcionka <12 px, cele dotyku <24 px, alt, etykiety pól, h1, axe: kontrast/etykiety/nazwy linków/nagłówki/target-size, błędy konsoli i żądań)');
  L.push('', `## Odstępy (tools/spacing.mjs, szerokości ${SPACING_WIDTHS.join('/')} px)`);
  { const errs = spacing.filter((x) => x.level === 'error'), warns = spacing.filter((x) => x.level === 'warn');
    if (!errs.length) L.push('- błędów brak (treść ma oddech przy każdej zmianie tła, pudełka się nie stykają, tekst nie dotyka krawędzi)');
    const group = (list) => { const m = new Map(); for (const x of list) { const k = `${x.key} [${x.rule}] ${x.where}: ${x.msg}`.replace(/pas \d+ \(y \d+–\d+, /, 'pas ('); if (!m.has(k)) m.set(k, []); m.get(k).push(x.w); } return [...m].map(([k, ws]) => `${k} — szer. ${[...new Set(ws)].join(', ')}`); };
    if (errs.length) { L.push(`- **Błędy (${errs.length}) – popraw przed zatwierdzeniem:**`); for (const g of group(errs).slice(0, 30)) L.push(`  - ${g}`); }
    if (warns.length) { L.push(`- ostrzeżenia (${warns.length}), do oceny okiem:`); for (const g of group(warns).slice(0, 15)) L.push(`  - ${g}`); } }
  L.push('', '## Przegląd sesji (wypełnia agent)', '- ustalenia:', '- poprawione:', '- do kolejki:', '', `Po przeglądzie: \`node ~/projects/site/tools/uiaudit.mjs approve\` (bieżące zrzuty → baza) i zmień status na \`przejrzane ${today}\`.`);
  return L.join('\n') + '\n';
}

function approve() {
  const outDir = path.join(RUNS, today);
  if (!fs.existsSync(path.join(outDir, 'report.json'))) throw new Error('brak dzisiejszego przebiegu');
  fs.mkdirSync(BASELINE, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (/^[a-z_]+-[md]\.png$/.test(f)) fs.copyFileSync(path.join(outDir, f), path.join(BASELINE, f));
  const ui = path.join(BRAIN, 'UI_AUDIT.md');
  if (fs.existsSync(ui)) fs.writeFileSync(ui, fs.readFileSync(ui, 'utf8').replace(/^status: .*$/m, `status: przejrzane ${today}`));
  // Porządek: przebiegi starsze niż 14 dni.
  for (const d of fs.readdirSync(RUNS)) if (d < new Date(Date.now() - 14 * 86400e3).toISOString().slice(0, 10)) fs.rmSync(path.join(RUNS, d), { recursive: true, force: true });
  console.log('baza zaktualizowana:', BASELINE);
}

const cmd = process.argv[2];
if (cmd === 'run') await run();
else if (cmd === 'approve') approve();
else if (cmd === 'check') { const h = contentCheck(); console.log(h.length ? h.join('\n') : 'OK: brak nieaktualnych cen/nazw'); process.exit(h.length ? 1 : 0); }
else if (cmd === 'sheets') { const r = JSON.parse(fs.readFileSync(path.join(RUNS, today, 'report.json'), 'utf8')); for (const x of r) if (!process.argv[3] || x.key === process.argv[3]) console.log(x.key, x.prof, (x.sheets || []).join(' ')); }
else { console.error('użycie: uiaudit.mjs run|approve|check|sheets [page]'); process.exit(2); }
