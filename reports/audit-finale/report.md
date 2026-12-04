# Rapport d'audit : `audit-finale`

> **Note globale : D** (36/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 44/100 | 1 | 7 | 6 | 14 |
| Sécurité | 0/100 | 5 | 7 | 8 | 20 |
| Green IT | 63/100 | 0 | 5 | 12 | 17 |
| **Total** | **36/100** | 6 | 19 | 26 | **51** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `public/css/style.css:76` | Les règles `button:focus`, `.bouton:focus` et `a:focus` suppriment l'outline sans aucun style de remplacement, donc le focus clavier est invisible sur tous les liens et boutons. |
| 2 | F015 | Sécurité | critique | `.env` | Le fichier .env, non exclu par le .gitignore, est commité avec le secret de session (SESSION_SECRET) et la clé de production de l'API de géocodage payante (GEOCODAGE_CLE). En plus, server.js:14 reprend la même valeur de secret en dur comme valeur de repli. |
| 3 | F016 | Sécurité | critique | `routes/trajets.js:18` | La variable `ville`, issue de `req.query.ville`, est concaténée dans la requête SQL passée à `db.all`, ce qui permet une injection SQL (lecture de toute la base, y compris les données des membres). |
| 4 | F017 | Sécurité | critique | `routes/trajets.js:23` | Le paramètre `req.query.filtre` est exécuté tel quel par `eval` dans la route GET /, ce qui permet à n'importe quel visiteur d'exécuter du code JavaScript arbitraire sur le serveur. |
| 5 | F018 | Sécurité | critique | `server.js:12` | express.static(__dirname) sert la racine du projet : server.js, db.js, package.json, routes/, .git/ (dossier caché servi) et toute base *.db créée par db.js sont téléchargeables publiquement. |
| 6 | F019 | Sécurité | critique | `views/trajet.ejs:22` | Le commentaire `c.texte`, saisi librement via le formulaire de la ligne 30, est affiché sans échappement (`<%-`), ce qui permet un XSS stocké exécuté chez chaque visiteur de la page. |
| 7 | F002 | Accessibilité | majeure | `public/css/style.css:58` | Les places libres et prises sont des <span> vides (views/trajet.ejs:10) que seule la couleur de fond distingue (style.css:58). Aucune information textuelle n'est donnée aux personnes daltoniennes ni aux lecteurs d'écran. |
| 8 | F003 | Accessibilité | majeure | `public/css/style.css:69` | Plusieurs couleurs de texte de la feuille de style n'atteignent pas le contraste minimal de 4.5:1 : `.bouton` (#fff sur #8bc34a, 2.10:1, ligne 69) et `.details` (#a8a8a8 sur blanc, 2.38:1, ligne 45). |
| 9 | F004 | Accessibilité | majeure | `public/css/style.css:81` | Le message d'erreur `.message-erreur` est un <p> vide (index.ejs:19), affiché comme une simple barre rouge de 4px (style.css:81). L'erreur n'est transmise que par la couleur et n'est jamais annoncée. |
| 10 | F005 | Accessibilité | majeure | `views/index.ejs:9` | Les champs du formulaire de recherche de index.ejs (input « ville » ligne 9 et <select name="filtre"> ligne 10) n'ont pas de label associé. |

_15 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `public/css/style.css:76`

- **Règle** : A11Y-09
- **Problème** : Les règles `button:focus`, `.bouton:focus` et `a:focus` suppriment l'outline sans aucun style de remplacement, donc le focus clavier est invisible sur tous les liens et boutons.
- **Extrait** : `outline: 0;`
- **Correction** : Supprimer `outline: 0` ou le remplacer par un style `:focus-visible` explicite, par exemple `outline: 3px solid #1a237e; outline-offset: 2px`.

### F002 · majeure · `public/css/style.css:58`

- **Règle** : A11Y-13
- **Problème** : Les places libres et prises sont des <span> vides (views/trajet.ejs:10) que seule la couleur de fond distingue (style.css:58). Aucune information textuelle n'est donnée aux personnes daltoniennes ni aux lecteurs d'écran.
- **Extrait** : `background: #4caf50;`
- **Autres emplacements** : `views/trajet.ejs:10`
- **Correction** : Ajouter un texte explicite, par exemple « 2 places libres sur 4 », visible ou en texte masqué visuellement, ou un role="img" avec aria-label sur le groupe. Ajouter aussi une différence non colorimétrique (icône ou motif).

### F003 · majeure · `public/css/style.css:69`

- **Règle** : A11Y-12
- **Problème** : Plusieurs couleurs de texte de la feuille de style n'atteignent pas le contraste minimal de 4.5:1 : `.bouton` (#fff sur #8bc34a, 2.10:1, ligne 69) et `.details` (#a8a8a8 sur blanc, 2.38:1, ligne 45).
- **Extrait** : `color: #fff;`
- **Autres emplacements** : `public/css/style.css:45`
- **Correction** : Foncer les couleurs : par exemple un fond de bouton #33691e sous du texte blanc, et #595959 ou plus foncé pour `.details`. Vérifier chaque paire avec un outil de contraste.

### F004 · majeure · `public/css/style.css:81`

- **Règle** : LEARNED-33
- **Problème** : Le message d'erreur `.message-erreur` est un <p> vide (index.ejs:19), affiché comme une simple barre rouge de 4px (style.css:81). L'erreur n'est transmise que par la couleur et n'est jamais annoncée.
- **Extrait** : `background: #e53935;`
- **Autres emplacements** : `views/index.ejs:19`
- **Correction** : Rendre le texte de l'erreur dans le <p>, ajouter role="alert" (ou aria-live) et ne rendre l'élément que lorsqu'une erreur existe.

### F005 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-02
- **Problème** : Les champs du formulaire de recherche de index.ejs (input « ville » ligne 9 et <select name="filtre"> ligne 10) n'ont pas de label associé.
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Autres emplacements** : `views/index.ejs:10`
- **Correction** : Ajouter un <label for> visible à chaque champ, avec des id correspondants sur l'input et le select.

### F006 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F007 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F008 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10
- **Problème** : Les liens de navigation de l'en-tête (entete.ejs:16 et 17) ne contiennent qu'une icône Font Awesome, donc leur nom accessible est vide.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Autres emplacements** : `views/partials/entete.ejs:17`
- **Correction** : Ajouter un texte masqué visuellement (par exemple <span class="sr-only">Accueil</span> et « Mon compte ») ou un aria-label sur chaque lien, et aria-hidden="true" sur les <i>.

### F009 · mineure · `public/js/carte.js:18`

- **Règle** : LEARNED-84
- **Problème** : reserver() ne donne aucun retour : ni message de succès, ni message d'échec, même pour une réponse non ok ou une exception. La page est simplement rechargée et le focus revient en haut du document. Le résultat de la réservation n'est donc jamais annoncé (WCAG 4.1.3 / 3.3.1).
- **Extrait** : `then(function () { location.reload(); });`
- **Correction** : Vérifier r.ok et écrire un message textuel (succès ou cause de l'échec) dans une zone role="status"/"alert" placée près du bouton Réserver, sans recharger la page.

### F010 · mineure · `views/index.ejs:27`

- **Règle** : A11Y-06
- **Problème** : Saut de niveau de titre : le h3 des trajets suit directement le h1 sans h2 intermédiaire.
- **Extrait** : `<h3><%= t.depart %> → <%= t.arrivee %></h3>`
- **Correction** : Remplacer le h3 par un h2 (ou ajouter un h2 « Trajets disponibles » avant la liste).

### F011 · mineure · `views/partials/entete.ejs:6`

- **Règle** : A11Y-05
- **Problème** : Le <title> est écrit en dur dans le partiel inclus par toutes les pages. La page de détail d'un trajet a donc le même titre que l'accueil : le titre ne décrit pas la page (WCAG 2.4.2).
- **Extrait** : `<title>Covoit'Campus</title>`
- **Correction** : Passer une variable titre au partiel (<title><%= titre %> – Covoit'Campus</title>), par exemple « Rennes → Beaulieu – Covoit'Campus ».

### F012 · mineure · `views/trajet.ejs:14`

- **Règle** : A11Y-07
- **Problème** : L'action « Réserver » est un faux bouton <a href="#"> avec onclick : il a le rôle lien et ne s'active pas à la barre Espace.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>`
- **Correction** : Remplacer par <button type="button" class="bouton" data-trajet="<%= trajet.id %>"> qui appelle reserver(), sans href="#".

### F013 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter un `title` explicite.

### F014 · mineure · `views/trajet.ejs:28`

- **Règle** : LEARNED-46
- **Problème** : Le champ « Votre prénom » collecte une donnée personnelle sans attribut autocomplete (WCAG 1.3.5).
- **Extrait** : `<input type="text" id="auteur" name="auteur">`
- **Correction** : Ajouter autocomplete="given-name" sur l'input #auteur.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/css/style.css:76` (outline-none) : Retenu comme constat A11Y-09 (pas de style de remplacement) : voir findings.
- `public/css/style.css:45` (low-contrast-inherited-bg) : Confirmé : `.trajet` n'a pas de fond, donc le fond est bien blanc ; retenu comme constat A11Y-12.
- `views/partials/entete.ejs:12` (no-main-landmark) : Le <main> peut se trouver dans les vues qui incluent ce partiel ; l'absence dans l'en-tête seul n'est pas un défaut vérifiable ici.

</details>

## Sécurité

### F015 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier .env, non exclu par le .gitignore, est commité avec le secret de session (SESSION_SECRET) et la clé de production de l'API de géocodage payante (GEOCODAGE_CLE). En plus, server.js:14 reprend la même valeur de secret en dur comme valeur de repli.
- **Autres emplacements** : `.env:2`, `.env:3`, `server.js:14`, `.gitignore:1`
- **Correction** : Révoquer la clé de géocodage et changer le secret de session. Retirer .env du dépôt et purger l'historique (git filter-repo). Ajouter .env* et *.db au .gitignore et fournir un .env.example sans valeurs. Dans server.js, supprimer la valeur de repli et faire échouer le démarrage si SESSION_SECRET est absent.

### F016 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04
- **Problème** : La variable `ville`, issue de `req.query.ville`, est concaténée dans la requête SQL passée à `db.all`, ce qui permet une injection SQL (lecture de toute la base, y compris les données des membres).
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser une requête paramétrée : `WHERE t.depart LIKE ?` avec `["%" + ville + "%"]` passé à `db.all`.

### F017 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07
- **Problème** : Le paramètre `req.query.filtre` est exécuté tel quel par `eval` dans la route GET /, ce qui permet à n'importe quel visiteur d'exécuter du code JavaScript arbitraire sur le serveur.
- **Extrait** : `return eval(req.query.filtre);`
- **Correction** : Supprimer `eval` et remplacer le filtre libre par des critères validés (par exemple `places_min` converti en nombre) appliqués dans le `filter` ou dans la requête SQL.

### F018 · critique · `server.js:12`

- **Règle** : LEARNED-31
- **Problème** : express.static(__dirname) sert la racine du projet : server.js, db.js, package.json, routes/, .git/ (dossier caché servi) et toute base *.db créée par db.js sont téléchargeables publiquement.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Servir uniquement le dossier public avec express.static(path.join(__dirname, 'public')).

### F019 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06
- **Problème** : Le commentaire `c.texte`, saisi librement via le formulaire de la ligne 30, est affiché sans échappement (`<%-`), ce qui permet un XSS stocké exécuté chez chaque visiteur de la page.
- **Extrait** : `<p><%- c.texte %></p>`
- **Correction** : Remplacer `<%- c.texte %>` par `<%= c.texte %>` pour échapper le HTML du commentaire.

### F020 · majeure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : 5 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `ejs` (2 avis, dont ejs template injection vulnerability, GHSA-phwq-j96m-2c2q, critical); `sqlite3` (37 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `axios` (23 avis, dont axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL, GHSA-jr5f-v2jv-69x6, high); `express` (10 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `moment` (2 avis, dont Moment.js vulnerable to Inefficient Regular Expression Complexity, GHSA-wc69-rhjr-hc9g, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"ejs": "3.1.6",`
- **Autres emplacements** : `package.json:16`, `package.json:10`, `package.json:13`, `package.json:15`
- **Correction** : Mettre à jour : ejs@3.1.10, sqlite3@5.1.7, axios@1.22.0, express@4.22.3, moment@2.31.0.

### F021 · majeure · `routes/compte.js:8`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() stocke et compare les mots de passe avec un SHA1 rapide et sans sel, ce qui permet de retrouver les mots de passe par table arc-en-ciel ou force brute en cas de fuite de la base.
- **Extrait** : `return crypto.createHash("sha1").update(mdp).digest("hex");`
- **Correction** : Remplacer hacher() par bcrypt ou argon2 (hachage salé et coûteux) et comparer avec bcrypt.compare().

### F022 · majeure · `routes/compte.js:16`

- **Règle** : SEC-13
- **Problème** : Après la connexion, l'identifiant de session n'est pas régénéré (pas de req.session.regenerate). Combiné à saveUninitialized: true (un cookie est posé dès la première visite), à httpOnly: false et à la XSS stockée des commentaires, un attaquant peut fixer l'ID de session d'une victime puis la réutiliser une fois qu'elle s'est connectée. En plus, toute la ligne SQL est stockée en session, y compris le hash SHA1 mot_de_passe et jeton_reinit.
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Appeler req.session.regenerate() avant d'enregistrer l'identité, puis ne stocker que { id, prenom } en session.

### F023 · majeure · `routes/compte.js:30`

- **Règle** : SEC-10
- **Problème** : La route POST /:id/profil vérifie seulement qu'une session existe puis met à jour le membre désigné par req.params.id, donc tout utilisateur connecté peut modifier le prénom et le téléphone de n'importe quel autre membre (IDOR).
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id], function (err) {`
- **Correction** : Utiliser req.session.membre.id dans la clause WHERE à la place de req.params.id (ou refuser si les deux diffèrent).

### F024 · majeure · `routes/trajets.js:15`

- **Règle** : LEARNED-11
- **Problème** : La route publique GET / (routes/trajets.js:15-17) sélectionne m.telephone et m.email des conducteurs, et index.ejs:28 affiche le téléphone à tout visiteur non authentifié. La requête lit et transfère aussi ces colonnes pour rien.
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Autres emplacements** : `views/index.ejs:28`, `routes/trajets.js:17`
- **Correction** : Retirer telephone et email (et t.*) du SELECT de la liste et ne sélectionner que les colonnes affichées. Réserver les coordonnées aux membres connectés ayant réservé le trajet.

### F025 · majeure · `server.js:17`

- **Règle** : SEC-13
- **Problème** : Le cookie de session est configuré avec httpOnly: false, secure: false et sans SameSite (server.js:17). Aucun jeton CSRF ne protège les routes POST de /compte et des réservations, qui sont donc exposées au vol de session et au CSRF.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Autres emplacements** : `server.js:26`
- **Correction** : Configurer le cookie avec { httpOnly: true, secure: true en production, sameSite: 'lax' } et ajouter un jeton CSRF (par exemple csrf-csrf) sur les formulaires POST sensibles.

### F026 · majeure · `server.js:26`

- **Règle** : LEARNED-32
- **Problème** : Il n'y a aucun middleware d'erreur final à 4 arguments, et rien ne force NODE_ENV=production (le script start lance simplement `node server.js`). Le handler par défaut d'Express renvoie donc la stack trace et le message SQLite au client pour chaque next(err). Exemple : une erreur de syntaxe provoquée via ?ville= sur la route injectable affiche le message SQLite, ce qui facilite l'injection SQL basée sur les erreurs.
- **Extrait** : `app.use("/compte", compte);`
- **Correction** : Ajouter app.use((err, req, res, next) => { console.error(err); res.status(500).send('Erreur'); }) et définir NODE_ENV=production au lancement.

### F027 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F028 · mineure · `public/js/carte.js:3`

- **Règle** : LEARNED-47
- **Problème** : Les cartes OpenStreetMap se chargent automatiquement, sans clic ni consentement : tuiles Leaflet dans carte.js:3 et iframe dans trajet.ejs:16. L'IP du visiteur est ainsi transmise à un tiers.
- **Extrait** : `L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(carte);`
- **Autres emplacements** : `views/trajet.ejs:16`
- **Correction** : Charger la carte et l'iframe seulement après une action de l'utilisateur (bouton « Afficher la carte »), ou servir les tuiles via un proxy ou une image statique locale.

### F029 · mineure · `routes/compte.js:11`

- **Règle** : LEARNED-14
- **Problème** : Les routes POST /connexion et /mot-de-passe-oublie n'ont aucune limitation de débit ni verrouillage après échecs, ce qui permet le brute force des mots de passe (hachés en SHA1 rapide) et le spam de la route de réinitialisation.
- **Extrait** : `router.post("/connexion", function (req, res, next) {`
- **Correction** : Ajouter un middleware express-rate-limit sur router.post("/connexion") et router.post("/mot-de-passe-oublie") avec un verrouillage après N échecs par e-mail/IP.

### F030 · mineure · `routes/compte.js:22`

- **Règle** : LEARNED-76
- **Problème** : Le jeton de réinitialisation est généré avec Math.random() (prévisible), stocké en clair sans expiration dans jeton_reinit, et aucun e-mail n'est envoyé ni aucune route ne le vérifie dans ce fichier : le flux ne protège rien.
- **Extrait** : `const jeton = Math.random().toString(36).slice(2, 10);`
- **Correction** : Générer le jeton avec crypto.randomBytes(32), le stocker haché avec une date d'expiration, l'envoyer par e-mail au seul compte existant et le vérifier dans une route dédiée.

### F031 · mineure · `routes/trajets.js:19`

- **Règle** : LEARNED-28
- **Problème** : Le callback async de `db.all` n'a aucun try/catch : si `coordonnees` lève une exception (API de géocodage en erreur ou `data.resultats` vide), le rejet n'est pas géré et peut arrêter le processus Node.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Entourer le corps du callback d'un try/catch qui appelle `next(e)` en cas d'erreur.

### F032 · mineure · `routes/trajets.js:46`

- **Règle** : SEC-08
- **Problème** : La route POST /trajet/:id/commentaire insère `req.body.auteur` et `req.body.texte` sans contrôle de type ni de longueur, et sans authentification, ce qui permet du spam et des commentaires démesurés ou usurpant un auteur.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Valider que `auteur` et `texte` sont des chaînes non vides de longueur bornée avant l'INSERT, et exiger un utilisateur authentifié pour déterminer l'auteur.

### F033 · mineure · `views/partials/entete.ejs:10`

- **Règle** : SEC-18
- **Problème** : Les ressources tierces de l'en-tête (script Leaflet ligne 10, CSS Leaflet ligne 7 sur unpkg, Font Awesome ligne 8 sur cdnjs) sont chargées sans attribut integrity.
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Autres emplacements** : `views/partials/entete.ejs:8`
- **Correction** : Ajouter integrity="sha384-…" et crossorigin="anonymous" sur chaque <script> et <link>, ou héberger ces fichiers localement.

### F034 · mineure · `views/partials/entete.ejs:10`

- **Règle** : LEARNED-04
- **Problème** : Aucun en-tête de sécurité n'est posé par server.js : pas de CSP, ni X-Frame-Options, nosniff ou Referrer-Policy, et X-Powered-By reste actif. Rien ne limite donc l'impact d'un script tiers compromis ou de la XSS de trajet.ejs.
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Autres emplacements** : `views/trajet.ejs:22`, `server.js:8`
- **Correction** : Ajouter helmet() avec une Content-Security-Policy limitée à 'self' et aux CDN réellement utilisés, et désactiver X-Powered-By.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `routes/trajets.js:17` (sql-concat) : Même problème d'injection SQL que celui signalé l.18 : l'entrée utilisateur `ville` est concaténée à la ligne suivante, un seul constat est conservé.
- `views/trajet.ejs:22` (xss-sink) : Non écarté : confirmé comme vrai problème (SEC-06).
- `views/trajet.ejs:14` (?) : `onclick="reserver(<%= trajet.id %>)"` : valeur échappée par `<%=` et id numérique issu de la base ; pas de déclencheur exploitable visible dans ce fichier.
- `views/trajet.ejs:16` (?) : iframe OpenStreetMap en HTTPS avec URL fixe ; l'absence de sandbox est un durcissement sans exploit concret.
- `views/partials/entete.ejs:7` (stylesheet-cdn-no-sri) : Même problème de SRI que le constat du scanner déterministe (l.10) pour la même source unpkg ; une feuille de style a un impact bien plus faible, pas de constat distinct.
- `views/partials/entete.ejs:8` (stylesheet-cdn-no-sri) : Feuille de style Font Awesome depuis cdnjs sans SRI : durcissement de même nature que la SRI déjà signalée, pas de constat séparé.

</details>

## Green IT

### F035 · majeure · `public/css/style.css:22`

- **Règle** : LEARNED-44
- **Problème** : Leaflet (CSS et JS bloquants) est chargé sur toutes les pages via l'en-tête commun, et carte.js initialise la carte sans vérifier son conteneur. Ce conteneur `.carte-fond` est masqué (display:none), donc la bibliothèque et les tuiles sont téléchargées sans être affichées.
- **Extrait** : `display: none;`
- **Autres emplacements** : `views/partials/entete.ejs:10`, `public/js/carte.js:2`
- **Correction** : Retirer Leaflet de l'en-tête commun et ne l'inclure, avec defer, que sur les pages qui affichent réellement une carte. Dans carte.js, ne lancer L.map que si le conteneur existe et est visible.

### F036 · majeure · `public/img/avatars/membre-1.png`

- **Règle** : GREEN-01
- **Problème** : Les images ne sont pas optimisées. Les avatars membre-1/2/3.png pèsent de 0,9 à 1,3 Mo pour un affichage à 48px (style.css:39). La photo campus.png pèse 3,4 Mo, servie en PNG et sans dimensions (index.ejs:4).
- **Autres emplacements** : `public/img/avatars/membre-2.png`, `public/img/campus.png`, `public/img/avatars/membre-3.png`, `public/css/style.css:39`, `views/index.ejs:4`
- **Correction** : Redimensionner les avatars à 96px (2x) et les convertir en WebP/AVIF, ce qui donne quelques Ko. Convertir campus.png en WebP/AVIF à la taille d'affichage, avec srcset, et ajouter width et height.

### F037 · majeure · `public/js/carte.js:14`

- **Règle** : GREEN-12
- **Problème** : Le setInterval de 2 s de public/js/carte.js recharge et redessine #places en continu, même onglet masqué. Ce rafraîchissement ne peut pas être mis en pause (WCAG 2.2.2) et n'est pas annoncé.
- **Extrait** : `}, 2000);`
- **Autres emplacements** : `public/js/carte.js:7`
- **Correction** : Supprimer le polling et mettre à jour #places uniquement après une réservation. À défaut, passer à un intervalle d'au moins 30 s suspendu via visibilitychange, avec un bouton pause et aria-live="polite" sur la zone.

### F038 · majeure · `routes/trajets.js:19`

- **Règle** : GREEN-15
- **Problème** : La route GET / renvoie tous les trajets correspondants sans LIMIT/OFFSET, et chacun déclenche un appel de géocodage.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Ajouter une pagination (LIMIT ? OFFSET ?) à la requête `sql` et des paramètres page/taille.

### F039 · majeure · `routes/trajets.js:26`

- **Règle** : LEARNED-42
- **Problème** : Sur la route publique GET /, chaque trajet de la liste déclenche un appel HTTP séquentiel à l'API de géocodage payante (routes/trajets.js:26), sans cache. C'est une requête N+1 à chaque affichage de l'accueil, qui permet aussi à un seul visiteur d'épuiser le quota.
- **Extrait** : `trajet.position = await coordonnees(trajet.depart);`
- **Correction** : Géocoder une seule fois à la création du trajet et stocker latitude et longitude en base, ou mettre en cache par ville. Ajouter une limitation de débit sur la route.

### F040 · mineure · `db.js:8`

- **Règle** : LEARNED-38
- **Problème** : Aucun CREATE INDEX n'existe pour trajets.conducteur_id, trajets.date, reservations.trajet_id, reservations.passager_id ni commentaires.trajet_id, donc chaque requête filtrant ou triant sur ces colonnes parcourt toute la table.
- **Extrait** : `CREATE TABLE IF NOT EXISTS trajets (id INTEGER PRIMARY KEY, conducteur_id INTEGER, depart TEXT,`
- **Correction** : Ajouter dans db.serialize des `CREATE INDEX IF NOT EXISTS` sur trajets(conducteur_id), trajets(date), reservations(trajet_id), reservations(passager_id) et commentaires(trajet_id).

### F041 · mineure · `public/js/carte.js:18`

- **Règle** : GREEN-11
- **Problème** : Après une réservation, toute la page est rechargée : en-tête avec Leaflet et Font Awesome, iframe OSM, avatar lourd, commentaires. Seul le nombre de places change. De plus, la route /api/reserver n'existe pas dans routes/trajets.js : l'appel renvoie une 404, puis la page est rechargée quand même.
- **Extrait** : `fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });`
- **Correction** : Mettre à jour les pastilles de places à partir de la réponse JSON de la réservation au lieu de recharger la page, et implémenter la route.

### F042 · mineure · `routes/compte.js:12`

- **Règle** : GREEN-13
- **Problème** : La requête de connexion utilise SELECT * et l'objet membre complet est ensuite stocké dans req.session.membre, ce qui rapatrie et conserve des colonnes inutiles (hash, jeton_reinit, etc.).
- **Extrait** : `db.get("SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?"`
- **Correction** : Sélectionner uniquement les colonnes nécessaires (id, prenom, email) dans la requête de /connexion et ne stocker que celles-ci dans req.session.membre.

### F043 · mineure · `routes/trajets.js:3`

- **Règle** : GREEN-05
- **Problème** : `moment`, bibliothèque lourde, n'est utilisée qu'une seule fois (ligne 27) pour formater une date, côté serveur.
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer `moment(trajet.date).format(...)` par `Intl.DateTimeFormat('fr-FR', ...)` natif et retirer la dépendance.

### F044 · mineure · `routes/trajets.js:18`

- **Règle** : LEARNED-60
- **Problème** : Le `LIKE '%...%'` construit à partir de `ville` empêche l'usage d'un index et parcourt toute la table `trajets` à chaque recherche, sans LIMIT.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser un motif par préfixe paramétré (`LIKE ?` avec `ville + '%'`) ou un index plein texte, avec un LIMIT.

### F045 · mineure · `routes/trajets.js:23`

- **Règle** : LEARNED-45
- **Problème** : Les filtres « prix <= 3 » et « places >= 2 » portent sur des colonnes de la table `trajets`. Ils sont pourtant appliqués en JS après le rapatriement de tous les trajets correspondants, au lieu d'un WHERE en base.
- **Extrait** : `liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });`
- **Correction** : Associer chaque valeur de filtre à une clause WHERE paramétrée (`AND t.prix <= ?`, `AND t.places >= ?`) et supprimer le .filter() applicatif.

### F046 · mineure · `routes/trajets.js:38`

- **Règle** : GREEN-15
- **Problème** : Tous les commentaires d'un trajet sont chargés en `SELECT *`, sans LIMIT ni pagination. En plus, aucun index n'existe sur trajet_id, donc toute la table est parcourue à chaque affichage d'un trajet.
- **Extrait** : `db.all("SELECT * FROM commentaires WHERE trajet_id = ?"`
- **Correction** : Sélectionner seulement `auteur, texte`, ajouter un `LIMIT`/`OFFSET` avec pagination et créer un index sur commentaires(trajet_id).

### F047 · mineure · `server.js:12`

- **Règle** : GREEN-16
- **Problème** : Le serveur n'active aucune compression (gzip/brotli) et n'envoie aucun Cache-Control explicite pour les ressources statiques servies par express.static.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Ajouter le middleware `compression()` avant express.static et passer `{ maxAge: '7d' }` à express.static(__dirname).

### F048 · mineure · `server.js:15`

- **Règle** : OTHER
- **Problème** : Avec resave: true et saveUninitialized: true (server.js:15-16), une session et un cookie sont créés pour chaque visiteur anonyme ou robot, et la session est réécrite dans le store mémoire à chaque requête.
- **Extrait** : `resave: true,`
- **Correction** : Passer à resave: false et saveUninitialized: false, et utiliser un store persistant avec expiration (connect-sqlite3 par exemple) au lieu du MemoryStore.

### F049 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03
- **Problème** : Chaque avatar de la boucle trajets.forEach est une image PNG sans width/height ni loading="lazy", donc toutes les images de la liste sont chargées immédiatement même hors écran.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter loading="lazy" width et height à l'<img class="avatar"> et servir des avatars redimensionnés en WebP.

### F050 · mineure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-05
- **Problème** : La feuille complète all.css de Font Awesome (et ses polices) est chargée pour seulement deux icônes (fa-car et fa-user) dans le menu.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : Remplacer les deux icônes par des SVG inline ou un sous-ensemble, et supprimer le lien vers all.css.

### F051 · mineure · `views/trajet.ejs:16`

- **Règle** : LEARNED-50
- **Problème** : L'iframe OpenStreetMap, placée sous les places et le bouton Réserver, charge immédiatement la carte et ses tuiles dès l'ouverture de la page, sans loading="lazy" ni chargement à la demande.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter loading="lazy" à cet iframe, ou ne le charger qu'au clic ou via un IntersectionObserver.

<details><summary>7 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:10` (GREEN-05) : axios est une dépendance côté serveur (app Express/EJS, rien n'est envoyé au navigateur). Ce fichier seul ne permet pas de compter ses usages réels, donc rien de concret à signaler.
- `package.json:15` (GREEN-05) : moment est utilisé côté serveur (rendu EJS), pas livré au navigateur. Son usage réel n'est pas vérifiable depuis package.json, et une dépendance lourde côté serveur reste au mieux mineure et spéculative.
- `routes/trajets.js:38` (select-star) : `SELECT * FROM commentaires WHERE trajet_id = ?` porte sur une table de peu de colonnes (trajet_id, auteur, texte), filtrée par clé paramétrée : impact négligeable.
- `routes/trajets.js:3` (full-lib-import) : Import côté serveur, donc non envoyé au navigateur ; signalé seulement en mineure (GREEN-05) puisqu'il n'y a qu'un seul usage.
- `views/index.ejs:4` (img-no-lazy) : L'image d'accroche est en haut de page (au-dessus de la ligne de flottaison) : loading="lazy" n'y est pas attendu, seul son format est un problème.
- `views/trajet.ejs:4` (GREEN-03) : L'avatar est en haut de page, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger. Son poids est déjà couvert par le scanner.
- `views/partials/entete.ejs:14` (GREEN-03) : Le logo SVG a déjà width/height et se trouve dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.

</details>

## Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/carte.js:18` : Aucune route POST /api/reserver/:id n'est déclarée côté serveur. Seules GET /api/places/:id et les routes de trajets/compte existent. La réservation, fonction principale d'une appli de covo***urage, est donc impossible. Le serveur répond 404, et comme le .then() recharge la page quoi qu'il arrive, l'utilisateur ne voit aucune erreur : la réservation semble ne rien faire.
  - Extrait : `fetch("/api/reserver/" + id, { method: "POST" })`
  - Correction : Ajouter dans routes/trajets.js une route router.post("/api/reserver/:id", ...) qui enregistre la réservation et répond en JSON. Côté front, vérifier response.ok avant location.reload() et afficher un message d'erreur en cas d'échec.
- **majeure** · `views/partials/entete.ejs:17` : Le lien d'en-tête vers /compte, présent sur toutes les pages, pointe vers une route GET inexistante. Le routeur compte, monté sur /compte, ne déclare que des POST (/connexion, /mot-de-passe-oublie, /:id/profil), et le routeur trajets monté sur / n'a pas de GET /compte. L'utilisateur arrive sur une 404 et ne peut pas accéder à son espace compte.
  - Extrait : `<a href="/compte"`
  - Correction : Ajouter router.get("/", ...) dans routes/compte.js pour afficher la page de compte (ou le formulaire de connexion). Sinon, faire pointer le lien vers une page existante.

## Méthode

- Inventaire : 20 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 23 pistes soumises aux appels LLM, qui les confirment ou les écartent (16 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 16 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 2.07 $, durée : 167 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 5 faux positifs retirés, 0 constats changés d'axe, 14 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>5 constats retirés par la relecture</summary>

- `views/index.ejs:9` (LEARNED-46) Pas de problème d'autocomplete réel ici (ville de départ non assimilable à une donnée personnelle précise) ; non retenu. — **raison** : Ce n'est pas un constat : l'auditeur écrit lui-même « non retenu ». En effet, une ville de départ n'est pas une donnée personnelle visée par WCAG 1.3.5.
- `views/index.ejs:29` (A11Y-11) Le lien « Voir » répété pour chaque trajet n'a pas de nom explicite hors contexte. — **raison** : Le lien « Voir » se trouve dans le même <li> que le <h3> « départ → arrivée ». Ce contexte suffit pour WCAG 2.4.4 (niveau A), donc aucun critère A/AA n'est en échec.
- `views/partials/entete.ejs:20` (OTHER) Le conteneur vide rempli par Leaflet (carte-fond) n'a ni nom accessible ni alternative textuelle. — **raison** : #carte-fond porte la classe .carte-fond, qui a display:none dans style.css:22. Le conteneur Leaflet est masqué et n'a aucun impact a11y.
- `views/index.ejs:12` (SEC-04) Les valeurs du select `filtre` (lignes 12-13) sont des fragments SQL bruts (`trajet.prix <= 3`) envoyés par le client en GET, ce qui indique que le serveur les insère dans la requête et qu'un attaquant peut les remplacer par n'importe quelle expression SQL (injection SQL). — **raison** : Les valeurs du select (`trajet.prix <= 3`) ne sont pas insérées dans une requête SQL. routes/trajets.js:23 les passe à eval() dans un filter JS. Ce constat attribue la faille au mauvais mécanisme et fait doublon avec F025, qui décrit correctement l'exécution de code via eval.
- `views/trajet.ejs:26` (SEC-29) Le formulaire POST de publication de commentaire ne contient aucun jeton CSRF, donc un site tiers peut faire poster des commentaires (dont du HTML non échappé) au nom d'un visiteur. — **raison** : POST /trajet/:id/commentaire ne lit ni la session ni aucune identité : l'auteur est un champ libre et il n'y a pas de contrôle d'authentification. Un CSRF n'apporte rien à l'attaquant, qui peut poster lui-même directement. Le vrai problème, la XSS stockée, est déjà couvert par F028, et la règle SEC-29 citée n'existe pas.

</details>
