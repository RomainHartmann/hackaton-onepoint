# Rapport d'audit : `audit-02-api-node`

> **Note globale : C** (52/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 78/100 | 0 | 4 | 2 | 6 |
| Sécurité | 0/100 | 7 | 9 | 20 | 36 |
| Green IT | 78/100 | 0 | 1 | 17 | 18 |
| **Total** | **52/100** | 7 | 14 | 39 | **60** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : HTML, JavaScript · Express · SQLite
- **Protections déjà en place** : cors, jsonwebtoken
- **Conventions déclarées** : `.env.example`, `.gitignore`, `Dockerfile`
- **Langue du site** : non déclarée ; README : pédagogique / démo, ne pas déployer
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Nodejs Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [OWASP Cheat Sheet NPM Security](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [OWASP Cheat Sheet Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [OWASP Cheat Sheet SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F007 | Sécurité | critique | `.env` | Les secrets de production (JWT_SECRET, SMTP_PASSWORD) sont commités dans `.env`, que le `.gitignore` n'exclut pas. Ils sont aussi recopiés en dur comme valeurs de repli dans `src/utils/mail.js:10` (mot de passe SMTP) et `src/routes/auth.js:8` (secret JWT). Toute personne qui lit le dépôt peut donc forger des jetons admin et utiliser le relais SMTP de la mairie. |
| 2 | F008 | Sécurité | critique | `src/middleware/authentification.js:8` | La fonction authentifier utilise jwt.decode, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut forger un jeton avec `role: "admin"` et franchir authentifier puis exigerAdmin (ligne 16), ce qui lève le prérequis d'authentification de toutes les routes protégées par ce middleware. |
| 3 | F009 | Sécurité | critique | `src/routes/auth.js:29` | Une entrée utilisateur est concaténée directement dans le SQL : `req.body.email` dans `POST /login` (`src/routes/auth.js:29`) et `req.query.q` dans `GET /recherche` (`src/routes/salles.js:25`). Un visiteur anonyme peut ainsi contourner l'authentification ou lire toute la base par `UNION SELECT`. |
| 4 | F010 | Sécurité | critique | `src/routes/export.js:24` | Le paramètre `req.query.nom` (l.15) est concaténé sans aucun filtrage dans la commande shell passée à `exec`, donc une requête GET /archive?nom=x;commande exécute une commande arbitraire sur le serveur, avec pour seul rempart le middleware `authentifier, exigerAdmin` (non vérifiable depuis ce fichier). |
| 5 | F011 | Sécurité | critique | `src/routes/export.js:32` | Dans la route /fichier, `req.query.nom` est joint à `DOSSIER` sans normalisation ni contrôle, donc `?nom=../.env` ou `?nom=../src/db.js` renvoie n'importe quel fichier lisible par le processus ; la même variable non contrôlée permet aussi d'écrire un `.csv` hors du dossier via `fs.writeFileSync` l.23. |
| 6 | F012 | Sécurité | critique | `src/server.js:28` | Le dossier `exports/` est servi en statique avec listage des répertoires (`serveIndex`) sans aucun middleware d'authentification, donc tout visiteur anonyme peut lister puis télécharger les fichiers d'export générés via `/exports/`. |
| 7 | F013 | Sécurité | critique | `src/utils/preferences.js:8` | La fonction `lire` passe le cookie `prefs`, entièrement contrôlé par le client et non signé, à `serialize.unserialize` de `node-serialize`, qui évalue les fonctions sérialisées (`_$$ND_FUNC$$_` avec IIFE, CVE-2017-5941) : un simple cookie forgé suffit à exécuter du code arbitraire sur le serveur, sans authentification. |
| 8 | F001 | Accessibilité | majeure | `src/templates/confirmation.html:2` | `<html>` sans attribut `lang`. |
| 9 | F002 | Accessibilité | majeure | `src/templates/confirmation.html:10` | Image sans attribut `alt`. |
| 10 | F003 | Accessibilité | majeure | `src/templates/confirmation.html:18` | Le statut de la demande n'est indiqué que par un carré orange vide, sans valeur textuelle (le texte « Statut de la demande » ne donne pas le statut lui-même). |

_11 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · majeure · `src/templates/confirmation.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F002 · majeure · `src/templates/confirmation.html:10`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F003 · majeure · `src/templates/confirmation.html:18`

- **Règle** : A11Y-13 · **Référence** : WCAG 1.4.1 / RGAA 3.1
- **Problème** : Le statut de la demande n'est indiqué que par un carré orange vide, sans valeur textuelle (le texte « Statut de la demande » ne donne pas le statut lui-même).
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : Ajouter le libellé du statut en texte à côté du carré (par ex. « Statut : en attente ») au lieu de s'appuyer sur la couleur.

### F004 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le texte du pied de message en #bbbbbb sur fond blanc a un contraste d'environ 1,9:1, très inférieur à 4,5:1, et il est en 10px.
- **Extrait** : `color:#bbbbbb;font-size:10px;`
- **Correction** : Utiliser une couleur plus foncée (par ex. #595959 ou plus) et une taille d'au moins 12px pour ce pied de message.

### F005 · mineure · `src/templates/confirmation.html:4`

- **Règle** : LEARNED-98 · **Référence** : WCAG 2.2 – 2.4.2 Titre de page (A) ; RGAA 4.1 critère 8.5
- **Problème** : Le <head> de l'e-mail de confirmation (envoyé par utils/mail.js) ne contient pas de <title>. Quand le message HTML est ouvert dans un webmail ou un navigateur, aucun titre ne décrit le document.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter dans <head> : <title>Réservation n°{{numero}} enregistrée – Mairie de Villebrune</title>

### F006 · mineure · `src/templates/confirmation.html:15`

- **Règle** : LEARNED-16 · **Référence** : WCAG 1.3.1 / RGAA 9.1
- **Problème** : Le titre principal « Réservation n°{{numero}} » est un <p> stylé en gras et grande taille au lieu d'un titre sémantique.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : Remplacer ce <p> par un <h1> conservant le même style en ligne.


## Sécurité

### F007 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Les secrets de production (JWT_SECRET, SMTP_PASSWORD) sont commités dans `.env`, que le `.gitignore` n'exclut pas. Ils sont aussi recopiés en dur comme valeurs de repli dans `src/utils/mail.js:10` (mot de passe SMTP) et `src/routes/auth.js:8` (secret JWT). Toute personne qui lit le dépôt peut donc forger des jetons admin et utiliser le relais SMTP de la mairie.
- **Autres emplacements** : `.env:3`, `.env:6`, `src/utils/mail.js:10`, `src/routes/auth.js:8`, `.gitignore:1`
- **Correction** : Révoquer et régénérer le secret JWT et le mot de passe SMTP. Retirer `.env` de l'index et purger l'historique (git filter-repo). Ajouter `.env*` (sauf `.env.example`), `*.pem`, `*.key` et `exports/` au `.gitignore`. Supprimer les valeurs de repli en dur et faire échouer le démarrage si les variables d'environnement manquent.

### F008 · critique · `src/middleware/authentification.js:8`

- **Règle** : SEC-13 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet REST Security (JWT)
- **Problème** : La fonction authentifier utilise jwt.decode, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut forger un jeton avec `role: "admin"` et franchir authentifier puis exigerAdmin (ligne 16), ce qui lève le prérequis d'authentification de toutes les routes protégées par ce middleware.
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : Remplacer jwt.decode par jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] }) dans un try/catch renvoyant 401, afin de vérifier la signature et l'expiration avant d'affecter req.utilisateur.

### F009 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet SQL Injection Prevention
- **Problème** : Une entrée utilisateur est concaténée directement dans le SQL : `req.body.email` dans `POST /login` (`src/routes/auth.js:29`) et `req.query.q` dans `GET /recherche` (`src/routes/salles.js:25`). Un visiteur anonyme peut ainsi contourner l'authentification ou lire toute la base par `UNION SELECT`.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Autres emplacements** : `src/routes/salles.js:25`
- **Correction** : Utiliser des requêtes paramétrées (`WHERE email = ?`, `LIKE ?` avec `'%' + q + '%'` en paramètre) partout. Vérifier le mot de passe côté application après avoir récupéré le compte par e-mail.

### F010 · critique · `src/routes/export.js:24`

- **Règle** : SEC-05 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Nodejs Security (child_process.exec)
- **Problème** : Le paramètre `req.query.nom` (l.15) est concaténé sans aucun filtrage dans la commande shell passée à `exec`, donc une requête GET /archive?nom=x;commande exécute une commande arbitraire sur le serveur, avec pour seul rempart le middleware `authentifier, exigerAdmin` (non vérifiable depuis ce fichier).
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Valider `nom` par une liste blanche stricte (ex. `/^[a-zA-Z0-9_-]{1,64}$/`) et remplacer `exec` par `execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER })` ou par une bibliothèque d'archivage sans shell.

### F011 · critique · `src/routes/export.js:32`

- **Règle** : SEC-09 · **Référence** : OWASP A01:2025 Broken Access Control (path traversal) / OWASP Cheat Sheet Input Validation
- **Problème** : Dans la route /fichier, `req.query.nom` est joint à `DOSSIER` sans normalisation ni contrôle, donc `?nom=../.env` ou `?nom=../src/db.js` renvoie n'importe quel fichier lisible par le processus ; la même variable non contrôlée permet aussi d'écrire un `.csv` hors du dossier via `fs.writeFileSync` l.23.
- **Extrait** : `const fichier = path.join(DOSSIER, req.query.nom);`
- **Correction** : Réduire le nom à `path.basename(req.query.nom)`, exiger une chaîne conforme à une liste blanche et vérifier que `path.resolve(DOSSIER, nom)` commence bien par `DOSSIER + path.sep` avant toute lecture ou écriture.

### F012 · critique · `src/server.js:28`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : Le dossier `exports/` est servi en statique avec listage des répertoires (`serveIndex`) sans aucun middleware d'authentification, donc tout visiteur anonyme peut lister puis télécharger les fichiers d'export générés via `/exports/`.
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Supprimer `serveIndex` et `express.static` sur `/exports`, et servir chaque export par une route authentifiée qui vérifie le rôle et envoie le fichier depuis un dossier hors de toute racine publique.

### F013 · critique · `src/utils/preferences.js:8`

- **Règle** : SEC-07 · **Référence** : OWASP A08:2025 Software or Data Integrity Failures / OWASP Cheat Sheet Nodejs Security (ne pas désérialiser ni évaluer une entrée utilisateur)
- **Problème** : La fonction `lire` passe le cookie `prefs`, entièrement contrôlé par le client et non signé, à `serialize.unserialize` de `node-serialize`, qui évalue les fonctions sérialisées (`_$$ND_FUNC$$_` avec IIFE, CVE-2017-5941) : un simple cookie forgé suffit à exécuter du code arbitraire sur le serveur, sans authentification.
- **Extrait** : `req.preferences = serialize.unserialize(brut);`
- **Correction** : Supprimer `node-serialize` et lire le cookie avec `JSON.parse` dans un try/catch, en ne conservant que `langue` et `vue` validées par liste blanche (et écrire avec `JSON.stringify` dans `ecrire`).

### F014 · majeure · `Dockerfile:4`

- **Règle** : SEC-02 · **Référence** : OWASP Cheat Sheet Docker Security / OWASP Cheat Sheet Secrets Management
- **Problème** : Dans le Dockerfile, `COPY . .` sans `.dockerignore` embarque dans une couche de l'image le fichier `.env` et ses secrets, ainsi que `.git/` et `exports/`. L'image s'en trouve aussi alourdie, et le cache de build est invalidé à chaque modification.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un `.dockerignore` qui exclut `.env*`, `.git`, `node_modules`, `exports/` et `data/`. Copier d'abord `package*.json`, installer les dépendances, puis copier seulement `src/`.

### F015 · majeure · `package.json:17`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 11 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `lodash` (6 avis, dont Prototype Pollution in lodash, GHSA-jf85-cpcp-j695, critical); `morgan` (4 avis, dont Code Injection in morgan, GHSA-gwg9-rgvj-4h5j, critical); `node-serialize` (1 avis, dont Code Execution through IIFE in node-serialize, GHSA-q4v7-4rhw-9hqm, critical); `nodemailer` (23 avis, dont Command injection in nodemailer, GHSA-48ww-j4fc-435p, critical); `nodemon` (3 avis, dont cross-spawn: Command injection on Windows when spawning batch files, GHSA-ghv9-86vm-4v8m, critical); `request` (8 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `sqlite3` (31 avis, dont node-tar: Decompression/parse DoS via unlimited input, GHSA-23hp-3jrh-7fpw, critical); `body-parser` (5 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `express` (9 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `jsonwebtoken` (3 avis, dont jsonwebtoken unrestricted key type could lead to legacy keys usage , GHSA-8cf7-32gw-wr33, high); `moment` (2 avis, dont Path Traversal: 'dir/../../filename' in moment.locale, GHSA-8hfj-j24r-96c4, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"lodash": "4.17.11",`
- **Autres emplacements** : `package.json:19`, `package.json:20`, `package.json:21`, `package.json:22`, `package.json:23`, `package.json:25`, `package.json:12`, `package.json:15`, `package.json:16`, `package.json:18`
- **Correction** : Mettre à jour : lodash@4.18.1, morgan@1.12.1, nodemailer@10.6.3, nodemon@2.0.22, sqlite3@4.2.0, sqlite3@4.2.0, express@4.22.3, express@4.22.3, jsonwebtoken@9.0.3, moment@2.31.0.

### F016 · majeure · `src/jobs/rappels.js:12`

- **Règle** : LEARNED-75 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet Input Validation
- **Problème** : Des dates saisies par l'utilisateur sont passées à `moment()` sans format strict ni limite de longueur, dans `src/routes/reservations.js:20` puis dans `src/jobs/rappels.js:12`, qui les rejoue toutes les 10 s. Avec la version vulnérable de moment déclarée dans package.json, une seule date très longue enregistrée provoque un ReDoS persistant qui bloque la boucle d'événements.
- **Extrait** : `const heures = moment(resa.debut).diff(moment(), "hours");`
- **Autres emplacements** : `src/routes/reservations.js:20`
- **Correction** : Mettre à jour moment (≥ 2.29.4) ou le remplacer par `Date` natif. Valider les dates avec un format ISO strict et une longueur maximale avant l'insertion.

### F017 · majeure · `src/routes/auth.js:11`

- **Règle** : SEC-14 · **Référence** : OWASP A04:2025 Cryptographic Failures / OWASP Cheat Sheet Password Storage
- **Problème** : La fonction `hacher` stocke les mots de passe en MD5 sans sel, ce qui les rend cassables en masse (tables arc-en-ciel, GPU) dès que la table `utilisateurs` fuit, par exemple via l'injection SQL de la ligne 29.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : Remplacer `hacher` par un algorithme lent et salé (argon2id ou bcrypt avec `compare`) et re-hacher les mots de passe existants à la prochaine connexion.

### F018 · majeure · `src/routes/reservations.js:12`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : Les routes GET, PUT et DELETE `/:id` de `src/routes/reservations.js` ne comparent jamais `resa.utilisateur_id` à `req.utilisateur.id`. Tout compte authentifié peut donc lire, modifier (avec mass assignment de statut, tarif et utilisateur_id) ou supprimer les réservations des autres (IDOR).
- **Extrait** : `db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {`
- **Autres emplacements** : `src/routes/reservations.js:40`, `src/routes/reservations.js:53`
- **Correction** : Ajouter `AND utilisateur_id = ?` aux requêtes, sauf pour un admin, et renvoyer 404 sinon. Sur le PUT, n'accepter qu'une liste blanche de champs modifiables au lieu de `Object.assign(resa, req.body)`.

### F019 · majeure · `src/routes/reservations.js:26`

- **Règle** : LEARNED-23 · **Référence** : OWASP Cheat Sheet REST Security / OWASP A04:2025 Insecure Design
- **Problème** : La route POST / insère la réservation sans vérifier le chevauchement de créneau ni de quota par utilisateur : un seul compte peut réserver toutes les salles sur tous les créneaux en boucle et déclencher un mail.confirmation à chaque appel.
- **Extrait** : `"INSERT INTO reservations (salle_id, utilisateur_id, debut, fin, motif) VALUES (?, ?, ?, ?, ?)",`
- **Correction** : Vérifier avant l'INSERT l'absence de réservation chevauchante pour salle_id (requête ou contrainte), et appliquer un quota par req.utilisateur.id ou un rate limiting sur la route.

### F020 · majeure · `src/routes/salles.js:8`

- **Règle** : LEARNED-11 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet REST Security (Access Control)
- **Problème** : La route GET / renvoie pour chaque salle toutes les colonnes de la table `reservations` (`SELECT *` ligne 14) alors qu'aucun middleware d'authentification n'est appliqué au routeur ni à la route dans ce fichier, ce qui expose les réservations de tous les utilisateurs à un visiteur anonyme.
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Correction** : Appliquer le middleware d'authentification à cette route ou ne renvoyer que les colonnes non nominatives nécessaires à l'affichage des disponibilités (dates et créneaux) au lieu de `SELECT *`.

### F021 · majeure · `src/server.js:41`

- **Règle** : SEC-12 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Nodejs Security (error handling)
- **Problème** : Le middleware d'erreur final (`src/server.js:41`) renvoie `err.message` et `err.stack` au client. Il révèle ainsi la structure interne, et sur `/register` l'erreur `UNIQUE constraint failed` permet d'énumérer les comptes.
- **Extrait** : `res.status(500).json({ erreur: err.message, pile: err.stack });`
- **Autres emplacements** : `src/routes/auth.js:20`
- **Correction** : Renvoyer au client un message générique (500, ou 409 neutre pour l'inscription), journaliser le détail côté serveur seulement, et ne jamais exposer la pile.

### F022 · majeure · `src/utils/mail.js:20`

- **Règle** : LEARNED-13 · **Référence** : OWASP A09:2025 Security Logging and Alerting Failures
- **Problème** : `/register` transmet le mot de passe en clair à `mail.bienvenue` (`src/routes/auth.js:21`). Cette fonction journalise ensuite tout l'objet utilisateur (`src/utils/mail.js:20`), donc mot de passe, e-mail et téléphone se retrouvent dans les logs à chaque inscription.
- **Extrait** : `console.log("Nouveau compte :", JSON.stringify(utilisateur));`
- **Autres emplacements** : `src/routes/auth.js:21`
- **Correction** : Ne passer à `bienvenue()` que l'id, l'e-mail et l'association, et supprimer le `console.log` (ou ne journaliser que l'id via un logger structuré).

### F023 · mineure · `.env.example:3`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Secrets Management / OWASP A04:2025 Cryptographic Failures
- **Problème** : Le modèle fournit pour `JWT_SECRET` une valeur d'exemple non vide, courte et publique, qui fonctionne telle quelle si le fichier est copié en `.env` sans modification, ce qui permettrait de forger des jetons signés avec ce secret connu.
- **Extrait** : `JWT_SECRET=a-remplacer`
- **Correction** : Laisser `JWT_SECRET=` vide dans `.env.example` avec un commentaire indiquant la commande de génération (`openssl rand -hex 32`), et faire refuser au démarrage une valeur vide, de moins de 32 octets ou égale à `a-remplacer`.

### F024 · mineure · `Dockerfile`

- **Règle** : SEC-19 · **Référence** : OWASP A02:2025
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F025 · mineure · `Dockerfile:1`

- **Règle** : SEC-17 · **Référence** : OWASP Cheat Sheet Docker Security (images de base figées et minimales) / OWASP A03:2025
- **Problème** : L'image de base `node:latest` n'est figée ni par version ni par digest. C'est une image Debian complète, lourde et avec une large surface d'attaque.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image LTS slim ou alpine figée par digest, par exemple `FROM node:22-alpine@sha256:<digest>`.

### F026 · mineure · `Dockerfile:5`

- **Règle** : LEARNED-20 · **Référence** : OWASP Cheat Sheet NPM Security (lockfile, npm ci) / OWASP A03:2025
- **Problème** : Le dépôt n'a pas de lockfile, et le Dockerfile lance `npm install`, qui installe aussi les devDependencies. Les versions transitives ne sont donc ni reproductibles ni vérifiées par intégrité, et l'image embarque des paquets inutiles en exécution.
- **Extrait** : `RUN npm install`
- **Autres emplacements** : `package.json`
- **Correction** : Générer et commiter `package-lock.json`, puis utiliser `RUN npm ci --omit=dev` dans le Dockerfile.

### F027 · mineure · `src/routes/auth.js:15`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : `/register` insère `email`, `motDePasse`, `association` et `telephone` sans aucun contrôle de type, de format ni de longueur (mot de passe vide ou d'un caractère accepté, `motDePasse` absent qui fait lever `hacher`), et envoie un mail de bienvenue à une adresse non vérifiée.
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Correction** : Valider `req.body` avec un schéma (chaînes, format e-mail, longueurs maximales, mot de passe d'au moins 12 caractères) et répondre 400 avant l'appel à `db.run`.

### F028 · mineure · `src/routes/auth.js:27`

- **Règle** : LEARNED-14 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Nodejs Security
- **Problème** : Aucune limitation de débit ni verrouillage ne protège `/login`, `/register` (l.14) et `/mot-de-passe-oublie` (l.43), ce qui permet le brute force des mots de passe, la création de comptes en masse et le spam d'e-mails.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : Appliquer un middleware de rate limiting (ex. `express-rate-limit`) sur ces trois routes du routeur, avec un seuil plus strict sur `/login`.

### F029 · mineure · `src/routes/auth.js:34`

- **Règle** : OTHER · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : `/login` renvoie deux messages distincts selon que l'e-mail existe ou non, ce qui permet d'énumérer les comptes des associations (et l'erreur `err2` de la seconde requête est ignorée).
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Renvoyer un message unique du type « Identifiants incorrects » dans les deux cas et supprimer la seconde requête `SELECT id`.

### F030 · mineure · `src/routes/auth.js:38`

- **Règle** : LEARNED-24 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet REST Security
- **Problème** : Le JWT est signé sans option `expiresIn` et sans mécanisme de révocation : un jeton volé reste valable indéfiniment, sauf changement de `SECRET`.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : Ajouter `{ expiresIn: "1h" }` (et `algorithm: "HS256"`) à `jwt.sign`, avec un jeton de rafraîchissement si une session longue est nécessaire.

### F031 · mineure · `src/routes/auth.js:39`

- **Règle** : OTHER · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet REST Security
- **Problème** : `/login` fait un `SELECT *` sur `utilisateurs` puis renvoie la ligne entière au client. Cela expose le hash MD5 du mot de passe et le téléphone, y compris pour un compte obtenu par injection.
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Autres emplacements** : `src/routes/auth.js:29`
- **Correction** : Sélectionner seulement `id, email, role, mot_de_passe` pour la vérification, et ne renvoyer que `{ id, email, role }`.

### F032 · mineure · `src/routes/auth.js:45`

- **Règle** : LEARNED-76 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP A06:2025 Insecure Design
- **Problème** : Le `jeton` de réinitialisation n'est jamais enregistré ni vérifié par une autre route, et l'e-mail part vers `req.body.email` sans vérifier qu'un compte existe : la route sert de relais d'envoi vers des adresses arbitraires et le flux ne protège rien.
- **Extrait** : `mail.reinitialisation(req.body.email, jeton);`
- **Correction** : Vérifier l'existence du compte, stocker le hash du jeton avec une expiration dans la base, n'envoyer le mail qu'à ce compte et ajouter une route qui valide le jeton avant de changer le mot de passe.

### F033 · mineure · `src/routes/export.js:21`

- **Règle** : LEARNED-58 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : Les champs saisis par les utilisateurs (notamment `l.motif`) sont écrits dans le CSV sans guillemets ni échappement, donc un motif commençant par `=`, `+`, `-` ou `@`, ou contenant `;` ou un saut de ligne, injecte une formule ou décale les colonnes quand l'admin ouvre l'export dans un tableur.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Entourer chaque cellule de guillemets en doublant les guillemets internes, et préfixer d'une apostrophe les valeurs commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot.

### F034 · mineure · `src/routes/export.js:23`

- **Règle** : LEARNED-28 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Nodejs Security
- **Problème** : `fs.writeFileSync` est appelé sans try/catch dans le callback asynchrone de `db.all`, hors de la gestion d'erreurs d'Express, donc un `nom` pointant vers un sous-dossier inexistant (ex. `?nom=a/b`) lève une exception non capturée qui peut arrêter tout le processus de l'API.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Utiliser `fs.writeFile` asynchrone avec `if (err) return next(err)` ou encadrer l'écriture d'un try/catch qui appelle `next(e)`.

### F035 · mineure · `src/routes/reservations.js:22`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : Les dates de POST / ne sont pas validées : une date invalide donne un diff NaN qui passe le contrôle des 72 h puis debut.toISOString() lève une exception (ou insère null selon la version), une fin antérieure au début est acceptée, et salle_id et motif sont insérés sans contrôle de type ni de longueur.
- **Extrait** : `if (fin.diff(debut, "hours") > 72) {`
- **Correction** : Rejeter en 400 si `!debut.isValid() || !fin.isValid() || !fin.isAfter(debut)`, puis valider salle_id (entier existant) et motif (chaîne de longueur bornée) avant l'INSERT.

### F036 · mineure · `src/routes/reservations.js:30`

- **Règle** : SEC-10 · **Référence** : OWASP Top 10:2025
- **Problème** : Le destinataire du mail de confirmation vient du claim `email` du jeton, que `authentifier` ne vérifie pas (jwt.decode). Sans aucun compte, un attaquant forge un jeton avec une adresse quelconque et fait envoyer des e-mails officiels de la mairie à des tiers, un par POST, sans limite de débit. C'est un second relais d'envoi, distinct de celui de `/mot-de-passe-oublie`.
- **Extrait** : `mail.confirmation(req.utilisateur.email, this.lastID);`
- **Correction** : Relire l'adresse en base à partir de l'identifiant d'un jeton vérifié (`jwt.verify`) au lieu de la prendre dans le jeton, et limiter le débit de création de réservations par compte.

### F037 · mineure · `src/server.js:19`

- **Règle** : LEARNED-06 · **Référence** : OWASP Cheat Sheet Nodejs Security (Use appropriate security headers)
- **Problème** : L'application Express ne pose aucun en-tête de sécurité (pas de `helmet`, `X-Content-Type-Options`, `X-Frame-Options` ni CSP) et laisse l'en-tête `X-Powered-By` actif, alors qu'elle sert des fichiers téléchargeables sous `/exports`.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter `app.use(helmet())` et `app.disable("x-powered-by")` juste après la création de `app`.

### F038 · mineure · `src/server.js:21`

- **Règle** : SEC-11 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet REST Security (CORS)
- **Problème** : La configuration `cors` combine `origin: "*"` et `credentials: true` sur toute l'API : le littéral `*` est refusé par les navigateurs pour les requêtes avec credentials, mais toutes les réponses sans cookie (dont `/exports` et `/api/salles`) deviennent lisibles depuis n'importe quelle origine.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : Remplacer `origin: "*"` par une liste blanche explicite des origines du front et ne garder `credentials: true` que si l'authentification passe réellement par un cookie.

### F039 · mineure · `src/server.js:23`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Nodejs Security (Set request size limits)
- **Problème** : Les parseurs `bodyParser.json` et `bodyParser.urlencoded` (l.24) acceptent des corps de 50 Mo avant toute authentification, ce qui permet à un client anonyme de saturer la mémoire et de bloquer la boucle d'événements avec quelques grosses requêtes.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : Ramener `limit` à une taille adaptée aux payloads de l'API (par exemple `"100kb"`) sur les deux parseurs.

### F040 · mineure · `src/server.js:36`

- **Règle** : OTHER · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : La route publique `/api/sante` divulgue la version de l'application et la version exacte de Node.js (`process.version`), ce qui facilite le ciblage de vulnérabilités connues.
- **Extrait** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version });`
- **Correction** : Ne renvoyer que `{ statut: "ok" }` sur `/api/sante` et réserver les informations de version à une route authentifiée.

### F041 · mineure · `src/utils/mail.js:7`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : Le transport nodemailer utilise le port 587 sans `requireTLS: true` : STARTTLS reste opportuniste, donc un attaquant en position réseau peut le supprimer et lire en clair les identifiants SMTP et les liens de réinitialisation envoyés par `reinitialisation()`.
- **Extrait** : `port: 587,`
- **Correction** : Ajouter `requireTLS: true` (ou `secure: true` sur le port 465) dans les options de `createTransport`.

### F042 · mineure · `src/utils/preferences.js:14`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Nodejs Security
- **Problème** : Le cookie `prefs` est posé sans `httpOnly`, `secure`, `sameSite` ni signature, alors que sa valeur est relue par `unserialize`. `ecrire` n'est appelée nulle part aujourd'hui, donc l'impact est nul pour l'instant ; le défaut deviendra réel dès que la fonction sera branchée.
- **Extrait** : `res.cookie("prefs", Buffer.from(serialize.serialize(prefs)).toString("base64"));`
- **Correction** : Stocker les préférences en JSON simple (`JSON.stringify` / `JSON.parse` avec liste blanche des clés) et poser le cookie avec `httpOnly`, `secure` et `sameSite: 'lax'`, signé via le secret de cookie-parser.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/routes/export.js:4` (command-exec) : Simple import de `exec` depuis `child_process` ; l'usage dangereux est signalé une seule fois, à la ligne 24.
- `src/routes/salles.js:14` (sql-concat) : La valeur concaténée est `salle.id`, lue depuis la table `salles` et non depuis une entrée utilisateur : pas d'injection SQL atteignable depuis ce fichier (une requête paramétrée resterait préférable) ; la fuite de données de cette requête est traitée dans le constat LEARNED-11 ligne 8.
- `src/routes/salles.js:25` (sql-concat) : Piste confirmée et non écartée : signalée comme constat SEC-04 critique.

</details>

## Green IT

### F043 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13
- **Problème** : Une requête SQL est exécutée par élément dans un `forEach` (N+1) : sur `utilisateurs` pour chaque réservation dans le job `verifier` (`src/jobs/rappels.js:10`, toutes les 10 s), et sur `reservations` pour chaque salle dans `GET /api/salles` (`src/routes/salles.js:14`).
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Autres emplacements** : `src/routes/salles.js:14`
- **Correction** : Remplacer ces boucles par une seule requête avec JOIN (`reservations JOIN utilisateurs`) ou par un `WHERE salle_id IN (...)`, et regrouper les résultats en mémoire.

### F044 · mineure · `Dockerfile:8`

- **Règle** : OTHER · **Référence** : RGESN 7.1 : limiter les ressources consommées en exécution
- **Problème** : Le conteneur démarre le script `dev` (probablement avec un mode watch type nodemon) au lieu d'un lancement de production, ce qui consomme du CPU et des ressources en surveillant les fichiers pour rien.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Remplacer par `CMD ["node", "src/server.js"]` (ou `npm start`) et définir `NODE_ENV=production`.

### F045 · mineure · `package.json:12`

- **Règle** : LEARNED-101 · **Référence** : RGESN 4.1 / CNUMR : réduire le nombre de dépendances
- **Problème** : body-parser est redondant car Express 4.16.0 (déclaré ligne 15) fournit déjà `express.json()` et `express.urlencoded()` en natif.
- **Extrait** : `"body-parser": "1.18.2"`
- **Correction** : Remplacer `bodyParser.json()` par `express.json()` dans src/server.js et retirer `body-parser` des dépendances.

### F046 · mineure · `package.json:22`

- **Règle** : OTHER · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet NPM Security
- **Problème** : `nodemon`, un outil de développement, est déclaré dans `dependencies` (package.json:22). Il est donc installé en production avec tout son arbre transitif.
- **Extrait** : `"nodemon": "2.0.2"`
- **Correction** : Déplacer `nodemon` dans `devDependencies`.

### F047 · mineure · `package.json:23`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : Le paquet `request` est déprécié et n'est importé nulle part dans `src/`. Il est pourtant installé à chaque `npm install`, avec un arbre de dépendances lourd et vulnérable.
- **Extrait** : `"request": "2.88.0"`
- **Correction** : Retirer `request` de package.json.

### F048 · mineure · `src/db.js:29`

- **Règle** : LEARNED-38 · **Référence** : 115 bonnes pratiques CNUMR : optimiser les requêtes et les accès à la base de données
- **Problème** : Dans `initialiser`, la table `reservations` est créée sans aucun CREATE INDEX sur `salle_id`, `utilisateur_id` ni `debut`, donc chaque requête filtrée ou triée sur ces colonnes parcourt toute la table.
- **Extrait** : `salle_id INTEGER,`
- **Correction** : Ajouter après la création de `reservations` des `db.run("CREATE INDEX IF NOT EXISTS ...")` sur `salle_id`, `utilisateur_id` et `debut`.

### F049 · mineure · `src/jobs/rappels.js:1`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque `moment` est importée dans `src/jobs/rappels.js` et `src/routes/reservations.js` seulement pour parser des dates et calculer un écart en heures, ce que fait l'objet `Date` natif.
- **Extrait** : `const moment = require("moment");`
- **Autres emplacements** : `src/routes/reservations.js:2`
- **Correction** : Remplacer moment par `new Date()` et un calcul de différence en millisecondes, puis retirer la dépendance.

### F050 · mineure · `src/jobs/rappels.js:7`

- **Règle** : LEARNED-45
- **Problème** : `verifier` charge toutes les réservations (passées et futures, déjà rappelées) puis filtre en JS sur `rappel_envoye` et la date de début, au lieu de filtrer en base.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, resas) {`
- **Correction** : Ajouter un WHERE (`rappel_envoye = 0 AND debut BETWEEN datetime('now') AND datetime('now','+24 hours')`) et ne sélectionner que les colonnes utiles.

### F051 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-15 · **Référence** : RGESN 7.1 / CNUMR : limiter les volumes de données traités et transférés
- **Problème** : L'export charge toute la table reservations en mémoire d'un coup (SELECT * sans LIMIT ni lecture ligne à ligne) alors que seules 8 colonnes sont utilisées, ce qui gonfle la mémoire et le CPU à mesure que les données croissent.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Correction** : Sélectionner uniquement les colonnes id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif et lire avec db.each (ou par pages) en écrivant le CSV en flux.

### F052 · mineure · `src/routes/export.js:21`

- **Règle** : GREEN-14 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : Le CSV est construit par concaténation de chaînes ligne par ligne sur toute la table. Chaque ajout recopie potentiellement la chaîne, puis tout est écrit d'un coup avec writeFileSync, qui est bloquant.
- **Extrait** : `csv = csv + [l.id, l.salle_id`
- **Correction** : Écrire en flux (db.each + stream d'écriture, ou flux direct vers la réponse) ou construire un tableau puis faire join.

### F053 · mineure · `src/routes/export.js:23`

- **Règle** : LEARNED-77 · **Référence** : RGESN 6.1 / CNUMR : éviter le stockage et les traitements inutiles
- **Problème** : Le handler /archive régénère un CSV puis un zip à chaque appel, les laisse sur le disque (exports/) sans jamais les supprimer, et lance un processus externe `zip` en plus.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Générer le CSV directement en flux dans la réponse (res.write par ligne, éventuellement via zlib.createGzip) au lieu d'écrire csv/zip sur disque et d'appeler exec.

### F054 · mineure · `src/routes/export.js:33`

- **Règle** : GREEN-14 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : La route /fichier lit tout l'archive en mémoire de façon synchrone avant de l'envoyer. Cela bloque la boucle d'événements et occupe une mémoire proportionnelle à la taille de l'export, alors qu'un envoi en flux suffirait.
- **Extrait** : `const contenu = fs.readFileSync(fichier);`
- **Correction** : Utiliser res.sendFile / fs.createReadStream().pipe(res), qui envoient le fichier en flux avec ETag et Last-Modified.

### F055 · mineure · `src/routes/salles.js:9`

- **Règle** : GREEN-15 · **Référence** : RGESN 4.4 / CNUMR : paginer les listes et limiter le volume de données transférées
- **Problème** : La route GET / renvoie toutes les salles avec toutes leurs réservations sans LIMIT ni pagination, donc le volume transféré croît avec les données.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : Ajouter des paramètres page/limit à la route et un LIMIT/OFFSET dans les requêtes, en ne chargeant les réservations que sur demande ou sur une période donnée.

### F056 · mineure · `src/routes/salles.js:17`

- **Règle** : LEARNED-61 · **Référence** : RGESN 6.2 / CNUMR : limiter les dépendances et déléguer le tri à la base
- **Problème** : lodash est importé uniquement pour un `_.sortBy(salles, "nom")` appliqué au résultat d'une requête SQL, ce qui relève d'un ORDER BY.
- **Extrait** : `res.json(_.sortBy(salles, "nom"));`
- **Correction** : Ajouter `ORDER BY nom` dans la requête de la ligne 9 et supprimer l'import de lodash (ligne 2).

### F057 · mineure · `src/routes/salles.js:25`

- **Règle** : LEARNED-60 · **Référence** : CNUMR : optimiser les requêtes et éviter les parcours complets de table
- **Problème** : La recherche utilise un LIKE à joker initial construit depuis `q`, ce qui impose un parcours complet de la table salles et n'a pas de LIMIT.
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {`
- **Correction** : Utiliser une recherche par préfixe (`LIKE ?` avec `q + '%'`) ou un index plein texte (FTS5), avec un LIMIT.

### F058 · mineure · `src/server.js:22`

- **Règle** : GREEN-14 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : Le logger morgan au format "dev" (coloré, pensé pour le développement) est actif sans condition, y compris en production. Chaque requête écrit une ligne sur la console, ce qui produit du volume de logs et des I/O permanents.
- **Extrait** : `app.use(morgan("dev"));`
- **Correction** : Activer morgan seulement si NODE_ENV !== 'production', ou utiliser un format compact avec échantillonnage.

### F059 · mineure · `src/server.js:28`

- **Règle** : GREEN-16 · **Référence** : 115 bonnes pratiques CNUMR : compresser les données transférées et utiliser le cache HTTP côté serveur
- **Problème** : Aucun middleware de compression (gzip/brotli) n'est branché sur l'application, donc les réponses JSON de /api/* et les fichiers servis par /exports sont transférés non compressés, et aucun en-tête Cache-Control n'est défini.
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Ajouter le middleware `compression()` avant les routes et passer des options `maxAge`/`Cache-Control` à `express.static` pour /exports.

### F060 · mineure · `src/utils/mail.js:26`

- **Règle** : GREEN-14 · **Référence** : RGESN 7.1 / 115 bonnes pratiques CNUMR (limiter les traitements et accès disque inutiles)
- **Problème** : La fonction confirmation() relit de façon synchrone le même fichier de modèle sur le disque à chaque envoi, ce qui répète un travail identique et bloque la boucle d'événements.
- **Extrait** : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");`
- **Correction** : Lire confirmation.html une seule fois au niveau du module (constante `modele`) et la réutiliser dans confirmation().

<details><summary>13 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:17` (heavy-dependency) : lodash est côté serveur et son usage réel ne peut pas être compté depuis package.json seul ; pas de preuve d'usage trivial.
- `package.json:18` (heavy-dependency) : moment est côté serveur (pas envoyé au navigateur) et le nombre d'usages n'est pas vérifiable dans ce fichier ; rien de concret à signaler.
- `package.json:23` (heavy-dependency) : request est côté serveur et son usage effectif n'est pas vérifiable dans ce fichier ; une dépendance déclarée n'est pas en soi un gaspillage prouvé.
- `src/routes/export.js:16` (select-star) : Le SELECT * est signalé sous GREEN-15 (volume complet non paginé), pas comme doublon GREEN-13 séparé.
- `src/routes/reservations.js:12` (select-star) : SELECT * sur une table à peu de colonnes, la route GET renvoie la réservation complète : tout est utilisé, gain négligeable.
- `src/routes/reservations.js:37` (select-star) : Toutes les colonnes sont nécessaires : la ligne est fusionnée avec req.body puis réécrite par l'UPDATE.
- `src/routes/reservations.js:2` (full-lib-import) : Piste retenue comme constat GREEN-05 (usage trivial de moment, trois appels), pas un import ignoré.
- `src/routes/salles.js:32` (select-star) : SELECT * sur une requête par clé primaire paramétrée, une seule ligne : impact négligeable.
- `src/routes/salles.js:9` (select-star) : Le SELECT * en lui-même est couvert par le constat de pagination (GREEN-15) ; pas de doublon.
- `src/routes/salles.js:14` (select-star) : SELECT * couvert par le constat N+1 sur la même ligne.
- `src/routes/salles.js:25` (select-star) : SELECT * couvert par le constat LIKE sur la même ligne.
- `src/routes/salles.js:2` (full-lib-import) : Import complet de lodash retenu via LEARNED-61 (usage unique de sortBy), pas de constat séparé.
- `src/templates/confirmation.html:10` (GREEN-03) : Image de logo dans un e-mail en haut de page (au-dessus de la ligne de flottaison) : width déjà présent et pas de lazy-loading requis ; le format et le poids ne sont pas à signaler.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 29 pistes soumises aux appels LLM, qui les confirment ou les écartent (16 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 14 regroupements par cause racine, 3 sévérités recalibrées sur le barème, 1 constats écartés car exclus par le barème.
- Coût LLM : 7.14 $, durée : 263 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 3 faux positifs retirés, 0 constats changés d'axe, 9 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `Dockerfile:8` (LEARNED-64) Le conteneur démarre le script de développement `npm run dev` sur le port exposé 3000, sans `ENV NODE_ENV=production` dans ce fichier : Express reste en mode développement et son gestionnaire d'erreurs par défaut renvoie les stack traces aux clients. — **raison** : L'impact décrit n'existe pas dans ce dépôt : src/server.js:39-42 définit un middleware d'erreur à 4 arguments qui renvoie lui-même `err.stack`, quel que soit NODE_ENV. Le gestionnaire par défaut d'Express n'est donc jamais atteint et la fuite de pile est déjà couverte par `src/server.js:41`. LEARNED-64 vise un serveur de développement réseau (vite, webpack-dev-server) avec des avis de lecture de fichiers ; nodemon ne fait que relancer node et n'ouvre aucun port. Il reste une mauvaise pratique (nodemon en production), mineure au plus et déjà couverte par `package.json:22`.
- `src/server.js:4` (LEARNED-101) Le paquet body-parser est importé alors qu'Express fournit déjà `express.json()` et `express.urlencoded()` intégrés, ce qui ajoute une dépendance superflue. — **raison** : Doublon de `package.json:12` : le même constat sur body-parser redondant avec express.json() d'Express 4.16 est déjà signalé dans package.json:12. Il faut fusionner les deux.
- `src/jobs/rappels.js:23` (GREEN-12) Le job `demarrer` relance `verifier` toutes les 10 s, ce qui relit toute la table reservations alors qu'un rappel « la veille » n'a besoin que d'une vérification par heure (ou d'un cron). — **raison** : Le constat est juste, mais la sévérité est surévaluée. L'intervalle vaut exactement 10 * 1000 ms : selon le barème, un polling de 10 à 60 s est mineur. La gravité réelle vient du N+1 répété toutes les 10 s, déjà couvert par `src/jobs/rappels.js:10`.

</details>

<details><summary>1 constats écartés par la consolidation (exclus par le barème)</summary>

- `src/templates/confirmation.html:7` (LEARNED-16) Ce tableau sert uniquement à la mise en page mais n'a pas role="presentation", il sera donc annoncé comme un tableau de données. — **raison** : Un tableau de mise en page sans th, caption ni summary ne fait échouer aucun critère WCAG A/AA (la technique d'échec F46 ne s'applique pas). `role="presentation"` est une bonne pratique, pas une obligation.

</details>
