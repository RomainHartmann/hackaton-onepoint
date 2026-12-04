# Rapport d'audit : `audit-02-api-node`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 4 | 4 | 8 |
| Sécurité | 16 | 21 | 13 | 50 |
| Green IT | 0 | 10 | 11 | 21 |
| **Total** | 16 | 35 | 28 | **79** |

### À corriger en priorité

- **F009** Sécurité · `.env:1` : Le fichier `.env` contenant JWT_SECRET et SMTP_PASSWORD est présent dans le dépôt (listé dans l'arborescence) alors qu'il doit rester hors du versionnement.
- **F010** Sécurité · `.env:3` : Secret en dur en dur dans le code.
- **F011** Sécurité · `.env:6` : Secret en dur en dur dans le code.
- **F012** Sécurité · `package.json:20` : La dépendance node-serialize 0.0.4 est vulnérable à l'exécution de code à distance (CVE-2017-5941) via unserialize() sur une entrée non fiable.
- **F013** Sécurité · `src/middleware/authentification.js:8` : La fonction authentifier utilise jwt.decode, qui ne vérifie pas la signature : n'importe qui peut forger un jeton (ex. role "admin") et passer authentifier et exigerAdmin.
- **F014** Sécurité · `src/routes/auth.js:8` : Le secret JWT retombe sur une valeur en dur faible et devinable si JWT_SECRET n'est pas défini, permettant de forger des jetons.
- **F015** Sécurité · `src/routes/auth.js:11` : La fonction hacher() stocke les mots de passe en MD5 sans sel, trivialement cassable par rainbow tables.
- **F016** Sécurité · `src/routes/auth.js:29` : La requête de login dans la route /login concatène directement `email` issu de req.body, ce qui permet une injection SQL (contournement d'authentification, extraction de données).
- **F017** Sécurité · `src/routes/export.js:23` : `nom` provenant de `req.query.nom` est utilisé dans `path.join` pour écrire un fichier, ce qui permet un path traversal (`../`) et l'écriture hors du dossier exports.
- **F018** Sécurité · `src/routes/export.js:24` : Le paramètre `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec`, ce qui permet l'injection de commandes arbitraires.
- **F019** Sécurité · `src/routes/export.js:32` : La route `/fichier` joint `req.query.nom` sans contrôle, permettant de lire n'importe quel fichier du serveur (ex. `../../.env`) et plantant si `nom` est absent.
- **F020** Sécurité · `src/routes/reservations.js:40` : Mass assignment : `Object.assign(resa, req.body)` permet au client de modifier `statut`, `tarif` et `utilisateur_id` (réattribuer la réservation, changer le prix) sans aucune validation.
- **F021** Sécurité · `src/routes/reservations.js:53` : Les routes GET/:id, PUT/:id et DELETE/:id n'ont aucun contrôle de propriété : tout utilisateur authentifié peut lire, modifier ou supprimer la réservation d'un autre en changeant l'id (IDOR).
- **F022** Sécurité · `src/routes/salles.js:25` : La route /recherche concatène directement req.query.q dans la requête SQL LIKE, ce qui permet une injection SQL exploitable sans authentification.
- **F023** Sécurité · `src/utils/mail.js:10` : Le mot de passe SMTP est codé en dur comme valeur de repli dans la configuration de `transport`, donc exposé dans le dépôt.
- **F024** Sécurité · `src/utils/preferences.js:8` : La fonction lire() désérialise avec node-serialize le contenu du cookie `prefs`, contrôlé par le client, ce qui permet l'exécution de code arbitraire à distance (IIFE dans une fonction sérialisée).

## Accessibilité

### F001 · majeure · `src/templates/confirmation.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F002 · majeure · `src/templates/confirmation.html:3`

- **Règle** : A11Y-05
- **Problème** : Le <head> ne contient aucun <title>, le document n'a donc pas de titre accessible.
- **Extrait** : `<head>`
- **Correction** : Ajouter <title>Confirmation de réservation n°{{numero}}</title> dans le <head>.

### F003 · majeure · `src/templates/confirmation.html:10`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F004 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12
- **Problème** : Le texte du pied de page en #bbbbbb sur le fond blanc #ffffff du tableau a un contraste d'environ 1,9:1 (< 4.5:1), en plus d'une taille de 10px très petite.
- **Extrait** : `color:#bbbbbb;font-size:10px;`
- **Correction** : Utiliser une couleur plus foncée (ex. #595959 ou plus) et une taille d'au moins 12px pour le pied de page.

### F005 · mineure · `src/templates/confirmation.html:7`

- **Règle** : A11Y-17
- **Problème** : La table sert à la mise en page de l'e-mail mais n'a pas role="presentation" : les lecteurs d'écran l'annoncent comme un tableau de données (lignes et colonnes), ce qui gêne la lecture.
- **Extrait** : `<table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#ffffff;">`
- **Correction** : Ajouter role="presentation" sur chaque <table> de mise en page.

### F006 · mineure · `src/templates/confirmation.html:15`

- **Règle** : A11Y-06
- **Problème** : Le titre visuel est un <p> en gras grande taille, pas une balise de titre : le message n'a aucune structure de titres pour la navigation au lecteur d'écran.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : Utiliser <h1> pour « Réservation n°… » et le styler en ligne.

### F007 · mineure · `src/templates/confirmation.html:18`

- **Règle** : A11Y-13
- **Problème** : Le statut de la demande n'est indiqué que par un carré orange, sans texte donnant la valeur du statut (le libellé « Statut de la demande » ne dit pas lequel).
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : Ajouter le statut en toutes lettres (ex. « Statut : en attente de validation ») à côté du carré coloré.

### F008 · mineure · `src/templates/confirmation.html:21`

- **Règle** : A11Y-11
- **Problème** : Le lien « cliquez ici » n'est pas explicite hors contexte pour les utilisateurs de lecteurs d'écran.
- **Extrait** : `<a href="https://reservsalles.villebrune.example/mes-reservations">cliquez ici</a>`
- **Correction** : Remplacer le texte du lien par « Suivre ou annuler ma réservation ».


## Sécurité

### F009 · critique · `.env:1`

- **Règle** : SEC-02
- **Problème** : Le fichier `.env` contenant JWT_SECRET et SMTP_PASSWORD est présent dans le dépôt (listé dans l'arborescence) alors qu'il doit rester hors du versionnement.
- **Extrait** : `PORT=3000`
- **Correction** : Retirer `.env` du dépôt (`git rm --cached .env`), l'ajouter au `.gitignore`, ne garder que `.env.example` et régénérer les secrets exposés.

### F010 · critique · `.env:3`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `JWT_SECRET=vB9!***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F011 · critique · `.env:6`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `SMTP_PASSWORD=Mair***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F012 · critique · `package.json:20`

- **Règle** : SEC-07
- **Problème** : La dépendance node-serialize 0.0.4 est vulnérable à l'exécution de code à distance (CVE-2017-5941) via unserialize() sur une entrée non fiable.
- **Extrait** : `"node-serialize": "0.0.4"`
- **Correction** : Supprimer node-serialize et la remplacer par JSON.parse/JSON.stringify pour la sérialisation des données.

### F013 · critique · `src/middleware/authentification.js:8`

- **Règle** : SEC-13
- **Problème** : La fonction authentifier utilise jwt.decode, qui ne vérifie pas la signature : n'importe qui peut forger un jeton (ex. role "admin") et passer authentifier et exigerAdmin.
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : Remplacer par jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] }) dans un try/catch renvoyant 401 en cas d'échec.

### F014 · critique · `src/routes/auth.js:8`

- **Règle** : SEC-01
- **Problème** : Le secret JWT retombe sur une valeur en dur faible et devinable si JWT_SECRET n'est pas défini, permettant de forger des jetons.
- **Extrait** : `const SECRET = process.env.JWT_SECRET || "reservsalles-secret";`
- **Correction** : Supprimer la valeur par défaut et faire échouer le démarrage si process.env.JWT_SECRET est absent ou trop court.

### F015 · critique · `src/routes/auth.js:11`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() stocke les mots de passe en MD5 sans sel, trivialement cassable par rainbow tables.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : Remplacer par bcrypt/argon2 (ou crypto.scrypt avec sel aléatoire) dans hacher() et vérifier avec une comparaison dédiée.

### F016 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04
- **Problème** : La requête de login dans la route /login concatène directement `email` issu de req.body, ce qui permet une injection SQL (contournement d'authentification, extraction de données).
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Correction** : Utiliser une requête paramétrée : db.get("SELECT * FROM utilisateurs WHERE email = ?", [email], ...) puis comparer le hash côté code.

### F017 · critique · `src/routes/export.js:23`

- **Règle** : SEC-09
- **Problème** : `nom` provenant de `req.query.nom` est utilisé dans `path.join` pour écrire un fichier, ce qui permet un path traversal (`../`) et l'écriture hors du dossier exports.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Valider `nom` par liste blanche de caractères, ou utiliser `path.basename(nom)` puis vérifier que le chemin résolu reste sous `DOSSIER`.

### F018 · critique · `src/routes/export.js:24`

- **Règle** : SEC-05
- **Problème** : Le paramètre `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec`, ce qui permet l'injection de commandes arbitraires.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv"`
- **Correction** : Valider `nom` avec une regex stricte (/^[\w-]{1,50}$/) et remplacer `exec` par `execFile("zip", [...], { cwd: DOSSIER })` sans shell.

### F019 · critique · `src/routes/export.js:32`

- **Règle** : SEC-09
- **Problème** : La route `/fichier` joint `req.query.nom` sans contrôle, permettant de lire n'importe quel fichier du serveur (ex. `../../.env`) et plantant si `nom` est absent.
- **Extrait** : `const fichier = path.join(DOSSIER, req.query.nom);`
- **Correction** : Utiliser `path.basename(req.query.nom)`, vérifier que `path.resolve(fichier)` commence par `DOSSIER` et que `nom` est une chaîne, ou utiliser `res.sendFile(nom, { root: DOSSIER })`.

### F020 · critique · `src/routes/reservations.js:40`

- **Règle** : SEC-08
- **Problème** : Mass assignment : `Object.assign(resa, req.body)` permet au client de modifier `statut`, `tarif` et `utilisateur_id` (réattribuer la réservation, changer le prix) sans aucune validation.
- **Extrait** : `const maj = Object.assign(resa, req.body);`
- **Correction** : Ne copier qu'une liste blanche de champs (salle_id, debut, fin, motif) depuis `req.body`, valider leurs types, et réserver `statut`/`tarif`/`utilisateur_id` au serveur ou à un admin.

### F021 · critique · `src/routes/reservations.js:53`

- **Règle** : SEC-10
- **Problème** : Les routes GET/:id, PUT/:id et DELETE/:id n'ont aucun contrôle de propriété : tout utilisateur authentifié peut lire, modifier ou supprimer la réservation d'un autre en changeant l'id (IDOR).
- **Extrait** : `db.run("DELETE FROM reservations WHERE id = ?", [req.params.id], function (err) {`
- **Correction** : Ajouter `AND utilisateur_id = ?` avec `req.utilisateur.id` dans les requêtes SELECT/UPDATE/DELETE (ou vérifier le rôle admin) et renvoyer 403/404 sinon.

### F022 · critique · `src/routes/salles.js:25`

- **Règle** : SEC-04
- **Problème** : La route /recherche concatène directement req.query.q dans la requête SQL LIKE, ce qui permet une injection SQL exploitable sans authentification.
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'"`
- **Correction** : Utiliser une requête paramétrée : db.all("SELECT * FROM salles WHERE nom LIKE ?", ["%" + q + "%"], ...).

### F023 · critique · `src/utils/mail.js:10`

- **Règle** : SEC-01
- **Problème** : Le mot de passe SMTP est codé en dur comme valeur de repli dans la configuration de `transport`, donc exposé dans le dépôt.
- **Extrait** : `pass: process.env.SMTP_PASSWORD || "Mairie-Smtp-2023!",`
- **Correction** : Supprimer la valeur de repli et faire échouer le démarrage si `process.env.SMTP_PASSWORD` est absent, puis changer ce mot de passe compromis.

### F024 · critique · `src/utils/preferences.js:8`

- **Règle** : SEC-07
- **Problème** : La fonction lire() désérialise avec node-serialize le contenu du cookie `prefs`, contrôlé par le client, ce qui permet l'exécution de code arbitraire à distance (IIFE dans une fonction sérialisée).
- **Extrait** : `req.preferences = serialize.unserialize(brut);`
- **Correction** : Remplacer node-serialize par JSON.parse dans lire() puis valider la structure (langue et vue parmi des valeurs autorisées), et supprimer la dépendance node-serialize.

### F025 · majeure · `Dockerfile:4`

- **Règle** : SEC-02
- **Problème** : `COPY . .` copie tout le contexte dans l'image, y compris le fichier `.env` présent à la racine (et `.git`), car aucun `.dockerignore` n'apparaît dans le dépôt, ce qui embarque des secrets dans l'image.
- **Extrait** : `COPY . .`
- **Correction** : Créer un `.dockerignore` excluant `.env`, `.git`, `node_modules` et `exports`, et injecter les secrets à l'exécution.

### F026 · majeure · `Dockerfile:8`

- **Règle** : SEC-12
- **Problème** : Le conteneur démarre le script `dev` (mode développement, potentiellement debug/rechargement) au lieu d'un démarrage de production.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Utiliser `CMD ["node", "src/server.js"]` avec `NODE_ENV=production` et `npm ci --omit=dev` à l'installation.

### F027 · majeure · `package.json:14`

- **Règle** : SEC-16
- **Problème** : Plusieurs dépendances figées sont anciennes et non maintenues (cors 2.8.4, body-parser 1.18.2, cookie-parser 1.4.3, moment 2.24.0, morgan 1.9.0, nodemailer 6.4.2), dont moment (ReDoS) et nodemailer (injection d'en-têtes/commandes SMTP).
- **Extrait** : `"cors": "2.8.4"`
- **Correction** : Mettre à jour ces paquets vers leurs dernières versions et activer npm audit / Dependabot.

### F028 · majeure · `package.json:15`

- **Règle** : SEC-16
- **Problème** : Express 4.16.0 est très ancien et embarque des versions vulnérables de qs, send, serve-static et body-parser (DoS, open redirect, XSS).
- **Extrait** : `"express": "4.16.0"`
- **Correction** : Mettre à jour express vers la dernière version 4.x (ou 5.x) à jour des correctifs.

### F029 · majeure · `package.json:16`

- **Règle** : SEC-16
- **Problème** : jsonwebtoken 8.5.0 est affecté par des failles connues (contournement de vérification de signature, CVE-2022-23529/23540/23541) corrigées en 9.x.
- **Extrait** : `"jsonwebtoken": "8.5.0"`
- **Correction** : Passer jsonwebtoken à la version 9.0.0 ou supérieure.

### F030 · majeure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : lodash 4.17.11 est vulnérable à la pollution de prototype (CVE-2019-10744, CVE-2020-8203) et à l'injection de commande via template.
- **Extrait** : `"lodash": "4.17.11"`
- **Correction** : Mettre à jour lodash vers 4.17.21 ou supérieur.

### F031 · majeure · `package.json:23`

- **Règle** : SEC-16
- **Problème** : Le paquet request est officiellement déprécié et abandonné depuis 2020, et il n'reçoit plus de correctifs de sécurité.
- **Extrait** : `"request": "2.88.0"`
- **Correction** : Migrer les appels vers fetch natif, undici ou axios et retirer la dépendance request.

### F032 · majeure · `package.json:25`

- **Règle** : SEC-16
- **Problème** : sqlite3 4.0.6 est ancien et dépend de paquets de build vulnérables (tar, node-pre-gyp) ainsi que d'une version obsolète de SQLite.
- **Extrait** : `"sqlite3": "4.0.6"`
- **Correction** : Mettre à jour sqlite3 vers une version 5.x récente.

### F033 · majeure · `src/routes/auth.js:15`

- **Règle** : SEC-08
- **Problème** : Les champs de /register issus de req.body sont utilisés sans validation de type ni de longueur (motDePasse undefined fait planter hacher, pas de politique de mot de passe).
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Correction** : Valider email, motDePasse (type string, longueur minimale/maximale) et les autres champs avec un schéma (zod/joi) avant usage.

### F034 · majeure · `src/routes/auth.js:21`

- **Règle** : LEARNED-13
- **Problème** : Le mot de passe en clair `motDePasse` est transmis à mail.bienvenue, risquant de finir dans un e-mail ou des logs.
- **Extrait** : `mail.bienvenue({ id: this.lastID, email, association, motDePasse });`
- **Correction** : Ne pas passer motDePasse à mail.bienvenue ; ne transmettre que id, email et association.

### F035 · majeure · `src/routes/auth.js:27`

- **Règle** : SEC-10
- **Problème** : Aucune limitation de débit ni verrouillage sur /login (ni sur /register et /mot-de-passe-oublie). Avec le hachage MD5 et les messages qui permettent d'énumérer les comptes, le brute force des mots de passe est trivial et on peut inonder des boîtes mail de demandes de réinitialisation.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : Ajouter un middleware de rate limiting (express-rate-limit ou équivalent) par IP et par compte sur les routes d'authentification, avec un délai progressif après plusieurs échecs.

### F036 · majeure · `src/routes/auth.js:34`

- **Règle** : OTHER
- **Problème** : Les messages distincts de /login permettent d'énumérer les comptes existants via `existe`.
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Renvoyer un message unique et générique ("Identifiants invalides") et supprimer la seconde requête.

### F037 · majeure · `src/routes/auth.js:38`

- **Règle** : SEC-13
- **Problème** : Le JWT signé dans /login n'a aucune expiration (pas d'option expiresIn), donc un jeton volé reste valide indéfiniment.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : Ajouter { expiresIn: "1h" } (et algorithm: "HS256" explicite) à jwt.sign.

### F038 · majeure · `src/routes/auth.js:39`

- **Règle** : OTHER
- **Problème** : La réponse de /login renvoie l'objet `utilisateur` entier (SELECT *), incluant le hash du mot de passe.
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Correction** : Ne renvoyer que les champs nécessaires (id, email, association, role) en excluant mot_de_passe.

### F039 · majeure · `src/routes/reservations.js:20`

- **Règle** : SEC-08
- **Problème** : Dans le POST, `debut`, `fin`, `salle_id` et `motif` ne sont pas validés (type, longueur, `moment.isValid()`, fin > début) : une date invalide donne un `diff` NaN qui contourne la limite de 72 h.
- **Extrait** : `const debut = moment(req.body.debut);`
- **Correction** : Vérifier `debut.isValid() && fin.isValid() && fin.isAfter(debut)`, que `salle_id` est un entier existant et borner la longueur de `motif` avant l'INSERT.

### F040 · majeure · `src/routes/salles.js:8`

- **Règle** : LEARNED-11
- **Problème** : La route GET / renvoie publiquement, pour chaque salle, toutes les lignes de la table reservations (données liées aux utilisateurs) sans middleware d'authentification sur le routeur.
- **Extrait** : `router.get("/", function (req, res, next) {`
- **Correction** : Appliquer le middleware de src/middleware/authentification.js au routeur ou à la route et ne sélectionner que les colonnes nécessaires.

### F041 · majeure · `src/routes/salles.js:24`

- **Règle** : SEC-08
- **Problème** : req.query.q est utilisé sans validation de type ni de longueur (peut être un tableau ou un objet, ou une chaîne arbitrairement longue).
- **Extrait** : `const q = req.query.q || "";`
- **Correction** : Vérifier que typeof q === "string" et limiter sa longueur (ex. 100 caractères) avant usage, sinon répondre 400.

### F042 · majeure · `src/server.js:21`

- **Règle** : SEC-11
- **Problème** : Le middleware cors autorise toutes les origines (`origin: "*"`) avec `credentials: true`, ce qui permet à n'importe quel site d'appeler l'API avec les cookies de session.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : Remplacer `origin: "*"` par une liste blanche explicite d'origines de confiance (ou une fonction de validation) lorsque `credentials: true` est utilisé.

### F043 · majeure · `src/server.js:28`

- **Règle** : LEARNED-05
- **Problème** : Le dossier `exports` est servi publiquement sans authentification avec listage des répertoires (`serveIndex`), exposant tous les fichiers exportés (données de réservations) à n'importe qui.
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Retirer `serveIndex` et protéger `/exports` par le middleware d'authentification, ou servir les exports via une route authentifiée dans `routes/export`.

### F044 · majeure · `src/server.js:41`

- **Règle** : SEC-12
- **Problème** : Le gestionnaire d'erreurs global renvoie `err.stack` et `err.message` au client, ce qui divulgue la structure interne et les chemins du serveur.
- **Extrait** : `res.status(500).json({ erreur: err.message, pile: err.stack });`
- **Correction** : Renvoyer un message générique (`{ erreur: "Erreur interne" }`) et ne conserver la pile que dans les logs via `console.error`.

### F045 · majeure · `src/utils/mail.js:20`

- **Règle** : LEARNED-13
- **Problème** : La fonction `bienvenue` journalise l'objet `utilisateur` entier, qui peut contenir mot de passe/hash, email et autres données personnelles.
- **Extrait** : `console.log("Nouveau compte :", JSON.stringify(utilisateur));`
- **Correction** : Ne journaliser que l'identifiant de l'utilisateur (par ex. `utilisateur.id`) ou une liste blanche de champs non sensibles.

### F046 · mineure · `.gitignore:1`

- **Règle** : SEC-02
- **Problème** : Le .gitignore n'exclut ni .env ni le dossier exports/. C'est pour cela que .env, avec les secrets, est versionné, et les CSV/ZIP de réservations (données personnelles) risquent de l'être aussi.
- **Extrait** : `node_modules/`
- **Correction** : Ajouter `.env`, `exports/*` (sauf .gitkeep), `*.zip` et `*.csv` au .gitignore, puis créer un .dockerignore équivalent.

### F047 · mineure · `Dockerfile:1`

- **Règle** : SEC-19
- **Problème** : Le conteneur n'a aucune instruction USER, donc l'application (lancée par CMD) tourne en root dans l'image node:latest.
- **Extrait** : `FROM node:latest`
- **Correction** : Ajouter `USER node` avant le CMD (et `COPY --chown=node:node . .`) pour exécuter l'application sans privilèges root.

### F048 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : L'image de base utilise le tag flottant `latest`, ce qui rend le build non reproductible et peut introduire des versions vulnérables ou cassantes sans contrôle.
- **Extrait** : `FROM node:latest`
- **Correction** : Figer une version précise, par exemple `FROM node:22-alpine` (idéalement avec son digest).

### F049 · mineure · `package.json:11`

- **Règle** : SEC-17
- **Problème** : Aucun package-lock.json n'est listé dans l'arborescence du dépôt, donc les dépendances transitives ne sont pas figées.
- **Extrait** : `"dependencies": {`
- **Correction** : Générer et commiter package-lock.json, puis utiliser npm ci en build.

### F050 · mineure · `src/routes/auth.js:45`

- **Règle** : SEC-08
- **Problème** : /mot-de-passe-oublie envoie un mail avec req.body.email non validé, et le jeton généré n'est ni stocké ni lié à un compte (réinitialisation inopérante, sans limitation de débit).
- **Extrait** : `mail.reinitialisation(req.body.email, jeton);`
- **Correction** : Valider le format de l'e-mail, enregistrer le hash du jeton avec expiration en base pour l'utilisateur concerné, et limiter le débit de la route.

### F051 · mineure · `src/routes/export.js:21`

- **Règle** : SEC-08
- **Problème** : Injection CSV (formula injection) : `motif` est fourni par l'utilisateur et écrit tel quel dans le CSV. Une valeur comme `=HYPERLINK(...)` ou `=cmd|...` s'exécute dans le tableur de l'agent qui ouvre l'export. Un `;` ou un saut de ligne casse aussi la structure du fichier.
- **Extrait** : `l.motif, l.statut, l.tarif].join(";")`
- **Correction** : Échapper chaque champ (guillemets doublés, entourer de guillemets) et préfixer d'une apostrophe les valeurs qui commencent par = + - @ ou une tabulation.

### F052 · mineure · `src/routes/salles.js:14`

- **Règle** : SEC-20
- **Problème** : L'erreur err2 de la requête des réservations est ignorée (resas || []), ce qui masque silencieusement les échecs de la base et renvoie des données incomplètes.
- **Extrait** : `function (err2, resas) {`
- **Correction** : Tester err2 et appeler next(err2) (une seule fois) au lieu de l'avaler.

### F053 · mineure · `src/server.js:1`

- **Règle** : LEARNED-12
- **Problème** : Le module dotenv est chargé mais n'est pas déclaré dans package.json : après un `npm install` propre, l'application plante au démarrage, ou elle dépend d'une version transitive non maîtrisée.
- **Extrait** : `require("dotenv").config();`
- **Correction** : Déclarer dotenv dans les dependencies avec une version figée.

### F054 · mineure · `src/server.js:19`

- **Règle** : LEARNED-06
- **Problème** : Aucun en-tête de sécurité HTTP : pas de helmet, et `x-powered-by: Express` n'est pas désactivé (Express 4.16.0 vulnérable). Rien n'empêche le sniffing MIME des fichiers servis dans /exports.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter `app.use(helmet())` et `app.disable("x-powered-by")`.

### F055 · mineure · `src/server.js:23`

- **Règle** : SEC-08
- **Problème** : Les parseurs `bodyParser.json` et `urlencoded` acceptent des corps de 50 Mo sur toutes les routes, y compris non authentifiées, ce qui facilite l'épuisement mémoire.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : Réduire la limite à une valeur raisonnable (ex. `100kb`) et ne l'augmenter que sur les routes qui en ont besoin.

### F056 · mineure · `src/server.js:36`

- **Règle** : OTHER
- **Problème** : La route publique `/api/sante` expose la version de l'application et la version de Node (`process.version`), utile pour cibler des vulnérabilités connues.
- **Extrait** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version });`
- **Correction** : Ne renvoyer que `{ statut: "ok" }` sur la route publique de santé.

### F057 · mineure · `src/utils/mail.js:16`

- **Règle** : SEC-20
- **Problème** : Dans `envoyer`, l'échec d'envoi est avalé : les appelants (dont `reinitialisation`, chemin d'authentification) ne savent jamais que le mail n'est pas parti.
- **Extrait** : `.catch(function (err) { console.error("Envoi impossible", err.message); });`
- **Correction** : Relancer l'erreur (`throw err`) après le log, ou retourner un statut d'échec exploitable par l'appelant.

### F058 · mineure · `src/utils/preferences.js:14`

- **Règle** : SEC-13
- **Problème** : Le cookie `prefs` posé dans ecrire() n'a aucune option HttpOnly, Secure ni SameSite, et n'est pas signé, donc il est modifiable et lisible côté client.
- **Extrait** : `res.cookie("prefs", Buffer.from(serialize.serialize(prefs)).toString("base64"));`
- **Correction** : Passer `{ httpOnly: true, secure: true, sameSite: "lax", signed: true }` à res.cookie et lire req.signedCookies.prefs dans lire().


## Green IT

### F059 · majeure · `Dockerfile:1`

- **Règle** : OTHER
- **Problème** : L'image de base `node:latest` est volumineuse (Debian complète) et non épinglée, d'où plus de stockage, de transfert et de builds non reproductibles.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image épinglée et légère comme `node:22-alpine` (ou `-slim`).

### F060 · majeure · `Dockerfile:4`

- **Règle** : GREEN-17
- **Problème** : `COPY . .` sans `.dockerignore` visible copie tout le contexte (node_modules, .env, exports, .git) dans l'image, ce qui l'alourdit inutilement.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un fichier `.dockerignore` excluant `node_modules`, `.git`, `.env` et `exports`, et copier d'abord `package*.json` avant le reste.

### F061 · majeure · `Dockerfile:8`

- **Règle** : OTHER
- **Problème** : Le conteneur lance le script `dev` (probablement avec watcher/nodemon) en production, ce qui consomme du CPU et de la mémoire inutilement.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : Lancer directement `CMD ["node", "src/server.js"]` avec `NODE_ENV=production`.

### F062 · majeure · `src/jobs/rappels.js:1`

- **Règle** : GREEN-05
- **Problème** : moment, dépendance volumineuse, n'est utilisée que pour un calcul de différence en heures (moment(resa.debut).diff(moment(), "hours")) dans verifier().
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer par du JavaScript natif : (new Date(resa.debut) - Date.now()) / 3600000, et retirer moment des dépendances.

### F063 · majeure · `src/jobs/rappels.js:7`

- **Règle** : GREEN-15
- **Problème** : verifier() charge toute la table reservations en mémoire à chaque exécution, sans filtre ni pagination, y compris les réservations passées ou déjà rappelées.
- **Extrait** : `db.all("SELECT * FROM reservations"`
- **Correction** : Ajouter une clause WHERE (debut dans les prochaines 24 h et rappel_envoye = 0), sélectionner uniquement les colonnes nécessaires et traiter par lots si besoin.

### F064 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13
- **Problème** : Dans verifier(), une requête SELECT * sur utilisateurs est exécutée pour chaque réservation (N+1), alors que seul l'email est utilisé.
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id]`
- **Correction** : Récupérer les réservations avec une jointure sur utilisateurs (SELECT r.*, u.email ...) en filtrant sur la fenêtre des 24 h et rappel_envoye = 0, au lieu d'une requête par réservation.

### F065 · majeure · `src/jobs/rappels.js:23`

- **Règle** : GREEN-12
- **Problème** : demarrer() lance verifier() toutes les 10 secondes, ce qui scanne toute la base alors que le rappel concerne la veille et peut se contenter d'une fréquence bien plus faible.
- **Extrait** : `setInterval(verifier, 10 * 1000);`
- **Correction** : Espacer l'intervalle (par exemple toutes les 15 à 60 minutes) ou utiliser un cron planifié plutôt qu'un polling de 10 s.

### F066 · majeure · `src/routes/export.js:16`

- **Règle** : GREEN-13
- **Problème** : La route /archive exécute un SELECT * sans LIMIT et charge toutes les réservations en mémoire (db.all) alors que seules 8 colonnes sont utilisées.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Correction** : Lister explicitement les colonnes (id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif) et lire par lots ou en flux (db.each / pagination) plutôt que db.all.

### F067 · majeure · `src/routes/salles.js:9`

- **Règle** : GREEN-15
- **Problème** : La route GET / renvoie toutes les salles avec toutes leurs réservations sans pagination ni LIMIT, donc la charge croît sans borne.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : Ajouter des paramètres `limit`/`offset` (LIMIT ? OFFSET ?) à la requête et ne charger que les colonnes nécessaires plutôt que SELECT *.

### F068 · majeure · `src/routes/salles.js:14`

- **Règle** : GREEN-13
- **Problème** : La route GET / exécute une requête SELECT * sur reservations pour chaque salle dans salles.forEach (N+1), au lieu d'une seule requête groupée.
- **Extrait** : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {`
- **Correction** : Remplacer la boucle par une seule requête `SELECT ... FROM reservations WHERE salle_id IN (...)` (ou un JOIN) puis regrouper les résultats en mémoire par salle_id.

### F069 · mineure · `package.json:22`

- **Règle** : GREEN-07
- **Problème** : `nodemon`, un outil de développement utilisé uniquement par le script `dev`, est déclaré dans `dependencies` et sera donc installé et embarqué en production (image Docker comprise).
- **Extrait** : `"nodemon": "2.0.2",`
- **Correction** : Déplacer `nodemon` dans `devDependencies` et installer en production avec `npm ci --omit=dev`.

### F070 · mineure · `package.json:23`

- **Règle** : GREEN-06
- **Problème** : Le paquet request (lourd et déprécié) est déclaré mais n'est importé nulle part dans src/. Il est pourtant installé en production et dans l'image Docker.
- **Extrait** : `"request": "2.88.0",`
- **Correction** : Supprimer la dépendance request. Supprimer aussi body-parser, redondant avec express.json/urlencoded.

### F071 · mineure · `src/routes/auth.js:29`

- **Règle** : GREEN-13
- **Problème** : La requête de la route /login utilise `SELECT *` et charge toutes les colonnes de `utilisateurs` alors que seuls id, email et role servent à signer le jeton.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '"`
- **Correction** : Remplacer `SELECT *` par `SELECT id, email, role` dans la requête de `/login`, pour ne lire et ne sérialiser que les colonnes nécessaires.

### F072 · mineure · `src/routes/export.js:21`

- **Règle** : GREEN-14
- **Problème** : La concaténation de la chaîne csv dans la boucle sur lignes recopie une chaîne de plus en plus grosse à chaque itération et garde tout le CSV en mémoire.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Accumuler les lignes dans un tableau puis faire un seul join("\n"), ou écrire en flux avec fs.createWriteStream.

### F073 · mineure · `src/routes/export.js:23`

- **Règle** : GREEN-14
- **Problème** : writeFileSync (et readFileSync ligne 33) bloque la boucle d'événements pendant l'écriture du CSV complet, gaspillant du CPU pour toutes les requêtes concurrentes.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Utiliser fs.promises.writeFile ou un flux d'écriture dans la route /archive.

### F074 · mineure · `src/routes/export.js:24`

- **Règle** : GREEN-11
- **Problème** : Chaque appel à /archive régénère le CSV complet et relance un processus zip externe, sans réutiliser un export déjà produit (pas de cache), ce qui est coûteux en CPU et I/O.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Mettre en cache l'archive générée (par durée ou version des données) et la réutiliser, ou compresser en flux avec zlib sans lancer de processus.

### F075 · mineure · `src/routes/export.js:33`

- **Règle** : GREEN-16
- **Problème** : La route /fichier charge l'archive entière en mémoire puis l'envoie via res.send, sans en-tête Cache-Control ni streaming.
- **Extrait** : `const contenu = fs.readFileSync(fichier);`
- **Correction** : Utiliser res.sendFile(fichier) ou fs.createReadStream(fichier).pipe(res) avec un en-tête Cache-Control adapté.

### F076 · mineure · `src/routes/reservations.js:12`

- **Règle** : GREEN-13
- **Problème** : La route GET `/:id` utilise `SELECT *` et transfère toutes les colonnes de `reservations` alors que seules certaines sont nécessaires au client.
- **Extrait** : `db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {`
- **Correction** : Lister explicitement les colonnes utiles dans le SELECT de la route GET (et celui du PUT, qui ne relit que les champs mis à jour).

### F077 · mineure · `src/routes/salles.js:2`

- **Règle** : GREEN-05
- **Problème** : Lodash entier est importé pour le seul usage de `_.sortBy(salles, "nom")` à la ligne 17, ce qui alourdit inutilement la dépendance.
- **Extrait** : `const _ = require("lodash");`
- **Correction** : Supprimer lodash et trier via `ORDER BY nom` dans la requête SQL ou avec `salles.sort((a, b) => a.nom.localeCompare(b.nom))`.

### F078 · mineure · `src/server.js:28`

- **Règle** : GREEN-16
- **Problème** : Le serveur Express n'active aucune compression (pas de middleware `compression`) et `express.static` pour `/exports` est utilisé sans option `maxAge`/`Cache-Control`, donc les réponses JSON et les exports sont renvoyés non compressés et re-téléchargés à chaque requête.
- **Extrait** : `express.static(path.join(__dirname, "../exports"))`
- **Correction** : Ajouter `app.use(compression())` avant les routes et passer `{ maxAge: "1d", etag: true }` à `express.static` pour les fichiers de `/exports`.

### F079 · mineure · `src/utils/mail.js:26`

- **Règle** : GREEN-14
- **Problème** : La fonction confirmation() relit le même gabarit confirmation.html depuis le disque, de façon synchrone et bloquante, à chaque envoi au lieu de le mettre en cache.
- **Extrait** : `fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8")`
- **Correction** : Lire le gabarit une seule fois au chargement du module (const modele = fs.readFileSync(...) en haut du fichier) et le réutiliser dans confirmation().


## Méthode

- Inventaire : 19 fichiers. Scanners déterministes (tailles, secrets, HTML) + 31 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 8 faux positifs retirés, 8 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
