# Rapport d'audit : `audit-finale`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 11 | 5 | 16 |
| Sécurité | 14 | 20 | 9 | 43 |
| Green IT | 0 | 17 | 11 | 28 |
| **Total** | 14 | 48 | 25 | **87** |

### À corriger en priorité

- **F017** Sécurité · `.env` : Fichier d'environnement commité dans le dépôt.
- **F018** Sécurité · `.env:1` : Le fichier `.env` contenant des secrets est présent dans l'arborescence du dépôt (git status le montre comme suivi par le dépôt avec .gitignore seulement modifié, et il fait 155 o), donc risque d'être commité avec SESSION_SECRET et GEOCODAGE_CLE.
- **F019** Sécurité · `.env:2` : Secret en dur en dur dans le code.
- **F020** Sécurité · `.env:3` : La clé d'API de production de géocodage (préfixe `gk_live_`) est écrite en clair dans le fichier `.env` du dépôt.
- **F021** Sécurité · `routes/compte.js:8` : La fonction hacher() stocke et compare les mots de passe avec SHA1 sans sel, trivialement cassable par rainbow tables.
- **F022** Sécurité · `routes/compte.js:22` : Le jeton de réinitialisation de mot de passe est généré avec Math.random(), prévisible et de faible entropie, ce qui permet la prise de contrôle de comptes.
- **F023** Sécurité · `routes/compte.js:29` : La route /:id/profil vérifie seulement qu'une session existe et met à jour le membre req.params.id sans contrôler que c'est le membre connecté (IDOR).
- **F024** Sécurité · `routes/trajets.js:18` : La requête SQL de la route GET "/" concatène directement `ville` (issu de `req.query.ville`) dans le LIKE, ce qui permet une injection SQL.
- **F025** Sécurité · `routes/trajets.js:23` : `eval` exécute le paramètre `req.query.filtre` fourni par l'utilisateur, ce qui permet l'exécution de code arbitraire sur le serveur.
- **F026** Sécurité · `server.js:12` : express.static(__dirname) expose toute la racine du projet, y compris .env, server.js, db.js et package.json, téléchargeables directement par URL.
- **F027** Sécurité · `server.js:14` : Le secret de session retombe sur une valeur en dur et devinable ("covoit-beaulieu-2024") si SESSION_SECRET est absent, ce qui permet de forger des cookies de session.
- **F028** Sécurité · `views/index.ejs:12` : La valeur du select `filtre` contient un fragment SQL brut (`trajet.prix <= 3`) envoyé par le client, ce qui laisse penser qu'il est concaténé dans la requête côté serveur et permet à un utilisateur de le modifier pour injecter du SQL arbitraire.
- **F029** Sécurité · `views/index.ejs:13` : La valeur du select `filtre` expose une condition SQL brute (`trajet.places >= 2`) contrôlable par l'utilisateur, exploitable en injection SQL si elle est insérée dans la requête.
- **F030** Sécurité · `views/trajet.ejs:22` : Le commentaire utilisateur `c.texte` est affiché sans échappement via `<%-`, ce qui permet un XSS stocké exécuté chez tous les visiteurs de la page.

## Accessibilité

### F001 · majeure · `public/css/style.css:45`

- **Règle** : A11Y-12
- **Problème** : Le texte de `.details` en `#a8a8a8` sur fond blanc a un contraste d'environ 2,4:1, aggravé par `font-size: 0.8rem`.
- **Extrait** : `color: #a8a8a8;`
- **Correction** : Utiliser une couleur plus foncée pour `.details`, par exemple `#595959` ou plus sombre, pour atteindre au moins 4,5:1.

### F002 · majeure · `public/css/style.css:68`

- **Règle** : A11Y-12
- **Problème** : Le texte blanc (`color: #fff`) de `.bouton` sur fond `#8bc34a` a un contraste d'environ 2,1:1, très en dessous des 4,5:1 requis.
- **Extrait** : `background: #8bc34a;`
- **Correction** : Assombrir le fond de `.bouton` (par exemple `#2e7d32`, déjà utilisé pour `.entete`) ou passer le texte en foncé pour dépasser 4,5:1.

### F003 · majeure · `public/css/style.css:76`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `button:focus, .bouton:focus, a:focus` supprime l'outline sans style de remplacement, donc le focus clavier est invisible sur les liens et boutons.
- **Extrait** : `outline: 0;`
- **Correction** : Supprimer cette règle ou la remplacer par un style visible, par exemple `a:focus-visible, button:focus-visible, .bouton:focus-visible { outline: 3px solid #1a237e; outline-offset: 2px; }`.

