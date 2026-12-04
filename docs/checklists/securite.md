# Checklist Sécurité

Une règle = une vérification courte, faisable sur un seul fichier. Référence : OWASP Top 10:2025 (A01–A10).
**Ne jamais recopier un secret en entier dans le rapport** : 4 premiers caractères + `***`.

| ID | Vérification | Sévérité par défaut | Correction |
|---|---|---|---|
| SEC-01 | Secret en dur : clé d'API, token, mot de passe, chaîne de connexion (`AKIA…`, `sk-…`, `ghp_…`, `xox…`, `-----BEGIN … PRIVATE KEY-----`, `password = "…"`, `mongodb://user:pass@`) | critique | Révoquer la clé, passer en variable d'env / coffre [A04, A02] |
| SEC-02 | Fichier `.env`, `*.pem`, `*.key`, `id_rsa`, dump SQL commité | critique | Retirer de git + `.gitignore` + révoquer |
| SEC-03 | Secret présent dans l'historique git (`git log -p`) même supprimé depuis | critique | Révoquer, réécrire l'historique |
| SEC-04 | Injection SQL : requête construite par concaténation / f-string / template avec une entrée utilisateur | critique | Requêtes paramétrées [A05] |
| SEC-05 | Injection de commande : `exec`, `system`, `child_process.exec`, `subprocess(..., shell=True)`, `os.popen` avec entrée utilisateur | critique | API sans shell + liste blanche [A05] |
| SEC-06 | XSS : `innerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `|safe`, `{!! !!}` avec donnée non échappée | critique (si une entrée utilisateur ou l'URL l'atteint) | Échapper / `textContent` / sanitizer [A05] |
| SEC-07 | `eval`, `new Function`, `setTimeout(string)`, désérialisation non sûre (`pickle.loads`, `yaml.load` sans SafeLoader, `unserialize`) | critique | Supprimer / parser sûr [A08] |
| SEC-08 | Entrée utilisateur (`req.body`, `req.query`, `$_GET`, `request.args`) utilisée sans validation de type/longueur | majeure | Valider à la frontière (schéma) [A06] |
| SEC-09 | Path traversal : chemin de fichier construit avec une entrée utilisateur | critique | Normaliser + vérifier le préfixe [A01] |
| SEC-10 | Route sensible (admin, delete, update) sans contrôle d'authentification / autorisation | critique | Middleware d'auth + contrôle de rôle [A01, A07] |
| SEC-11 | CORS `*` avec credentials, `Access-Control-Allow-Origin: *` sur une API privée | majeure | Liste blanche d'origines [A02] |
| SEC-12 | Mode debug activé en prod (`DEBUG=True`, `app.run(debug=True)`), stack traces renvoyées au client | majeure | Désactiver, message générique [A02, A10] |
| SEC-13 | Cookies de session sans `HttpOnly` / `Secure` / `SameSite` ; JWT `alg: none` ou secret faible | majeure | [A07] |
| SEC-14 | Mot de passe stocké en clair (critique) ou haché en MD5/SHA1 sans sel | majeure | bcrypt / argon2 [A04] |
| SEC-15 | HTTP en clair pour des appels d'API, `verify=False`, `rejectUnauthorized: false` | majeure | HTTPS + vérif TLS [A04] |
| SEC-16 | Dépendance vulnérable ou abandonnée (version figée ancienne dans `package.json`, `requirements.txt`, etc.) | majeure | Mettre à jour [A03] |
| SEC-17 | Pas de lockfile, ou versions `*` / `latest` | mineure | Figer les versions [A03] |
| SEC-18 | Script tiers chargé depuis un CDN sans `integrity` (SRI) | mineure | Ajouter `integrity` + `crossorigin` [A08] |
| SEC-19 | Dockerfile en `root`, `chmod 777`, ports d'admin exposés | mineure | Utilisateur non-root, droits minimaux [A02] |
| SEC-20 | `catch` vide / erreurs avalées sur un chemin sensible (auth, paiement) | mineure | Logger + échouer proprement [A09, A10] |

Notes :
- SEC-01/02/03 : un scan regex en code (style gitleaks) est plus fiable que le LLM. Le LLM sert à trier les faux positifs (clé de test, exemple de doc).
- SEC-16 : `npm audit --json` / `pip-audit` donnent des CVE réelles si dispo. Sinon le LLM signale seulement les versions manifestement anciennes, sans inventer de CVE.

## Barème de sévérité

Source unique pour l'auditeur, le critique et la consolidation (barème de Guillaume, recalibré).
- critique : exploitable sans prérequis avec un impact grave : injection SQL/commande, eval ou désérialisation sur une entrée, path traversal, XSS atteinte par une entrée ou l'URL, secret de production commité (.env, clé privée, mot de passe), contournement d'authentification, fichiers sensibles servis publiquement.
- majeure : exploitable sous condition ou impact limité : IDOR, hash MD5/SHA1 de mot de passe, CSRF sur une action sensible, CORS `*` avec credentials, dépendance avec un avis élevé dans un composant utilisé, cookie de session non protégé, ressource partagée épuisable par un seul compte, stack traces renvoyées au client.
- mineure : durcissement : en-têtes absents (CSP, HSTS), SRI, lockfile, Docker en root, rate limit absent sur la connexion, validation de type/longueur sans exploit, jeton prévisible jamais utilisé, compte de démo dans un script de seed, JWT trop long.
- Un constat sécurité nomme un déclencheur contrôlé par l'attaquant, un chemin atteignable et un impact concret dans CE dépôt ; sinon mineure au plus. Une erreur avalée sans impact de sécurité n'est pas un constat sécurité.
