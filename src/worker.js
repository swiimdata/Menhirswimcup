// Cloudflare Workers : sert le site (public/) et relaie /ffn/* vers liveffn.com
// (équivalent de la règle Netlify "/ffn/*  https://www.liveffn.com/:splat  200")
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function upstream(target, cache) {
  return fetch(target, {
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.5",
      "Referer": "https://www.liveffn.com/",
    },
    // cache de bord 20 s pour les réponses OK seulement : un refus (403...) n'est jamais mémorisé
    cf: cache
      ? { cacheEverything: true, cacheTtlByStatus: { "200-299": 20, "300-599": 0 } }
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
      const target = "https://www.liveffn.com/" + path + url.search;
      let r = await upstream(target, true);
      if (r.status === 403 || r.status === 429 || r.status >= 500) {
        await new Promise((res) => setTimeout(res, 400));
        const r2 = await upstream(target, false); // 2e essai, sans cache
        if (r2.ok) r = r2;
      }
      const h = new Headers();
      const ct = r.headers.get("content-type");
      if (ct) h.set("content-type", ct);
      h.set("cache-control", "no-store");
      h.set("x-upstream-status", String(r.status));
      return new Response(r.body, { status: r.status, headers: h });
    }
    return env.ASSETS.fetch(request);
  },
};
