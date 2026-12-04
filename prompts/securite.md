# Axe : SÉCURITÉ (OWASP Top 10 2021, CWE)

Points à vérifier :
- secrets/clés d'API/mots de passe commités (code, .env, config, historique visible) — MASQUE toujours la valeur dans ton rapport
- dépendances : versions connues vulnérables ou abandonnées (lis package.json / requirements.txt / lockfiles ; tu peux lancer `npm audit --json` ou `pip-audit` si disponibles, sans installer de paquets)
- entrées utilisateur non validées ; injections SQL (concaténation), commandes shell, XSS (innerHTML, v-html, dangerouslySetInnerHTML, templates non échappés), path traversal, SSRF, désérialisation
- authentification/sessions : mots de passe en clair ou hash faible (md5/sha1), JWT sans vérification, cookies sans HttpOnly/Secure/SameSite
- configurations trop permissives : CORS `*`, DEBUG en prod, en-têtes de sécurité absents (CSP, HSTS), Docker en root, ports exposés, permissions de CI (GitHub Actions `pull_request_target`, secrets dans les logs)
- TLS désactivé, HTTP en clair, crypto faible
EXPLORATION OBLIGATOIRE (le pré-scan rate beaucoup de choses) : avant d'écrire, fais AU MINIMUM ces recherches Grep sur tout le dépôt et lis les fichiers concernés :
- les points d'entrée utilisateur : `\$_(GET|POST|REQUEST|COOKIE)`, `req\.(query|body|params)`, `request\.(args|form|json)`, `@RequestParam`
- les sinks : `query\(|execute\(|mysqli_query|raw\(`, `exec|system|shell_exec|spawn|popen`, `innerHTML|echo|print|render`, `include|require|open\(|readFile`, `unserialize|pickle|yaml\.load`
- remonte chaque sink jusqu'à une entrée utilisateur pour CONFIRMER le flux (source → sink, sans validation)
Pour un constat regroupé, liste TOUS les fichiers concernés dans `locations` (y compris le module principal où la faille est la plus évidente).

Donne pour chaque constat un scénario d'attaque concret en une phrase dans "impact".
