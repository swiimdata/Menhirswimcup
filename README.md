# Menhir Swim Cup - classement en direct

Site : https://menhirswimcup.vercel.app/ (Vercel, projet pointé sur le dossier `relay`).
Chaque push sur `main` redéploie le site automatiquement.

## Structure
- `src/index.html` : source LISIBLE du site (à modifier).
- `node build.js` (nécessite `javascript-obfuscator`, ou `OBF=chemin/vers/javascript-obfuscator`) : brouille les scripts
  et écrit `relay/public/index.html`, le fichier SERVI. Ne jamais modifier ce fichier à la main.
- `relay/vercel.json` : sert `relay/public` et relaie `/ffn/*` vers `https://www.liveffn.com/*`.

## Changer un code de compétition
Dans `src/index.html`, ligne `const CODES_DEF={...}` : renseigner le code LiveFFN de la manche, puis `node build.js` et commit.

## Version
`APPV` et la liste `CL` (nouveautés affichées par le ⓘ) dans `src/index.html`, à mettre à jour à chaque mise à jour.

## Relais non conformes (manuel)
Dans `src/index.html`, tableau `const EXCL=[]` : ajouter `{m:1,club:"AURAY NATATION",ep:"10X50 NL",t:"04:56.30"}`.

## Règles
Voir `RULES` (composition des relais) et `TG` (épreuves retenues par manche) dans `src/index.html`.
