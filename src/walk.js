// Webskan – „Tajemniczy klient” (osobny produkt, 1.12): automat przechodzi stronę jak nowy klient na telefonie.
// Kolejka i pliki raportu w osobnym Durable Object (WalkHub, SQLite): formularz → zadanie → poller na laptopie
// (orders/walk.mjs) → zrzuty na bieżąco → gotowy raport HTML pod /klient/<id>/.
// PODGLĄD: formularz działa tylko z kluczem podglądu (env.WALK_PREVIEW_KEY) – bez płatności, z dziennym limitem.
import { DurableObject } from 'cloudflare:workers';
import { authed } from './scan.js';

const KEEP_MS = 30 * 24 * 3600 * 1000;   // raport trzymamy 30 dni
const STALE_MS = 20 * 60 * 1000;         // przejście bez wyniku po 20 min = nieudane
const DAY_LIMIT = 15;                    // podgląd: najwyżej tyle przejść na dobę
const GOALS = { shop: 'kupić produkt: znaleźć go, dodać do koszyka i dojść do formularza zamówienia', service: 'zamówić usługę albo poprosić o wycenę', contact: 'skontaktować się z firmą: znaleźć formularz kontaktowy, telefon albo adres e-mail' };
const GOAL_LABEL = { shop: 'kupić produkt', service: 'zamówić usługę lub poprosić o wycenę', contact: 'skontaktować się z firmą' };

export class WalkHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS walks(id TEXT PRIMARY KEY, url TEXT, host TEXT, goal TEXT, status TEXT, at INTEGER, started INTEGER, finished INTEGER, progress TEXT, error TEXT);
      CREATE INDEX IF NOT EXISTS walks_status ON walks(status, at);
      CREATE TABLE IF NOT EXISTS files(id TEXT, name TEXT, ctype TEXT, body BLOB, PRIMARY KEY(id, name))`);
  }
  create(job) {
    const now = Date.now();
    for (const r of this.sql.exec('SELECT id FROM walks WHERE at < ?', now - KEEP_MS).toArray()) { this.sql.exec('DELETE FROM files WHERE id=?', r.id); this.sql.exec('DELETE FROM walks WHERE id=?', r.id); }
    const today = this.sql.exec('SELECT COUNT(*) AS n FROM walks WHERE at > ?', now - 24 * 3600 * 1000).toArray()[0].n;
    if (today >= DAY_LIMIT) return { limit: true };
    this.sql.exec('INSERT INTO walks(id,url,host,goal,status,at) VALUES(?,?,?,?,?,?)', job.id, job.url, job.host, job.goal, 'queued', now);
    return { ok: true };
  }
  get(id) {
    const r = this.sql.exec('SELECT id,url,host,goal,status,at,started,finished,progress,error FROM walks WHERE id=?', id).toArray()[0];
    if (!r) return null;
    if ((r.status === 'running' && Date.now() - r.started > STALE_MS) || (r.status === 'queued' && Date.now() - r.at > STALE_MS)) { this.sql.exec("UPDATE walks SET status='error', error='timeout', finished=? WHERE id=?", Date.now(), id); r.status = 'error'; r.error = 'timeout'; }
    return { ...r, progress: r.progress ? JSON.parse(r.progress) : null };
  }
  next() {
    const r = this.sql.exec("SELECT id,url,goal FROM walks WHERE status='queued' AND at > ? ORDER BY at LIMIT 1", Date.now() - STALE_MS).toArray()[0];
    if (!r) return [];
    this.sql.exec("UPDATE walks SET status='running', started=? WHERE id=?", Date.now(), r.id);
    return [r];
  }
  progress(id, p) { this.sql.exec("UPDATE walks SET progress=? WHERE id=? AND status='running'", JSON.stringify(p), id); return true; }
  putFile(id, name, ctype, body) { this.sql.exec('INSERT OR REPLACE INTO files(id,name,ctype,body) VALUES(?,?,?,?)', id, name, ctype, body); return true; }
  getFile(id, name) { const r = this.sql.exec('SELECT ctype,body FROM files WHERE id=? AND name=?', id, name).toArray()[0]; return r ? { ctype: r.ctype, body: r.body } : null; }
  finish(id, status, error) { this.sql.exec('UPDATE walks SET status=?, error=?, finished=? WHERE id=?', status, error || null, Date.now(), id); return true; }
}
const hub = (env) => env.WALK_HUB.get(env.WALK_HUB.idFromName('main'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sameKey = (a, b) => Boolean(b) && a.length === b.length && a === b;

const shell = (title, body, head = '', status = 200) => new Response(`<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} – Webskan</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0E3B43"><link rel="stylesheet" href="/v5.css"><link rel="stylesheet" href="/klient.css">${head}</head><body class="kl"><header class="kl-top"><a class="logo" href="/"><svg viewBox="0 0 28 28" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="25" rx="6" fill="none" stroke="#E9B949" stroke-width="3"/><path d="M7 14h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg><span>web<b>skan</b></span></a><span class="kl-tag">Tajemniczy klient</span></header><main class="kl-main">${body}</main><footer class="kl-foot">© 2026 Webskan · <a href="mailto:kontakt@webskan.com">kontakt@webskan.com</a></footer></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
const note = (title, text, back, status = 200) => shell(title, `<section class="kl-wait"><h1>${esc(title)}</h1><p class="kl-lead">${text}</p>${back ? `<p><a class="btn deep" href="${esc(back)}">Wróć do formularza</a></p>` : ''}</section>`, '', status);

