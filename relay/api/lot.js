// Regroupe plusieurs pages LiveFFN en UNE seule réponse (moins de requêtes Vercel par visiteur).
// /api/lot?p=94772.94772e123.94772e124 -> { "94772": "<html>", "94772e123": "<html>", … }
// Jetons : 94772 = programme de la compétition, 94772e123 = épreuve 123, 94772s = liste des clubs, 94772s45 = club 45.
// Une page illisible vaut null : l'appli la redemande alors elle-même par /ffn, comme avant.
const zlib = require("zlib");
const BASE = "https://www.liveffn.com/cgi-bin/resultats.php?langue=fra&competition=";
const adresse = k => { const m = k.match(/^(\d{4,7})(?:([es])(\d{1,8})?)?$/); if (!m || (m[2] === "e" && !m[3])) return "";
  return BASE + m[1] + (m[2] === "e" ? "&go=epreuve&epreuve=" + m[3] : m[2] === "s" ? "&go=detail&action=structure" + (m[3] ? "&structure=" + m[3] : "") : ""); };
const lire = async u => {
  for (let i = 0; i < 2; i++) try {
    const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
    if (r.ok) { const b = await r.arrayBuffer(); let t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (e) { t = new TextDecoder("windows-1252").decode(b); }
      return t.replace(/<script[\s\S]*?<\/script>/gi, ""); }
    if (r.status === 403 || r.status === 429) return null;
  } catch (e) {}
  return null;
};
module.exports = async (req, res) => {
  const L = [...new Set(String((req.query && req.query.p) || "").split("."))];
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (L.length > 150 || !L.every(adresse)) { res.statusCode = 400; res.setHeader("Cache-Control", "no-store"); return res.end('{"err":"p"}'); }
  const o = {}; let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < L.length) { const k = L[i++]; o[k] = await lire(adresse(k)); } }));
  res.setHeader("Cache-Control", "no-store");
  // la même réponse sert à tous les visiteurs pendant 20 s (8 s pour le rythme rapide, &r=1) ; jamais gardée si une page manque
  if (L.every(k => o[k])) res.setHeader("Vercel-CDN-Cache-Control", req.query.r ? "max-age=8" : "max-age=20");
  res.setHeader("Content-Encoding", "gzip"); res.setHeader("Vary", "Accept-Encoding");
  res.end(zlib.gzipSync(JSON.stringify(o)));
};