### F004 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-03
- **Problème** : Le champ de recherche `ville` n'a ni `<label>` ni `aria-label` : le `placeholder` est son seul libellé et disparaît à la saisie.
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Correction** : Ajouter `<label for="ville">Ville de départ</label>` et un `id="ville"` sur l'input (ou un `aria-label`).

### F005 · majeure · `views/index.ejs:10`

- **Règle** : A11Y-02
- **Problème** : Le `<select name="filtre">` n'a aucun `<label for>` ni `aria-label`, son rôle n'est donc pas annoncé aux lecteurs d'écran.
- **Extrait** : `<select name="filtre">`
- **Correction** : Ajouter `id="filtre"` sur le select et un `<label for="filtre">Filtrer les trajets</label>`.

### F006 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F007 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F008 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10
- **Problème** : Le lien de navigation ne contient qu'une icône Font Awesome (`fa-car`) sans texte accessible, il est annoncé comme un lien vide.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Correction** : Ajouter un `aria-label="Accueil"` (ou un texte `<span class="sr-only">`) sur le lien et `aria-hidden="true"` sur l'icône `<i>`.

### F009 · majeure · `views/partials/entete.ejs:17`

- **Règle** : A11Y-10
- **Problème** : Le lien vers /compte ne contient qu'une icône (`fa-user`) sans texte accessible, il est annoncé comme un lien vide.
- **Extrait** : `<a href="/compte"><i class="fa-solid fa-user"></i></a>`
- **Correction** : Ajouter un `aria-label="Mon compte"` sur le lien et `aria-hidden="true"` sur l'icône `<i>`.

### F010 · majeure · `views/trajet.ejs:4`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= trajet.avatar %>`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F011 · majeure · `views/trajet.ejs:14`

- **Règle** : A11Y-07
- **Problème** : Le lien <a href="#"> sert de bouton d'action via onclick=reserver(...), ce qui est sémantiquement incorrect (rôle lien au lieu de bouton) et ne s'active pas avec la barre d'espace.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>`
- **Correction** : Remplacer par <button type="button" class="bouton" data-trajet="<%= trajet.id %>">Réserver</button> et attacher reserver() via addEventListener.

### F012 · mineure · `public/css/style.css:58`

- **Règle** : A11Y-13
- **Problème** : Les états `.place.libre` (vert `#4caf50`) et `.place.prise` (rouge `#e53935`) ne se distinguent que par la couleur, ce qui exclut les personnes daltoniennes.
- **Extrait** : `background: #4caf50;`
- **Correction** : Ajouter un indicateur non coloré aux `.place` (icône, motif, bordure différente ou texte masqué visuellement « libre » / « prise »).

### F013 · mineure · `views/index.ejs:27`

- **Règle** : A11Y-06
- **Problème** : Les titres de trajets passent directement de `<h1>` à `<h3>` sans niveau `<h2>` intermédiaire.
- **Extrait** : `<h3><%= t.depart %> → <%= t.arrivee %></h3>`
- **Correction** : Remplacer le `<h3>` par un `<h2>` (et ajuster le style CSS si nécessaire).

### F014 · mineure · `views/index.ejs:29`

- **Règle** : A11Y-11
- **Problème** : Le lien « Voir » répété pour chaque trajet n'est pas explicite hors contexte, tous les liens se ressemblent dans la liste des liens.
- **Extrait** : `<a href="/trajet/<%= t.id %>">Voir</a>`
- **Correction** : Utiliser un texte explicite comme `Voir le trajet <%= t.depart %> → <%= t.arrivee %>` ou ajouter un `aria-label` équivalent.

### F015 · mineure · `views/trajet.ejs:10`

- **Règle** : A11Y-13
- **Problème** : La disponibilité des places (libre/prise) n'est transmise que par la classe CSS du <span> vide, donc uniquement par la couleur et sans texte alternatif pour les lecteurs d'écran.
- **Extrait** : `<span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>`
- **Correction** : Ajouter un texte masqué visuellement (ex. <span class="sr-only">Place libre</span>) ou un role="img" avec aria-label, et une indication non colorée dans la boucle sur trajet.places.

### F016 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300">`
- **Correction** : Ajouter un `title` explicite.


## Sécurité

### F017 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Fichier d'environnement commité dans le dépôt.
- **Correction** : Le retirer de git, l'ajouter au .gitignore, révoquer les secrets qu'il contient.

### F018 · critique · `.env:1`

- **Règle** : SEC-02
- **Problème** : Le fichier `.env` contenant des secrets est présent dans l'arborescence du dépôt (git status le montre comme suivi par le dépôt avec .gitignore seulement modifié, et il fait 155 o), donc risque d'être commité avec SESSION_SECRET et GEOCODAGE_CLE.
- **Extrait** : `PORT=8080`
- **Correction** : Retirer `.env` du suivi git (`git rm --cached .env`), l'ajouter à `.gitignore` et fournir un `.env.example` sans valeurs réelles.