// POST /api/walk (form: url, goal, k, back)
export async function startWalk(request, env, normalizeUrl) {
  let form;
  try { form = await request.formData(); } catch { return new Response('Bad request', { status: 400 }); }
  const back = /^\/podglad\/[a-z0-9-]+\/$/.test(String(form.get('back') || '')) ? String(form.get('back')) : '/';
  if (form.get('website')) return Response.redirect(new URL('/', request.url).toString(), 303); // honeypot
  if (!sameKey(String(form.get('k') || ''), env.WALK_PREVIEW_KEY || '')) return note('Ten produkt jest jeszcze w przygotowaniu', 'Formularz działa na razie tylko ze strony podglądu.', null);
  const url = normalizeUrl(form.get('url'));
  if (!url) return note('Nieprawidłowy adres strony', 'Podaj publiczny adres w formie <code>twojafirma.pl</code>.', back);
  const goalKey = GOALS[form.get('goal')] ? String(form.get('goal')) : 'shop';
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const r = await hub(env).create({ id, url, host: new URL(url).hostname.replace(/^www\./, ''), goal: goalKey });
  if (r.limit) return note('Dzienny limit podglądu wyczerpany', `W podglądzie uruchamiamy najwyżej ${DAY_LIMIT} przejść na dobę. Spróbuj jutro.`, back);
  return Response.redirect(new URL(`/klient/${id}/`, request.url).toString(), 303);
}

// GET /api/walk/status?id=  (strona oczekiwania)
export async function walkStatus(request, env) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f]{16}$/.test(id)) return Response.json({ status: 'none' }, { status: 404 });
  const j = await hub(env).get(id);
  if (!j) return Response.json({ status: 'none' }, { status: 404 });
  return Response.json({ status: j.status, progress: j.progress }, { headers: { 'cache-control': 'no-store' } });
}

