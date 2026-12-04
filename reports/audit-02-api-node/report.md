# Rapport d'audit : `audit-02-api-node`

> **Note globale : D** (49/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 78/100 | 0 | 4 | 2 | 6 |
| Sécurité | 0/100 | 7 | 13 | 12 | 32 |
| Green IT | 68/100 | 0 | 3 | 17 | 20 |
| **Total** | **49/100** | 7 | 20 | 31 | **58** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F007 | Sécurité | critique | `.env` | Le fichier `.env` est commité avec les secrets de production (JWT_SECRET, SMTP_PASSWORD), et le même mot de passe SMTP est recopié en dur comme valeur de repli dans `src/utils/mail.js:10`. |
| 2 | F008 | Sécurité | critique | `src/middleware/authentification.js:8` | `authentifier` utilise `jwt.decode` qui ne vérifie pas la signature : un attaquant peut forger un jeton non signé avec `role: "admin"` et passer `authentifier` puis `exigerAdmin`, d'où un contournement total de l'authentification. |
| 3 | F009 | Sécurité | critique | `src/routes/auth.js:29` | Des entrées utilisateur sont concaténées dans des requêtes SQL : `email` dans la requête de connexion (`src/routes/auth.js:29`, contournement d'authentification) et `req.query.q` dans la recherche publique (`src/routes/salles.js:25`, lecture d'autres tables par UNION). |
| 4 | F010 | Sécurité | critique | `src/routes/export.js:23` | `req.query.nom` est joint à `DOSSIER` sans contrôle, ce qui permet de sortir de `exports/` par `../` : écriture arbitraire dans `/archive` (`export.js:23`) et lecture de n'importe quel fichier, dont `.env`, dans `/fichier` (`export.js:32`). Le contrôle admin ne protège rien, car n'importe qui peut forger un jeton admin (C010). |
| 5 | F011 | Sécurité | critique | `src/routes/export.js:24` | Le paramètre `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec`, ce qui permet une injection de commande (ex. `; cmd`) par un administrateur ou via un compte admin compromis/CSRF. |
| 6 | F012 | Sécurité | critique | `src/server.js:28` | Le dossier exports est servi publiquement sans authentification avec listage des répertoires (serveIndex), donc tous les exports générés par les routes d'export sont listables et téléchargeables par n'importe qui. |
| 7 | F013 | Sécurité | critique | `src/utils/preferences.js:8` | Le cookie `prefs`, entièrement contrôlé par le client, est décodé en base64 puis passé à `serialize.unserialize` de node-serialize, ce qui permet d'exécuter du code arbitraire à distance via une fonction IIFE sérialisée, sans authentification, car `lire` s'exécute sur chaque requête. |
| 8 | F001 | Accessibilité | majeure | `src/templates/confirmation.html:2` | `<html>` sans attribut `lang`. |
| 9 | F002 | Accessibilité | majeure | `src/templates/confirmation.html:10` | Image sans attribut `alt`. |
| 10 | F003 | Accessibilité | majeure | `src/templates/confirmation.html:18` | Le statut de la demande n'est exprimé que par un carré orange vide, sans valeur textuelle (le libellé « Statut de la demande » ne dit pas l'état), donc l'information est perdue pour les lecteurs d'écran et les daltoniens. |

_17 autres constats critiques ou majeurs dans le détail ci-dessous._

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
- **Problème** : Le statut de la demande n'est exprimé que par un carré orange vide, sans valeur textuelle (le libellé « Statut de la demande » ne dit pas l'état), donc l'information est perdue pour les lecteurs d'écran et les daltoniens.
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : Ajouter le texte du statut (ex. « Statut : en attente de validation ») à côté du carré et marquer ce carré décoratif.

