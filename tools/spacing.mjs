#!/usr/bin/env node
// Test odstępów (prośba Kamila 2.12.2026: „zrób jakiś test tego, widać gołym okiem, że wymagają poprawy choćby odstępy”).
// Mierzy na renderowanej stronie, nie w CSS:
//  A  granica dwóch pasów o różnym tle: treść musi mieć oddech po obu stronach granicy (przycisk przyklejony do pasa = błąd)
//  B  granica dwóch pasów o tym samym tle: łączny odstęp treści nie za mały i nie za duży
//  C  pas z własnym tłem: odstęp nad treścią i pod treścią podobny
//  D  „pudełka” (przyciski, karty, pola): tekst nie dotyka krawędzi pudełka; sąsiednie pudełka się nie stykają
//  E  tekst nie dotyka krawędzi ekranu
// Użycie: node tools/spacing.mjs [--base https://webskan.com] [--w 360,390,768,1280,1920] [--json plik] [ścieżki…]
//         bez ścieżek: strona główna PL i EN. Kod wyjścia 1, gdy są błędy (ostrzeżenia nie zmieniają kodu).
import { chromium } from '/home/agent/projects/audit/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import { PNG } from '/home/agent/projects/orders/node_modules/pngjs/lib/png.js';

export const WIDTHS = [360, 390, 768, 1280, 1920];

