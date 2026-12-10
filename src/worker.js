// Cloudflare Workers : sert le site (public/) et relaie /ffn/* vers liveffn.com
// (équivalent de la règle Netlify "/ffn/*  https://www.liveffn.com/:splat  200")
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function upstream(target, cache, ttl = 20) {
  return fetch(target, {
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.5",
      "Referer": "https://www.liveffn.com/",
    },
    // cache de bord (20 s, 10 min pour la page structure) pour les réponses OK seulement : un refus (403...) n'est jamais mémorisé
    cf: cache
      ? { cacheEverything: true, cacheTtlByStatus: { "200-299": ttl, "300-599": 0 } }
      : { cacheTtl: 0 },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/ffn/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Méthode non autorisée", { status: 405 });
      }
      const path = url.pathname.slice(5);
      if (!path.startsWith("cgi-bin/")) return new Response("Introuvable", { status: 404 });
      // LiveFFN (derrière Cloudflare) bloque parfois les requêtes issues de Workers (403) : on passe d'abord
      // par un relais Netlify (redirection /ffn/* -> liveffn.com), puis en direct si Netlify échoue.
      const bases = [(env.FFN_BASE || "https://suivicompe.netlify.app/ffn/"), "https://www.liveffn.com/"];
      const ttl = url.search.includes("action=structure") ? 600 : 20; // liste des clubs/nageurs : change peu
      let r = null, via = "", tried = [];
      for (const base of bases) {
        const target = base + path + url.search;
        let rr = await upstream(target, true, ttl);
        if (rr.status === 429 || rr.status >= 500) {
          await new Promise((res) => setTimeout(res, 400));
          const r2 = await upstream(target, false);
          if (r2.ok) rr = r2;
        }
        r = rr; via = new URL(base).host; tried.push(via + ":" + rr.status);
        if (rr.ok) break;
      }
      const h = new Headers();
      const ct = r.headers.get("content-type");
      if (ct) h.set("content-type", ct);
      h.set("cache-control", "no-store");
      h.set("x-upstream-status", String(r.status));
      h.set("x-via", via);
      h.set("x-tried", tried.join(","));
      return new Response(r.body, { status: r.status, headers: h });
    }
    return env.ASSETS.fetch(request);
  },
};