// Poller (x-scan-key): GET /api/walk/next · POST /api/walk/progress {id,…} · PUT /api/walk/file?id=&name= · POST /api/walk/result {id,status,error}
export async function walkPoller(request, env, pathname) {
  if (!authed(request, env)) return new Response('unauthorized', { status: 401 });
  const h = hub(env);
  if (pathname === '/api/walk/next') return Response.json({ jobs: (await h.next()).map((j) => ({ id: j.id, url: j.url, goalKey: j.goal, goal: GOALS[j.goal] || GOALS.shop, goalLabel: GOAL_LABEL[j.goal] || GOAL_LABEL.shop })) });
  if (pathname === '/api/walk/file' && request.method === 'PUT') {
    const q = new URL(request.url).searchParams; const id = q.get('id') || '', name = q.get('name') || '';
    if (!/^[0-9a-f]{16}$/.test(id) || !/^(index\.html|step-\d{2}\.jpg)$/.test(name)) return new Response('bad name', { status: 400 });
    const body = await request.arrayBuffer();
    if (body.byteLength > 1900000) return new Response('too large', { status: 413 });
    await h.putFile(id, name, name.endsWith('.html') ? 'text/html; charset=utf-8' : 'image/jpeg', body);
    return Response.json({ ok: true });
  }
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const b = await request.json().catch(() => ({}));
  if (!/^[0-9a-f]{16}$/.test(b.id || '')) return new Response('bad id', { status: 400 });
  if (pathname === '/api/walk/progress') { await h.progress(b.id, { step: Number(b.step) || 0, max: Number(b.max) || 0, page: String(b.page || '').slice(0, 120), shot: /^step-\d{2}\.jpg$/.test(b.shot || '') ? b.shot : null, phase: ['walk', 'check', 'report'].includes(b.phase) ? b.phase : 'walk' }); return Response.json({ ok: true }); }
  if (pathname === '/api/walk/result') { await h.finish(b.id, b.status === 'done' ? 'done' : 'error', String(b.error || '').slice(0, 300)); return Response.json({ ok: true }); }
  return new Response('not found', { status: 404 });
}

// GET /klient/<id>/ (raport albo strona oczekiwania) · GET /klient/<id>/step-NN.jpg
export async function walkPage(request, env, id, file) {
  const h = hub(env);
  if (file) {
    if (!/^step-\d{2}\.jpg$/.test(file)) return new Response('not found', { status: 404 });
    const f = await h.getFile(id, file);
    return f ? new Response(f.body, { headers: { 'content-type': f.ctype, 'cache-control': 'public, max-age=86400' } }) : new Response('not found', { status: 404 });
  }
  const j = await h.get(id);
  if (!j) return note('Nie ma takiego raportu', 'Link jest błędny albo raport wygasł (trzymamy go 30 dni).', null, 404);
  if (j.status === 'done') {
    const f = await h.getFile(id, 'index.html');
    if (f) return new Response(f.body, { headers: { 'content-type': f.ctype, 'cache-control': 'no-store' } });
  }
  if (j.status === 'error' || j.status === 'done') return note(`Nie udało się przejść ${j.host}`, j.error === 'blocked' ? 'Strona nie wpuściła naszego programu (zapora albo ochrona przed automatami). To nie jest ocena Twojej strony.' : 'Coś poszło nie tak po naszej stronie albo strona nie odpowiedziała. To nie jest ocena Twojej strony. Spróbuj jeszcze raz za kilka minut.', '/');
  return shell(`Przechodzimy ${j.host}`, `<section class="kl-wait" id="kw" data-id="${id}">
<p class="kl-k">Tajemniczy klient w drodze</p>
<h1>Przechodzimy <span>${esc(j.host)}</span> jak nowy klient</h1>
<p class="kl-lead">Cel: ${esc(GOAL_LABEL[j.goal] || GOAL_LABEL.shop)}. Trwa to zwykle od 2 do 6 minut. Możesz zostawić tę kartę otwartą albo wrócić później pod ten sam adres.</p>
<div class="kl-live"><div class="kl-phone"><img id="kshot" alt="Ekran, który właśnie ogląda nasz program" width="412" height="839" hidden><div class="kl-ph" id="kph"><i></i><i></i><i></i></div></div>
<ol class="kl-stages"><li id="s1" class="on"><b>Przechodzimy stronę na telefonie</b><small id="kstep">Czekamy na wolne miejsce w kolejce…</small></li><li id="s2"><b>Sprawdzamy każdą uwagę drugi raz</b><small>Zostają tylko te, które widać na zrzutach.</small></li><li id="s3"><b>Układamy raport</b><small>Pojawi się na tej stronie.</small></li></ol></div>
<p class="kl-fine">Niczego nie kupujemy i nie wysyłamy żadnego formularza.</p></section>`, '<script src="/klient.js" defer></script>');
}
