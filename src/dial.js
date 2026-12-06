// Wskaźnik oceny 0–100 w stylu tarczy z badań: 100 kresek po obwodzie ramki z logo, 1 kreska = 1 punkt.
// Zapalone kreski = wynik; ich kolor = ocena (good ≥ 90, needs ≥ 50, poor < 50), bo tu wyższy wynik znaczy lepiej
// (skala turkus → czerwień z kafli badań obowiązuje tylko tam, gdzie wyższy wynik znaczy gorzej).
// Jedno źródło dla strony wyniku skanu (src/scan.js) i stron statycznych (tools/wynik.mjs). Style: „.dial” w v5.css i style.css.
const S = 100, PAD = 4, R = 23, LN = 8.5, N = 100;
const TICKS = (() => {
  const a = S - 2 * PAD - 2 * R, q = Math.PI * R / 2, lo = PAD, hi = S - PAD;
  const segs = [['L', [S / 2, lo], [1, 0], [0, -1], a / 2], ['A', [hi - R, lo + R], -90, null, q], ['L', [hi, lo + R], [0, 1], [1, 0], a], ['A', [hi - R, hi - R], 0, null, q],
    ['L', [hi - R, hi], [-1, 0], [0, 1], a], ['A', [lo + R, hi - R], 90, null, q], ['L', [lo, hi - R], [0, -1], [-1, 0], a], ['A', [lo + R, lo + R], 180, null, q],
    ['L', [lo + R, lo], [1, 0], [0, -1], a / 2]];
  const P = 4 * a + 4 * q, out = [], f = (x) => +x.toFixed(1);
  for (let i = 0; i < N; i++) {
    let s = (i + 0.5) * P / N, g;
    for (g of segs) { if (s <= g[4] + 1e-9) break; s -= g[4]; }
    const [kind, o, d, nrm, len] = g;
    let x, y, nx, ny;
    if (kind === 'L') { x = o[0] + d[0] * s; y = o[1] + d[1] * s; [nx, ny] = nrm; }
    else { const th = (d + 90 * s / len) * Math.PI / 180; nx = Math.cos(th); ny = Math.sin(th); x = o[0] + R * nx; y = o[1] + R * ny; }
    out.push(`x1="${f(x)}" y1="${f(y)}" x2="${f(x - nx * LN)}" y2="${f(y - ny * LN)}"`);
  }
  return out;
})();
export const dialClass = (v) => (v == null ? 'none' : v >= 90 ? 'good' : v >= 50 ? 'needs' : 'poor');
// label = podpis pod tarczą; aria = pełny opis dla czytnika (np. „Szybkość: 54 na 100”).
export function dial(v, label, aria) {
  const n = v == null ? 0 : Math.max(0, Math.min(100, Math.round(v)));
  const ticks = TICKS.map((t, i) => (i < n ? `<line class="on" style="--i:${i}" ${t}/>` : `<line ${t}/>`)).join('');
  return `<div class="dial ${dialClass(v)}" style="--v:${n}" role="img" aria-label="${aria}"><span class="dq"><svg viewBox="0 0 ${S} ${S}" aria-hidden="true">${ticks}</svg><b></b><i></i></span><span class="dn">${label}</span></div>`;
}