### F004 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12
- **Problème** : Le pied de message est en gris #bbbbbb sur fond blanc (contraste d'environ 1,9:1) avec une police de 10px, bien en dessous des 4,5:1 requis.
- **Extrait** : `color:#bbbbbb;font-size:10px;`
- **Correction** : Utiliser une couleur plus foncée (par ex. #595959, soit 7:1) et une taille d'au moins 12px pour le texte du pied de message.

### F005 · mineure · `src/templates/confirmation.html:7`

- **Règle** : LEARNED-16
- **Problème** : Ce tableau sert uniquement à la mise en page mais n'a pas `role="presentation"`, les lecteurs d'écran l'annoncent donc comme un tableau de données.
- **Extrait** : `<table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#ffffff;">`
- **Correction** : Ajouter `role="presentation"` sur la `<table>` de mise en page.

### F006 · mineure · `src/templates/confirmation.html:15`

- **Règle** : LEARNED-16
- **Problème** : Le titre principal du message est un `<p>` stylé en gras grande taille au lieu d'un élément de titre, il n'est donc pas exposé comme titre.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : Remplacer ce `<p>` par un `<h1 style="font-size:20px;margin:0 0 16px;">`.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/templates/confirmation.html:21` (generic-link-text) : La phrase précédente (« Pour suivre ou annuler votre demande ») donne le contexte dans le même paragraphe, ce qui suffit à WCAG 2.4.4.
- `src/templates/confirmation.html:7` (table-no-th) : C'est un tableau de mise en page, pas de données ; le vrai problème (absence de role=presentation) est signalé sous LEARNED-16.
- `src/templates/confirmation.html:6` (no-main-landmark) : Gabarit d'e-mail : l'absence de `<main>` est une bonne pratique, sans critère WCAG A/AA en échec.

</details>

## Sécurité

### F007 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier `.env` est commité avec les secrets de production (JWT_SECRET, SMTP_PASSWORD), et le même mot de passe SMTP est recopié en dur comme valeur de repli dans `src/utils/mail.js:10`.
- **Autres emplacements** : `.env:3`, `.env:6`, `src/utils/mail.js:10`
- **Correction** : Retirer `.env` du dépôt et de l'historique (git filter-repo), l'ajouter au `.gitignore`, fournir un `.env.example` sans valeurs, supprimer la valeur de repli dans mail.js (échouer au démarrage si la variable manque), puis changer le secret JWT et le mot de passe SMTP.

### F008 · critique · `src/middleware/authentification.js:8`

- **Règle** : OTHER
- **Problème** : `authentifier` utilise `jwt.decode` qui ne vérifie pas la signature : un attaquant peut forger un jeton non signé avec `role: "admin"` et passer `authentifier` puis `exigerAdmin`, d'où un contournement total de l'authentification.
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : Remplacer `jwt.decode(jeton)` par `jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] })` dans un try/catch renvoyant 401 en cas d'échec.

### F009 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04
- **Problème** : Des entrées utilisateur sont concaténées dans des requêtes SQL : `email` dans la requête de connexion (`src/routes/auth.js:29`, contournement d'authentification) et `req.query.q` dans la recherche publique (`src/routes/salles.js:25`, lecture d'autres tables par UNION).
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Autres emplacements** : `src/routes/salles.js:25`
- **Correction** : Utiliser partout des requêtes paramétrées (`db.get("... WHERE email = ?", [email])`, `db.all("... WHERE nom LIKE ?", ['%' + q + '%'])`) et ne plus construire de SQL par concaténation.

### F010 · critique · `src/routes/export.js:23`

- **Règle** : SEC-09
- **Problème** : `req.query.nom` est joint à `DOSSIER` sans contrôle, ce qui permet de sortir de `exports/` par `../` : écriture arbitraire dans `/archive` (`export.js:23`) et lecture de n'importe quel fichier, dont `.env`, dans `/fichier` (`export.js:32`). Le contrôle admin ne protège rien, car n'importe qui peut forger un jeton admin (C010).
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Autres emplacements** : `src/routes/export.js:32`
- **Correction** : Valider `nom` avec une liste blanche (`/^[a-z0-9_-]{1,50}$/i`), puis vérifier que `path.resolve(DOSSIER, nom)` commence bien par `path.resolve(DOSSIER) + path.sep` ; renvoyer 400 sinon.

### F011 · critique · `src/routes/export.js:24`

- **Règle** : SEC-05
- **Problème** : Le paramètre `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec`, ce qui permet une injection de commande (ex. `; cmd`) par un administrateur ou via un compte admin compromis/CSRF.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Valider `nom` avec une liste blanche (/^[A-Za-z0-9_-]{1,50}$/) et remplacer `exec` par `execFile("zip", [...], { cwd: DOSSIER })` sans shell.

### F012 · critique · `src/server.js:28`

- **Règle** : LEARNED-31
- **Problème** : Le dossier exports est servi publiquement sans authentification avec listage des répertoires (serveIndex), donc tous les exports générés par les routes d'export sont listables et téléchargeables par n'importe qui.
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Retirer express.static et serveIndex sur /exports et ne servir les fichiers que via une route d'export protégée par le middleware d'authentification.

### F013 · critique · `src/utils/preferences.js:8`

- **Règle** : SEC-07
- **Problème** : Le cookie `prefs`, entièrement contrôlé par le client, est décodé en base64 puis passé à `serialize.unserialize` de node-serialize, ce qui permet d'exécuter du code arbitraire à distance via une fonction IIFE sérialisée, sans authentification, car `lire` s'exécute sur chaque requête.
- **Extrait** : `req.preferences = serialize.unserialize(brut);`
- **Correction** : Remplacer node-serialize par `JSON.parse` dans `lire` et `JSON.stringify` dans `ecrire`, avec validation des champs `langue` et `vue` contre une liste blanche, et retirer la dépendance node-serialize.

### F014 · majeure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : Le `COPY . .` du Dockerfile, sans `.dockerignore`, embarque `.env`, `.git`, `node_modules` et `exports` dans l'image. Comme il est placé avant `npm install`, il invalide aussi le cache de la couche d'installation à chaque modification.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un `.dockerignore` (`.env`, `.git`, `node_modules`, `exports`), copier d'abord `package*.json`, lancer l'installation, puis faire `COPY src ./src`.

### F015 · majeure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : 11 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `lodash` (6 avis, dont Prototype Pollution in lodash, GHSA-jf85-cpcp-j695, critical); `morgan` (4 avis, dont Code Injection in morgan, GHSA-gwg9-rgvj-4h5j, critical); `node-serialize` (1 avis, dont Code Execution through IIFE in node-serialize, GHSA-q4v7-4rhw-9hqm, critical); `nodemailer` (23 avis, dont Command injection in nodemailer, GHSA-48ww-j4fc-435p, critical); `nodemon` (3 avis, dont cross-spawn: Command injection on Windows when spawning batch files, GHSA-ghv9-86vm-4v8m, critical); `request` (8 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `sqlite3` (31 avis, dont node-tar: Decompression/parse DoS via unlimited input, GHSA-23hp-3jrh-7fpw, critical); `body-parser` (5 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `express` (9 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `jsonwebtoken` (3 avis, dont jsonwebtoken unrestricted key type could lead to legacy keys usage , GHSA-8cf7-32gw-wr33, high); `moment` (2 avis, dont Path Traversal: 'dir/../../filename' in moment.locale, GHSA-8hfj-j24r-96c4, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"lodash": "4.17.11",`
- **Autres emplacements** : `package.json:19`, `package.json:20`, `package.json:21`, `package.json:22`, `package.json:23`, `package.json:25`, `package.json:12`, `package.json:15`, `package.json:16`, `package.json:18`
- **Correction** : Mettre à jour : lodash@4.18.1, morgan@1.12.1, nodemailer@10.6.3, nodemon@2.0.22, sqlite3@4.2.0, sqlite3@4.2.0, express@4.22.3, express@4.22.3, jsonwebtoken@9.0.3, moment@2.31.0.

