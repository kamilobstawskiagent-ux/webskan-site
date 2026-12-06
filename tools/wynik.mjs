// Przepisuje wskaźniki ocen na stronach statycznych na tarczę z src/dial.js (to samo źródło co strona wyniku skanu).
// Użycie: node tools/wynik.mjs   (idempotentne; wartości i podpisy bierze z istniejącego HTML)
import fs from 'node:fs';
import { dial } from '../src/dial.js';
const FILES = { 'public/index.html': 'na', 'public/en/index.html': 'out of', 'public/bezpieczenstwo/index.html': 'na', 'public/en/security/index.html': 'out of' };
const RE = /<div class="dial[^"]*" style="--v:(\d+)"[^>]*>.*?<span(?: class="dn")?>([^<]+)<\/span><\/div>/gs;
for (const [f, of] of Object.entries(FILES)) {
  const p = new URL('../' + f, import.meta.url), s = fs.readFileSync(p, 'utf8');
  let n = 0;
  const out = s.replace(RE, (m, v, label) => { n++; return dial(+v, label, `${label}: ${v} ${of} 100`); });
  if (!n) throw new Error('brak wskaźników: ' + f);
  fs.writeFileSync(p, out); console.log(f, n);
}