// Funkcja wykonywana w przeglądarce. Zwraca { bands, issues }.
export function measureInPage(segs) {
  const vw = document.documentElement.clientWidth;
  const phone = vw < 700;
  const MIN_EDGE = phone ? 32 : 40;      // A: minimalny oddech treści od granicy tła
    const sy = window.scrollY;
  const vis = (e) => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const hiddenUp = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || p.hidden) return true; if (s.position === 'fixed') return true; if (p.tagName === 'DETAILS' && !p.open && e !== p && !(p.querySelector('summary') || {}).contains?.(e)) return true; } return false; };
  const transparent = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  const ownBg = (e) => { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return s.backgroundImage.slice(0, 60); return transparent(s.backgroundColor) ? null : s.backgroundColor; };
  const effBg = (e) => { for (let p = e; p; p = p.parentElement) { const b = ownBg(p); if (b) return b; } return 'rgb(255, 255, 255)'; };
  const sel = (e) => { if (!e || !e.tagName) return '?'; let s = e.tagName.toLowerCase(); if (e.id) return s + '#' + e.id; const c = (e.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean).slice(0, 2); if (c.length) s += '.' + c.join('.'); return s; };
  const path = (e) => { const out = []; for (let p = e; p && p !== document.body && out.length < 3; p = p.parentElement) { out.unshift(sel(p)); if (p.id) break; } return out.join(' > '); };
  const txt = (e) => (e.innerText || e.getAttribute?.('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const boxy = (e) => { const s = getComputedStyle(e); if (e.tagName === 'BUTTON' || e.tagName === 'INPUT' || e.tagName === 'SELECT' || e.tagName === 'TEXTAREA') return true; const bw = parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth); const hasBorder = bw > 0 && !transparent(s.borderTopColor) && parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderLeftWidth) > 0; const bg = ownBg(e); const par = e.parentElement ? effBg(e.parentElement) : null; return (hasBorder || (bg && bg !== par) || s.boxShadow !== 'none') && s.display !== 'inline'; };

  // --- pasy: granice tła przychodzą z pikseli zrzutu (lines = [{top,bottom,rgb}]), treść z DOM ---
  const rgbOf = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
  const near = (x, y) => x && y && Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) <= 12;
  const bandAt = (y) => segs.find((g) => y >= g.top && y < g.bottom);
  const items = [];
  {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) { if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p || !vis(p) || hiddenUp(p)) continue; const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width > 1 && r.height > 1 && r.right > 0 && r.left < vw) items.push({ top: r.top + sy, bottom: r.bottom + sy, el: p }); continue; }
      if (!vis(n) || hiddenUp(n)) continue;
      const r = n.getBoundingClientRect(); if (r.right <= 0 || r.left >= vw) continue;
      if (/^(IMG|svg|VIDEO|CANVAS|INPUT|SELECT|TEXTAREA|BUTTON|IFRAME)$/i.test(n.tagName)) { if (n.getAttribute('aria-hidden') === 'true' && getComputedStyle(n).position === 'absolute') continue; items.push({ top: r.top + sy, bottom: r.bottom + sy, el: n }); continue; }
      if (boxy(n) && r.width < vw * 0.97) { const g = bandAt(r.top + sy + r.height / 2); const bg = ownBg(n); const isBand = g && bg && near(rgbOf(bg), g.rgb) && getComputedStyle(n).boxShadow === 'none' && !(parseFloat(getComputedStyle(n).borderTopWidth) > 0); if (!isBand) items.push({ top: r.top + sy, bottom: r.bottom + sy, el: n, box: true }); }
    }
  }
  const lab = (e) => e ? sel(e) + ' „' + txt(e) + '”' : '';
  const bands = segs.map((g) => {
    let top = Infinity, bottom = -Infinity, topEl = null, botEl = null, bridgeTop = false, bridgeBottom = false;
    for (const it of items) {
      if (it.bottom <= g.top || it.top >= g.bottom) continue;
      if (it.top < g.top - 8 && it.bottom > g.top + 8) { bridgeTop = true; } // element celowo leży na granicy (karta nachodząca na nagłówek)
      if (it.bottom > g.bottom + 8 && it.top < g.bottom - 8) { bridgeBottom = true; }
      const mid = (it.top + it.bottom) / 2; if (mid < g.top || mid >= g.bottom) continue;
      if (it.top < top) { top = it.top; topEl = it.el; } if (it.bottom > bottom) { bottom = it.bottom; botEl = it.el; }
    }
    return { top: g.top, bottom: g.bottom, h: g.bottom - g.top, rgb: g.rgb.join(','), padTop: Math.round(top - g.top), padBottom: Math.round(g.bottom - bottom), first: lab(topEl), last: lab(botEl), empty: !isFinite(top), bridgeTop, bridgeBottom };
  });

  const issues = [];
  const add = (level, rule, where, msg, y) => issues.push({ level, rule, where, msg, y: Math.round(y) });
  const BAR = 200; // niski pas (pasek menu, stopka) ma prawo być ciaśniejszy
  for (let i = 0; i < bands.length; i++) {
    const a = bands[i]; if (a.empty) continue;
    const min = a.h < BAR ? 14 : MIN_EDGE;
    const name = `pas ${i + 1} (y ${a.top}–${a.bottom}, tło ${a.rgb})`;
    if (i < bands.length - 1 && !a.bridgeBottom && a.padBottom < min) add('error', 'A', name, `treść kończy się ${a.padBottom} px nad zmianą tła (min. ${min}); ostatni element: ${a.last}`, a.bottom);
    if (i > 0 && !a.bridgeTop && a.padTop < min) add('error', 'A', name, `treść zaczyna się ${a.padTop} px pod zmianą tła (min. ${min}); pierwszy element: ${a.first}`, a.top);
    if (i > 0 && i < bands.length - 1 && a.h >= BAR && bands[i - 1].h >= BAR && bands[i + 1].h >= BAR && !a.bridgeTop && !a.bridgeBottom && a.padTop >= min && a.padBottom >= min) {
      const d = Math.abs(a.padTop - a.padBottom), ratio = Math.max(a.padTop, a.padBottom) / Math.max(1, Math.min(a.padTop, a.padBottom));
      if (d > 28 && ratio > 1.6) add('warn', 'C', name, `nierówny oddech w pasie: ${a.padTop} px nad treścią (${a.first}), ${a.padBottom} px pod treścią (${a.last})`, a.top);
    }
  }
  // B: duża pusta przestrzeń w pionie (dwa odstępy sekcji złożone razem albo zapomniany margines)
  {
    const MAXGAP = phone ? 170 : 230; const sorted = items.slice().sort((x, y) => x.top - y.top); let reach = sorted.length ? sorted[0].bottom : 0, lastEl = sorted[0]?.el;
    for (const it of sorted) { if (it.top - reach > MAXGAP && !it.el.closest('footer')) add('warn', 'B', lab(lastEl), `${Math.round(it.top - reach)} px pustego miejsca w pionie przed ${lab(it.el)} (maks. ${MAXGAP})`, reach); if (it.bottom > reach) { reach = it.bottom; lastEl = it.el; } }
  }

  // --- pudełka ---
  const contentOf = (root) => { let top = Infinity, bottom = -Infinity; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!vis(p) || hiddenUp(p)) continue; const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.height < 1) continue; top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); } for (const m of root.querySelectorAll('img,svg,button,input')) { if (!vis(m)) continue; const r = m.getBoundingClientRect(); top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); } return { top, bottom }; };
  const boxes = [...document.querySelectorAll('body *')].filter((e) => vis(e) && !hiddenUp(e) && boxy(e) && e.getBoundingClientRect().width < vw * 0.97);
  for (const e of boxes) {
    const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    if (/^(PRE|CODE)$/.test(e.tagName)) continue; // kod zawija się do krawędzi
    if (r.width < 20 || r.height < 16 || /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && /checkbox|radio/.test(e.type || '')) continue;
    if (s.overflow !== 'visible' && e.scrollWidth > e.clientWidth + 2) continue; // przewijane pudełko (tabela, kod)
    { const g = bandAt(r.top + sy + r.height / 2); const bg = ownBg(e); if (g && bg && near(rgbOf(bg), g.rgb) && s.boxShadow === 'none' && !(parseFloat(s.borderLeftWidth) > 0)) continue; } // pudełko w kolorze pasa (tło wyciągnięte na całą szerokość) – krawędzi nie widać
    // D1: tekst własny do krawędzi pudełka
    let m = Infinity, side = '';
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!vis(p) || hiddenUp(p)) continue;
      let clipped = false; for (let q = p; q && q !== e; q = q.parentElement) { const qs = getComputedStyle(q); if (qs.overflowX !== 'visible' || qs.position === 'absolute') { clipped = true; break; } } if (clipped) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const t of rg.getClientRects()) { if (t.width < 1) continue; const dl = t.left - r.left, dr = r.right - t.right; if (dl < m) { m = dl; side = 'lewej'; } if (dr < m) { m = dr; side = 'prawej'; } }
    }
    const minIn = r.height < 30 ? 4 : 8; // plakietki mogą mieć ciaśniej
    if (isFinite(m) && m < minIn && r.left >= 0 && r.right <= vw + 1) add(m < 2 ? 'error' : 'warn', 'D1', path(e), `tekst ${Math.round(m)} px od ${side} krawędzi pudełka (min. ${minIn}): „${txt(e)}”`, r.top + sy);
  }
  // D2: sąsiednie rodzeństwo – pudełko styka się z sąsiadem
  const seen = new Set();
  for (const e of boxes) {
    const n = e.nextElementSibling; if (!n || !vis(n) || hiddenUp(n)) continue;
    const ps = getComputedStyle(e.parentElement); const es = getComputedStyle(e), ns = getComputedStyle(n);
    if (es.position === 'absolute' || ns.position === 'absolute' || es.display.startsWith('inline') && !/inline-(block|flex|grid)/.test(es.display)) continue;
    if (/^t(able|body|head|r|d|h)/i.test(e.tagName) || /table/.test(es.display) || e.tagName === 'LI' && ps.display !== 'grid' && ps.display !== 'flex' && !boxy(n)) continue;
    const a = e.getBoundingClientRect(); let b = n.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    if (a.width < 16 && a.height < 16) continue; // kropki i ozdobniki
    if (!boxy(n)) { const c = contentOf(n); if (!isFinite(c.top)) continue; b = { top: c.top, bottom: c.bottom, left: b.left, right: b.right, width: b.width, height: c.bottom - c.top }; } // sąsiad bez własnego tła: liczy się jego treść, nie ramka z wewnętrznym odstępem
    const par = e.parentElement; if (boxy(par) && getComputedStyle(par).overflow !== 'visible' && boxy(n)) { const g0 = Math.min(Math.abs(n.getBoundingClientRect().top - a.bottom), Math.abs(n.getBoundingClientRect().left - a.right)); if (g0 <= 1) continue; } // segmenty jednego pudełka (pasek okna + treść)
    const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left), overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    let gap = null, dir = '';
    if (overlapX > 4 && b.top >= a.bottom - 1) { gap = b.top - a.bottom; dir = 'pod'; } else if (overlapY > 4 && b.left >= a.right - 1) { gap = b.left - a.right; dir = 'obok'; }
    if (gap === null) continue;
    if (dir === 'pod' && /^inline/.test(es.display) && /^inline/.test(ns.display)) continue; // zawinięty wiersz tekstu, nie układ
    // przyległe celowo (wspólna ramka: border-collapse, ujemny margines, segmenty) – pomijamy, gdy oba mają ramkę i gap ≤ 0
    const joined = gap <= 1 && (parseFloat(es.borderTopWidth) > 0 || ownBg(e)) && (parseFloat(ns.borderTopWidth) > 0 || ownBg(n)) && boxy(n) && (es.borderRadius === '0px' || ns.borderRadius === '0px' || parseFloat(ns.marginTop) < 0 || parseFloat(ns.marginLeft) < 0);
    if (joined) continue;
    if (e.parentElement.getAttribute('role') === 'img') continue; // segmenty jednego wykresu (słupek skumulowany, rodzic role=img): odstęp 2 px między wypełnieniami jest celowy (5.12)
    if (gap < 8) { const k = path(e) + '|' + sel(n); if (seen.has(k)) continue; seen.add(k); add(gap < 3 ? 'error' : 'warn', 'D2', path(e), `${Math.round(gap)} px odstępu (${dir}) między „${txt(e)}” a ${sel(n)} „${txt(n)}” (min. 8)`, a.top + sy); }
  }
  // E: tekst przy krawędzi ekranu
  {
    const minE = 12; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const done = new Set();
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p || !vis(p) || hiddenUp(p) || done.has(p)) continue;
      let skip = false; for (let q = p; q && q !== document.body; q = q.parentElement) { const qs = getComputedStyle(q); if (qs.overflowX === 'auto' || qs.overflowX === 'scroll' || qs.overflowX === 'hidden') { skip = true; break; } } if (skip) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const t of rg.getClientRects()) { if (t.width < 2 || t.height < 2) continue; const d = Math.min(t.left, vw - t.right); if (d < minE && d > -1) { done.add(p); add('warn', 'E', path(p), `tekst ${Math.round(d)} px od krawędzi ekranu (min. ${minE}): „${txt(p)}”`, t.top + sy); break; } }
    }
  }
  return { vw, bands, issues };
}

