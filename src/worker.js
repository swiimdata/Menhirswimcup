// Cloudflare Pages (mode avancé) : sert index.html + relaie /ffn/* vers liveffn.com
// (équivalent de la règle Netlify "/ffn/*  https://www.liveffn.com/:splat  200")
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/ffn/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Méthode non autorisée", { status: 405 });
      }
      const path = url.pathname.slice(5);
      // on ne relaie que les pages de résultats LiveFFN (pas un proxy ouvert)
      if (!path.startsWith("cgi-bin/")) return new Response("Introuvable", { status: 404 });
      const target = "https://www.liveffn.com/" + path + url.search;
      const r = await fetch(target, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; MenhirSwimCupLive/1.0)",
          "Accept": "text/html,*/*",
          "Accept-Language": "fr-FR,fr;q=0.9",
        },
        // cache de bord 20 s : tous les clubs qui regardent le live ne mitraillent pas LiveFFN
        cf: { cacheTtl: 20, cacheEverything: true },
      });
      const h = new Headers();
      const ct = r.headers.get("content-type");
      if (ct) h.set("content-type", ct);
      h.set("cache-control", "no-store");
      return new Response(r.body, { status: r.status, headers: h });
    }
    return env.ASSETS.fetch(request);
  },
};
