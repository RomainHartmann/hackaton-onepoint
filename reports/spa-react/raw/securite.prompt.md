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

Sortie : écris UNIQUEMENT le fichier `/home/gblaizot/Perso/Hackaton_4_dec/test/reports/spa-react/raw/securite.json` (via l'outil Write), contenant un JSON valide :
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
{"files": 24, "by_ext": {".html": 1, "Dockerfile": 1, ".json": 1, ".js": 3, ".gitignore": 1, ".gitattributes": 1, ".md": 1, ".jsx": 9, ".css": 1, ".png": 3, ".svg": 1, ".yml": 1}, "total_bytes": 11298181, "heaviest": [{"file": "public/img/bandeau-2.png", "kb": 3929}, {"file": "public/img/bandeau-3.png", "kb": 3897}, {"file": "public/img/bandeau-1.png", "kb": 3191}, {"file": "src/App.jsx", "kb": 2}, {"file": "src/styles/app.css", "kb": 2}, {"file": "src/components/ListeEvenements.jsx", "kb": 1}, {"file": "src/components/Connexion.jsx", "kb": 1}, {"file": "src/components/Graphique.jsx", "kb": 1}, {"file": "src/components/Administration.jsx", "kb": 1}, {"file": "src/components/Bandeau.jsx", "kb": 1}], "npm_dependencies": 12, "stack": ["node (react)"], "languages": ["html", "javascript", "react"]}
```

## Pistes du pré-scan (11 affichées sur 11, triées par sévérité)
```json
[
 {
  "axis": "securite",
  "rule": "secret:jwt",
  "severity": "critique",
  "file": "src/config.js",
  "line": 4,
  "evidence": "eyJhbGciOiJI…(masqué)"
 },
 {
  "axis": "securite",
  "rule": "secret:hardcoded-credential",
  "severity": "critique",
  "file": "src/config.js",
  "line": 4,
  "evidence": "TOKEN = \"eyJ…(masqué)"
 },
 {
  "axis": "securite",
  "rule": "sql-concat",
  "severity": "critique",
  "file": "src/components/Administration.jsx",
  "line": 12,
  "evidence": "adminApi.delete(\"/inscriptions/\" + id).then(() => setInscrits(inscrits.filter((i) => i.id !== id)));"
 },
 {
  "axis": "securite",
  "rule": "xss-innerhtml",
  "severity": "critique",
  "file": "src/components/ListeEvenements.jsx",
  "line": 34,
  "evidence": "<div className=\"description\" dangerouslySetInnerHTML={{ __html: evenement.description }} />"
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
  "rule": "no-sri",
  "severity": "mineure",
  "file": "index.html",
  "line": 8,
  "evidence": "https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M chargé sans attribut integrity (SRI)"
 },
 {
  "axis": "securite",
  "rule": "no-sri",
  "severity": "mineure",
  "file": "index.html",
  "line": 9,
  "evidence": "https://static.hotjar.example/c/hotjar-3812044.js?sv=6 chargé sans attribut integrity (SRI)"
 },
 {
  "axis": "securite",
  "rule": "no-sri",
  "severity": "mineure",
  "file": "index.html",
  "line": 10,
  "evidence": "https://connect.facebook.net/fr_FR/fbevents.js chargé sans attribut integrity (SRI)"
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
  "rule": "insecure-http",
  "severity": "mineure",
  "file": "src/config.js",
  "line": 1,
  "evidence": "export const API_URL = \"http://api.maison-assos.example/v1\";"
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
