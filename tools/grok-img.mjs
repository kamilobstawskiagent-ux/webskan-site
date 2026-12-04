#!/usr/bin/env node
// Generuje ilustracje przez API xAI (Grok Imagine). Klucz: ~/.secrets/xai_api_key (chmod 600), nigdy w repo.
// Użycie: node tools/grok-img.mjs --out tools/img/proby/nazwa [--n 2] [--model grok-imagine-image-2.0] [--aspect 16:9] "opis sceny"
// Zapisuje nazwa-1.jpg, nazwa-2.jpg ... oraz nazwa.json (prompt, model, data) – ślad, skąd obraz.
// Cennik 4.12.2026 (docs.grok.com/docs/models): grok-imagine-image 0,02 USD, grok-imagine-image-2.0 0,04 USD za obraz.
// Dziennik wydatków: ~/.secrets/xai_spend.log (data, model, liczba obrazów) – sumować przed raportem.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const a = process.argv.slice(2);
const opt = { n: 1, model: 'grok-imagine-image-2.0', out: null, aspect: null };
const rest = [];
for (let i = 0; i < a.length; i++) {
  if (a[i] === '--n') opt.n = Math.min(4, parseInt(a[++i], 10) || 1);
  else if (a[i] === '--model') opt.model = a[++i];
  else if (a[i] === '--out') opt.out = a[++i];
  else if (a[i] === '--aspect') opt.aspect = a[++i];
  else rest.push(a[i]);
}
const prompt = rest.join(' ').trim();
if (!prompt || !opt.out) { console.error('użycie: grok-img.mjs --out sciezka/nazwa [--n 2] [--aspect 16:9] "opis sceny"'); process.exit(2); }
const keyFile = path.join(os.homedir(), '.secrets/xai_api_key');
if (!fs.existsSync(keyFile)) { console.error('brak klucza: ' + keyFile); process.exit(3); }
const key = fs.readFileSync(keyFile, 'utf8').trim();

const body = { model: opt.model, prompt, n: opt.n };
if (opt.aspect) body.aspect_ratio = opt.aspect; // nazwa parametru do potwierdzenia przy pierwszym wywołaniu (dokumentacja nie podaje wprost)
const r = await fetch('https://api.x.ai/v1/images/generations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
  body: JSON.stringify(body),
});
const txt = await r.text();
if (!r.ok) { console.error('HTTP ' + r.status + ': ' + txt.slice(0, 600).replaceAll(key, '***')); process.exit(1); }
const j = JSON.parse(txt);
fs.mkdirSync(path.dirname(opt.out), { recursive: true });
let i = 0;
for (const d of j.data || []) {
  i++;
  let buf;
  if (d.b64_json) buf = Buffer.from(d.b64_json, 'base64');
  else if (d.url) buf = Buffer.from(await (await fetch(d.url)).arrayBuffer());
  else continue;
  const ext = buf[0] === 0x89 ? 'png' : buf[0] === 0x52 ? 'webp' : 'jpg';
  const f = `${opt.out}-${i}.${ext}`;
  fs.writeFileSync(f, buf);
  console.log(f, buf.length);
}
fs.writeFileSync(opt.out + '.json', JSON.stringify({ prompt, model: opt.model, aspect: opt.aspect, n: i, date: new Date().toISOString() }, null, 1));
fs.appendFileSync(path.join(os.homedir(), '.secrets/xai_spend.log'), `${new Date().toISOString()}\t${opt.model}\t${i}\n`);