export async function preparePage(page) {
  // odsłoń elementy z animacją wejścia i poczekaj na czcionki, żeby mierzyć stan końcowy
  await page.evaluate(async () => {
    document.querySelectorAll('[data-rv]').forEach((e) => e.classList.add('in', 'rv-in'));
    const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(st);
    if (document.fonts?.ready) await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);
}

// Pasy tła z pikseli: kolumna przy lewej krawędzi pełnego zrzutu; cienkie linie (ramki) pomijane.
export async function bgSegments(page) {
  await page.addStyleTag({ content: '.totop,[class*="totop"],[class*="to-top"]{display:none!important}' }).catch(() => {});
  const png = PNG.sync.read(await page.screenshot({ fullPage: true })); const scale = png.width / (await page.evaluate(() => document.documentElement.clientWidth));
  const H = Math.floor(png.height / scale); const col = (y) => { const i = (Math.min(png.height - 1, Math.round(y * scale)) * png.width + Math.round(1 * scale)) * 4; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };
  const diff = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  let segs = []; let cur = { top: 0, rgb: col(0) }; let prev = cur.rgb;
  for (let y = 1; y < H; y++) { const c = col(y); if (diff(c, prev) > 12) { cur.bottom = y; segs.push(cur); cur = { top: y, rgb: c }; } prev = c; }
  cur.bottom = H; segs.push(cur);
  segs = segs.filter((g) => g.bottom - g.top >= 6); // ramki i linie
  const out = []; for (const g of segs) { const l = out[out.length - 1]; if (l && diff(l.rgb, g.rgb) <= 12) l.bottom = g.bottom; else { if (l) { const mid = Math.round((l.bottom + g.top) / 2); l.bottom = mid; g.top = mid; } out.push({ ...g }); } }
  return out;
}

export async function measure(page) { await preparePage(page); const segs = await bgSegments(page); return page.evaluate(measureInPage, segs); }

async function main() {
  const args = process.argv.slice(2); let base = 'https://webskan.com', widths = WIDTHS, json = null, shots = null; const paths = [];
  for (let i = 0; i < args.length; i++) { if (args[i] === '--base') base = args[++i]; else if (args[i] === '--w') widths = args[++i].split(',').map(Number); else if (args[i] === '--json') json = args[++i]; else if (args[i] === '--shots') shots = args[++i]; else if (args[i] === '--bands') process.env.SP_BANDS = '1'; else paths.push(args[i]); }
  if (!paths.length) paths.push('/', '/en/');
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const all = []; let errors = 0, warns = 0;
  for (const p of paths) for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: w < 700 ? 780 : 900 }, reducedMotion: 'reduce' });
    try {
      await page.goto(base + p, { waitUntil: 'networkidle', timeout: 45000 });
      const r = await measure(page);
      all.push({ path: p, width: w, ...r });
      const e = r.issues.filter((x) => x.level === 'error'), wr = r.issues.filter((x) => x.level === 'warn'); errors += e.length; warns += wr.length;
      console.log(`${e.length ? 'BŁĄD' : wr.length ? 'uwaga' : 'ok  '} ${p} @${w}: pasów ${r.bands.length}, błędów ${e.length}, ostrzeżeń ${wr.length}`);
      if (process.env.SP_BANDS) for (const b of r.bands) console.log(`      ${String(b.padTop).padStart(4)} ↑ ${String(b.padBottom).padStart(4)} ↓  y ${b.top}–${b.bottom} [${b.rgb}] ${b.first} … ${b.last}`);
      for (const x of r.issues) console.log(`   ${x.level === 'error' ? '✗' : '·'} [${x.rule}] y=${x.y} ${x.where}: ${x.msg}`);
      if (shots && r.issues.length) { fs.mkdirSync(shots, { recursive: true }); let k = 0; for (const x of r.issues.filter((x) => x.level === 'error').slice(0, 6)) { await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 300)), x.y); await page.waitForTimeout(80); await page.screenshot({ path: `${shots}/${p.replace(/\W+/g, '_') || 'home'}-${w}-${k++}.png` }); } }
    } catch (e) { errors++; console.log(`FAIL ${p} @${w}: ${String(e).slice(0, 160)}`); }
    await page.close();
  }
  await browser.close();
  if (json) fs.writeFileSync(json, JSON.stringify(all, null, 1));
  console.log(`\nRazem: błędów ${errors}, ostrzeżeń ${warns} (${paths.length} stron × ${widths.length} szerokości)`);
  process.exit(errors ? 1 : 0);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
