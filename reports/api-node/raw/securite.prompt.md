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


Tu es un auditeur expert. Le dépôt à auditer est dans le répertoire courant (lecture seule : ne modifie AUCUN fichier du dépôt).

Entrées :
- `voir JSON ci-dessous` : pistes trouvées par un scanner à regex (axe `securite`). Elles contiennent des faux positifs et ratent des choses.

Méthode :
1. Lis les pistes du pré-scan pour ton axe. Pour chacune, ouvre le fichier à la ligne indiquée et CONFIRME ou ÉCARTE (faux positif, code de test, exemple, fichier vendored…).
2. Explore ensuite le dépôt toi-même (Glob, Grep, Read) pour trouver ce que le scanner a raté. Concentre-toi sur les fichiers les plus importants.
3. Regroupe les occurrences identiques : un même problème répété dans 12 fichiers = 1 constat avec la liste des emplacements.
4. Sois factuel : chaque constat doit citer un fichier réel et, si possible, la ligne. N'invente rien.

BARÈME DE SÉVÉRITÉ (obligatoire, identique pour tous les dépôts : applique-le à la lettre) :
- critique : un utilisateur est bloqué ou un attaquant obtient un impact grave sans prérequis.
- majeure : problème réel qui gêne fortement ou qui est exploitable sous condition ; à corriger rapidement.
- mineure : bonne pratique, durcissement, gain modeste.
Calibrage de référence (prends le cas le plus proche, n'invente pas ta propre échelle) :
| Cas | Sévérité |
|---|---|
| Sécu : exécution de code à distance, injection SQL/commande, désérialisation non sûre, path traversal en lecture/écriture | critique |
| Sécu : contournement d'authentification (JWT non vérifié, contrôle d'accès uniquement côté client, mot de passe en dur côté client) | critique |
| Sécu : secret serveur/privé commité (mot de passe BDD/SMTP, clé d'API privée, clé secrète JWT, .env) ou CI exposant des secrets | critique |
| Sécu : XSS (réfléchie, stockée ou DOM) exploitable via une entrée utilisateur ou une URL | critique |
| Sécu : IDOR, mass assignment, CORS * avec credentials, MD5/SHA1 pour mots de passe, dépendance avec CVE connue, Docker en root, listing de répertoire | majeure |
| Sécu : clé d'API publique côté navigateur (ex. Google Maps), absence de SRI/CSP/en-têtes, pas de lockfile, target=_blank, HTTP vers une API | mineure (majeure si clé non restreignable ou données sensibles en HTTP) |
| A11y : fonctionnalité inutilisable au clavier (div cliquable), focus supprimé partout, formulaire essentiel inutilisable au lecteur d'écran | critique |
| A11y : champ sans label, image porteuse de sens sans alt, contraste < 4.5:1 sur texte courant, lang absent, zoom bloqué, iframe sans titre | majeure |
| A11y : hiérarchie de titres, liens génériques, tableau sans th, landmarks, reduced-motion | mineure |
| Green : image/asset > 1 Mo, requête relancée en boucle (useEffect sans dépendances, polling < 10 s) | critique |
| Green : image 200 Ko-1 Mo, N+1 réseau/SQL, polling 10-60 s, bibliothèque lourde pour un usage trivial, bundle/CSS complet non minifié, vidéo autoplay, cache/compression désactivés | majeure |
| Green : polices en excès, lazy-loading absent, console.log, SELECT *, sourcemaps, code mort | mineure |
Le "score" de l'axe (0-100) doit refléter ces sévérités : 100 − 15 par critique − 5 par majeure − 1 par mineure, borné à 0 ; arrondis-le en tenant compte de la gravité réelle (±10 maximum).

Sortie : écris UNIQUEMENT le fichier `/home/gblaizot/Perso/Hackaton_4_dec/test/reports/api-node/raw/securite.json` (via l'outil Write), contenant un JSON valide :
{
  "axis": "securite",
  "summary": "2-3 phrases sur l'état global de l'axe",
  "score": <entier 0-100, 100 = irréprochable>,
  "findings": [
    {
      "id": "SEC-01",
      "title": "titre court",
      "severity": "critique|majeure|mineure",
      "locations": [{"file": "chemin/relatif", "line": 12}],
      "evidence": "extrait de code court (secrets masqués)",
      "impact": "pourquoi c'est un problème",
      "fix": "correction concrète, avec extrait de code corrigé si utile",
      "reference": "WCAG 1.1.1 / OWASP A03 / CWE-89 / RGESN 4.2 … si pertinent"
    }
  ],
  "discarded": [{"rule": "...", "file": "...", "reason": "pourquoi faux positif"}]
}
Trie les findings par sévérité (critique d'abord). Vise la qualité : 5 à 25 constats solides valent mieux que 80 approximatifs.


## Inventaire du dépôt
```json
{"files": 19, "by_ext": {".env": 1, "Dockerfile": 1, ".json": 1, ".gitignore": 1, ".gitattributes": 1, ".example": 1, ".md": 1, ".js": 10, ".html": 1, ".gitkeep": 1}, "total_bytes": 16421, "heaviest": [{"file": "src/routes/reservations.js", "kb": 2}, {"file": "src/routes/auth.js", "kb": 2}, {"file": "src/utils/mail.js", "kb": 2}, {"file": "src/server.js", "kb": 2}, {"file": "src/routes/export.js", "kb": 1}, {"file": "src/routes/salles.js", "kb": 1}, {"file": "README.md", "kb": 1}, {"file": "src/templates/confirmation.html", "kb": 1}, {"file": "src/db.js", "kb": 1}, {"file": "src/jobs/rappels.js", "kb": 1}], "npm_dependencies": 14, "stack": ["node (express)"], "languages": ["html", "javascript"]}
```

## Pistes du pré-scan (12 affichées sur 12, triées par sévérité)
```json
[
 {
  "axis": "securite",
  "rule": "sensitive-file-committed",
  "severity": "critique",
  "file": ".env",
  "line": null,
  "evidence": "fichier sensible versionné : .env"
 },
 {
  "axis": "securite",
  "rule": "sql-concat",
  "severity": "critique",
  "file": "src/routes/auth.js",
  "line": 29,
  "evidence": "const sql = \"SELECT * FROM utilisateurs WHERE email = '\" + email + \"' AND mot_de_passe = '\" + hacher(motDePasse) + \"'\";"
 },
 {
  "axis": "securite",
  "rule": "command-injection",
  "severity": "critique",
  "file": "src/routes/export.js",
  "line": 4,
  "evidence": "const { exec } = require(\"child_process\");"
 },
 {
  "axis": "securite",
  "rule": "command-injection",
  "severity": "critique",
  "file": "src/routes/export.js",
  "line": 24,
  "evidence": "exec(\"cd \" + DOSSIER + \" && zip \" + nom + \".zip \" + nom + \".csv\", function (err2) {"
 },
 {
  "axis": "securite",
  "rule": "sql-concat",
  "severity": "critique",
  "file": "src/routes/salles.js",
  "line": 14,
  "evidence": "db.all(\"SELECT * FROM reservations WHERE salle_id = \" + salle.id, function (err2, resas) {"
 },
 {
  "axis": "securite",
  "rule": "sql-concat",
  "severity": "critique",
  "file": "src/routes/salles.js",
  "line": 25,
  "evidence": "db.all(\"SELECT * FROM salles WHERE nom LIKE '%\" + q + \"%'\", function (err, salles) {"
 },
 {
  "axis": "securite",
  "rule": "docker-root",
  "severity": "majeure",
  "file": "Dockerfile",
  "line": null,
  "evidence": "conteneur exécuté en root"
 },
 {
  "axis": "securite",
  "rule": "deprecated-dependency",
  "severity": "majeure",
  "file": "package.json",
  "line": null,
  "evidence": "request@2.88.0 abandonné"
 },
 {
  "axis": "securite",
  "rule": "cors-wildcard",
  "severity": "majeure",
  "file": "src/server.js",
  "line": 21,
  "evidence": "app.use(cors({ origin: \"*\", credentials: true }));"
 },
 {
  "axis": "securite",
  "rule": "weak-crypto",
  "severity": "majeure",
  "file": "src/routes/auth.js",
  "line": 11,
  "evidence": "return crypto.createHash(\"md5\").update(motDePasse).digest(\"hex\");"
 },
 {
  "axis": "securite",
  "rule": "docker-latest-tag",
  "severity": "mineure",
  "file": "Dockerfile",
  "line": null,
  "evidence": "image de base non épinglée"
 },
 {
  "axis": "securite",
  "rule": "no-lockfile",
  "severity": "mineure",
  "file": "package.json",
  "line": null,
  "evidence": "pas de lockfile : builds non reproductibles"
 }
]
```
