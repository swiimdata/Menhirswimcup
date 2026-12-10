# Menhir Swim Cup - classement en direct

Site (public/index.html) + relais LiveFFN (src/worker.js), déployés sur Cloudflare Workers.
Chaque modification poussée sur la branche `main` redéploie le site automatiquement.

## Changer un code de compétition
Dans `public/index.html`, ligne `const CODES_DEF={...}` : renseigner le code LiveFFN de la manche, puis commit.

## Relais non conformes (manuel)
Dans `public/index.html`, tableau `const EXCL=[]` : ajouter `{m:1,club:"AURAY NATATION",ep:"10X50 NL",t:"04:56.30"}`.

## Règles
Voir `RULES` (composition des relais) et `TG` (épreuves retenues par manche) dans `public/index.html`.

Déploiement automatique : chaque commit sur main redéploie le site.

## Hébergement Vercel (comme Netlify)
`vercel.json` à la racine : site statique (`public/`) + règle `/ffn/* -> https://www.liveffn.com/*`.
Le navigateur appelle LiveFFN à travers Vercel (même principe que Netlify). Dans le projet Vercel : Root Directory = `./`.