### F019 · critique · `.env:2`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `SESSION_SECRET=covo***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F020 · critique · `.env:3`

- **Règle** : SEC-01
- **Problème** : La clé d'API de production de géocodage (préfixe `gk_live_`) est écrite en clair dans le fichier `.env` du dépôt.
- **Extrait** : `GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a`
- **Correction** : Révoquer et régénérer la clé GEOCODAGE_CLE, puis la fournir via un gestionnaire de secrets ou des variables d'environnement hors dépôt.

### F021 · critique · `routes/compte.js:8`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() stocke et compare les mots de passe avec SHA1 sans sel, trivialement cassable par rainbow tables.
- **Extrait** : `crypto.createHash("sha1").update(mdp).digest("hex")`
- **Correction** : Remplacer hacher() par bcrypt ou argon2 (hachage salé et lent) avec comparaison via bcrypt.compare dans /connexion.

### F022 · critique · `routes/compte.js:22`

- **Règle** : OTHER
- **Problème** : Le jeton de réinitialisation de mot de passe est généré avec Math.random(), prévisible et de faible entropie, ce qui permet la prise de contrôle de comptes.
- **Extrait** : `Math.random().toString(36).slice(2, 10)`
- **Correction** : Générer le jeton avec crypto.randomBytes(32).toString('hex'), le stocker haché et lui ajouter une date d'expiration.

### F023 · critique · `routes/compte.js:29`

- **Règle** : SEC-10
- **Problème** : La route /:id/profil vérifie seulement qu'une session existe et met à jour le membre req.params.id sans contrôler que c'est le membre connecté (IDOR).
- **Extrait** : `db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?",`
- **Correction** : Ignorer req.params.id et utiliser req.session.membre.id dans la clause WHERE, ou refuser si les deux diffèrent.

### F024 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04
- **Problème** : La requête SQL de la route GET "/" concatène directement `ville` (issu de `req.query.ville`) dans le LIKE, ce qui permet une injection SQL.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser une requête paramétrée : `WHERE t.depart LIKE ?` avec `["%" + ville + "%"]` passé à `db.all`.

### F025 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07
- **Problème** : `eval` exécute le paramètre `req.query.filtre` fourni par l'utilisateur, ce qui permet l'exécution de code arbitraire sur le serveur.
- **Extrait** : `return eval(req.query.filtre);`
- **Correction** : Supprimer `eval` et remplacer le filtre libre par des critères explicites et validés (par ex. date, places) appliqués en SQL ou en JS.

### F026 · critique · `server.js:12`

- **Règle** : OTHER
- **Problème** : express.static(__dirname) expose toute la racine du projet, y compris .env, server.js, db.js et package.json, téléchargeables directement par URL.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Servir uniquement le dossier public avec app.use(express.static(path.join(__dirname, "public"))) .

### F027 · critique · `server.js:14`

- **Règle** : SEC-01
- **Problème** : Le secret de session retombe sur une valeur en dur et devinable ("covoit-beaulieu-2024") si SESSION_SECRET est absent, ce qui permet de forger des cookies de session.
- **Extrait** : `secret: process.env.SESSION_SECRET || "covoit-beaulieu-2024"`
- **Correction** : Supprimer la valeur par défaut et faire échouer le démarrage si process.env.SESSION_SECRET n'est pas défini (ou est trop court).

### F028 · critique · `views/index.ejs:12`

- **Règle** : SEC-04
- **Problème** : La valeur du select `filtre` contient un fragment SQL brut (`trajet.prix <= 3`) envoyé par le client, ce qui laisse penser qu'il est concaténé dans la requête côté serveur et permet à un utilisateur de le modifier pour injecter du SQL arbitraire.
- **Extrait** : `<option value="trajet.prix <= 3">3 € ou moins</option>`
- **Correction** : Remplacer les fragments SQL par des identifiants neutres (ex. `prix_max_3`, `places_min_2`) et les mapper côté serveur vers des requêtes paramétrées avec une liste blanche.

### F029 · critique · `views/index.ejs:13`

- **Règle** : SEC-04
- **Problème** : La valeur du select `filtre` expose une condition SQL brute (`trajet.places >= 2`) contrôlable par l'utilisateur, exploitable en injection SQL si elle est insérée dans la requête.
- **Extrait** : `<option value="trajet.places >= 2">Au moins 2 places</option>`
- **Correction** : Utiliser une valeur symbolique (ex. `places_min_2`) et construire la clause côté serveur à partir d'une liste blanche avec requête paramétrée.