### F016 · majeure · `src/routes/auth.js:8`

- **Règle** : SEC-01
- **Problème** : Si JWT_SECRET est absent, `SECRET` retombe sur une valeur en dur publique et faible, permettant à un attaquant de forger des jetons (y compris avec role admin).
- **Extrait** : `const SECRET = process.env.JWT_SECRET || "reservsalles-secret";`
- **Correction** : Supprimer la valeur par défaut et refuser le démarrage si JWT_SECRET est vide ou fait moins de 32 octets.

### F017 · majeure · `src/routes/auth.js:11`

- **Règle** : SEC-14
- **Problème** : La fonction `hacher` stocke les mots de passe en MD5 sans sel, trivialement cassables en cas de fuite de la base.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : Remplacer par bcrypt ou argon2 (hash salé, coût configurable) pour `hacher` et la vérification.

### F018 · majeure · `src/routes/auth.js:21`

- **Règle** : SEC-14
- **Problème** : Le mot de passe en clair est transmis à `mail.bienvenue`, ce qui l'expose dans un e-mail (et potentiellement dans des logs).
- **Extrait** : `mail.bienvenue({ id: this.lastID, email, association, motDePasse });`
- **Correction** : Ne pas passer `motDePasse` à mail.bienvenue ; n'envoyer que id, email et association.

### F019 · majeure · `src/routes/auth.js:39`

- **Règle** : LEARNED-88
- **Problème** : La route `/login` lit la ligne utilisateur complète (`SELECT *`) et la renvoie telle quelle au client, hash MD5 du mot de passe compris (`src/routes/auth.js:29` et `:39`).
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Autres emplacements** : `src/routes/auth.js:29`
- **Correction** : Sélectionner seulement les colonnes utiles (`id, email, role, association`) et renvoyer un objet explicite `{ id, email, role }` sans `mot_de_passe`.

### F020 · majeure · `src/routes/reservations.js:20`

- **Règle** : LEARNED-75
- **Problème** : req.body.debut et req.body.fin sont passés à moment() sans format strict alors que package.json fige moment 2.24.0 (< 2.29.4, CVE-2022-31129, ReDoS dans le parsing RFC 2822). Une seule requête POST /api/reservations avec une longue chaîne bloque la boucle d'événements et donc toute l'API. Il suffit d'être « authentifié », ce qui ne demande aucun prérequis puisque authentifier se contente de jwt.decode (F010) : n'importe qui peut forger un jeton.
- **Extrait** : `const debut = moment(req.body.debut);`
- **Correction** : Passer moment à >= 2.29.4 (ou à une lib maintenue comme date-fns/luxon), parser avec un format strict moment(val, moment.ISO_8601, true), limiter la longueur de la chaîne et refuser les dates invalides.

