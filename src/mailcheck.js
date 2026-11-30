// „Sprawdź pocztę urzędu / firmy”: SPF i DMARC domeny z adresu e-mail. Wyłącznie zapytania DNS (DoH Cloudflare), wynik w pamięci podręcznej 10 min.
// Klasyfikacja zgodna z badaniem urzędów (projects/urzedy-poczta/analyze.py).
import { getDomain } from "tldts";

const DOH = "https://cloudflare-dns.com/dns-query";

async function txt(name) {
  const r = await fetch(`${DOH}?name=${encodeURIComponent(name)}&type=TXT`, { headers: { accept: "application/dns-json" } });
  if (!r.ok) return { status: "error" };
  const j = await r.json();
  if (j.Status === 3) return { status: "nxdomain", data: [] };
  if (j.Status !== 0) return { status: "error" };
  // DoH zwraca TXT w cudzysłowach, długie rekordy jako kilka fragmentów "a" "b"
  const data = (j.Answer || []).filter((a) => a.type === 16).map((a) => a.data.replace(/^"|"$/g, "").replace(/"\s+"/g, ""));
  return { status: "ok", data };
}

const spfRecs = (q) => (q.data || []).map((t) => t.trim()).filter((t) => /^v=spf1(\s|$)/i.test(t));
const dmarcRecs = (q) => (q.data || []).map((t) => t.trim()).filter((t) => /^v\s*=\s*DMARC1\s*(;|$)/i.test(t));
function spfAll(rec) {
  const m = rec.match(/(?:^|\s)([-~?+]?)all(?:\s|$)/i);
  return m ? { "-": "twardy", "~": "miekki", "?": "neutralny", "+": "przepuszcza", "": "przepuszcza" }[m[1]] : null;
}

export async function checkMailDomain(domain) {
  const org = getDomain(domain, { allowPrivateDomains: true }) || domain; // pełna lista Public Suffix (z częścią prywatną: gda.pl, krakow.pl…), jak w RFC 7489
  const [t, d] = await Promise.all([txt(domain), txt(`_dmarc.${domain}`)]);
  if (t.status === "error" || d.status === "error") return { domain, error: "dns" };
  const out = { domain, exists: t.status !== "nxdomain" };
  // SPF
  let recs = spfRecs(t);
  if (!recs.length) out.spf = "brak";
  else if (recs.length > 1) out.spf = "wiele";
  else {
    let rec = recs[0], a = spfAll(rec);
    for (let i = 0; i < 3 && a === null; i++) {
      const m = rec.match(/redirect=([^\s]+)/i);
      if (!m) break;
      const r2 = spfRecs(await txt(m[1]));
      if (r2.length !== 1) break;
      rec = r2[0]; a = spfAll(rec);
    }
    out.spf = a || "bez_all";
    out.spfRecord = recs[0].slice(0, 500);
  }
  // DMARC (z przejściem do domeny nadrzędnej wg listy Public Suffix)
  let dr = dmarcRecs(d), fromOrg = false;
  if (!dr.length && org !== domain) {
    const d2 = await txt(`_dmarc.${org}`);
    if (d2.status === "error") return { domain, error: "dns" };
    dr = dmarcRecs(d2); fromOrg = dr.length > 0;
  }
  if (!dr.length) out.dmarc = "brak";
  else if (dr.length > 1) out.dmarc = "wiele";
  else {
    const tags = {};
    for (const part of dr[0].split(";")) { const i = part.indexOf("="); if (i > 0) tags[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim(); }
    let p = (tags.p || "").toLowerCase();
    if (fromOrg && tags.sp) p = tags.sp.toLowerCase();
    const pct = /^\d+$/.test(tags.pct || "") ? Number(tags.pct) : 100;
    out.dmarc = !["none", "quarantine", "reject"].includes(p) ? "bledny" : p;
    if (out.dmarc !== "none" && out.dmarc !== "bledny" && pct < 100) out.partial = pct;
    out.dmarcRecord = dr[0].slice(0, 500);
    if (fromOrg) out.dmarcFrom = org;
  }
  // Werdykt dla laika
  out.verdict = (out.dmarc === "quarantine" || out.dmarc === "reject") && !("partial" in out) ? "chroni"
    : out.dmarc === "none" ? "tylko_raporty"
    : out.dmarc === "brak" ? "brak" : "niepelne";
  return out;
}

export async function mailCheckApi(request, ctx) {
  const u = new URL(request.url);
  let q = (u.searchParams.get("q") || "").trim().toLowerCase().slice(0, 254);
  if (q.includes("@")) q = q.split("@").pop();
  q = q.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\.$/, "");
  if (!/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(q)) {
    return Response.json({ error: "format" }, { status: 400 });
  }
  const key = new Request(`https://webskan.com/api/poczta?q=${q}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  let body;
  try { body = await checkMailDomain(q); } catch (e) { body = { domain: q, error: "dns" }; }
  const res = Response.json(body, { status: body.error ? 502 : 200, headers: { "cache-control": body.error ? "no-store" : "public, max-age=600" } });
  if (!body.error) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