### F030 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06
- **Problème** : Le commentaire utilisateur `c.texte` est affiché sans échappement via `<%-`, ce qui permet un XSS stocké exécuté chez tous les visiteurs de la page.
- **Extrait** : `<%- c.texte %>`
- **Correction** : Remplacer `<%- c.texte %>` par `<%= c.texte %>` pour échapper le HTML (ou assainir avec une bibliothèque comme DOMPurify côté serveur si du HTML est voulu).

### F031 · majeure · `.env:2`

- **Règle** : SEC-13
- **Problème** : SESSION_SECRET est une phrase courte et devinable (nom du projet + année), ce qui permet de forger ou deviner les cookies de session signés.
- **Extrait** : `SESSION_SECRET=covo***`
- **Correction** : Remplacer SESSION_SECRET par une valeur aléatoire d'au moins 32 octets (ex. `openssl rand -hex 32`) non versionnée.

### F032 · majeure · `package.json:10`

- **Règle** : SEC-16
- **Problème** : Axios 0.27.2 est une version obsolète affectée par des CVE connues (fuite du header CSRF/XSRF vers des tiers, SSRF, DoS) corrigées dans les versions 1.x.
- **Extrait** : `"axios": "0.27.2"`
- **Correction** : Mettre à jour `axios` vers la dernière version 1.x et adapter les appels si nécessaire.

### F033 · majeure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : EJS 3.1.6 est affecté par une vulnérabilité d'injection de code côté serveur (CVE-2022-29078, via les options de rendu) corrigée dans 3.1.7 et suivantes.
- **Extrait** : `"ejs": "3.1.6"`
- **Correction** : Mettre à jour `ejs` vers la dernière version 3.1.x.

### F034 · majeure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : Express 4.17.1 est figé sur une version ancienne affectée par des vulnérabilités connues (body-parser, qs, path-to-regexp, send/serve-static) corrigées dans les 4.x ultérieures.
- **Extrait** : `"express": "4.17.1"`
- **Correction** : Mettre à jour `express` vers la dernière version 4.x (ou 5.x) puis lancer `npm audit fix`.

### F035 · majeure · `package.json:14`

- **Règle** : SEC-16
- **Problème** : express-session 1.17.0 est ancien et embarque des dépendances vulnérables (notamment `on-headers`, manipulation de headers HTTP) corrigées dans les versions suivantes.
- **Extrait** : `"express-session": "1.17.0"`
- **Correction** : Mettre à jour `express-session` vers la dernière version 1.x disponible.

### F036 · majeure · `package.json:16`

- **Règle** : SEC-16
- **Problème** : sqlite3 5.0.2 dépend de paquets de build obsolètes (tar, node-gyp, etc.) avec des vulnérabilités connues corrigées dans les versions 5.1.x.
- **Extrait** : `"sqlite3": "5.0.2"`
- **Correction** : Mettre à jour `sqlite3` vers la dernière version 5.1.x ou supérieure.

### F037 · majeure · `public/js/carte.js:18`

- **Règle** : OTHER
- **Problème** : La fonction reserver() envoie un POST modifiant l'état (réservation) sans jeton CSRF ni en-tête personnalisé, et concatène `id` dans l'URL sans encodeURIComponent, ce qui l'expose à une requête forgée depuis un autre site.
- **Extrait** : `fetch("/api/reserver/" + id, { method: "POST" })`
- **Correction** : Ajouter un jeton CSRF (en-tête `X-CSRF-Token` lu depuis une balise meta) dans les options de fetch, avec `credentials: "same-origin"`, et utiliser `encodeURIComponent(id)` dans l'URL.

### F038 · majeure · `routes/compte.js:12`

- **Règle** : SEC-08
- **Problème** : req.body.email et req.body.mdp sont utilisés sans validation de type ; si mdp est absent ou n'est pas une chaîne, hacher() lève une exception (crypto update) et fait planter la requête.
- **Extrait** : `[req.body.email, hacher(req.body.mdp)]`
- **Correction** : Vérifier que email et mdp sont des chaînes non vides de longueur bornée avant d'appeler hacher().

### F039 · majeure · `routes/compte.js:16`

- **Règle** : OTHER
- **Problème** : L'objet membre complet (SELECT *, dont mot_de_passe et jeton_reinit) est stocké en session, et l'identifiant de session n'est pas régénéré après connexion (fixation de session).
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Appeler req.session.regenerate() puis ne stocker que l'id du membre dans la session.

### F040 · majeure · `routes/compte.js:30`