### F021 · majeure · `src/routes/reservations.js:26`

- **Règle** : LEARNED-23
- **Problème** : La route POST / ne limite ni le nombre de réservations par utilisateur ni les chevauchements sur une même salle, donc un seul compte peut bloquer tous les créneaux d'une salle.
- **Extrait** : `"INSERT INTO reservations (salle_id, utilisateur_id, debut, fin, motif) VALUES (?, ?, ?, ?, ?)",`
- **Correction** : Vérifier l'absence de chevauchement pour salle_id sur la plage demandée et appliquer un quota de réservations actives par utilisateur (ou un rate limit sur la route).

### F022 · majeure · `src/routes/reservations.js:40`

- **Règle** : OTHER
- **Problème** : Affectation de masse : tout le corps de la requête écrase la réservation, ce qui permet à un utilisateur de changer `statut`, `tarif` (par ex. le mettre à 0) ou `utilisateur_id` (réattribuer la réservation) via le PUT.
- **Extrait** : `const maj = Object.assign(resa, req.body);`
- **Correction** : Ne copier que les champs autorisés (debut, fin, motif, salle_id) depuis req.body, et réserver statut, tarif et utilisateur_id à un rôle admin.

### F023 · majeure · `src/routes/reservations.js:53`

- **Règle** : SEC-10
- **Problème** : Les routes GET /:id, PUT /:id et DELETE /:id n'ont qu'une authentification : aucun contrôle que la réservation appartient à req.utilisateur (ou rôle admin), donc tout compte peut lire, modifier ou supprimer les réservations des autres (IDOR).
- **Extrait** : `db.run("DELETE FROM reservations WHERE id = ?", [req.params.id], function (err) {`
- **Correction** : Ajouter la condition `AND utilisateur_id = ?` avec req.utilisateur.id (ou vérifier le rôle admin) dans les requêtes SELECT, UPDATE et DELETE, et répondre 403/404 sinon.

### F024 · majeure · `src/routes/salles.js:8`

- **Règle** : LEARNED-11
- **Problème** : La route GET / renvoie publiquement, sans middleware d'authentification, toutes les lignes de `reservations` (SELECT *) rattachées à chaque salle, ce qui expose les données de réservation des utilisateurs.
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Correction** : Appliquer le middleware d'authentification de src/middleware/authentification.js au routeur ou à la route, et ne sélectionner que les colonnes nécessaires dans la requête sur `reservations`.

### F025 · majeure · `src/server.js:41`

- **Règle** : SEC-12
- **Problème** : Le middleware d'erreur final renvoie err.message et err.stack au client, divulguant chemins, structure du code et détails internes.
- **Extrait** : `res.status(500).json({ erreur: err.message, pile: err.stack });`
- **Correction** : Journaliser l'erreur côté serveur et renvoyer au client un message générique sans le champ pile.

### F026 · majeure · `src/utils/mail.js:20`

- **Règle** : LEARNED-13
- **Problème** : `bienvenue` (`src/utils/mail.js:20`) journalise l'objet utilisateur complet. Cet objet contient le mot de passe en clair transmis depuis `/register`, ainsi que l'e-mail et l'association, qui se retrouvent dans les logs à chaque inscription.
- **Extrait** : `console.log("Nouveau compte :", JSON.stringify(utilisateur));`
- **Correction** : Supprimer ce `console.log`, ou ne journaliser que l'`id` au travers d'un logger à niveaux désactivé en production.

### F027 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F028 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : `FROM node:latest` (`Dockerfile:1`) n'est pas figée. L'image est donc non reproductible, exposée à des changements silencieux, et lourde, car basée sur une Debian complète.
- **Extrait** : `FROM node:latest`
- **Correction** : Figer une image légère et versionnée, par exemple `FROM node:20.11-alpine` (idéalement épinglée par digest).

### F029 · mineure · `Dockerfile:8`

- **Règle** : LEARNED-64
- **Problème** : Le conteneur démarre avec `npm run dev` (`Dockerfile:8`). L'outillage de développement (nodemon et ses watchers) tourne donc en production, ce qui élargit la surface d'attaque et consomme du CPU et de la mémoire pour rien.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Remplacer par `CMD ["node", "src/server.js"]` (ou `npm start` avec un script de production).

### F030 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F031 · mineure · `src/routes/auth.js:15`

