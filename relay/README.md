# Relais LiveFFN (Vercel)

LiveFFN bloque parfois les requêtes venant des Workers Cloudflare (403). Ce petit relais
réécrit `/ffn/*` vers `https://www.liveffn.com/*` depuis un hébergeur qui n'est pas Cloudflare.

## Mise en place (une fois)
1. vercel.com → Add New → Project → importer ce dépôt GitHub.
2. **Root Directory : `relay`**, Framework : Other, puis Deploy.
3. Noter l'adresse du projet (ex. `https://menhir-relay.vercel.app`).
4. Dans `wrangler.jsonc`, ajouter `"vars": { "FFN_BASE": "https://menhir-relay.vercel.app/ffn/" }`
   (ou la variable `FFN_BASE` dans Cloudflare → Paramètres → Variables).

Test : `https://<projet>.vercel.app/ffn/cgi-bin/resultats.php?competition=94870&langue=fra` doit afficher la page LiveFFN.