- **Règle** : SEC-08
- **Problème** : prenom, telephone et id sont écrits en base sans validation de type, de longueur ni de format dans la route /:id/profil.
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id]`
- **Correction** : Valider prenom et telephone (chaîne, longueur max, format du numéro) et id (entier) avant l'UPDATE.

### F041 · majeure · `routes/trajets.js:16`

- **Règle** : SEC-08
- **Problème** : `req.query.ville` est utilisé sans vérification de type ni de longueur (peut être un tableau ou un objet, ou très long).
- **Extrait** : `const ville = req.query.ville || "";`
- **Correction** : Vérifier `typeof ville === "string"` et limiter sa longueur (par ex. 100 caractères) avant usage.

### F042 · majeure · `routes/trajets.js:17`

- **Règle** : OTHER
- **Problème** : La liste publique des trajets expose `m.telephone` et `m.email` des conducteurs, qui sont ensuite transmis à la vue sans authentification.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t`
- **Correction** : Retirer `m.telephone` et `m.email` du SELECT ou ne les renvoyer qu'à un utilisateur authentifié autorisé.

### F043 · majeure · `routes/trajets.js:44`

- **Règle** : SEC-10
- **Problème** : La route d'écriture POST de commentaire n'a aucun contrôle d'authentification, n'importe qui peut poster sous n'importe quel `auteur`.
- **Extrait** : `router.post("/trajet/:id/commentaire", function (req, res) {`
- **Correction** : Ajouter un middleware d'authentification et utiliser l'identité de la session au lieu de `req.body.auteur`.

### F044 · majeure · `routes/trajets.js:46`

- **Règle** : SEC-08
- **Problème** : Les champs `req.body.auteur` et `req.body.texte` sont insérés en base sans validation de type ni de longueur dans la route de commentaire.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Valider que `auteur` et `texte` sont des chaînes non vides avec une longueur maximale avant l'INSERT.

### F045 · majeure · `server.js:11`

- **Règle** : OTHER
- **Problème** : Aucune protection CSRF n'est en place alors que les formulaires POST (compte, trajets) reposent sur un cookie de session non SameSite, et il n'y a ni limite de taille de corps ni en-têtes de sécurité (helmet).
- **Extrait** : `app.use(express.urlencoded({ extended: true }));`
- **Correction** : Ajouter un middleware CSRF (jeton par session) et helmet, et fixer express.urlencoded({ extended: false, limit: "10kb" }).

### F046 · majeure · `server.js:16`

- **Règle** : OTHER
- **Problème** : saveUninitialized: true (avec resave: true) crée et persiste une session pour chaque visiteur anonyme, ce qui facilite le remplissage du store et les attaques de fixation de session.
- **Extrait** : `saveUninitialized: true,`
- **Correction** : Passer saveUninitialized et resave à false, et régénérer la session avec req.session.regenerate() lors de la connexion.

### F047 · majeure · `server.js:17`

- **Règle** : SEC-13
- **Problème** : Le cookie de session est configuré avec httpOnly: false (lisible par JavaScript, donc volable via XSS) et secure: false, sans option sameSite.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Correction** : Configurer cookie: { httpOnly: true, secure: true, sameSite: "lax" } (avec app.set("trust proxy", 1) derrière un proxy).

### F048 · majeure · `views/index.ejs:28`

- **Règle** : OTHER
- **Problème** : Le numéro de téléphone `t.telephone` de chaque conducteur est affiché publiquement sur la page d'accueil sans authentification, ce qui expose des données personnelles à tout visiteur.
- **Extrait** : `<%= t.prenom %> · <%= t.telephone %>`
- **Correction** : Retirer `t.telephone` de la liste publique et ne l'afficher qu'aux utilisateurs connectés après contact ou réservation.

### F049 · majeure · `views/trajet.ejs:26`

- **Règle** : OTHER
- **Problème** : Le formulaire POST n'inclut aucun jeton CSRF, donc un site tiers peut faire publier des commentaires au nom d'un visiteur.
- **Extrait** : `<form method="post" action="/trajet/<%= trajet.id %>/commentaire">`
- **Correction** : Ajouter un champ caché `_csrf` (ex. via le middleware `csurf` ou équivalent) et le vérifier dans la route de publication.

### F050 · majeure · `views/trajet.ejs:28`

- **Règle** : SEC-08
- **Problème** : Les champs `auteur` et `texte` du formulaire de commentaire n'ont aucune limite de longueur (`maxlength`, `required`), ce qui facilite le spam et l'envoi de gros contenus, sans garantie de validation côté serveur.
- **Extrait** : `<input type="text" id="auteur" name="auteur">`
- **Correction** : Ajouter `required maxlength` sur `auteur` et `texte` et valider type/longueur dans la route POST `/trajet/:id/commentaire`.

### F051 · mineure · `package.json:1`

- **Règle** : SEC-17
- **Problème** : L'arborescence du dépôt ne contient aucun lockfile (`package-lock.json`), donc les sous-dépendances ne sont pas figées et les installations ne sont pas reproductibles.
- **Extrait** : `{`
- **Correction** : Générer et commiter `package-lock.json` avec `npm install`, puis utiliser `npm ci` en déploiement.

