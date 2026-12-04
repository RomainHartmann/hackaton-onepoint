# Axe : GREEN IT / écoconception (RGESN, 115 bonnes pratiques GreenIT.fr)

Points à vérifier :
- images et assets trop lourds (taille en Ko, format non optimisé, pas de WebP/AVIF, pas de `srcset`, pas de `loading="lazy"`), vidéos en autoplay
- dépendances obèses utilisées pour 2-3 fonctions (vérifie l'usage réel avec Grep : ex. lodash importé pour un seul `_.debounce`, moment pour formater une date)
- requêtes réseau inutiles ou répétées : polling (setInterval + fetch), fetch dans des boucles (N+1), absence de cache, mêmes données rechargées, requêtes SQL N+1 côté back
- boucles et traitements coûteux : complexité quadratique évitable, re-rendus inutiles, calculs dans des boucles, listeners non retirés, fuites mémoire
- polices (nombre de familles/graisses, formats ttf/otf), scripts tiers (analytics, trackers, widgets), CSS/JS non minifiés ou non utilisés, sourcemaps en prod
- logs verbeux, fichiers lourds versionnés (dumps, binaires)
Quand c'est possible, quantifie le gain (Ko économisés, nombre de requêtes évitées).


Tu es un auditeur expert. Le dépôt à auditer est dans le répertoire courant (lecture seule : ne modifie AUCUN fichier du dépôt).

Entrées :
- `voir JSON ci-dessous` : pistes trouvées par un scanner à regex (axe `green`). Elles contiennent des faux positifs et ratent des choses.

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

Sortie : écris UNIQUEMENT le fichier `/home/gblaizot/Perso/Hackaton_4_dec/test/reports/finale/raw/green.json` (via l'outil Write), contenant un JSON valide :
{
  "axis": "green",
  "summary": "2-3 phrases sur l'état global de l'axe",
  "score": <entier 0-100, 100 = irréprochable>,
  "findings": [
    {
      "id": "GREEN-01",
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
{"files": 20, "by_ext": {".js": 5, ".env": 1, ".json": 1, ".gitignore": 1, ".gitattributes": 1, ".md": 1, ".svg": 1, ".png": 4, ".css": 1, ".ejs": 4}, "total_bytes": 6664299, "heaviest": [{"file": "public/img/campus.png", "kb": 3329}, {"file": "public/img/avatars/membre-2.png", "kb": 1249}, {"file": "public/img/avatars/membre-1.png", "kb": 1079}, {"file": "public/img/avatars/membre-3.png", "kb": 840}, {"file": "routes/trajets.js", "kb": 2}, {"file": "views/index.ejs", "kb": 2}, {"file": "routes/compte.js", "kb": 1}, {"file": "views/trajet.ejs", "kb": 1}, {"file": "public/css/style.css", "kb": 1}, {"file": "views/partials/entete.ejs", "kb": 1}], "npm_dependencies": 7, "stack": ["node (express)"], "languages": ["javascript"]}
```

## Pistes du pré-scan (10 affichées sur 10, triées par sévérité)
```json
[
 {
  "axis": "green",
  "rule": "heavy-image",
  "severity": "critique",
  "file": "public/img/campus.png",
  "line": null,
  "evidence": "3329 Ko — convertir en WebP/AVIF, redimensionner"
 },
 {
  "axis": "green",
  "rule": "heavy-image",
  "severity": "critique",
  "file": "public/img/avatars/membre-1.png",
  "line": null,
  "evidence": "1079 Ko — convertir en WebP/AVIF, redimensionner"
 },
 {
  "axis": "green",
  "rule": "heavy-image",
  "severity": "critique",
  "file": "public/img/avatars/membre-2.png",
  "line": null,
  "evidence": "1249 Ko — convertir en WebP/AVIF, redimensionner"
 },
 {
  "axis": "green",
  "rule": "heavy-image",
  "severity": "majeure",
  "file": "public/img/avatars/membre-3.png",
  "line": null,
  "evidence": "840 Ko — convertir en WebP/AVIF, redimensionner"
 },
 {
  "axis": "green",
  "rule": "polling",
  "severity": "majeure",
  "file": "public/js/carte.js",
  "line": 7,
  "evidence": "setInterval(function () {"
 },
 {
  "axis": "green",
  "rule": "console-log",
  "severity": "mineure",
  "file": "server.js",
  "line": 29,
  "evidence": "console.log(\"Covoit'Campus démarré\");"
 },
 {
  "axis": "green",
  "rule": "heavy-dependency",
  "severity": "mineure",
  "file": "package.json",
  "line": null,
  "evidence": "axios@0.27.2 → fetch natif"
 },
 {
  "axis": "green",
  "rule": "select-star",
  "severity": "mineure",
  "file": "routes/compte.js",
  "line": 12,
  "evidence": "db.get(\"SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?\", [req.body.email, hacher(req.body.mdp)],"
 },
 {
  "axis": "green",
  "rule": "select-star",
  "severity": "mineure",
  "file": "routes/trajets.js",
  "line": 38,
  "evidence": "db.all(\"SELECT * FROM commentaires WHERE trajet_id = ?\", [trajet.id], function (err2, commentaires) {"
 },
 {
  "axis": "green",
  "rule": "full-lib-import",
  "severity": "mineure",
  "file": "routes/trajets.js",
  "line": 3,
  "evidence": "const moment = require(\"moment\");"
 }
]
```