- **Règle** : SEC-08
- **Problème** : Les champs de `req.body` ne sont validés ni en type ni en longueur, ni dans `/register` (`auth.js:15`, exception si `motDePasse` manque) ni dans `POST /reservations` (`reservations.js:20`, date invalide qui passe le contrôle des 72 h, `fin` antérieure à `debut` acceptée).
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Autres emplacements** : `src/routes/reservations.js:20`
- **Correction** : Ajouter une validation par schéma (zod ou joi) sur ces routes : types, longueurs maximales, dates ISO strictes, `fin > debut`, et renvoyer 400 en cas d'échec.

### F032 · mineure · `src/routes/auth.js:27`

- **Règle** : LEARNED-14
- **Problème** : Les routes /login, /register et /mot-de-passe-oublie n'ont aucune limitation de débit, d'où un risque de brute force et de spam d'e-mails.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : Appliquer un middleware express-rate-limit (ou verrouillage après N échecs) sur ces trois routes.

### F033 · mineure · `src/routes/auth.js:34`

- **Règle** : LEARNED-37
- **Problème** : Les messages d'erreur distincts de /login permettent d'énumérer les comptes existants par e-mail.
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Renvoyer un message unique du type « Identifiants invalides » et supprimer la requête secondaire.

### F034 · mineure · `src/routes/auth.js:38`

- **Règle** : LEARNED-24
- **Problème** : Le JWT est signé sans option `expiresIn`, donc il n'expire jamais et ne peut être révoqué que en changeant SECRET.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : Ajouter { expiresIn: "1h" } (avec jeton de rafraîchissement si besoin) dans jwt.sign.

### F035 · mineure · `src/routes/auth.js:45`

- **Règle** : LEARNED-76
- **Problème** : Le jeton de réinitialisation n'est ni enregistré ni vérifié, et l'e-mail est envoyé à n'importe quelle adresse sans contrôle d'existence du compte, d'où un envoi de mails arbitraires et un flux inopérant.
- **Extrait** : `mail.reinitialisation(req.body.email, jeton);`
- **Correction** : Chercher le compte par email, stocker le jeton haché avec expiration, n'envoyer le mail que si le compte existe et ajouter une route de vérification.

### F036 · mineure · `src/routes/export.js:21`

- **Règle** : LEARNED-58
- **Problème** : Les champs saisis par les utilisateurs comme `l.motif` sont écrits dans le CSV sans guillemets ni neutralisation des préfixes = + - @, d'où une injection de formule à l'ouverture dans Excel et un CSV cassé par les `;` ou sauts de ligne.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Échapper chaque cellule (guillemets doublés, entourée de guillemets) et préfixer d'une apostrophe les valeurs commençant par = + - @ avant le `join`.

### F037 · mineure · `src/server.js:23`

- **Règle** : SEC-08
- **Problème** : La limite de corps à 50 Mo sur `bodyParser.json` et `urlencoded` (`src/server.js:23`) permet de faire analyser et garder en mémoire des charges énormes, alors que l'API n'attend que de petits JSON.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : Revenir à la limite par défaut ou la réduire explicitement (`{ limit: "100kb" }`) sur les deux parseurs.

### F038 · mineure · `src/server.js:36`

- **Règle** : OTHER
- **Problème** : La route publique /api/sante expose la version de l'application et de Node, ce qui aide un attaquant à cibler des vulnérabilités connues.
- **Extrait** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version });`
- **Correction** : Ne renvoyer que { statut: "ok" } sur /api/sante.

<details><summary>5 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Piste valide, conservée sous SEC-17 en mineure (tag latest).
- `src/server.js:21` (cors-wildcard) : Piste retenue comme vrai problème (SEC-11), pas écartée.
- `src/routes/export.js:4` (command-exec) : Simple import de `exec` ; le vrai problème est l'appel ligne 24, déjà signalé.
- `src/routes/export.js:24` (command-exec) : Retenu comme constat SEC-05 (injection de commande via `nom`).
- `src/routes/salles.js:14` (SEC-04) : `salle.id` provient de la base (colonne id de SELECT * FROM salles), pas d'une entrée utilisateur : pas de déclencheur contrôlé par l'attaquant ; seul le style non paramétré est à corriger.

</details>

## Green IT

### F039 · majeure · `src/jobs/rappels.js:7`

- **Règle** : GREEN-13
- **Problème** : verifier() charge toute la table reservations (SELECT * sans WHERE) à chaque exécution, et le filtrage sur debut et rappel_envoye est fait en JS ensuite.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, resas) {`
- **Correction** : Ajouter un WHERE rappel_envoye = 0 AND debut BETWEEN ? AND ? et ne sélectionner que les colonnes nécessaires.

### F040 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13
- **Problème** : Dans verifier(), une requête SELECT utilisateurs est exécutée pour chaque réservation (N+1), alors que seul l'email est utilisé, et ce toutes les 10 s.
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Correction** : Ne sélectionner que les réservations à rappeler et récupérer l'email par une jointure (JOIN utilisateurs) en une seule requête, sans SELECT *.