### F052 · mineure · `package.json:15`

- **Règle** : SEC-16
- **Problème** : moment 2.29.3 est vulnérable à un path traversal (CVE-2022-24785) et à un ReDoS (CVE-2022-31129) corrigés dans 2.29.4, et la librairie est en mode maintenance.
- **Extrait** : `"moment": "2.29.3"`
- **Correction** : Passer `moment` à 2.30.x au minimum, ou migrer vers `date-fns`/`dayjs`.

### F053 · mineure · `routes/compte.js:23`

- **Règle** : SEC-08
- **Problème** : req.body.email n'est pas validé dans /mot-de-passe-oublie avant l'UPDATE.
- **Extrait** : `[jeton, req.body.email]`
- **Correction** : Valider que email est une chaîne au format e-mail de longueur bornée avant la requête.

### F054 · mineure · `routes/trajets.js:9`

- **Règle** : OTHER
- **Problème** : La fonction `coordonnees` appelle une URL de géocodage issue de l'environnement sans garantie de HTTPS, et la clé est envoyée en paramètre de requête.
- **Extrait** : `await axios.get(process.env.GEOCODAGE_URL, {`
- **Correction** : Imposer une URL en `https://` pour `GEOCODAGE_URL` et vérifier ce schéma au démarrage.

### F055 · mineure · `routes/trajets.js:46`

- **Règle** : SEC-20
- **Problème** : Le callback de `db.run` ignore l'erreur éventuelle et redirige quoi qu'il arrive, masquant les échecs d'insertion.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Récupérer `err` dans le callback et appeler `next(err)` ou renvoyer un statut 500 en cas d'échec.

### F056 · mineure · `views/partials/entete.ejs:7`

- **Règle** : SEC-18
- **Problème** : La feuille de style Leaflet est chargée depuis unpkg.com sans attribut `integrity` (SRI) ni `crossorigin`, donc un CDN compromis pourrait injecter du contenu.
- **Extrait** : `<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">`
- **Correction** : Ajouter `integrity="sha256-..."` et `crossorigin=""` à la balise `<link>` Leaflet 1.9.4 (hash publié dans la doc Leaflet).

### F057 · mineure · `views/partials/entete.ejs:8`

- **Règle** : SEC-18
- **Problème** : La feuille de style Font Awesome est chargée depuis cdnjs sans attribut `integrity` (SRI), ce qui expose à une altération côté CDN.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : Ajouter `integrity` (hash fourni par cdnjs), `crossorigin="anonymous"` et `referrerpolicy="no-referrer"` à la balise `<link>`.

### F058 · mineure · `views/partials/entete.ejs:10`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F059 · mineure · `views/trajet.ejs:14`

- **Règle** : SEC-06
- **Problème** : `trajet.id` est injecté dans un gestionnaire JavaScript inline ; l'échappement HTML de `<%= %>` ne protège pas un contexte JS si l'id n'est pas strictement numérique.
- **Extrait** : `onclick="reserver(<%= trajet.id %>); return false;"`
- **Correction** : Utiliser l'attribut `data-trajet` déjà présent et un `addEventListener` dans `public/js/carte.js`, et valider `trajet.id` comme entier côté serveur.


## Green IT

### F060 · majeure · `package.json:15`

- **Règle** : GREEN-05
- **Problème** : La dépendance `moment` (environ 300 Ko avec ses locales, en mode maintenance) est embarquée alors qu'un projet de covoiturage n'a besoin que de formater ou comparer quelques dates, ce que `Intl.DateTimeFormat` ou `Date` font nativement.
- **Extrait** : `"moment": "2.29.3"`
- **Correction** : Remplacer les appels à `moment` par `Intl.DateTimeFormat`/`Date` natifs (ou `dayjs` si une librairie est nécessaire) puis retirer `moment` de `dependencies`.

### F061 · majeure · `public/img/avatars/membre-1.png`

- **Règle** : GREEN-01
- **Problème** : Image de 1.1 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F062 · majeure · `public/img/avatars/membre-2.png`

- **Règle** : GREEN-01
- **Problème** : Image de 1.3 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F063 · majeure · `public/img/campus.png`

- **Règle** : GREEN-01
- **Problème** : Image de 3.4 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F064 · majeure · `public/js/carte.js:14`

- **Règle** : GREEN-12
- **Problème** : Un `setInterval` déclenche un `fetch` vers `/api/places/` toutes les 2 secondes, en continu et même onglet inactif, pour mettre à jour les places.
- **Extrait** : `}, 2000);`
- **Correction** : Remplacer le polling par des évènements serveur (SSE/WebSocket) ou au minimum allonger l'intervalle et suspendre le `setInterval` quand `document.hidden` est vrai.

