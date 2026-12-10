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
    if (url.pathname === "/_diag") { // TEMPORAIRE : diagnostic du 403 LiveFFN
      const T = "competition=94870&langue=fra";
      const variants = {
        "https www (headers navigateur)": () => upstream("https://www.liveffn.com/cgi-bin/resultats.php?" + T, false),
        "https www (en-tetes par defaut)": () => fetch("https://www.liveffn.com/cgi-bin/resultats.php?" + T),
        "http www": () => fetch("http://www.liveffn.com/cgi-bin/resultats.php?" + T, { headers: { "User-Agent": UA } }),
        "https sans www": () => fetch("https://liveffn.com/cgi-bin/resultats.php?" + T, { headers: { "User-Agent": UA } }),
        "echo en-tetes vus": () => fetch("https://httpbin.org/headers", { headers: { "User-Agent": UA } }),
      };
      const out = { colo: request.cf && request.cf.colo, host: url.host };
      for (const k of Object.keys(variants)) {
        try {
          const r = await variants[k]();
          const t = await r.text();
          out[k] = { status: r.status, server: r.headers.get("server"), len: t.length, head: k.startsWith("echo") ? t.replace(/\s+/g, " ").slice(0, 600) : t.slice(0, 80).replace(/\s+/g, " ") };
        } catch (e) { out[k] = { erreur: String(e) }; }
      }
      return new Response(JSON.stringify(out, null, 1), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    if (url.pathname.startsWith("/ffn/")) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Méthode non autorisée", { status: 405 });
      }
      const path = url.pathname.slice(5);
      if (!path.startsWith("cgi-bin/")) return new Response("Introuvable", { status: 404 });
      const target = "https://www.liveffn.com/" + path + url.search;
      const ttl = url.search.includes("action=structure") ? 600 : 20; // liste des clubs/nageurs : change peu
      let r = await upstream(target, true, ttl);
      for (let i = 1; i <= 1 && (r.status === 429 || r.status >= 500); i++) {
        await new Promise((res) => setTimeout(res, 350 * i));
        const r2 = await upstream(target, false); // nouvel essai, sans cache
        if (r2.ok) { r = r2; break; }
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
