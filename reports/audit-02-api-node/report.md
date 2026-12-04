# Rapport d'audit : `audit-02-api-node`

> **Note globale : D** (47/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 66/100 | 0 | 6 | 4 | 10 |
| Sécurité | 0/100 | 5 | 15 | 18 | 38 |
| Green IT | 75/100 | 0 | 2 | 15 | 17 |
| **Total** | **47/100** | 5 | 23 | 37 | **65** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F011 | Sécurité | critique | `.env` | Le fichier .env, qui contient de vrais secrets de production (JWT_SECRET, SMTP_PASSWORD), est commité dans le dépôt. Le même mot de passe SMTP est aussi codé en dur comme valeur de repli dans src/utils/mail.js:10. |
| 2 | F012 | Sécurité | critique | `package.json:20` | La dépendance node-serialize 0.0.4 (package.json:20), vulnérable à l'exécution de code via une IIFE, sert à désérialiser le cookie `prefs`, entièrement contrôlé par le client (preferences.js:8). N'importe qui peut donc exécuter du code sur le serveur sans être authentifié. |
| 3 | F013 | Sécurité | critique | `src/middleware/authentification.js:8` | authentifier utilise jwt.decode, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut forger un jeton non signé avec role "admin" et contourner l'authentification et exigerAdmin. |
| 4 | F014 | Sécurité | critique | `src/routes/auth.js:29` | Des entrées utilisateur sont concaténées dans des requêtes SQL : `email` dans /login (auth.js:29) et `req.query.q` dans /recherche, une route publique (salles.js:25). Cela permet de contourner l'authentification et de lire toute la base. |
| 5 | F015 | Sécurité | critique | `src/server.js:28` | Le dossier /exports est servi publiquement sans authentification avec listage des répertoires via serveIndex, ce qui permet à n'importe qui de lister et télécharger les exports générés par exportRoutes (données personnelles de réservations). |
| 6 | F001 | Accessibilité | majeure | `src/templates/confirmation.html:2` | `<html>` sans attribut `lang`. |
| 7 | F002 | Accessibilité | majeure | `src/templates/confirmation.html:10` | Image sans attribut `alt`. |
| 8 | F003 | Accessibilité | majeure | `src/templates/confirmation.html:18` | L'état de la demande n'est exprimé que par un carré orange vide, sans valeur textuelle (le libellé « Statut de la demande » n'indique aucun statut), donc inaccessible aux lecteurs d'écran et aux personnes daltoniennes. |
| 9 | F004 | Accessibilité | majeure | `src/templates/confirmation.html:21` | Le seul lien de l'e-mail de confirmation (suivre ou annuler la demande) pointe vers /mes-reservations. Aucun module du dépôt ne déclare cette route : server.js ne monte que /api/* et /exports, et aucun front n'est livré. L'utilisateur tombe sur un 404 Express brut, sans message, et ne peut ni suivre ni annuler sa réservation (WCAG 3.3.1 / 4.1.3). |
| 10 | F005 | Accessibilité | majeure | `src/templates/confirmation.html:25` | Le pied de page utilise un texte #bbbbbb sur fond blanc #ffffff (contraste d'environ 1,9:1) en 10px, bien en dessous des 4.5:1 requis. |

_18 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · majeure · `src/templates/confirmation.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F002 · majeure · `src/templates/confirmation.html:10`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F003 · majeure · `src/templates/confirmation.html:18`

- **Règle** : A11Y-13
- **Problème** : L'état de la demande n'est exprimé que par un carré orange vide, sans valeur textuelle (le libellé « Statut de la demande » n'indique aucun statut), donc inaccessible aux lecteurs d'écran et aux personnes daltoniennes.
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : Ajouter le statut en toutes lettres (par ex. « Statut : en attente ») dans le paragraphe et ne garder le carré que comme décoration.

### F004 · majeure · `src/templates/confirmation.html:21`

- **Règle** : LEARNED-40
- **Problème** : Le seul lien de l'e-mail de confirmation (suivre ou annuler la demande) pointe vers /mes-reservations. Aucun module du dépôt ne déclare cette route : server.js ne monte que /api/* et /exports, et aucun front n'est livré. L'utilisateur tombe sur un 404 Express brut, sans message, et ne peut ni suivre ni annuler sa réservation (WCAG 3.3.1 / 4.1.3).
- **Extrait** : `href="https://reservsalles.villebrune.example/mes-reservations"`
- **Correction** : Exposer une route GET /mes-reservations qui sert la page de suivi, ou faire pointer le lien vers une page existante. Prévoir une page 404 en HTML et en français qui explique comment poursuivre.

### F005 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12
- **Problème** : Le pied de page utilise un texte #bbbbbb sur fond blanc #ffffff (contraste d'environ 1,9:1) en 10px, bien en dessous des 4.5:1 requis.
- **Extrait** : `color:#bbbbbb;font-size:10px;`
- **Correction** : Remplacer color:#bbbbbb par une couleur plus sombre (par ex. #595959 ou plus foncé) et passer la taille à au moins 12px.

### F006 · majeure · `src/utils/mail.js:34`

- **Règle** : LEARNED-40
- **Problème** : L'e-mail de réinitialisation du mot de passe renvoie vers /reinitialiser. Aucune route GET ni POST ne gère cette page ou le jeton (auth.js ne déclare que register, login et mot-de-passe-oublie). Le parcours de récupération de compte aboutit à un 404 non expliqué et l'utilisateur ne peut pas récupérer son compte.
- **Extrait** : `https://reservsalles.villebrune.example/reinitialiser?jeton=`
- **Correction** : Implémenter GET /reinitialiser (formulaire étiqueté) et l'action POST qui valide le jeton, avec des messages d'erreur textuels si le jeton est invalide ou expiré.

### F007 · mineure · `src/templates/confirmation.html:4`

- **Règle** : A11Y-05
- **Problème** : Le <head> du gabarit ne contient aucun <title>. Certains clients mail en vue web ou les lecteurs d'écran annoncent alors un document sans titre.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter <title>Réservation enregistrée – Mairie de Villebrune</title>.

### F008 · mineure · `src/templates/confirmation.html:7`

- **Règle** : LEARNED-16
- **Problème** : Ce tableau de mise en page n'a pas role="presentation" et sera annoncé comme un tableau de données.
- **Extrait** : `<table width="600" cellpadding="0" cellspacing="0" align="center"`
- **Correction** : Ajouter role="presentation" au <table> de la ligne 7.

### F009 · mineure · `src/templates/confirmation.html:15`

- **Règle** : LEARNED-16
- **Problème** : Le titre principal du message est un <p> stylé en gras grande taille au lieu d'un élément de titre, ce qui supprime la structure pour les technologies d'assistance.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : Remplacer ce <p> par un <h1 style="font-size:20px;font-weight:bold;margin:0 0 16px;">.

### F010 · mineure · `src/templates/confirmation.html:21`

- **Règle** : A11Y-11
- **Problème** : Le texte du lien est « cliquez ici ». Le reste de la phrase donne le contexte, ce qui satisfait WCAG 2.4.4. En revanche, dans la liste des liens d'un lecteur d'écran ou d'un client mail, la destination n'est pas identifiable.
- **Extrait** : `>cliquez ici</a>`
- **Correction** : Utiliser un texte explicite, par exemple <a href=…>Suivre ou annuler ma réservation</a>.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/templates/confirmation.html:21` (generic-link-text) : Le lien « cliquez ici » est précédé dans le même paragraphe de « Pour suivre ou annuler votre demande », le contexte suffit (WCAG 2.4.4) : au pire mineur, non retenu.
- `src/templates/confirmation.html:7` (table-no-th) : C'est un tableau de mise en page et non de données ; le vrai problème (role="presentation") est signalé sous LEARNED-16.
- `src/templates/confirmation.html:6` (no-main-landmark) : Gabarit d'e-mail : l'absence de <main> n'est pas un échec WCAG A/AA.

</details>

## Sécurité

### F011 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier .env, qui contient de vrais secrets de production (JWT_SECRET, SMTP_PASSWORD), est commité dans le dépôt. Le même mot de passe SMTP est aussi codé en dur comme valeur de repli dans src/utils/mail.js:10.
- **Autres emplacements** : `.env:3`, `.env:6`, `src/utils/mail.js:10`
- **Correction** : Retirer .env du dépôt et de l'historique (git filter-repo), l'ajouter au .gitignore et fournir un .env.example sans valeurs. Supprimer la valeur de repli dans mail.js et faire échouer le démarrage si SMTP_PASSWORD est absent. Changer immédiatement le secret JWT et le mot de passe SMTP.

### F012 · critique · `package.json:20`

- **Règle** : SEC-16
- **Problème** : La dépendance node-serialize 0.0.4 (package.json:20), vulnérable à l'exécution de code via une IIFE, sert à désérialiser le cookie `prefs`, entièrement contrôlé par le client (preferences.js:8). N'importe qui peut donc exécuter du code sur le serveur sans être authentifié.
- **Extrait** : `"node-serialize": "0.0.4",`
- **Autres emplacements** : `src/utils/preferences.js:8`
- **Correction** : Supprimer node-serialize du projet. Stocker les préférences en JSON simple (JSON.parse dans un try/catch), avec une liste blanche de clés et de types, et signer le cookie (cookie-parser avec secret).

### F013 · critique · `src/middleware/authentification.js:8`

- **Règle** : OTHER
- **Problème** : authentifier utilise jwt.decode, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut forger un jeton non signé avec role "admin" et contourner l'authentification et exigerAdmin.
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : Remplacer jwt.decode par jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] }) dans un try/catch renvoyant 401 en cas d'échec.

### F014 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04
- **Problème** : Des entrées utilisateur sont concaténées dans des requêtes SQL : `email` dans /login (auth.js:29) et `req.query.q` dans /recherche, une route publique (salles.js:25). Cela permet de contourner l'authentification et de lire toute la base.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Autres emplacements** : `src/routes/salles.js:25`
- **Correction** : Utiliser des requêtes paramétrées partout : `db.get("SELECT id, email, role, mot_de_passe FROM utilisateurs WHERE email = ?", [email])` et `db.all("SELECT ... FROM salles WHERE nom LIKE ?", ['%' + q + '%'])`.

### F015 · critique · `src/server.js:28`

- **Règle** : LEARNED-05
- **Problème** : Le dossier /exports est servi publiquement sans authentification avec listage des répertoires via serveIndex, ce qui permet à n'importe qui de lister et télécharger les exports générés par exportRoutes (données personnelles de réservations).
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Retirer serveIndex et express.static pour /exports, et servir les exports via une route authentifiée et restreinte aux rôles autorisés.

### F016 · majeure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : Express 4.16.0 et body-parser 1.18.2 (package.json:12 et 15) sont obsolètes. Ils embarquent des versions de body-parser et de qs touchées par les mêmes avis élevés (DoS sur les corps urlencoded, prototype pollution via qs), atteignables sur toutes les routes.
- **Extrait** : `"body-parser": "1.18.2",`
- **Autres emplacements** : `package.json:15`
- **Correction** : Mettre à jour express vers la dernière version 4.x (ou 5.x) et supprimer body-parser au profit de `express.json()` et `express.urlencoded()`, puis relancer npm audit.

### F017 · majeure · `package.json:16`

- **Règle** : SEC-16
- **Problème** : `jsonwebtoken` : 3 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont json*** : json*** unrestricted key type could lead to legacy keys usage  (GHSA-8cf7-32gw-wr33, high); json*** : json***'s insecure implementation of key retrieval function could lead to Forgeable Public/Private Tokens from RSA to HMAC (GHSA-hjrf-2m68-5959, moderate); json*** : json*** vulnerable to signature validation bypass due to insecure default algorithm in jwt.verify() (GHSA-qwph-4952-7xr6, moderate).
- **Extrait** : `"jsonwebtoken": "8.5.0",`
- **Correction** : Mettre à jour vers jsonwebtoken@9.0.3.

### F018 · majeure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : `moment` : 2 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont moment : Path Traversal: 'dir/../../filename' in moment.locale (GHSA-8hfj-j24r-96c4, high); moment : Moment.js vulnerable to Inefficient Regular Expression Complexity (GHSA-wc69-rhjr-hc9g, high).
- **Extrait** : `"moment": "2.24.0",`
- **Correction** : Mettre à jour vers moment@2.31.0.

### F019 · majeure · `package.json:21`

- **Règle** : SEC-16
- **Problème** : `nodemailer` : 23 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont nodemailer : Command injection in nodemailer (GHSA-48ww-j4fc-435p, critical); nodemailer : Nodemailer’s addressparser is vulnerable to DoS caused by recursive calls (GHSA-rcmh-qjqh-p98v, high); nodemailer : Nodemailer: Message-level raw option bypasses disableFileAccess/disableUrlAccess, enabling arbitrary file read and full-response SSRF in the delivered message (GHSA-p6gq-j5cr-w38f, high).
- **Extrait** : `"nodemailer": "6.4.2",`
- **Correction** : Mettre à jour vers nodemailer@10.6.3.

### F020 · majeure · `src/routes/auth.js:8`

- **Règle** : SEC-01
- **Problème** : Si JWT_SECRET n'est pas défini, `SECRET` retombe sur une valeur en dur et faible, permettant à un attaquant de forger des jetons (y compris role admin).
- **Extrait** : `const SECRET = process.env.JWT_SECRET || "reservsalles-secret";`
- **Correction** : Supprimer la valeur par défaut et faire échouer le démarrage si process.env.JWT_SECRET est absent.

### F021 · majeure · `src/routes/auth.js:11`

- **Règle** : SEC-14
- **Problème** : La fonction `hacher` stocke les mots de passe en MD5 sans sel, trivialement cassable en cas de fuite de la base.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : Remplacer `hacher` par bcrypt ou argon2 (hash salé avec coût adapté) et comparer avec bcrypt.compare.

### F022 · majeure · `src/routes/auth.js:21`

- **Règle** : LEARNED-13
- **Problème** : /register transmet le mot de passe en clair à mail.bienvenue (auth.js:21), qui sérialise l'objet utilisateur complet dans console.log (mail.js:20). Le mot de passe se retrouve donc dans les logs, ce qui coûte en plus des écritures inutiles.
- **Extrait** : `mail.bienvenue({ id: this.lastID, email, association, motDePasse });`
- **Autres emplacements** : `src/utils/mail.js:20`
- **Correction** : Ne transmettre à bienvenue() que l'e-mail et le nom de l'association, jamais motDePasse. Supprimer le console.log ou le remplacer par un logger qui ne trace que l'id du compte.

### F023 · majeure · `src/routes/auth.js:39`

- **Règle** : OTHER
- **Problème** : La réponse de /login renvoie l'objet `utilisateur` complet de la base, incluant le hash du mot de passe mot_de_passe.
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Correction** : Renvoyer uniquement id, email, association et role.

### F024 · majeure · `src/routes/export.js:24`

- **Règle** : SEC-05
- **Problème** : Le paramètre `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec`, ce qui permet à un compte admin (ou à un jeton admin volé) d'exécuter des commandes arbitraires (ex. `x; ...`) et d'écrire hors du dossier d'export via `nom` à la ligne 23.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Valider `nom` par une liste blanche (`/^[A-Za-z0-9_-]{1,50}$/`) et remplacer `exec` par `execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER }, ...)` sans shell.

### F025 · majeure · `src/routes/export.js:32`

- **Règle** : SEC-09
- **Problème** : `req.query.nom` est joint tel quel à `DOSSIER` puis lu par `readFileSync` : avec `../../.env` ou `../../src/db.js`, un admin peut lire n'importe quel fichier du serveur (secrets, base SQLite).
- **Extrait** : `const fichier = path.join(DOSSIER, req.query.nom);`
- **Correction** : Utiliser `path.basename(req.query.nom)` après validation par liste blanche, puis vérifier que `path.resolve(DOSSIER, nom)` commence bien par `DOSSIER + path.sep` avant la lecture.

### F026 · majeure · `src/routes/reservations.js:11`

- **Règle** : SEC-10
- **Problème** : Les routes GET, PUT et DELETE /api/reservations/:id (reservations.js:11, 40 et 53) ne vérifient jamais que la réservation appartient à l'utilisateur connecté. Tout compte peut donc lire, modifier (y compris statut, tarif et utilisateur_id par mass assignment) ou supprimer les réservations des autres.
- **Extrait** : `router.get("/:id", function (req, res, next) {`
- **Autres emplacements** : `src/routes/reservations.js:40`, `src/routes/reservations.js:53`
- **Correction** : Ajouter un contrôle commun : `if (resa.utilisateur_id !== req.utilisateur.id && req.utilisateur.role !== 'admin') return res.status(403)...`, ou filtrer la requête avec `WHERE id = ? AND utilisateur_id = ?`. Pour le PUT, ne copier qu'une liste blanche de champs (debut, fin, motif).

### F027 · majeure · `src/routes/reservations.js:26`

- **Règle** : LEARNED-23
- **Problème** : POST /api/reservations ne vérifie ni l'existence de la salle, ni les chevauchements avec des réservations existantes, ni un quota par compte. Un seul compte d'association (inscription libre via /register) peut bloquer toutes les salles municipales en enchaînant des réservations de 72 h, et chaque création déclenche un e-mail de confirmation.
- **Extrait** : `INSERT INTO reservations (salle_id, utilisateur_id, debut, fin, motif) VALUES`
- **Correction** : Vérifier que salle_id existe et qu'aucune réservation ne chevauche le créneau (contrainte en base ou requête), limiter le nombre de réservations actives par utilisateur et ajouter un rate limit sur la route.

### F028 · majeure · `src/routes/salles.js:8`

- **Règle** : LEARNED-11
- **Problème** : La route GET / renvoie sans aucun middleware d'authentification toutes les salles avec leurs réservations complètes (`SELECT * FROM reservations`), ce qui expose publiquement des données liées aux utilisateurs.
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Correction** : Appliquer le middleware d'authentification au routeur ou à cette route, ou limiter les champs des réservations renvoyés (ex. créneaux seulement, sans données personnelles).

### F029 · majeure · `src/server.js:21`

- **Règle** : SEC-11
- **Problème** : Le middleware cors() est configuré avec origin "*" et credentials: true sur une API privée à cookies/jeton (auth, réservations, export), ce qui permet à n'importe quel site d'appeler l'API au nom d'un utilisateur connecté.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : Remplacer origin "*" par une liste blanche explicite des origines du front (ex. process.env.FRONT_ORIGIN) ou retirer credentials: true.

### F030 · majeure · `src/server.js:41`

- **Règle** : SEC-12
- **Problème** : Le middleware d'erreur final renvoie err.stack et err.message au client, divulguant chemins internes et détails SQL/techniques exploitables pour préparer une attaque.
- **Extrait** : `res.status(500).json({ erreur: err.message, pile: err.stack });`
- **Correction** : Renvoyer un message générique ({ erreur: "Erreur interne" }) en gardant le détail uniquement dans console.error, et forcer NODE_ENV=production.

### F031 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F032 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : L'image de base `FROM node:latest` (Dockerfile:1) n'est pas épinglée et elle est volumineuse : la version de Node n'est pas maîtrisée et l'image est inutilement lourde.
- **Extrait** : `FROM node:latest`
- **Correction** : Épingler une variante légère en version LTS, par exemple `FROM node:20-alpine` (idéalement avec son digest sha256).

### F033 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : Sans `.dockerignore`, le `COPY . .` du Dockerfile:4 copie dans l'image .env, .git, exports/ et node_modules local : les secrets deviennent lisibles dans l'image, qui est aussi alourdie, et le cache de couches est cassé.
- **Extrait** : `COPY . .`
- **Correction** : Créer un .dockerignore (.env, .git, node_modules, exports, *.log). Copier d'abord package*.json, lancer npm ci, puis copier le code.

### F034 · mineure · `Dockerfile:8`

- **Règle** : SEC-12
- **Problème** : Le conteneur démarre avec `npm run dev` (Dockerfile:8), sans NODE_ENV=production : le watcher nodemon tourne en exécution et Express reste en mode développement.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Ajouter `ENV NODE_ENV=production` et remplacer la commande par `CMD ["node", "src/server.js"]` (ou `npm start`).

### F035 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F036 · mineure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : `lodash` : 6 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont lodash : Prototype Pollution in lodash (GHSA-jf85-cpcp-j695, critical); lodash : Command Injection in lodash (GHSA-35jh-r3h4-6jhm, high); lodash : Prototype Pollution in lodash (GHSA-p6mc-m468-83gw, high).
- **Extrait** : `"lodash": "4.17.11",`
- **Correction** : Mettre à jour vers lodash@4.18.1.

### F037 · mineure · `package.json:19`

- **Règle** : SEC-16
- **Problème** : `morgan` : 4 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont morgan : Code Injection in morgan (GHSA-gwg9-rgvj-4h5j, critical); morgan : morgan vulnerable to Log Forging via unneutralized control characters in :remote-user (GHSA-4vj7-5mj6-jm8m, moderate); morgan : morgan vulnerable to Log Forging via unescaped Unicode line separators (GHSA-jxfw-x594-9x9m, moderate).
- **Extrait** : `"morgan": "1.9.0",`
- **Correction** : Mettre à jour vers morgan@1.12.1.

### F038 · mineure · `package.json:22`

- **Règle** : SEC-16
- **Problème** : `nodemon` : 3 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont cross-spawn : cross-spawn: Command injection on Windows when spawning batch files (GHSA-ghv9-86vm-4v8m, critical); cross-spawn : Regular Expression Denial of Service (ReDoS) in cross-spawn (GHSA-3xgq-45jj-v275, high); got : Got allows a redirect to a UNIX socket (GHSA-pfrx-2q88-qq97, moderate).
- **Extrait** : `"nodemon": "2.0.2",`
- **Correction** : Mettre à jour vers nodemon@2.0.22.

### F039 · mineure · `package.json:25`

- **Règle** : SEC-16
- **Problème** : `sqlite3` : 31 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont tar : node-tar: Decompression/parse DoS via unlimited input (GHSA-23hp-3jrh-7fpw, critical); form-data : form-data uses unsafe random function in form-data for choosing boundary (GHSA-fjxv-7rqg-78g4, critical); tar : node-tar Vulnerable to Arbitrary File Creation/Overwrite via Hardlink Path Traversal (GHSA-34x7-hfp2-rc4v, high).
- **Extrait** : `"sqlite3": "4.0.6"`
- **Correction** : Mettre à jour vers sqlite3@4.2.0.

### F040 · mineure · `src/routes/auth.js:15`

- **Règle** : SEC-08
- **Problème** : Dans /register, les champs de req.body ne sont validés ni en type ni en longueur ; un `motDePasse` non-chaîne fait lever une exception dans `hacher`.
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Correction** : Valider email, motDePasse (chaîne, longueur min/max), association et telephone avant tout traitement (ex. zod ou joi).

### F041 · mineure · `src/routes/auth.js:27`

- **Règle** : LEARNED-14
- **Problème** : Les routes /login, /register et /mot-de-passe-oublie n'ont aucun rate limiting, d'où brute force et spam d'e-mails de réinitialisation.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : Ajouter un middleware express-rate-limit sur ces routes ou un verrouillage après N échecs.

### F042 · mineure · `src/routes/auth.js:34`

- **Règle** : OTHER
- **Problème** : Les messages d'erreur distincts de /login permettent d'énumérer les comptes existants, et l'erreur `err2` est ignorée.
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Renvoyer un message unique « Identifiants invalides » et supprimer la seconde requête.

### F043 · mineure · `src/routes/auth.js:38`

- **Règle** : LEARNED-24
- **Problème** : Le jeton JWT est signé sans option `expiresIn` : il n'expire jamais et ne peut pas être révoqué.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : Passer { expiresIn: "1h" } à jwt.sign et ajouter un jeton de rafraîchissement.

### F044 · mineure · `src/routes/export.js:21`

- **Règle** : CSV-INJECTION
- **Problème** : Injection de formule CSV : `motif` (et `debut`/`fin`/`statut` modifiables via PUT /api/reservations/:id) est saisi librement par n'importe quelle association, puis écrit tel quel dans le CSV d'export ouvert par les services techniques. Une valeur commençant par `=`, `+`, `-` ou `@` (ex. `=HYPERLINK(...)`) s'exécute comme formule dans Excel/LibreOffice sur le poste de l'agent. De plus, un `;` ou un saut de ligne dans `motif` casse la structure du fichier.
- **Extrait** : `l.debut, l.fin, l.motif, l.statut, l.tarif].join(";")`
- **Correction** : Échapper chaque cellule (guillemets doublés, entourer de guillemets) et préfixer d'une apostrophe les valeurs commençant par = + - @ tabulation ou retour chariot ; ou utiliser une bibliothèque CSV qui gère ces cas.

### F045 · mineure · `src/routes/reservations.js:20`

- **Règle** : LEARNED-53
- **Problème** : `moment(req.body.debut)` est appelé sans format sur une chaîne externe (fallback Date déprécié) et sans validation ; une date invalide donne `fin.diff` NaN qui contourne la limite de 72 h et `toISOString()` null, d'où des réservations incohérentes.
- **Extrait** : `const debut = moment(req.body.debut);`
- **Correction** : Utiliser `moment(req.body.debut, moment.ISO_8601, true)`, rejeter en 400 si `!debut.isValid() || !fin.isValid() || fin.isBefore(debut)`.

### F046 · mineure · `src/server.js:19`

- **Règle** : LEARNED-06
- **Problème** : Aucun en-tête de sécurité de base n'est posé (pas de helmet : X-Content-Type-Options, X-Frame-Options, Referrer-Policy) et x-powered-by reste actif.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter app.use(helmet()) ou app.disable("x-powered-by") et définir les en-têtes de sécurité.

### F047 · mineure · `src/server.js:23`

- **Règle** : SEC-08
- **Problème** : Les parseurs bodyParser.json et urlencoded acceptent des corps jusqu'à 50 Mo sur toutes les routes, y compris non authentifiées (login, register), ce qui facilite l'épuisement mémoire.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : Ramener la limite à une valeur raisonnable (ex. "100kb") dans bodyParser.json et bodyParser.urlencoded.

### F048 · mineure · `src/server.js:36`

- **Règle** : LEARNED-32
- **Problème** : La route publique /api/sante expose la version de l'application et la version de Node (process.version), facilitant le ciblage de vulnérabilités connues.
- **Extrait** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version });`
- **Correction** : Ne renvoyer que { statut: "ok" } sur /api/sante.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Retenue comme constat SEC-17 (mineure), pas écartée : l'image n'est pas figée.
- `src/server.js:21` (cors-wildcard) : Piste regex confirmée : signalée comme SEC-11 (finding réel, pas écartée).
- `src/routes/export.js:4` (SEC-05) : Simple import de `exec` ; le problème réel est l'appel ligne 24, déjà signalé.
- `src/routes/export.js:24` (SEC-05) : Retenu comme constat (majeure car la route est réservée aux admins via `router.use(authentifier, exigerAdmin)`).
- `src/routes/salles.js:14` (SEC-04) : La concaténation porte sur salle.id, valeur issue de la base et non d'une entrée utilisateur : pas de déclencheur contrôlé par l'attaquant.
- `src/routes/salles.js:2` (LEARNED-12) : Le manifeste package.json n'est pas visible ici, impossible d'affirmer que lodash n'y est pas déclaré.

</details>

## Green IT

### F049 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13
- **Problème** : Toutes les 10 s, verifier() (rappels.js:7) charge toute la table reservations sans filtre, puis lance une requête SELECT sur utilisateurs pour chaque réservation (rappels.js:10). C'est un N+1 permanent sur l'ensemble de la table.
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Autres emplacements** : `src/jobs/rappels.js:7`
- **Correction** : Remplacer les deux requêtes par une seule jointure filtrée : `SELECT r.id, r.debut, u.email FROM reservations r JOIN utilisateurs u ON u.id = r.utilisateur_id WHERE r.rappel_envoye = 0 AND r.debut BETWEEN ? AND ?`.

### F050 · majeure · `src/routes/salles.js:9`

- **Règle** : GREEN-15
- **Problème** : La route GET /api/salles (salles.js:9 et 14) charge toutes les salles, puis exécute une requête SELECT * sur reservations pour chaque salle (N+1), sans aucune pagination ni limite.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Autres emplacements** : `src/routes/salles.js:14`
- **Correction** : Faire une seule requête avec jointure ou `WHERE salle_id IN (...)`, en ne sélectionnant que les colonnes utiles. Ajouter une pagination (LIMIT/OFFSET) et un ORDER BY nom.

### F051 · mineure · `Dockerfile:5`

- **Règle** : GREEN-07
- **Problème** : `npm install` installe aussi les devDependencies dans l'image de production, ce qui l'alourdit inutilement.
- **Extrait** : `RUN npm install`
- **Correction** : Remplacer par `RUN npm ci --omit=dev` pour n'embarquer que les dépendances d'exécution.

### F052 · mineure · `package.json:22`

- **Règle** : GREEN-07
- **Problème** : nodemon, outil de rechargement utilisé uniquement par le script "dev", est déclaré dans `dependencies` et sera donc installé en production.
- **Extrait** : `"nodemon": "2.0.2",`
- **Correction** : Déplacer `nodemon` dans `devDependencies` (npm install --save-dev nodemon) et installer avec `npm install --omit=dev` en production.

### F053 · mineure · `package.json:23`

- **Règle** : SEC-16
- **Problème** : La dépendance `request` 2.88.0 (package.json:23), lourde, obsolète et porteuse de 8 avis npm audit, n'est importée nulle part dans src/. Elle est pourtant installée dans l'image avec tout son arbre de dépendances.
- **Extrait** : `"request": "2.88.0",`
- **Correction** : Supprimer `request` de package.json, réinstaller et générer un lockfile.

### F054 · mineure · `src/db.js:29`

- **Règle** : LEARNED-38
- **Problème** : Dans le schéma de src/db.js (lignes 29 et 31), les colonnes `salle_id` et `debut` de reservations, utilisées comme filtres, n'ont aucun index. Chaque requête parcourt donc toute la table.
- **Extrait** : `salle_id INTEGER,`
- **Autres emplacements** : `src/db.js:31`
- **Correction** : Ajouter `CREATE INDEX IF NOT EXISTS idx_resa_salle ON reservations(salle_id)` et `CREATE INDEX IF NOT EXISTS idx_resa_debut ON reservations(debut)`, ou un index composite (salle_id, debut).

### F055 · mineure · `src/jobs/rappels.js:1`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque moment, lourde et dépréciée, est importée côté serveur (rappels.js:1 et reservations.js:2) uniquement pour parser des dates et calculer des écarts en heures.
- **Extrait** : `const moment = require("moment");`
- **Autres emplacements** : `src/routes/reservations.js:2`
- **Correction** : Remplacer moment par Date natif (`(new Date(fin) - new Date(debut)) / 36e5`, `toISOString()`) ou par date-fns, avec une validation stricte du format ISO. Retirer ensuite moment de package.json.

### F056 · mineure · `src/jobs/rappels.js:23`

- **Règle** : GREEN-12
- **Problème** : demarrer() lance verifier toutes les 10 s, alors que les rappels sont envoyés la veille et qu'une vérification par minute ou par heure suffirait.
- **Extrait** : `setInterval(verifier, 10 * 1000);`
- **Correction** : Espacer l'intervalle de setInterval (par ex. 15 à 60 min) ou utiliser une planification cron.

### F057 · mineure · `src/routes/auth.js:29`

- **Règle** : GREEN-13
- **Problème** : La requête de login utilise `SELECT *` alors que seuls `id`, `email` et `role` servent à signer le jeton, ce qui lit et transfère toutes les colonnes de `utilisateurs`.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '"`
- **Correction** : Remplacer `SELECT *` par `SELECT id, email, role` dans la requête de la route `/login` et ne renvoyer que ces champs dans `res.json`.

### F058 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-15
- **Problème** : La route d'export /archive (export.js:16-23) charge toute la table reservations en mémoire, construit le CSV par concaténations successives, puis l'écrit avec writeFileSync, ce qui bloque la boucle d'événements. Il s'agit d'une route admin peu fréquente.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Autres emplacements** : `src/routes/export.js:21`, `src/routes/export.js:23`
- **Correction** : Lire les lignes avec db.each, les écrire dans un fs.createWriteStream (ou un stream CSV), et remplacer writeFileSync et readFileSync par leurs versions asynchrones ou par res.download.

### F059 · mineure · `src/routes/export.js:24`

- **Règle** : OTHER
- **Problème** : Un processus shell externe (zip) est lancé à chaque appel de /archive pour compresser un CSV, alors que l'export est régénéré à chaque requête sans cache.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Compresser en flux avec zlib.createGzip (pipe depuis le CSV) dans le processus Node, et réutiliser l'export récent plutôt que de le régénérer à chaque appel.

### F060 · mineure · `src/routes/salles.js:17`

- **Règle** : GREEN-05
- **Problème** : lodash (bibliothèque entière) est chargé uniquement pour un `sortBy` sur `nom`, c'est le seul usage du dépôt. Le tri pourrait être fait en base avec ORDER BY.
- **Extrait** : `res.json(_.sortBy(salles, "nom"))`
- **Correction** : Remplacer par `SELECT ... FROM salles ORDER BY nom` et retirer lodash des dépendances.

### F061 · mineure · `src/routes/salles.js:25`

- **Règle** : GREEN-13
- **Problème** : La recherche de salles utilise LIKE '%q%' avec un joker en tête, ce qui empêche tout index et impose un parcours complet de la table à chaque frappe ou recherche. Elle renvoie aussi SELECT * sans LIMIT.
- **Extrait** : `"SELECT * FROM salles WHERE nom LIKE '%" + q + "%'"`
- **Correction** : Utiliser une recherche par préfixe (LIKE 'q%') sur une colonne indexée ou une table FTS5, avec des requêtes paramétrées, sélectionner seulement les colonnes utiles et ajouter un LIMIT.

### F062 · mineure · `src/server.js:4`

- **Règle** : GREEN-06
- **Problème** : Le paquet body-parser est déclaré et importé alors qu'Express 4.16 fournit déjà `express.json()` et `express.urlencoded()`. C'est une dépendance en double, avec une limite de corps de 50 Mo qui laisse passer des charges énormes parsées en mémoire.
- **Extrait** : `const bodyParser = require("body-parser");`
- **Correction** : Utiliser `express.json({ limit: '100kb' })`, retirer body-parser de package.json et réduire la limite.

### F063 · mineure · `src/server.js:19`

- **Règle** : GREEN-16
- **Problème** : Aucun middleware de compression (gzip/brotli) n'est enregistré sur `app`, donc les réponses JSON volumineuses de l'API (liste des salles avec leurs réservations) sont envoyées non compressées.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter le middleware `compression()` avant les routes (`app.use(compression())`) pour réduire le volume transféré.

### F064 · mineure · `src/server.js:22`

- **Règle** : GREEN-10
- **Problème** : Le logger morgan au format `dev` (coloré, prévu pour le développement) est activé sans condition. En production, il écrit une ligne sur la console pour chaque requête.
- **Extrait** : `app.use(morgan("dev"));`
- **Correction** : Activer morgan seulement hors production, ou utiliser un format compact avec échantillonnage.

### F065 · mineure · `src/utils/mail.js:26`

- **Règle** : GREEN-14
- **Problème** : La fonction confirmation() relit et décode de façon synchrone le même fichier de modèle à chaque envoi, ce qui bloque la boucle d'événements et refait des accès disque inutiles.
- **Extrait** : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");`
- **Correction** : Lire confirmation.html une seule fois au niveau du module (const modele = fs.readFileSync(...)) et réutiliser cette variable dans confirmation().

<details><summary>15 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:17` (GREEN-05) : lodash est une dépendance serveur (API Node, pas envoyée au navigateur) et le nombre d'usages réels n'est pas vérifiable dans package.json seul ; impact au mieux mineur, non démontré.
- `package.json:18` (GREEN-05) : moment est utilisé côté serveur uniquement ; les imports réels ne sont pas visibles dans ce fichier, donc pas de constat sans preuve.
- `package.json:23` (GREEN-05) : request est un client HTTP côté serveur ; son usage réel n'est pas vérifiable ici et ce n'est pas une bibliothèque lourde envoyée au navigateur.
- `src/jobs/rappels.js:7` (select-star) : Fusionné avec le constat GREEN-13 sur le filtrage en JS (même problème : table entière lue sans WHERE), conservé comme un seul constat distinct du N+1.
- `src/jobs/rappels.js:10` (select-star) : Retenu comme constat N+1 (le SELECT * sur utilisateurs est secondaire, non signalé séparément).
- `src/jobs/rappels.js:1` (full-lib-import) : Retenu en mineure : dépendance lourde côté serveur seulement, pas envoyée au navigateur.
- `src/routes/export.js:16` (GREEN-13) : Le SELECT * est signalé une seule fois, sous GREEN-15 (pas de pagination sur toute la table), pour éviter un doublon ; il n'y a pas de N+1.
- `src/routes/reservations.js:12` (select-star) : Lecture d'une seule ligne par id ; la route renvoie la réservation entière, tous les champs sont utiles.
- `src/routes/reservations.js:37` (select-star) : La ligne complète est nécessaire pour fusionner avec req.body avant l'UPDATE ; usage légitime.
- `src/routes/reservations.js:2` (full-lib-import) : Signalé sous GREEN-05 (usage trivial de moment), pas de doublon.
- `src/routes/salles.js:2` (GREEN-05) : lodash est utilisé une seule fois (_.sortBy) mais côté serveur uniquement : dépendance lourde côté serveur, pas envoyée au navigateur ; impact négligeable.
- `src/routes/salles.js:25` (GREEN-13) : SELECT * sur une seule requête sans boucle ; le problème réel (concaténation SQL) relève de la sécurité, pas du Green IT.
- `src/routes/salles.js:32` (GREEN-13) : Requête paramétrée par id, un seul enregistrement : correct.
- `src/routes/salles.js:14` (GREEN-13) : Le SELECT * en soi est déjà couvert par le constat N+1 (même problème).
- `src/templates/confirmation.html:10` (GREEN-03) : Le logo est dans l'en-tête de l'email, au-dessus de la ligne de flottaison ; width est présent et le lazy-loading n'y est pas pertinent (et peu supporté en email).

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 29 pistes soumises aux appels LLM, qui les confirment ou les écartent (24 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 15 regroupements par cause racine, 5 sévérités recalibrées sur le barème.
- Coût LLM : 2.12 $, durée : 172 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 3 faux positifs retirés, 0 constats changés d'axe, 11 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `src/routes/salles.js:14` (LEARNED-28) L'erreur `err2` du callback n'est pas traitée : en cas d'échec, `resas` est ignoré et la salle est renvoyée sans réservations, et la réponse peut ne jamais partir ou rester incohérente pour les autres requêtes. — **raison** : Dans salles.js:14, err2 ignoré revient à `resas || []` : le compteur est quand même décrémenté et la réponse part. Rien ne lève d'exception, donc pas de rejet non géré et aucun impact de sécurité. C'est au plus un problème de robustesse.
- `src/routes/auth.js:44` (OTHER) Le jeton de réinitialisation généré dans /mot-de-passe-oublie n'est ni stocké ni associé à un compte ni avec expiration, donc la réinitialisation ne peut pas être vérifiée. — **raison** : Le jeton de réinitialisation vient de crypto.randomBytes(32), il est donc imprévisible. Comme il n'est jamais stocké, la réinitialisation ne fonctionne pas du tout (bug fonctionnel), mais aucun attaquant ne peut l'exploiter.
- `src/db.js:30` (LEARNED-38) La clé étrangère `utilisateur_id` de `reservations` n'est pas indexée, ce qui force un parcours complet de la table pour lister les réservations d'un utilisateur. — **raison** : Aucune requête du dépôt ne filtre ni ne joint `reservations` sur `utilisateur_id` (pas de route « mes réservations »). Rappels lit toute la table et la jointure passe par utilisateurs.id, qui est déjà la clé primaire. L'impact annoncé (lister les réservations d'un utilisateur) n'existe pas dans le code.

</details>