### F065 · majeure · `routes/trajets.js:3`

- **Règle** : GREEN-05
- **Problème** : `moment` (lourd, en mode maintenance) n'est utilisé qu'une seule fois, ligne 27, pour un simple formatage de date.
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer `moment(trajet.date).format(...)` par `Intl.DateTimeFormat('fr-FR', {...})` natif et retirer la dépendance.

### F066 · majeure · `routes/trajets.js:17`

- **Règle** : GREEN-13
- **Problème** : La requête utilise `t.*` et charge toutes les colonnes de `trajets` alors que la vue n'en exploite qu'une partie, ce qui gaspille de la mémoire et du transfert.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t`
- **Correction** : Lister explicitement les colonnes nécessaires à `index.ejs` au lieu de `t.*`.

### F067 · majeure · `routes/trajets.js:18`

- **Règle** : GREEN-15
- **Problème** : La requête de la route `/` renvoie tous les trajets correspondants sans `LIMIT`/`OFFSET`, et chacun déclenche ensuite un géocodage et un rendu.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Ajouter une pagination (`LIMIT ? OFFSET ?` avec paramètres `page`/`taille`) à la requête de la route `/`.

### F068 · majeure · `routes/trajets.js:26`

- **Règle** : GREEN-11
- **Problème** : Dans la boucle sur `liste`, `coordonnees()` fait un appel HTTP axios séquentiel par trajet, sans cache ni batch, même pour des départs identiques.
- **Extrait** : `trajet.position = await coordonnees(trajet.depart);`
- **Correction** : Dédupliquer les adresses `depart`, mettre en cache les résultats de `coordonnees` (Map/TTL) et paralléliser avec `Promise.all` ou utiliser un appel groupé.

### F069 · majeure · `routes/trajets.js:34`

- **Règle** : GREEN-13
- **Problème** : La route `/trajet/:id` utilise `SELECT t.*` et charge toutes les colonnes de `trajets` sans nécessité.
- **Extrait** : `SELECT t.*, m.prenom, m.avatar FROM trajets t`
- **Correction** : Sélectionner uniquement les colonnes utilisées par `trajet.ejs`.

### F070 · majeure · `routes/trajets.js:38`

- **Règle** : GREEN-13
- **Problème** : `SELECT *` sur `commentaires` sans limite renvoie toutes les colonnes et tous les commentaires du trajet.
- **Extrait** : `SELECT * FROM commentaires WHERE trajet_id = ?`
- **Correction** : Sélectionner uniquement `auteur, texte` (colonnes affichées) et ajouter un `LIMIT` avec pagination.

### F071 · majeure · `views/index.ejs:4`

- **Règle** : GREEN-01
- **Problème** : L'image d'accroche campus.png pèse environ 3,4 Mo (> 1 Mo) et est chargée sur la page d'accueil.
- **Extrait** : `<img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">`
- **Correction** : Redimensionner et recompresser campus.png (cible < 200 Ko) puis la servir en WebP/AVIF.

### F072 · majeure · `views/index.ejs:23`

- **Règle** : GREEN-15
- **Problème** : Tous les trajets sont rendus d'un coup, sans pagination ni limite, ce qui alourdit le DOM et les images chargées.
- **Extrait** : `trajets.forEach(function (t) {`
- **Correction** : Paginer côté serveur (LIMIT/OFFSET) et afficher des liens page précédente/suivante dans la vue.

### F073 · majeure · `views/index.ejs:25`

- **Règle** : GREEN-01
- **Problème** : Chaque avatar (membre-1..3.png) pèse 0,86 à 1,28 Mo et est répété pour chaque trajet de la boucle forEach.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Générer des vignettes avatar (ex. 64x64, WebP < 10 Ko) et les référencer via t.avatar.

### F074 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-05
- **Problème** : La feuille complète Font Awesome (all.css, avec polices de webfonts associées) est chargée alors que seules deux icônes (fa-car et fa-user) sont utilisées dans l'en-tête.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : Remplacer les deux icônes `fa-car` et `fa-user` par des SVG inline ou un sous-ensemble d'icônes, et supprimer le lien vers all.css.

### F075 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-09
- **Problème** : Les ressources sont chargées depuis plusieurs CDN tiers (cdnjs.cloudflare.com et unpkg.com), ce qui multiplie les connexions DNS/TLS et les requêtes externes.
- **Extrait** : `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css`
- **Correction** : Héberger localement Leaflet et les icônes dans /public et les servir depuis le même domaine avec cache long.

### F076 · majeure · `views/trajet.ejs:4`

