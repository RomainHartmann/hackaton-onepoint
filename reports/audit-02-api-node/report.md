# Rapport d'audit : `audit-02-api-node`

> **Note globale : D** (49/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 78/100 | 0 | 4 | 2 | 6 |
| Sécurité | 0/100 | 7 | 9 | 18 | 34 |
| Green IT | 70/100 | 0 | 3 | 15 | 18 |
| **Total** | **49/100** | 7 | 16 | 35 | **58** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F007 | Sécurité | critique | `.env` | Le fichier .env de production est commité avec le JWT_SECRET et le SMTP_PASSWORD en clair. Le même mot de passe SMTP est aussi écrit en dur comme valeur de repli dans src/utils/mail.js:10. |
| 2 | F008 | Sécurité | critique | `src/middleware/authentification.js:8` | authentifier() utilise jwt.decode, qui ne vérifie pas la signature : n'importe qui peut forger un jeton non signé avec role "admin" et contourner l'authentification et exigerAdmin. |
| 3 | F009 | Sécurité | critique | `src/routes/auth.js:29` | Des entrées client sont concaténées dans des requêtes SQL : `email` dans /login (src/routes/auth.js:29) et `req.query.q` dans la route publique /recherche (src/routes/salles.js:25). Cela permet un contournement d'authentification et la lecture d'autres tables. |
| 4 | F010 | Sécurité | critique | `src/routes/export.js:23` | Le paramètre `req.query.nom` est joint sans validation au dossier d'export, en écriture dans /archive (export.js:23) comme en lecture dans /fichier (export.js:32). Une valeur `../` permet d'écrire hors du dossier et de lire n'importe quel fichier du serveur, .env compris. |
| 5 | F011 | Sécurité | critique | `src/routes/export.js:24` | Le paramètre `req.query.nom` est concaténé sans échappement dans la commande shell passée à `exec`, ce qui permet l'injection de commandes (ex. `;` ou `$(...)`) par un compte admin ou via un jeton volé. |
| 6 | F012 | Sécurité | critique | `src/server.js:28` | Le dossier des exports générés est servi sans aucune authentification et avec listage des répertoires (serve-index), donc n'importe quel visiteur peut lister et télécharger les fichiers exportés (données de réservations/utilisateurs). |
| 7 | F013 | Sécurité | critique | `src/utils/preferences.js:8` | Le cookie `prefs`, entièrement contrôlé par le client, est décodé en base64 puis passé à `node-serialize.unserialize` dans `lire`, ce qui permet d'exécuter du code arbitraire sur le serveur (RCE via une fonction IIFE sérialisée) sans authentification. |
| 8 | F001 | Accessibilité | majeure | `src/templates/confirmation.html:2` | `<html>` sans attribut `lang`. |
| 9 | F002 | Accessibilité | majeure | `src/templates/confirmation.html:10` | Image sans attribut `alt`. |
| 10 | F003 | Accessibilité | majeure | `src/templates/confirmation.html:18` | Le statut de la demande n'est indiqué que par un carré orange vide, sans texte donnant la valeur du statut (en attente, confirmée…), donc l'information n'est ni perceptible ni annoncée. |

_13 autres constats critiques ou majeurs dans le détail ci-dessous._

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

- **Règle** : LEARNED-33
- **Problème** : Le statut de la demande n'est indiqué que par un carré orange vide, sans texte donnant la valeur du statut (en attente, confirmée…), donc l'information n'est ni perceptible ni annoncée.
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : Écrire la valeur du statut en texte (par ex. « Statut de la demande : en attente ») et traiter le carré comme décoratif.

### F004 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12
- **Problème** : Le texte du pied de message est en #bbbbbb sur fond blanc, soit un contraste d'environ 1,9:1, très inférieur à 4,5:1, avec en plus une taille de 10px.
- **Extrait** : `color:#bbbbbb;font-size:10px;`
- **Correction** : Utiliser une couleur plus foncée (par ex. #595959 ou plus sombre) et porter la taille à au moins 12px.

### F005 · mineure · `src/templates/confirmation.html:7`

- **Règle** : LEARNED-16
- **Problème** : Ce tableau sert uniquement à la mise en page mais n'a pas role="presentation", les lecteurs d'écran l'annoncent donc comme un tableau de données.
- **Extrait** : `<table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#ffffff;">`
- **Correction** : Ajouter role="presentation" sur le <table>.

### F006 · mineure · `src/templates/confirmation.html:15`

- **Règle** : LEARNED-16
- **Problème** : Le titre principal du message est un <p> stylé en gras et en grande taille, et non un élément de titre.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : Remplacer ce <p> par un <h1> en conservant le style inline.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/templates/confirmation.html:21` (A11Y-11) : Le lien « cliquez ici » est précédé dans le même paragraphe de « Pour suivre ou annuler votre demande », ce qui suffit à WCAG 2.4.4.
- `src/templates/confirmation.html:7` (A11Y-17) : Il s'agit d'un tableau de mise en page, pas d'un tableau de données : <th> n'est pas attendu (traité par LEARNED-16).
- `src/templates/confirmation.html:6` (OTHER) : Gabarit d'e-mail : l'absence de <main> relève des landmarks, sans critère WCAG A/AA en échec, et n'est pas un constat.

</details>

## Sécurité

### F007 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier .env de production est commité avec le JWT_SECRET et le SMTP_PASSWORD en clair. Le même mot de passe SMTP est aussi écrit en dur comme valeur de repli dans src/utils/mail.js:10.
- **Autres emplacements** : `.env:3`, `.env:6`, `src/utils/mail.js:10`
- **Correction** : Retirer .env du dépôt et de l'historique (git rm --cached, puis git filter-repo), changer immédiatement le secret JWT et le mot de passe SMTP, supprimer le repli `|| "..."` dans mail.js et faire échouer le démarrage si une variable manque, puis ajouter .env au .gitignore.

### F008 · critique · `src/middleware/authentification.js:8`

- **Règle** : OTHER
- **Problème** : authentifier() utilise jwt.decode, qui ne vérifie pas la signature : n'importe qui peut forger un jeton non signé avec role "admin" et contourner l'authentification et exigerAdmin.
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : Remplacer jwt.decode par jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] }) dans un try/catch renvoyant 401 en cas d'échec.

### F009 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04
- **Problème** : Des entrées client sont concaténées dans des requêtes SQL : `email` dans /login (src/routes/auth.js:29) et `req.query.q` dans la route publique /recherche (src/routes/salles.js:25). Cela permet un contournement d'authentification et la lecture d'autres tables.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Autres emplacements** : `src/routes/salles.js:25`
- **Correction** : Utiliser des requêtes paramétrées partout (`db.get("... WHERE email = ? AND mot_de_passe = ?", [email, hash])`, `db.all("... WHERE nom LIKE ?", ['%' + q + '%'])`).

### F010 · critique · `src/routes/export.js:23`

- **Règle** : SEC-09
- **Problème** : Le paramètre `req.query.nom` est joint sans validation au dossier d'export, en écriture dans /archive (export.js:23) comme en lecture dans /fichier (export.js:32). Une valeur `../` permet d'écrire hors du dossier et de lire n'importe quel fichier du serveur, .env compris.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Autres emplacements** : `src/routes/export.js:32`
- **Correction** : Valider `nom` avec une liste blanche (par ex. /^[a-z0-9_-]{1,50}$/), utiliser path.basename, puis vérifier que path.resolve(DOSSIER, nom) commence bien par DOSSIER avant tout accès au disque.

### F011 · critique · `src/routes/export.js:24`

- **Règle** : SEC-05
- **Problème** : Le paramètre `req.query.nom` est concaténé sans échappement dans la commande shell passée à `exec`, ce qui permet l'injection de commandes (ex. `;` ou `$(...)`) par un compte admin ou via un jeton volé.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Remplacer `exec` par `execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER }, ...)` et valider `nom` avec une liste blanche (/^[A-Za-z0-9_-]{1,50}$/).

### F012 · critique · `src/server.js:28`

- **Règle** : OTHER
- **Problème** : Le dossier des exports générés est servi sans aucune authentification et avec listage des répertoires (serve-index), donc n'importe quel visiteur peut lister et télécharger les fichiers exportés (données de réservations/utilisateurs).
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Retirer express.static/serveIndex sur /exports et servir les exports uniquement via une route authentifiée et autorisée dans routes/export.js (ou au minimum supprimer serveIndex).

### F013 · critique · `src/utils/preferences.js:8`

- **Règle** : SEC-07
- **Problème** : Le cookie `prefs`, entièrement contrôlé par le client, est décodé en base64 puis passé à `node-serialize.unserialize` dans `lire`, ce qui permet d'exécuter du code arbitraire sur le serveur (RCE via une fonction IIFE sérialisée) sans authentification.
- **Extrait** : `req.preferences = serialize.unserialize(brut);`
- **Correction** : Remplacer `serialize.unserialize` par `JSON.parse` dans un try/catch, valider `langue` et `vue` contre une liste blanche, et retirer la dépendance `node-serialize`.

### F014 · majeure · `Dockerfile:4`

- **Règle** : SEC-02
- **Problème** : `COPY . .` sans .dockerignore (Dockerfile:4) copie .env, .git, exports/ et node_modules dans l'image. Les secrets restent extractibles et le cache de la couche npm est invalidé à chaque modification du code.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un .dockerignore (.env, .git, exports/, node_modules), copier d'abord package*.json, lancer l'installation, puis copier src/.

### F015 · majeure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : Les dépendances figées dans package.json (lodash, moment, express, jsonwebtoken, nodemailer, sqlite3…) ont des avis de sécurité connus. L'un d'eux est atteignable en pratique : le ReDoS de moment, via `moment(req.body.debut)` dans reservations.js:20.
- **Extrait** : `"lodash": "4.17.11",`
- **Autres emplacements** : `src/routes/reservations.js:20`
- **Correction** : Mettre à jour les dépendances vers des versions corrigées (npm audit fix, puis vérification manuelle des versions majeures), remplacer moment par des dates natives ou date-fns, et parser les dates avec un format strict.

### F016 · majeure · `src/routes/auth.js:8`

- **Règle** : SEC-01
- **Problème** : Si JWT_SECRET n'est pas défini, le secret de signature JWT retombe sur une valeur en dur et faible, permettant de forger des jetons (y compris avec role admin).
- **Extrait** : `const SECRET = process.env.JWT_SECRET || "reservsalles-secret";`
- **Correction** : Supprimer la valeur par défaut et faire échouer le démarrage si process.env.JWT_SECRET est absent ou trop court.

### F017 · majeure · `src/routes/auth.js:11`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() stocke les mots de passe en MD5 sans sel, trivialement cassable en cas de fuite de la base.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : Remplacer hacher() par bcrypt ou argon2 (hash salé et lent) avec bcrypt.compare à la connexion.

### F018 · majeure · `src/routes/auth.js:21`

- **Règle** : OTHER
- **Problème** : À l'inscription, le mot de passe en clair est transmis à mail.bienvenue (auth.js:21), puis l'objet utilisateur complet est sérialisé dans les logs (mail.js:20). Le mot de passe et des données personnelles finissent donc dans la console.
- **Extrait** : `mail.bienvenue({ id: this.lastID, email, association, motDePasse });`
- **Autres emplacements** : `src/utils/mail.js:20`
- **Correction** : Ne passer à bienvenue que l'id, l'e-mail et l'association, ne jamais transmettre motDePasse, et réduire le log à l'identifiant du compte, ou le supprimer.

### F019 · majeure · `src/routes/reservations.js:12`

- **Règle** : OTHER
- **Problème** : Les routes GET, PUT et DELETE /:id de src/routes/reservations.js (lignes 12, 40 et 53) ne vérifient pas que la réservation appartient à l'utilisateur authentifié. Le PUT fusionne en plus tout req.body (statut, tarif, utilisateur_id).
- **Extrait** : `db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {`
- **Autres emplacements** : `src/routes/reservations.js:40`, `src/routes/reservations.js:53`
- **Correction** : Ajouter dans ces trois routes un contrôle `resa.utilisateur_id === req.utilisateur.id || req.utilisateur.role === 'admin'` (sinon renvoyer 403), et limiter le PUT à une liste blanche de champs modifiables (debut, fin, motif).

### F020 · majeure · `src/routes/reservations.js:19`

- **Règle** : LEARNED-23
- **Problème** : La route POST de réservation n'a ni quota ni contrainte d'unicité ni contrôle de chevauchement : un seul compte peut créer des réservations en boucle et épuiser les créneaux d'une salle (et envoyer des mails).
- **Extrait** : `router.post("/", function (req, res, next) {`
- **Correction** : Limiter le nombre de réservations actives par utilisateur et refuser les créneaux qui chevauchent une réservation existante pour la même salle_id.

### F021 · majeure · `src/routes/salles.js:8`

- **Règle** : LEARNED-11
- **Problème** : La route GET / renvoie pour chaque salle toutes ses réservations (`SELECT * FROM reservations`) sans aucun middleware d'authentification dans ce routeur, ce qui peut exposer publiquement des données liées aux utilisateurs (à confirmer si server.js protège le montage).
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Correction** : Appliquer le middleware d'authentification au routeur ou à la route, ou ne renvoyer que les champs non personnels des réservations (créneaux) au lieu de `SELECT *`.

### F022 · majeure · `src/server.js:41`

- **Règle** : SEC-12
- **Problème** : Le middleware d'erreur final renvoie au client le message et la stack trace (`err.stack`), ce qui divulgue chemins, structure du code et détails SQL/dépendances.
- **Extrait** : `res.status(500).json({ erreur: err.message, pile: err.stack });`
- **Correction** : Renvoyer un message générique ({ erreur: "Erreur interne" }), ne logger la stack que côté serveur et garantir NODE_ENV=production.

### F023 · mineure · `.env.example:3`

- **Règle** : SEC-13
- **Problème** : La valeur factice et prévisible de JWT_SECRET est acceptée telle quelle si quelqu'un copie le fichier en .env sans la changer, ce qui permettrait de forger des jetons JWT.
- **Extrait** : `JWT_SECRET=a-remplacer`
- **Correction** : Laisser JWT_SECRET vide dans .env.example (ou y mettre une consigne de génération, ex. `openssl rand -hex 32`) et faire échouer le démarrage du serveur si la variable est absente ou égale à la valeur d'exemple.

### F024 · mineure · `.gitignore:1`

- **Règle** : LEARNED-15
- **Problème** : Le .gitignore n'exclut ni .env ni exports/. C'est pour ça que le .env de production a été commité, et les CSV d'export (réservations, motifs, identifiants) finiront aussi dans le dépôt.
- **Extrait** : `node_modules/`
- **Correction** : Ajouter .env*, !.env.example, exports/*, !exports/.gitkeep, *.pem et *.key.

### F025 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F026 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : L'image de base `node:latest` (Dockerfile:1) n'est pas figée et elle est lourde : le build n'est pas reproductible et l'image est plus volumineuse que nécessaire.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image figée et légère, par exemple `FROM node:20.11-alpine` (ou par digest).

### F027 · mineure · `Dockerfile:8`

- **Règle** : LEARNED-64
- **Problème** : Le conteneur démarre avec `npm run dev` (Dockerfile:8), c'est-à-dire nodemon en mode watch sans NODE_ENV=production : un outil de développement tourne en production et surveille les fichiers en permanence.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Utiliser `ENV NODE_ENV=production` et `CMD ["node", "src/server.js"]`.

### F028 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Le dépôt n'a pas de lockfile et l'image Docker lance `npm install` (Dockerfile:5). Les versions transitives ne sont pas figées et les dépendances de développement entrent dans l'image.
- **Autres emplacements** : `Dockerfile:5`
- **Correction** : Commiter package-lock.json et utiliser `npm ci --omit=dev` dans le Dockerfile.

### F029 · mineure · `src/routes/auth.js:15`

- **Règle** : SEC-08
- **Problème** : Les champs de req.body sont utilisés sans validation de type ni de longueur ; un motDePasse absent ou non-chaîne fait lever une exception dans hacher().
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Correction** : Valider les champs (type string, format e-mail, longueur minimale du mot de passe) avant usage, par exemple avec joi ou zod.

### F030 · mineure · `src/routes/auth.js:27`

- **Règle** : LEARNED-14
- **Problème** : Les routes /login, /register et /mot-de-passe-oublie n'ont aucune limitation de débit, d'où un risque de brute force et de spam d'e-mails.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : Appliquer express-rate-limit (ou un verrouillage après N échecs) sur ces trois routes.

### F031 · mineure · `src/routes/auth.js:34`

- **Règle** : LEARNED-37
- **Problème** : Les messages d'erreur distincts de /login permettent d'énumérer les comptes existants par e-mail.
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Renvoyer un message unique et générique (« Identifiants invalides ») dans les deux cas.

### F032 · mineure · `src/routes/auth.js:38`

- **Règle** : LEARNED-24
- **Problème** : jwt.sign est appelé sans expiresIn, donc le jeton n'expire jamais et il n'existe aucun mécanisme de révocation.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : Ajouter { expiresIn: "1h" } à jwt.sign et prévoir un jeton de rafraîchissement.

### F033 · mineure · `src/routes/auth.js:39`

- **Règle** : SEC-14
- **Problème** : La réponse de /login renvoie l'objet utilisateur complet (SELECT *), y compris le hash MD5 du mot de passe.
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Correction** : Ne renvoyer que les champs nécessaires (id, email, association, role) en excluant mot_de_passe.

### F034 · mineure · `src/routes/auth.js:45`

- **Règle** : LEARNED-14
- **Problème** : /mot-de-passe-oublie envoie un e-mail depuis le domaine de la mairie à n'importe quelle adresse donnée par le client, sans vérifier qu'un compte existe. Le jeton n'est ni stocké ni vérifié nulle part. La route sert donc à envoyer des e-mails à des tiers et le flux de réinitialisation ne protège rien.
- **Extrait** : `mail.reinitialisation(req.body.email, jeton);`
- **Correction** : N'envoyer le mail que si le compte existe. Stocker le hash du jeton avec une expiration courte, ajouter la route qui le vérifie, et limiter le débit.

### F035 · mineure · `src/routes/export.js:21`

- **Règle** : LEARNED-58
- **Problème** : Le champ `l.motif`, saisi par les utilisateurs, est écrit dans le CSV sans échappement des guillemets, points-virgules, sauts de ligne ni neutralisation des préfixes `=`, `+`, `-`, `@` (injection de formule à l'ouverture dans Excel).
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Écrire une fonction d'échappement appliquée à chaque cellule : entourer de guillemets en doublant les guillemets internes et préfixer d'une apostrophe les valeurs commençant par = + - @.

### F036 · mineure · `src/routes/export.js:23`

- **Règle** : LEARNED-28
- **Problème** : `writeFileSync` est appelé dans le callback de `db.all` sans try/catch : une erreur d'écriture (nom invalide, dossier absent) lève une exception non gérée dans un callback asynchrone qui peut arrêter le processus.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Entourer l'écriture d'un try/catch qui appelle `next(e)`.

### F037 · mineure · `src/routes/reservations.js:20`

- **Règle** : SEC-08
- **Problème** : req.body.debut et req.body.fin sont passés à moment() sans format ni validation, et salle_id/motif ne sont pas validés en type ni en longueur ; une date invalide donne un NaN/"Invalid date" et la durée de 72 h peut être contournée (fin avant début, dates invalides).
- **Extrait** : `const debut = moment(req.body.debut);`
- **Correction** : Valider avec moment(valeur, moment.ISO_8601, true).isValid(), vérifier fin > debut, et contrôler le type de salle_id et la longueur de motif.

### F038 · mineure · `src/server.js:21`

- **Règle** : SEC-11
- **Problème** : La configuration CORS autorise toutes les origines avec `credentials: true` ; les navigateurs refusent cette combinaison avec un `*` littéral, mais la config est incohérente et ouvre l'API à toute origine, et un futur passage à `origin: true` réfléchirait n'importe quelle origine avec cookies.
- **Extrait** : `cors({ origin: "*", credentials: true })`
- **Correction** : Remplacer par une liste blanche d'origines (ex. `origin: process.env.FRONT_URL`) ou retirer `credentials: true` si l'API n'utilise pas de cookies.

### F039 · mineure · `src/server.js:23`

- **Règle** : OTHER
- **Problème** : Les parseurs JSON et urlencoded acceptent des corps de 50 Mo sur toutes les routes, y compris publiques, ce qui permet à un client d'épuiser mémoire et CPU avec quelques requêtes.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : Ramener la limite de bodyParser.json et bodyParser.urlencoded à une valeur modeste (ex. "100kb") et ne l'augmenter que sur la route qui en a besoin.

### F040 · mineure · `src/server.js:36`

- **Règle** : SEC-12
- **Problème** : La route publique /api/sante renvoie sans authentification la version de l'application et la version exacte de Node. Cela aide à choisir les CVE à exploiter, alors que les dépendances sont anciennes.
- **Extrait** : `version: require("../package.json").version, node: process.version`
- **Correction** : Ne renvoyer que { statut: 'ok' } sur la route publique.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Retenue en mineure sous SEC-17 (un seul constat pour ce problème).
- `src/routes/export.js:4` (SEC-05) : Simple import de child_process ; le problème réel est l'appel exec ligne 24, signalé séparément.
- `src/routes/salles.js:14` (SEC-04) : `salle.id` provient de la base (résultat de SELECT sur salles), pas d'une entrée utilisateur : pas de déclencheur contrôlé par l'attaquant. Mauvaise pratique de style seulement.

</details>

## Green IT

### F041 · majeure · `src/jobs/rappels.js:7`

- **Règle** : GREEN-15
- **Problème** : Le job de rappels (rappels.js:7 et 13) lit toute la table reservations à chaque exécution, puis filtre sur `debut` et `rappel_envoye` en JavaScript au lieu de le faire en base.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, resas) {`
- **Autres emplacements** : `src/jobs/rappels.js:13`
- **Correction** : Faire le filtre en SQL : `SELECT ... FROM reservations WHERE rappel_envoye = 0 AND debut BETWEEN ? AND ?`, avec un index sur (rappel_envoye, debut).

### F042 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13
- **Problème** : Requête N+1 : dans `verifier`, une requête sur `utilisateurs` est exécutée pour chaque réservation, y compris celles déjà rappelées ou hors fenêtre, toutes les 10 s.
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Correction** : Faire une seule requête avec JOIN sur `utilisateurs` filtrée par WHERE (fenêtre de 24 h et `rappel_envoye = 0`) en sélectionnant seulement `email` et les colonnes utiles.

### F043 · majeure · `src/routes/salles.js:14`

- **Règle** : GREEN-13
- **Problème** : Requête N+1 : la route GET / lance une requête SQL sur reservations pour chaque salle dans salles.forEach, avec en plus SELECT * sur la table.
- **Extrait** : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {`
- **Correction** : Récupérer toutes les réservations en une seule requête (WHERE salle_id IN (...) ou jointure) puis les regrouper par salle_id en mémoire, en listant les colonnes utiles.

### F044 · mineure · `package.json:22`

- **Règle** : GREEN-07
- **Problème** : nodemon, un outil de rechargement utilisé uniquement par le script "dev", est déclaré dans `dependencies` et sera donc installé et embarqué en production (image Docker comprise).
- **Extrait** : `"nodemon": "2.0.2",`
- **Correction** : Déplacer `nodemon` vers `devDependencies` et installer en prod avec `npm ci --omit=dev`.

### F045 · mineure · `package.json:23`

- **Règle** : SEC-16
- **Problème** : La dépendance `request` (package.json:23) est abandonnée et n'est importée nulle part dans src/, mais elle est installée avec son gros arbre de sous-dépendances, image Docker comprise.
- **Extrait** : `"request": "2.88.0"`
- **Correction** : Supprimer `request` de package.json.

### F046 · mineure · `src/db.js:29`

- **Règle** : LEARNED-38
- **Problème** : La table reservations déclare les colonnes salle_id, utilisateur_id et debut (filtre/tri temporel) sans aucun CREATE INDEX, ce qui impose un parcours complet de la table à chaque requête.
- **Extrait** : `salle_id INTEGER,`
- **Correction** : Ajouter dans initialiser() des CREATE INDEX IF NOT EXISTS sur reservations(salle_id), reservations(utilisateur_id) et reservations(debut).

### F047 · mineure · `src/jobs/rappels.js:1`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque lourde `moment` est importée dans rappels.js et reservations.js pour de simples calculs d'écart en heures et un toISOString.
- **Extrait** : `const moment = require("moment");`
- **Autres emplacements** : `src/routes/reservations.js:2`
- **Correction** : Remplacer moment par l'objet Date natif (`(new Date(fin) - new Date(debut)) / 36e5`, `toISOString()`) et retirer la dépendance.

### F048 · mineure · `src/jobs/rappels.js:23`

- **Règle** : GREEN-12
- **Problème** : `demarrer` lance `verifier` toutes les 10 s alors que les rappels sont envoyés la veille, ce qui relit toute la base en continu pour rien.
- **Extrait** : `setInterval(verifier, 10 * 1000);`
- **Correction** : Remplacer le `setInterval` de 10 s par un intervalle de plusieurs minutes (ou un cron horaire) dans `demarrer`.

### F049 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-15
- **Problème** : L'export charge toutes les lignes de la table reservations en mémoire d'un coup (SELECT * sans LIMIT ni pagination/streaming), ce qui coûte de plus en plus de mémoire et de CPU à mesure que la table grossit.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Correction** : Sélectionner uniquement les colonnes exportées et lire par lots (LIMIT/OFFSET ou db.each) en écrivant le CSV au fil de l'eau avec un fs.createWriteStream.

### F050 · mineure · `src/routes/export.js:23`

- **Règle** : OTHER
- **Problème** : Les handlers d'export font des E/S synchrones : writeFileSync à la ligne 23 et readFileSync à la ligne 33. Ils bloquent la boucle d'événements et chargent le fichier entier en mémoire.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Autres emplacements** : `src/routes/export.js:33`
- **Correction** : Utiliser fs.promises.writeFile pour l'écriture, et res.sendFile ou fs.createReadStream(...).pipe(res) pour la lecture.

### F051 · mineure · `src/routes/export.js:24`

- **Règle** : GREEN-11
- **Problème** : Chaque appel à /archive relit toute la table, réécrit le CSV et lance un processus `zip` externe, même si les données n'ont pas changé. Les fichiers .csv et .zip s'accumulent dans exports/ sans jamais être nettoyés : le disque grossit et le CPU travaille sans limite.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv"`
- **Correction** : Générer le zip en flux (archiver / zlib) directement dans la réponse, ou mettre l'export en cache tant que la table n'a pas changé, et supprimer les fichiers temporaires.

### F052 · mineure · `src/routes/salles.js:9`

- **Règle** : GREEN-15
- **Problème** : La route GET / renvoie toutes les salles avec toutes leurs réservations sans pagination ni LIMIT, ce qui grossit indéfiniment avec les données.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : Ajouter des paramètres page/limit lus dans req.query et un LIMIT/OFFSET dans la requête, et filtrer les réservations par période.

### F053 · mineure · `src/routes/salles.js:17`

- **Règle** : LEARNED-61
- **Problème** : lodash est importé en entier pour un seul usage, _.sortBy sur le résultat d'une requête SQL.
- **Extrait** : `res.json(_.sortBy(salles, "nom"));`
- **Correction** : Ajouter ORDER BY nom dans la requête de la ligne 9 et supprimer l'import de lodash.

### F054 · mineure · `src/routes/salles.js:25`

- **Règle** : LEARNED-60
- **Problème** : Le LIKE de la route /recherche commence par un joker construit depuis q, ce qui empêche l'index et parcourt toute la table, sans LIMIT.
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {`
- **Correction** : Utiliser une recherche par préfixe (LIKE ? avec q + '%') ou un index plein texte FTS, avec paramètre lié et un LIMIT.

### F055 · mineure · `src/server.js:4`

- **Règle** : GREEN-06
- **Problème** : `body-parser` est une dépendance en trop : Express 4.16 fournit déjà express.json() et express.urlencoded(). Elle s'ajoute au poids de node_modules et de l'image.
- **Extrait** : `const bodyParser = require("body-parser");`
- **Correction** : Utiliser express.json() et express.urlencoded(), puis retirer body-parser.

### F056 · mineure · `src/server.js:19`

- **Règle** : GREEN-16
- **Problème** : L'application Express n'active aucune compression (pas de middleware `compression`) : les réponses JSON de /api/salles et /api/export sont envoyées non compressées.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter `app.use(require("compression")())` juste après `const app = express();`, avant les routes.

### F057 · mineure · `src/server.js:22`

- **Règle** : GREEN-10
- **Problème** : Le logger `morgan` en mode `dev` (sortie colorée et verbeuse) journalise toutes les requêtes, y compris en production, puisque l'image lance aussi le mode dev. Ces E/S et ce stockage de logs ne servent à rien.
- **Extrait** : `app.use(morgan("dev"));`
- **Correction** : Choisir le format du logger selon NODE_ENV (format compact, ou logs désactivés hors besoin).

### F058 · mineure · `src/utils/mail.js:26`

- **Règle** : GREEN-14
- **Problème** : La fonction confirmation() relit de façon synchrone le même fichier de template sur le disque à chaque envoi, ce qui bloque la boucle d'événements et répète une E/S inutile.
- **Extrait** : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");`
- **Correction** : Lire le template une seule fois au niveau du module (const modele = fs.readFileSync(...)) et le réutiliser dans confirmation().

<details><summary>14 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:17` (GREEN-05) : lodash est une dépendance côté serveur ; le nombre d'imports réels n'est pas visible dans package.json seul, donc impossible de confirmer un usage trivial sans supposition.
- `package.json:18` (GREEN-05) : moment est utilisé côté serveur (API Node), pas envoyé au navigateur ; l'usage réel n'est pas vérifiable depuis ce fichier.
- `package.json:23` (GREEN-05) : request est une dépendance serveur dépréciée, mais c'est un enjeu de maintenance plutôt que de Green IT ; son usage réel n'est pas vérifiable ici.
- `src/jobs/rappels.js:7` (select-star) : Retenu sous GREEN-15 (absence de filtre) ; pas de doublon séparé pour le SELECT *.
- `src/jobs/rappels.js:10` (select-star) : Fusionné dans le constat N+1 (GREEN-13), un seul problème.
- `src/jobs/rappels.js:1` (full-lib-import) : Retenu comme dépendance lourde côté serveur (mineure), pas un import global sans usage : moment est bien utilisé.
- `src/routes/auth.js:29` (GREEN-13) : SELECT * sur une seule ligne filtrée par email, sur une table de quelques colonnes ; la ligne entière est de toute façon renvoyée dans la réponse (l.39), donc pas de surcoût mesurable. L'injection SQL relève de l'axe sécurité, pas du Green IT.
- `src/routes/export.js:16` (select-star) : Le SELECT * est retenu, mais fusionné dans le constat GREEN-15 (même problème : table entière lue sans pagination) pour éviter un doublon.
- `src/routes/reservations.js:12` (select-star) : Lecture d'une seule ligne par id, avec tous les champs renvoyés au client : SELECT * sans impact notable.
- `src/routes/reservations.js:37` (select-star) : La ligne complète est nécessaire pour fusionner et mettre à jour toutes les colonnes ; pas de gaspillage.
- `src/routes/salles.js:32` (select-star) : Requête paramétrée sur la clé primaire, un seul enregistrement : correct.
- `src/routes/salles.js:9` (select-star) : SELECT * sur salles est déjà couvert par le constat de pagination (GREEN-15) ; pas de doublon.
- `src/routes/salles.js:2` (full-lib-import) : Piste full-lib-import fusionnée dans le constat LEARNED-61 (ligne 17) : un seul problème.
- `src/templates/confirmation.html:10` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading requis. L'attribut width est présent. Il s'agit d'un e-mail, où le lazy-loading n'a pas de sens.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 29 pistes soumises aux appels LLM, qui les confirment ou les écartent (20 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 14 regroupements par cause racine, 4 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 2.03 $, durée : 161 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 3 faux positifs retirés, 1 constats changés d'axe, 8 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `src/routes/auth.js:33` (LEARNED-28) Le callback ignore err2 : en cas d'erreur de base la requête reçoit une réponse 401 trompeuse au lieu d'une erreur gérée. — **raison** : Ignorer err2 donne seulement un message 401 trompeur. Le callback ne lève aucune exception et n'a aucun impact de sécurité. C'est une erreur avalée hors périmètre sécurité.
- `Dockerfile:5` (GREEN-07) `npm install` installe aussi les `devDependencies` dans l'image, qui embarque donc des paquets inutiles à l'exécution. — **raison** : package.json ne déclare aucune `devDependencies` : `npm install` n'installe donc rien de plus que `dependencies`. Le vrai problème (nodemon placé dans dependencies) est déjà signalé par F058. Ce constat fait doublon et n'a pas de fondement.
- `src/routes/export.js:21` (GREEN-14) La concaténation de chaîne `csv` dans la boucle recopie une chaîne de plus en plus grande à chaque itération et garde tout le CSV en mémoire avant écriture. — **raison** : V8 traite `csv = csv + ...` avec des chaînes « rope » : la concaténation n'est pas quadratique. Le coût mémoire de garder tout l'export en RAM est déjà couvert par F051. Ce constat ne montre aucun impact distinct.

</details>
