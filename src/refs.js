// Źródła wejść: zliczanie, skąd przychodzą prawdziwe przeglądarki (pierwsza strona wizyty).
// Tylko liczniki zbiorcze w KV (dzień | źródło | ścieżka | kraj) – bez IP, bez cookies, bez danych osobowych.
// Darmowy plan Cloudflare nie udostępnia referera w analityce, stąd własny licznik.
import { authed } from './scan.js';
const OWN = /(^|\.)webskan\.com$/;
const OWN_IP = '89.68.68.69';
const BOT = /bot|crawl|spider|headless|lighthouse|preview|monitor|curl|python|node|scan/i;

export function trackEntry(request, env, ctx, u) {
  try {
    if (request.method !== 'GET') return;
    const h = request.headers;
    if (h.get('sec-fetch-mode') !== 'navigate' || h.get('sec-fetch-dest') !== 'document') return; // tylko nawigacja prawdziwej przeglądarki
    const site = h.get('sec-fetch-site') || '';
    const ua = h.get('user-agent') || '';
    if (!ua.startsWith('Mozilla/') || BOT.test(ua)) return;
    if (h.get('cf-connecting-ip') === OWN_IP) return; // nasza maszyna: codzienny audyt UI i testy otwierają każdą stronę
    if (site === 'same-origin') return trackNav(request, env, ctx, u); // kolejna strona tej samej wizyty: liczymy tylko przejścia do i z raportu przykładowego
    if (site === 'same-site') return;
    if (/\.[a-z0-9]{2,5}$/i.test(u.pathname) || /\/(wp-|\.|xmlrpc|admin)/i.test(u.pathname)) return; // sondy skanerów (wp-includes/*.js, *.php, /.env) – nasze strony nie mają rozszerzeń
    let src = '';
    const utm = (u.searchParams.get('utm_source') || u.searchParams.get('ref') || u.searchParams.get('src') || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
    try { const r = h.get('referer'); if (r) { const host = new URL(r).hostname.toLowerCase(); if (!OWN.test(host)) src = host.replace(/[^a-z0-9.-]/g, '').slice(0, 60); else return; } } catch { /* zły referer = brak */ }
    if (!src) src = site === 'none' ? '(direct)' : '(hidden)'; // direct = wpisany adres, zakładka, link z aplikacji; hidden = inna strona bez referera
    if (utm) src += `+utm:${utm}`;
    const path = u.pathname.replace(/\/(skan|scan|recheck|status)\/[0-9a-f]{8,}.*/, '/$1/*').slice(0, 60);
    const day = new Date().toISOString().slice(0, 10);
    const key = `ref:${day}:${src}|${path}|${request.cf?.country || '??'}`;
    ctx.waitUntil((async () => {
      const n = parseInt(await env.ORDERS.get(key) || '0', 10);
      if (n >= 50) return; // ograniczenie zapisów KV na klucz
      await env.ORDERS.put(key, String(n + 1), { expirationTtl: 120 * 24 * 3600 });
    })().catch(() => {}));
  } catch { /* licznik nie może zepsuć strony */ }
}

// Przejścia wewnątrz serwisu do i z raportu przykładowego (czy ktoś go otwiera i dokąd idzie potem).
// Klucz KV `nav:<dzień>:<skąd>><dokąd>` – same ścieżki naszych stron, bez IP, bez cookies, bez kraju.
const SAMPLE = /^\/(przyklad|en\/sample)\//;
function trackNav(request, env, ctx, u) {
  let from;
  try { const r = new URL(request.headers.get('referer') || ''); if (!OWN.test(r.hostname)) return; from = r.pathname; } catch { return; }
  const to = u.pathname;
  if (!SAMPLE.test(to) && !SAMPLE.test(from)) return;
  if (from === to) return; // odświeżenie
  const clean = (p) => p.replace(/\/(skan|scan|recheck|status)\/[0-9a-f]{8,}.*/, '/$1/*').replace(/[^a-zA-Z0-9/._*-]/g, '').slice(0, 60);
  const key = `nav:${new Date().toISOString().slice(0, 10)}:${clean(from)}>${clean(to)}`;
  ctx.waitUntil((async () => {
    const n = parseInt(await env.ORDERS.get(key) || '0', 10);
    if (n >= 200) return; // ograniczenie zapisów KV na klucz
    await env.ORDERS.put(key, String(n + 1), { expirationTtl: 400 * 24 * 3600 });
  })().catch(() => {}));
}

// GET /api/refs?kind=nav&day=YYYY-MM(-DD) (x-scan-key) → [{day, from, to, n}]
// GET /api/refs?day=YYYY-MM-DD (x-scan-key) → [{day, src, path, country, n}]
export async function refsApi(request, env) {
  if (!authed(request, env)) return new Response('unauthorized', { status: 401 });
  const day = new URL(request.url).searchParams.get('day') || '';
  const out = []; let cursor;
  if (new URL(request.url).searchParams.get('kind') === 'nav') {
    do {
      const l = await env.ORDERS.list({ prefix: `nav:${/^\d{4}-\d{2}(-\d{2})?$/.test(day) ? day : ''}`, cursor, limit: 1000 });
      for (const k of l.keys) { const [from, to] = k.name.slice(15).split('>'); out.push({ day: k.name.slice(4, 14), from, to, n: parseInt(await env.ORDERS.get(k.name) || '0', 10) }); }
      cursor = l.list_complete ? null : l.cursor;
    } while (cursor);
    return Response.json(out);
  }
  do {
    const l = await env.ORDERS.list({ prefix: `ref:${/^\d{4}-\d{2}(-\d{2})?$/.test(day) ? day : ''}`, cursor, limit: 1000 });
    for (const k of l.keys) { const [d, rest] = [k.name.slice(4, 14), k.name.slice(15)]; const [src, path, country] = rest.split('|'); out.push({ day: d, src, path, country, n: parseInt(await env.ORDERS.get(k.name) || '0', 10) }); }
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return Response.json(out);
}