### F041 · majeure · `src/routes/salles.js:14`

- **Règle** : GREEN-13
- **Problème** : La route GET / exécute une requête SQL sur reservations pour chaque salle dans salles.forEach (N+1), alors qu'une seule requête suffirait.
- **Extrait** : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {`
- **Correction** : Remplacer la boucle par une seule requête `SELECT ... FROM reservations WHERE salle_id IN (...)` (ou un JOIN) puis regrouper les réservations par salle_id en mémoire.

### F042 · mineure · `Dockerfile:5`

- **Règle** : GREEN-07
- **Problème** : `npm install` installe aussi les devDependencies dans l'image de production, ce qui alourdit l'image et son transfert.
- **Extrait** : `RUN npm install`
- **Correction** : Remplacer par `RUN npm ci --omit=dev` et lancer l'application avec `npm start`.

### F043 · mineure · `package.json:22`

- **Règle** : OTHER
- **Problème** : `nodemon`, outil réservé au développement, est déclaré dans `dependencies` (`package.json:22`). Il est donc installé en production avec toute sa chaîne de dépendances.
- **Extrait** : `"nodemon": "2.0.2"`
- **Correction** : Déplacer `nodemon` dans `devDependencies` et installer en production avec `npm ci --omit=dev`.

### F044 · mineure · `package.json:23`

- **Règle** : SEC-16
- **Problème** : La dépendance `request` (`package.json:23`), dépréciée et au lourd arbre de sous-dépendances, n'est importée nulle part dans `src/`, mais elle est installée à chaque build.
- **Extrait** : `"request": "2.88.0"`
- **Correction** : Supprimer `request` du `package.json` (et du lockfile une fois celui-ci ajouté).

### F045 · mineure · `src/db.js:27`

- **Règle** : LEARNED-38
- **Problème** : La table reservations a des colonnes salle_id, utilisateur_id et debut (filtre/tri temporel) sans aucun CREATE INDEX, ce qui impose un parcours complet de la table à chaque requête.
- **Extrait** : `db.run(ˋCREATE TABLE IF NOT EXISTS reservations (`
- **Correction** : Ajouter après la création de la table des `CREATE INDEX IF NOT EXISTS` sur reservations(salle_id), reservations(utilisateur_id) et reservations(debut) dans initialiser().

### F046 · mineure · `src/jobs/rappels.js:1`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque lourde `moment` est importée dans `src/jobs/rappels.js:1` et `src/routes/reservations.js:2` seulement pour analyser des dates et calculer des écarts en heures.
- **Extrait** : `const moment = require("moment");`
- **Autres emplacements** : `src/routes/reservations.js:2`
- **Correction** : Remplacer par `Date` natif (`(new Date(fin) - new Date(debut)) / 36e5`, `toISOString()`) et retirer `moment` du manifeste, ce qui supprime aussi la version vulnérable.

### F047 · mineure · `src/jobs/rappels.js:23`

- **Règle** : GREEN-12
- **Problème** : demarrer() lance verifier() toutes les 10 s, ce qui rescanne toute la table reservations alors qu'un rappel à la veille n'a besoin que d'une vérification peu fréquente.
- **Extrait** : `setInterval(verifier, 10 * 1000);`
- **Correction** : Espacer l'intervalle (par exemple toutes les 15 à 60 minutes) ou utiliser un planificateur cron.

### F048 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-15
- **Problème** : La route /archive charge toutes les lignes de la table reservations en mémoire d'un coup (SELECT * sans LIMIT ni pagination), ce qui coûte de plus en plus de mémoire et de CPU quand la table grossit.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Correction** : Lire la table par lots (LIMIT/OFFSET ou db.each) en sélectionnant uniquement les colonnes exportées, et écrire le CSV en flux.

### F049 · mineure · `src/routes/export.js:21`

- **Règle** : GREEN-14
- **Problème** : La concaténation répétée de la chaîne csv dans la boucle sur toutes les réservations recrée une chaîne de plus en plus grande et alourdit mémoire et CPU.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Accumuler les lignes dans un tableau puis faire un seul join, ou écrire chaque ligne dans un flux d'écriture.

### F050 · mineure · `src/routes/export.js:23`

- **Règle** : LEARNED-77
- **Problème** : Le CSV et le zip sont régénérés à chaque appel de /archive, écrits sur le disque via writeFileSync (bloquant) et jamais supprimés, donc ils s'accumulent dans exports/.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Générer le CSV en flux directement dans la réponse (ou réutiliser/supprimer les fichiers produits après envoi) au lieu de les stocker sur disque.

### F051 · mineure · `src/routes/export.js:33`

- **Règle** : OTHER
- **Problème** : La route /fichier lit tout le fichier en mémoire de façon synchrone (bloquant la boucle d'événements) avant de l'envoyer avec res.send, sans flux ni en-têtes de cache.
- **Extrait** : `const contenu = fs.readFileSync(fichier);`
- **Correction** : Utiliser res.sendFile ou fs.createReadStream(fichier).pipe(res) pour streamer le fichier sans le charger entièrement.

### F052 · mineure · `src/routes/salles.js:9`

- **Règle** : GREEN-15
- **Problème** : La route GET / renvoie toutes les salles avec toutes leurs réservations sans pagination ni LIMIT, la réponse grossit avec l'historique.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : Ajouter des paramètres page/limit (LIMIT/OFFSET) sur la liste des salles et ne renvoyer que les réservations à venir ou paginées.

### F053 · mineure · `src/routes/salles.js:17`

- **Règle** : LEARNED-61
- **Problème** : lodash n'est importé que pour un tri sur le résultat d'une requête SQL (_.sortBy), ce qui peut se faire en base.
- **Extrait** : `res.json(_.sortBy(salles, "nom"));`
- **Correction** : Ajouter `ORDER BY nom` à la requête sur salles et supprimer l'import de lodash (ligne 2).

### F054 · mineure · `src/routes/salles.js:25`

- **Règle** : LEARNED-60
- **Problème** : La recherche utilise un LIKE à joker initial construit depuis q, ce qui force un parcours complet de la table salles sans LIMIT à chaque appel.
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {`
- **Correction** : Utiliser une recherche par préfixe (`LIKE ?` avec `q + '%'`) ou un index plein texte FTS, avec un LIMIT.

### F055 · mineure · `src/server.js:4`

- **Règle** : GREEN-06
- **Problème** : `body-parser` est déclaré et importé séparément alors qu'Express 4.16 fournit déjà `express.json()` et `express.urlencoded()`. C'est une dépendance en double dans le manifeste et l'image.
- **Extrait** : `const bodyParser = require("body-parser");`
- **Correction** : Remplacer par `app.use(express.json())` et `app.use(express.urlencoded(...))`, puis retirer body-parser de package.json.

### F056 · mineure · `src/server.js:21`

- **Règle** : GREEN-16
- **Problème** : Aucun middleware de compression (gzip/brotli) n'est déclaré dans l'application Express, donc les réponses JSON (liste des salles avec leurs réservations) sont envoyées non compressées.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : Ajouter le middleware `compression()` avant les routes (`app.use(compression())`) pour réduire le volume transféré.

### F057 · mineure · `src/server.js:22`

- **Règle** : OTHER
- **Problème** : Le logger morgan en format "dev" écrit une ligne console à chaque requête, y compris sur /api/sante, ce qui coûte des E/S inutiles en production.
- **Extrait** : `app.use(morgan("dev"));`
- **Correction** : Désactiver morgan ou le limiter aux erreurs en production (`skip` sur les statuts < 400 quand `NODE_ENV === "production"`).

### F058 · mineure · `src/utils/mail.js:26`

- **Règle** : OTHER
- **Problème** : La fonction confirmation relit de façon synchrone le même gabarit confirmation.html sur le disque à chaque envoi, ce qui bloque la boucle d'événements et refait des E/S inutiles.
- **Extrait** : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");`
- **Correction** : Lire le gabarit une seule fois au niveau du module (const modele = fs.readFileSync(...) en haut du fichier) et le réutiliser dans confirmation.

<details><summary>14 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:17` (heavy-dependency) : lodash est utilisé côté serveur uniquement, et le nombre d'usages réels n'est pas vérifiable depuis package.json seul ; pas de constat sans preuve.
- `package.json:18` (heavy-dependency) : moment est une dépendance serveur (API Node), pas envoyée au navigateur, et son usage réel n'est pas visible dans ce fichier.
- `package.json:23` (heavy-dependency) : request est une dépendance serveur dont l'usage réel n'est pas visible ici ; l'obsolescence relève de la sécurité/maintenance, pas du Green IT.
- `src/routes/auth.js:29` (select-star) : Piste retenue comme constat mineur GREEN-13 (SELECT * sur une seule ligne, peu de colonnes). Les défauts d'injection SQL et de hachage MD5 relèvent de la sécurité, hors axe Green IT.
- `src/routes/export.js:16` (select-star) : Le SELECT * est bien un problème réel, mais il est regroupé avec l'absence de pagination (GREEN-15) pour ne produire qu'un seul constat.
- `src/routes/reservations.js:12` (select-star) : La route GET /:id renvoie l'objet réservation complet au client. Le dépôt ne montre aucun script client qui lirait seulement une partie des colonnes, donc `SELECT *` n'est pas un vrai problème ici.
- `src/routes/reservations.js:37` (select-star) : Le PUT a besoin de toute la ligne, car il la fusionne avec `req.body` puis la renvoie. `SELECT *` est donc justifié.
- `src/routes/reservations.js:2` (full-lib-import) : Cette piste est retenue comme GREEN-05 (mineure) : `moment` est une dépendance serveur, pas envoyée au navigateur.
- `src/routes/salles.js:9` (select-star) : SELECT * sur salles : peu de colonnes probables, gain marginal ; le vrai problème (absence de pagination) est signalé à part.
- `src/routes/salles.js:14` (select-star) : SELECT * sur reservations déjà couvert par le constat N+1 (même problème).
- `src/routes/salles.js:25` (select-star) : SELECT * déjà couvert par le constat LIKE '%...%' sur la même ligne (même problème).
- `src/routes/salles.js:32` (select-star) : Requête paramétrée sur clé primaire, un seul enregistrement : correct.
- `src/routes/salles.js:2` (full-lib-import) : Import complet de lodash côté serveur, usage unique : traité via LEARNED-61 (un seul constat pour le même problème).
- `src/templates/confirmation.html:10` (GREEN-03) : Le logo est dans l'en-tête de l'e-mail, en haut de page, au-dessus de la ligne de flottaison : le lazy-loading n'y est pas requis. L'attribut width est présent. Le poids et le format ne sont pas signalés, car un scanner s'en charge.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 29 pistes soumises aux appels LLM, qui les confirment ou les écartent (22 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 13 regroupements par cause racine, 5 sévérités recalibrées sur le barème, 1 constats écartés car exclus par le barème.
- Coût LLM : 2.27 $, durée : 180 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 4 faux positifs retirés, 3 constats changés d'axe, 3 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>4 constats retirés par la relecture</summary>

- `src/routes/salles.js:14` (LEARNED-28) Le callback imbriqué ignore `err2` : en cas d'erreur de base, `restantes` est tout de même décrémenté, et une exception levée dans ce callback asynchrone (hors middleware Express) peut faire tomber le processus ; la réponse peut aussi être envoyée avec des réservations manquantes. — **raison** : Dans salles.js:14-17, le callback n'utilise que `resas || []`, un décrément et res.json. Aucune instruction ne peut lever d'exception, donc pas de crash du processus. err2 est ignoré, mais il s'agit d'une erreur avalée sans impact de sécurité (au pire une liste incomplète). Par ailleurs salle.id est un entier autoincrémenté, donc pas d'injection. Ce n'est pas un constat sécurité, et certainement pas majeur.
- `src/routes/auth.js:33` (LEARNED-28) L'erreur `err2` de cette requête est ignorée : en cas d'échec la réponse 401 est quand même envoyée avec un message trompeur. — **raison** : auth.js:33 : ignorer err2 ne change que le texte du message 401, sans contournement ni fuite supplémentaire. C'est une erreur avalée sans impact de sécurité (la vraie faille, l'énumération, est déjà couverte par `src/routes/auth.js:34`).
- `src/utils/mail.js:27` (OTHER) Dans confirmation, idReservation est injecté sans échappement HTML dans le gabarit d'e-mail ; si cette valeur n'est pas strictement numérique en amont, du HTML peut être injecté dans le message. — **raison** : mail.js:27 : idReservation vient exclusivement de `this.lastID` (reservations.js:30), un entier généré par SQLite. Aucune donnée contrôlée par l'attaquant n'atteint le gabarit, donc aucune injection HTML possible.
- `src/server.js:21` (SEC-11) Le middleware cors est configuré avec origin "*" et credentials: true sur une API qui utilise cookies et jetons, ce qui autorise n'importe quelle origine à interagir avec l'API. — **raison** : Avec origin "*", le paquet cors renvoie littéralement `Access-Control-Allow-Origin: *`, que les navigateurs refusent pour les requêtes avec credentials. De plus, l'authentification passe par un en-tête Bearer qu'une origine tierce ne peut pas obtenir, et le seul cookie (prefs) ne porte aucune identité. Aucune lecture inter-origines de données authentifiées n'est possible : c'est un durcissement mineur, pas une majeure.

</details>

<details><summary>1 constats écartés par la consolidation (exclus par le barème)</summary>

- `src/server.js:28` (GREEN-16) Le dossier exports est servi sans option de cache (`maxAge`) et avec serveIndex qui régénère un listing du répertoire à chaque requête. — **raison** : Les middlewares statiques envoient ETag/Last-Modified par défaut, donc l'absence de `maxAge` n'est pas un gaspillage. Le reste (serveIndex sur exports) est un corollaire de C028, qui a la même correction : retirer le service public et le listage.

</details>