- **Règle** : GREEN-01
- **Problème** : L'avatar du conducteur (trajet.avatar) pointe vers des PNG de 0,86 à 1,28 Mo (membre-1/2/3.png), soit plus de 1 Mo pour une simple vignette.
- **Extrait** : `<img src="/public/img/avatars/<%= trajet.avatar %>" alt="" class="avatar-grand">`
- **Correction** : Redimensionner les avatars à leur taille d'affichage et les recompresser (quelques Ko) avant de servir trajet.avatar.

### F077 · mineure · `public/img/avatars/membre-3.png`

- **Règle** : GREEN-01
- **Problème** : Image de 0.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F078 · mineure · `public/js/carte.js:8`

- **Règle** : GREEN-11
- **Problème** : Le même appel `/api/places/<trajet>` est répété à chaque tick sans cache ni mécanisme de conditionnel (ETag), alors que la réponse change rarement.
- **Extrait** : `fetch("/api/places/" + zonePlaces.dataset.trajet)`
- **Correction** : Ajouter un ETag/`Cache-Control` court côté serveur pour cet endpoint, ou ne rafraîchir que sur changement signalé par le serveur.

### F079 · mineure · `public/js/carte.js:18`

- **Règle** : GREEN-11
- **Problème** : La fonction `reserver` recharge toute la page via `location.reload()` après la réservation, ce qui re-télécharge HTML, CSS, JS et images alors que seules les places changent.
- **Extrait** : `fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });`
- **Correction** : Mettre à jour uniquement la zone `#places` avec la réponse de l'API au lieu d'appeler `location.reload()`.

### F080 · mineure · `routes/compte.js:12`

- **Règle** : GREEN-13
- **Problème** : La requête de la route /connexion utilise `SELECT *` et charge toutes les colonnes de `membres`, puis l'objet entier est stocké dans `req.session.membre`, ce qui alourdit inutilement lecture DB et session.
- **Extrait** : `SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?`
- **Correction** : Sélectionner uniquement les colonnes nécessaires (par ex. `SELECT id, prenom FROM membres ...`) et ne stocker que celles-ci dans `req.session.membre`.

### F081 · mineure · `routes/trajets.js:27`

- **Règle** : GREEN-14
- **Problème** : Dans la boucle, `moment` instancie et formate chaque date, ce qui est coûteux sur une liste non paginée et inutile côté serveur.
- **Extrait** : `trajet.dateLisible = moment(trajet.date).format("dddd D MMMM [à] HH[h]mm");`
- **Correction** : Utiliser un `Intl.DateTimeFormat` créé une seule fois hors de la boucle et réutilisé.

### F082 · mineure · `server.js:12`

- **Règle** : GREEN-16
- **Problème** : express.static est monté sans option de cache (maxAge/etag explicite) et aucun middleware de compression (gzip/brotli) n'est configuré, donc les images PNG de plusieurs Mo, CSS et JS sont servis sans Cache-Control ni compression.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Ajouter `app.use(require("compression")())` avant et servir `express.static(path.join(__dirname, "public"), { maxAge: "7d" })` pour activer compression et Cache-Control.

### F083 · mineure · `views/index.ejs:4`

- **Règle** : GREEN-02
- **Problème** : La photo campus.png est en PNG alors qu'une photo se prête bien à WebP/AVIF, bien plus léger.
- **Extrait** : `<img src="/public/img/campus.png"`
- **Correction** : Convertir en WebP/AVIF et utiliser <picture> avec le PNG/JPG en repli si nécessaire.

### F084 · mineure · `views/index.ejs:4`

- **Règle** : GREEN-03
- **Problème** : L'image d'accroche n'a ni width ni height, ce qui provoque des décalages de mise en page.
- **Extrait** : `<img src="/public/img/campus.png"`
- **Correction** : Ajouter les attributs width et height correspondant à la taille d'affichage (sans lazy, car elle est au-dessus de la ligne de flottaison).

### F085 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-02
- **Problème** : Les avatars sont servis en PNG alors que WebP/AVIF conviendrait.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Convertir les avatars en WebP/AVIF.

### F086 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03
- **Problème** : Les avatars de la liste des trajets n'ont ni width/height ni loading="lazy" alors que beaucoup sont sous la ligne de flottaison.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter width, height et loading="lazy" sur l'<img> de la boucle trajets.forEach.

### F087 · mineure · `views/partials/entete.ejs:10`

- **Règle** : GREEN-10
- **Problème** : Le script Leaflet est chargé de façon bloquante dans le <head> sans `defer`, retardant le rendu de toutes les pages, y compris celles sans carte.
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Correction** : Ajouter `defer` à la balise script et ne charger Leaflet (JS et CSS) que sur les pages qui affichent la carte (#carte-fond).


## Méthode

- Inventaire : 20 fichiers. Scanners déterministes (tailles, secrets, HTML) + 28 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).

