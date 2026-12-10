# Hébergement Vercel (comme Netlify)

Le projet Vercel pointe sur ce dossier (`relay`). Il sert le site (`relay/public`) et relaie `/ffn/*`
vers `https://www.liveffn.com/*` : c'est le navigateur qui appelle LiveFFN à travers Vercel, sans worker.

`relay/public` est la copie déployée de `public/` (mettre les deux à jour ensemble).
