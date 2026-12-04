# Rapport d'audit : `audit-finale`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 10 | 8 | 18 |
| Sécurité | 10 | 20 | 9 | 39 |
| Green IT | 0 | 10 | 11 | 21 |
| **Total** | 10 | 40 | 28 | **78** |

### À corriger en priorité

- **F019** Sécurité · `.env:1` : Le fichier `.env` contenant des secrets (SESSION_SECRET, GEOCODAGE_CLE) est présent dans le dépôt, et le .gitignore de 14 octets ne garantit pas son exclusion.
- **F020** Sécurité · `.env:2` : Secret en dur en dur dans le code.
- **F021** Sécurité · `.env:3` : La clé d'API de géocodage de production (préfixe `gk_live_`) est écrite en clair dans GEOCODAGE_CLE et doit être considérée comme compromise.
- **F022** Sécurité · `db.js:3` : La base SQLite (membres, e-mails, téléphones, hachés SHA1, jetons de réinitialisation) est créée à la racine du dépôt, et cette racine est servie par express.static(__dirname) : GET /covoit.db télécharge toute la base. De plus, le .gitignore ne l'exclut pas.
- **F023** Sécurité · `routes/compte.js:8` : La fonction hacher() hache les mots de passe en SHA1 sans sel, trivialement cassable par rainbow tables.
- **F024** Sécurité · `routes/compte.js:30` : La route /:id/profil vérifie seulement qu'une session existe puis modifie le membre désigné par req.params.id, donc n'importe quel utilisateur connecté peut modifier le profil d'un autre (IDOR).
- **F025** Sécurité · `routes/trajets.js:18` : La variable `ville` issue de `req.query.ville` est concaténée directement dans la requête SQL passée à `db.all`, ce qui permet une injection SQL.
- **F026** Sécurité · `routes/trajets.js:23` : `eval` exécute le paramètre `req.query.filtre` fourni par l'utilisateur, ce qui permet l'exécution de code arbitraire sur le serveur.
- **F027** Sécurité · `server.js:12` : express.static(__dirname) expose toute la racine du dépôt (.env, db.js, server.js, .git, routes/) en téléchargement public.
- **F028** Sécurité · `views/trajet.ejs:22` : Le texte du commentaire (c.texte), saisi librement par les utilisateurs, est affiché non échappé via <%- %>, ce qui permet un XSS stocké.

## Accessibilité

### F001 · majeure · `public/css/style.css:45`

- **Règle** : A11Y-12
- **Problème** : Le texte `.details` (#a8a8a8 sur fond blanc, petite taille 0.8rem) a un contraste d'environ 2.4:1, inférieur à 4.5:1.
- **Extrait** : `color: #a8a8a8;`
- **Correction** : Assombrir la couleur de `.details` à #595959 ou plus foncé (contraste ≥ 7:1 sur blanc).

### F002 · majeure · `public/css/style.css:68`

- **Règle** : A11Y-12
- **Problème** : Le `.bouton` affiche du texte blanc (#fff) sur fond #8bc34a, soit un contraste d'environ 2.2:1, inférieur à 4.5:1.
- **Extrait** : `background: #8bc34a;`
- **Correction** : Utiliser un fond plus foncé pour `.bouton` (ex. #2e7d32, contraste ≈ 5.1:1 avec #fff) ou un texte sombre.

### F003 · majeure · `public/css/style.css:76`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `button:focus, .bouton:focus, a:focus` supprime l'outline sans définir de style de remplacement, rendant le focus clavier invisible.
- **Extrait** : `outline: 0;`
- **Correction** : Retirer `outline: 0` ou ajouter un style `:focus-visible` visible (ex. `outline: 3px solid #1a237e; outline-offset: 2px`) sur ces sélecteurs.

### F004 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-03
- **Problème** : Le champ de recherche « ville » n'a que son `placeholder` comme libellé, qui disparaît à la saisie et n'est pas un nom accessible fiable.
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Correction** : Ajouter `<label for="ville">Ville de départ</label>` avec `id="ville"` sur l'input (ou un `aria-label`).

### F005 · majeure · `views/index.ejs:10`

- **Règle** : A11Y-02
- **Problème** : Le `<select name="filtre">` n'a ni `<label for>` ni `aria-label`, donc les lecteurs d'écran ne savent pas à quoi il sert.
- **Extrait** : `<select name="filtre">`
- **Correction** : Ajouter `id="filtre"` sur le select et un `<label for="filtre">Filtrer les trajets</label>`.

### F006 · majeure · `views/index.ejs:19`

- **Règle** : A11Y-13
- **Problème** : L'échec de connexion n'est signalé que par une barre rouge de 4px sans aucun texte ni role=alert : le message est invisible aux lecteurs d'écran et ne passe que par la couleur.
- **Extrait** : `<p class="message-erreur"></p>`
- **Correction** : Écrire un texte explicite (« E-mail ou mot de passe incorrect ») dans un élément role="alert", relié aux champs par aria-describedby.

### F007 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F008 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F009 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10
- **Problème** : Le lien de navigation ne contient qu'une icône Font Awesome sans texte accessible, il est annoncé comme un lien vide.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Correction** : Ajouter aria-label="Trajets" sur le <a> et aria-hidden="true" sur l'<i>, ou un <span class="sr-only">Trajets</span>.

### F010 · majeure · `views/partials/entete.ejs:17`

- **Règle** : A11Y-10
- **Problème** : Le lien vers le compte ne contient qu'une icône sans texte accessible, il est annoncé comme un lien vide.
- **Extrait** : `<a href="/compte"><i class="fa-solid fa-user"></i></a>`
- **Correction** : Ajouter aria-label="Mon compte" sur le <a> et aria-hidden="true" sur l'<i>.

### F011 · mineure · `public/css/style.css:58`

- **Règle** : A11Y-13
- **Problème** : Les pastilles `.place.libre` (vert) et `.place.prise` (rouge) ne se distinguent que par la couleur de fond, sans texte ni motif, ce qui exclut les daltoniens.
- **Extrait** : `background: #4caf50;`
- **Correction** : Ajouter une information non chromatique aux `.place` (texte masqué visuellement, icône ou motif différent entre `.libre` et `.prise`).

### F012 · mineure · `public/js/carte.js:12`

- **Règle** : LEARNED-01
- **Problème** : Le nombre de places est mis à jour par JS toutes les 2 s sans aucune zone aria-live ni texte : le changement n'est jamais annoncé.
- **Extrait** : `p.className = i < d.places ? "place libre" : "place prise";`
- **Correction** : Afficher un texte « N places libres sur 4 » dans un élément role="status" mis à jour uniquement quand la valeur change.

### F013 · mineure · `views/index.ejs:27`

- **Règle** : A11Y-06
- **Problème** : Le titre de chaque trajet est un `<h3>` placé directement après le `<h1>`, ce qui saute le niveau h2.
- **Extrait** : `<h3><%= t.depart %> → <%= t.arrivee %></h3>`
- **Correction** : Remplacer `<h3>` par `<h2>` pour les titres de trajets, avec un `<h2>` de section cohérent.

### F014 · mineure · `views/index.ejs:29`

- **Règle** : A11Y-11
- **Problème** : Le lien « Voir » répété pour chaque trajet n'est pas explicite hors contexte.
- **Extrait** : `<a href="/trajet/<%= t.id %>">Voir</a>`
- **Correction** : Utiliser un texte explicite comme `Voir le trajet <%= t.depart %> → <%= t.arrivee %>` ou ajouter un `aria-label` équivalent.

### F015 · mineure · `views/partials/entete.ejs:20`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur vide #carte-fond est rempli par Leaflet (carte.js) sans nom accessible ni alternative textuelle.
- **Extrait** : `<div id="carte-fond" class="carte-fond"></div>`
- **Correction** : Ajouter role="region" et aria-label="Carte des trajets" (ou title) sur #carte-fond, et fournir une alternative textuelle à côté (adresse ou liste des trajets).

### F016 · mineure · `views/trajet.ejs:10`

- **Règle** : A11Y-13
- **Problème** : Les places libres ou prises ne sont distinguées que par les classes CSS `libre`/`prise` sur des `<span>` vides, sans aucun texte, donc l'information passe uniquement par la couleur et reste invisible aux lecteurs d'écran.
- **Extrait** : `<span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>`
- **Correction** : Ajouter un texte alternatif (par exemple `<span class="sr-only">libre</span>` / `prise`) ou afficher « <%= trajet.places %> place(s) libre(s) sur 4 » en texte.

### F017 · mineure · `views/trajet.ejs:14`

- **Règle** : A11Y-07
- **Problème** : Une action (réservation par POST) est codée comme un lien href="#" : elle est annoncée comme un lien de navigation et n'est pas activable à la touche Espace. En plus, elle appelle /api/reserver/ qui n'existe pas côté serveur.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">`
- **Correction** : Utiliser un <button type="button"> (ou un formulaire POST) et implémenter la route de réservation avec authentification.

### F018 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300">`
- **Correction** : Ajouter un `title` explicite.


## Sécurité

### F019 · critique · `.env:1`

- **Règle** : SEC-02
- **Problème** : Le fichier `.env` contenant des secrets (SESSION_SECRET, GEOCODAGE_CLE) est présent dans le dépôt, et le .gitignore de 14 octets ne garantit pas son exclusion.
- **Extrait** : `PORT=8080`
- **Correction** : Retirer `.env` du suivi git (`git rm --cached .env`), l'ajouter au .gitignore et fournir un `.env.example` sans valeurs réelles.

### F020 · critique · `.env:2`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `SESSION_SECRET=covo***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F021 · critique · `.env:3`

- **Règle** : SEC-01
- **Problème** : La clé d'API de géocodage de production (préfixe `gk_live_`) est écrite en clair dans GEOCODAGE_CLE et doit être considérée comme compromise.
- **Extrait** : `GEOCODAGE_CLE=gk_live_7Hq2mX9vR4tL8cW1nB6zP3sD0fJ5yK2a`
- **Correction** : Révoquer et régénérer la clé GEOCODAGE_CLE, puis l'injecter via les variables d'environnement du serveur ou un gestionnaire de secrets.

### F022 · critique · `db.js:3`

- **Règle** : SEC-09
- **Problème** : La base SQLite (membres, e-mails, téléphones, hachés SHA1, jetons de réinitialisation) est créée à la racine du dépôt, et cette racine est servie par express.static(__dirname) : GET /covoit.db télécharge toute la base. De plus, le .gitignore ne l'exclut pas.
- **Extrait** : `new sqlite3.Database("./covoit.db")`
- **Correction** : Placer la base hors de la racine web (ex. ./data/ ou un chemin défini par une variable d'environnement), servir uniquement ./public et ajouter *.db au .gitignore.

### F023 · critique · `routes/compte.js:8`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() hache les mots de passe en SHA1 sans sel, trivialement cassable par rainbow tables.
- **Extrait** : `crypto.createHash("sha1").update(mdp).digest("hex")`
- **Correction** : Remplacer hacher() par bcrypt ou argon2 (hachage salé et coûteux) avec comparaison via bcrypt.compare.

### F024 · critique · `routes/compte.js:30`

- **Règle** : SEC-10
- **Problème** : La route /:id/profil vérifie seulement qu'une session existe puis modifie le membre désigné par req.params.id, donc n'importe quel utilisateur connecté peut modifier le profil d'un autre (IDOR).
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id]`
- **Correction** : Utiliser req.session.membre.id dans la clause WHERE, ou refuser si req.params.id diffère de req.session.membre.id.

### F025 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04
- **Problème** : La variable `ville` issue de `req.query.ville` est concaténée directement dans la requête SQL passée à `db.all`, ce qui permet une injection SQL.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser une requête paramétrée : `WHERE t.depart LIKE ?` avec `["%" + ville + "%"]` passé à `db.all`.

### F026 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07
- **Problème** : `eval` exécute le paramètre `req.query.filtre` fourni par l'utilisateur, ce qui permet l'exécution de code arbitraire sur le serveur.
- **Extrait** : `return eval(req.query.filtre);`
- **Correction** : Supprimer `eval` et proposer des filtres prédéfinis (par exemple sur la date ou le nombre de places) validés par une liste blanche.

### F027 · critique · `server.js:12`

- **Règle** : SEC-09
- **Problème** : express.static(__dirname) expose toute la racine du dépôt (.env, db.js, server.js, .git, routes/) en téléchargement public.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Servir uniquement le dossier public avec express.static(path.join(__dirname, "public")) et retirer .env de la racine web.

### F028 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06
- **Problème** : Le texte du commentaire (c.texte), saisi librement par les utilisateurs, est affiché non échappé via <%- %>, ce qui permet un XSS stocké.
- **Extrait** : `<p><%- c.texte %></p>`
- **Correction** : Remplacer <%- c.texte %> par <%= c.texte %> pour échapper le HTML (ou assainir côté serveur avec une bibliothèque comme DOMPurify).

### F029 · majeure · `.env:2`

- **Règle** : SEC-13
- **Problème** : SESSION_SECRET est un secret faible, devinable (nom du projet + année), ce qui permet de forger des cookies de session.
- **Extrait** : `SESSION_SECRET=covo***`
- **Correction** : Remplacer SESSION_SECRET par une valeur aléatoire d'au moins 32 octets (ex. `openssl rand -hex 32`) et invalider les sessions existantes.

### F030 · majeure · `.gitignore:1`

- **Règle** : LEARNED-15
- **Problème** : Le .gitignore ne contient que node_modules/ : ni .env (déjà commité), ni *.db (la base générée), ni *.pem/*.key ne sont exclus.
- **Extrait** : `node_modules/`
- **Correction** : Ajouter .env*, !.env.example, *.db, *.pem, *.key au .gitignore, retirer .env de l'index et révoquer les secrets.

### F031 · majeure · `package.json:7`

- **Règle** : SEC-12
- **Problème** : Aucun gestionnaire d'erreurs n'est défini et NODE_ENV n'est jamais mis à production : chaque next(err) (erreur SQL provoquée par l'injection, échec du géocodage) renvoie au client la stack trace complète via le gestionnaire par défaut d'Express.
- **Extrait** : `"start": "node server.js"`
- **Correction** : Définir NODE_ENV=production au lancement et ajouter un middleware d'erreur final qui journalise côté serveur et renvoie un message générique.

### F032 · majeure · `package.json:10`

- **Règle** : SEC-16
- **Problème** : Axios 0.27.2 est une version ancienne affectée par des CVE (fuite du jeton CSRF/XSRF vers des tiers, SSRF) corrigées dans les versions 1.x récentes.
- **Extrait** : `"axios": "0.27.2"`
- **Correction** : Mettre à jour `axios` vers la dernière version 1.x.

### F033 · majeure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : Express 4.17.1 est figé sur une version ancienne affectée par des vulnérabilités connues (dont body-parser/qs, path-to-regexp et open redirect) corrigées dans les 4.x ultérieures.
- **Extrait** : `"express": "4.17.1"`
- **Correction** : Mettre à jour `express` vers la dernière 4.x (ou 5.x) puis lancer `npm audit` pour vérifier les dépendances transitives.

### F034 · majeure · `package.json:16`

- **Règle** : SEC-16
- **Problème** : sqlite3 5.0.2 dépend d'anciennes chaînes de build natives (node-gyp, tar, request) qui comportent des vulnérabilités connues.
- **Extrait** : `"sqlite3": "5.0.2"`
- **Correction** : Mettre à jour `sqlite3` vers la dernière version 5.x, qui corrige ces dépendances transitives.

### F035 · majeure · `routes/compte.js:11`

- **Règle** : LEARNED-14
- **Problème** : Les routes /connexion et /mot-de-passe-oublie n'ont aucune limitation de débit, ce qui expose au brute force des mots de passe et au spam de réinitialisations.
- **Extrait** : `router.post("/connexion", function (req, res, next) {`
- **Correction** : Appliquer un middleware express-rate-limit (ou un verrouillage après N échecs) sur ces deux routes.

### F036 · majeure · `routes/compte.js:16`

- **Règle** : SEC-13
- **Problème** : Le membre complet (SELECT *, incluant mot_de_passe et jeton_reinit) est stocké en session, et la session n'est pas régénérée à la connexion (fixation de session).
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Appeler req.session.regenerate() puis ne stocker que { id, prenom } dans req.session.membre.

### F037 · majeure · `routes/compte.js:22`

- **Règle** : OTHER
- **Problème** : Le jeton de réinitialisation de mot de passe est généré avec Math.random(), prévisible et court (8 caractères), ce qui permet de deviner le jeton et de prendre un compte.
- **Extrait** : `const jeton = Math.random().toString(36).slice(2, 10);`
- **Correction** : Générer le jeton avec crypto.randomBytes(32).toString('hex'), le stocker haché et lui ajouter une date d'expiration.

### F038 · majeure · `routes/compte.js:23`

- **Règle** : SEC-08
- **Problème** : req.body.email, req.body.mdp, prenom et telephone sont utilisés sans validation de type ni de longueur (un mdp non-chaîne fait lever hacher() ; un objet est possible avec un parseur étendu).
- **Extrait** : `[jeton, req.body.email]`
- **Correction** : Valider avec un schéma (zod/joi/express-validator) : chaînes, longueur maximale, format e-mail et téléphone.

### F039 · majeure · `routes/compte.js:27`

- **Règle** : LEARNED-29
- **Problème** : La route POST /:id/profil modifie l'état via une session par cookie sans jeton CSRF visible dans ce fichier.
- **Extrait** : `router.post("/:id/profil", function (req, res, next) {`
- **Correction** : Ajouter un middleware CSRF (csurf ou équivalent) ou configurer le cookie de session en SameSite=Lax/Strict.

### F040 · majeure · `routes/trajets.js:17`

- **Règle** : LEARNED-11
- **Problème** : La route publique GET `/` sans authentification renvoie le téléphone et l'e-mail des conducteurs (`m.telephone`, `m.email`), donc des données personnelles exposées à tous.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m`
- **Correction** : Appliquer un middleware d'authentification à la route et ne sélectionner que les colonnes nécessaires (retirer `m.telephone` et `m.email`).

### F041 · majeure · `routes/trajets.js:19`

- **Règle** : LEARNED-28
- **Problème** : Le callback async appelle `await coordonnees(...)` sans try/catch : un échec d'axios ou `data.resultats[0]` indéfini provoque un rejet non géré pouvant arrêter le processus.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Envelopper le corps du callback dans un try/catch qui appelle `next(err)`.

### F042 · majeure · `routes/trajets.js:44`

- **Règle** : SEC-10
- **Problème** : La route POST d'écriture de commentaires n'a aucun contrôle d'authentification, ce qui permet à n'importe qui de poster sous n'importe quel `auteur` et de spammer.
- **Extrait** : `router.post("/trajet/:id/commentaire", function (req, res) {`
- **Correction** : Ajouter un middleware d'authentification et déduire l'auteur de la session plutôt que de `req.body.auteur`.

### F043 · majeure · `routes/trajets.js:46`

- **Règle** : SEC-08
- **Problème** : `req.body.auteur` et `req.body.texte` sont insérés sans validation de type ni de longueur dans la route de commentaire.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Valider que `auteur` et `texte` sont des chaînes non vides de longueur bornée avant l'insertion, et vérifier l'existence du trajet.

### F044 · majeure · `server.js:13`

- **Règle** : LEARNED-29
- **Problème** : Aucun jeton CSRF n'est mis en place et le cookie de session n'a pas SameSite, donc les routes POST des routeurs trajets/compte sont exposées au CSRF.
- **Extrait** : `app.use(session({`
- **Correction** : Ajouter sameSite: "lax" au cookie de session et/ou un middleware de jeton CSRF (csurf ou équivalent) avant les routeurs.

### F045 · majeure · `server.js:14`

- **Règle** : SEC-01
- **Problème** : Le secret de session a une valeur de repli en dur, faible et devinable, permettant de forger des cookies de session si SESSION_SECRET est absent.
- **Extrait** : `secret: process.env.SESSION_SECRET || "covoit-beaulieu-2024",`
- **Correction** : Supprimer la valeur par défaut et faire échouer le démarrage si process.env.SESSION_SECRET n'est pas défini.

### F046 · majeure · `server.js:17`

- **Règle** : SEC-13
- **Problème** : Le cookie de session est lisible par JavaScript (httpOnly: false), transmissible en HTTP clair (secure: false) et sans SameSite.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Correction** : Configurer cookie: { httpOnly: true, secure: true, sameSite: "lax" } (avec app.set("trust proxy", 1) derrière un proxy).

### F047 · majeure · `views/index.ejs:28`

- **Règle** : OTHER
- **Problème** : Le numéro de téléphone de chaque conducteur est affiché dans la liste publique des trajets de la page d'accueil, accessible sans authentification, ce qui expose des données personnelles au scraping et au harcèlement.
- **Extrait** : `<%= t.telephone %>`
- **Correction** : Retirer `t.telephone` de la liste publique et ne le montrer que sur `trajet.ejs` à un utilisateur connecté (ou le masquer partiellement).

### F048 · majeure · `views/trajet.ejs:26`

- **Règle** : LEARNED-29
- **Problème** : Le formulaire POST de commentaire n'embarque aucun jeton CSRF, donc un site tiers peut soumettre des commentaires au nom d'un visiteur.
- **Extrait** : `<form method="post" action="/trajet/<%= trajet.id %>/commentaire">`
- **Correction** : Ajouter un champ caché avec le jeton CSRF (ex. csrfToken fourni par csurf/csrf-csrf) et le vérifier dans la route POST, ou définir SameSite=Lax sur le cookie de session.

### F049 · mineure · `package.json:9`

- **Règle** : LEARNED-20
- **Problème** : Aucun `package-lock.json` n'est présent dans le dépôt : les dépendances transitives de `express` ou `sqlite3` ne sont pas figées.
- **Extrait** : `"dependencies": {`
- **Correction** : Générer et commiter `package-lock.json` via `npm install`, puis utiliser `npm ci` en déploiement.

### F050 · mineure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : EJS 3.1.6 est affecté par une vulnérabilité d'injection de code via les options de rendu (CVE-2022-29078), corrigée en 3.1.7 et plus.
- **Extrait** : `"ejs": "3.1.6"`
- **Correction** : Mettre à jour `ejs` vers la dernière 3.1.x.

### F051 · mineure · `package.json:14`

- **Règle** : SEC-16
- **Problème** : express-session 1.17.0 est ancien et ne bénéficie pas des correctifs des versions 1.17.x ultérieures (dont la gestion de `on-headers`).
- **Extrait** : `"express-session": "1.17.0"`
- **Correction** : Mettre à jour `express-session` vers la dernière 1.x.

### F052 · mineure · `routes/compte.js:23`

- **Règle** : SEC-20
- **Problème** : db.run n'a pas de callback : l'erreur éventuelle de la requête de réinitialisation est avalée et le jeton n'est jamais transmis à l'utilisateur.
- **Extrait** : `db.run("UPDATE membres SET jeton_reinit = ? WHERE email = ?", [jeton, req.body.email]);`
- **Correction** : Ajouter un callback function(err) { if (err) return next(err); } et envoyer le lien par e-mail.

### F053 · mineure · `routes/trajets.js:38`

- **Règle** : SEC-20
- **Problème** : L'erreur `err2` n'est jamais traitée : une panne de base est avalée et la page s'affiche avec une liste de commentaires vide.
- **Extrait** : `db.all("SELECT * FROM commentaires WHERE trajet_id = ?", [trajet.id], function (err2, commentaires) {`
- **Correction** : Ajouter `if (err2) return next(err2);` au début du callback.

### F054 · mineure · `server.js:8`

- **Règle** : LEARNED-06
- **Problème** : Aucun en-tête de sécurité n'est posé (pas de helmet, X-Powered-By laissé actif, pas de X-Frame-Options, nosniff, Referrer-Policy ni CSP serveur).
- **Extrait** : `const app = express();`
- **Correction** : Ajouter helmet() (avec une CSP adaptée) et app.disable('x-powered-by').

### F055 · mineure · `server.js:16`

- **Règle** : OTHER
- **Problème** : resave: true et saveUninitialized: true créent une session pour chaque visiteur anonyme, ce qui permet de saturer le magasin de sessions en mémoire.
- **Extrait** : `saveUninitialized: true,`
- **Correction** : Passer resave et saveUninitialized à false, et utiliser un store persistant (connect-redis ou autre) en production.

### F056 · mineure · `views/partials/entete.ejs:4`

- **Règle** : LEARNED-04
- **Problème** : Le gabarit d'en-tête charge des scripts tiers (unpkg) sans `<meta http-equiv="Content-Security-Policy">` visible, donc rien ne limite l'impact d'une XSS ou d'un CDN compromis.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter une CSP (meta ou en-tête serveur) limitant `script-src` et `style-src` à 'self', unpkg.com et cdnjs.cloudflare.com.

### F057 · mineure · `views/partials/entete.ejs:10`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.


## Green IT

### F058 · majeure · `package.json:15`

- **Règle** : GREEN-05
- **Problème** : La dépendance `moment` est une bibliothèque obèse, en mode maintenance, pour une application de covoiturage qui n'a probablement besoin que de formater quelques dates.
- **Extrait** : `"moment": "2.29.3"`
- **Correction** : Remplacer `moment` par `Intl.DateTimeFormat`/`Date` natifs (ou `dayjs` si une bibliothèque est nécessaire) et retirer la dépendance de `package.json`.

### F059 · majeure · `public/css/style.css:22`

- **Règle** : LEARNED-30
- **Problème** : Le conteneur #carte-fond de la carte Leaflet est masqué par display:none sur toutes les pages, et pourtant Leaflet (CSS+JS depuis unpkg) est chargé et la carte est initialisée partout : bibliothèque, tuiles et calcul inutiles pour une carte que personne ne voit.
- **Extrait** : `display: none;`
- **Correction** : Supprimer la carte de fond, le div #carte-fond et les ressources Leaflet, ou ne les charger que sur une page où la carte est réellement affichée.

### F060 · majeure · `public/img/avatars/membre-1.png`

- **Règle** : GREEN-01
- **Problème** : Image de 1.1 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F061 · majeure · `public/img/avatars/membre-2.png`

- **Règle** : GREEN-01
- **Problème** : Image de 1.3 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F062 · majeure · `public/img/campus.png`

- **Règle** : GREEN-01
- **Problème** : Image de 3.4 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F063 · majeure · `public/js/carte.js:7`

- **Règle** : GREEN-12
- **Problème** : Un setInterval de 2 s relance un fetch vers /api/places/ en continu, même onglet masqué, pour un compteur de places qui change rarement.
- **Extrait** : `setInterval(function () {`
- **Correction** : Augmenter fortement l'intervalle, suspendre le polling quand document.hidden, ou utiliser SSE/WebSocket pour pousser les changements de places.

### F064 · majeure · `routes/trajets.js:17`

- **Règle** : GREEN-15
- **Problème** : La route `/` renvoie tous les trajets correspondants sans `LIMIT`/pagination, et sélectionne `t.*` ainsi que des colonnes inutiles à l'affichage (telephone, email).
- **Extrait** : `const sql = "SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id " +`
- **Correction** : Ajouter `LIMIT ? OFFSET ?` avec un paramètre de page et ne sélectionner que les colonnes réellement utilisées par la vue `index`.

### F065 · majeure · `routes/trajets.js:26`

- **Règle** : GREEN-11
- **Problème** : Dans la boucle sur `liste`, `coordonnees()` fait un appel HTTP axios séquentiel de géocodage par trajet, sans cache ni batch, à chaque requête de la page d'accueil.
- **Extrait** : `trajet.position = await coordonnees(trajet.depart);`
- **Correction** : Mettre en cache les résultats de `coordonnees` (Map par adresse ou stockage en base) et dédupliquer les adresses, ou paralléliser avec `Promise.all` sur les adresses uniques.

### F066 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-05
- **Problème** : La feuille complète Font-Awesome `all.css` (des centaines de classes et ses polices) est chargée pour seulement deux icônes, `fa-car` et `fa-user`.
- **Extrait** : `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css`
- **Correction** : Remplacer ces deux icônes par des SVG inline (ou un sous-ensemble Font-Awesome auto-hébergé) et retirer le `<link>` vers `all.css`.

### F067 · majeure · `views/partials/entete.ejs:10`

- **Règle** : GREEN-09
- **Problème** : Leaflet (CSS et JS) est chargé depuis unpkg dans le partial d'en-tête, donc sur toutes les pages, en plus d'un second CDN (cdnjs), sans `defer` et en bloquant le rendu.
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Correction** : Auto-héberger Leaflet, ajouter `defer` au script et ne l'inclure que dans les vues qui affichent réellement la carte (`#carte-fond`) au lieu du partial `entete.ejs`.

### F068 · mineure · `public/img/avatars/membre-3.png`

- **Règle** : GREEN-01
- **Problème** : Image de 0.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F069 · mineure · `public/js/carte.js:2`

- **Règle** : LEARNED-30
- **Problème** : La carte Leaflet est initialisée sans vérifier que le conteneur #carte-fond existe, alors que le script est inclus sur toutes les pages, ce qui charge des tuiles OSM pour rien.
- **Extrait** : `var carte = L.map("carte-fond").setView([48.1173, -1.6383], 15);`
- **Correction** : Encadrer l'initialisation par `var conteneur = document.getElementById("carte-fond"); if (conteneur) { ... }` avant L.map et L.tileLayer.

### F070 · mineure · `routes/compte.js:12`

- **Règle** : GREEN-13
- **Problème** : La requête de connexion utilise `SELECT *` et récupère toutes les colonnes de `membres`, puis `req.session.membre = membre` stocke l'objet entier en session, ce qui gaspille du transfert et de la mémoire.
- **Extrait** : `SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?`
- **Correction** : Sélectionner uniquement les colonnes utiles (par ex. `id, prenom, email`) dans la requête de la route `/connexion` et ne stocker que ces champs dans `req.session.membre`.

### F071 · mineure · `routes/trajets.js:3`

- **Règle** : GREEN-05
- **Problème** : `moment`, dépendance obèse, n'est utilisée que pour un seul formatage de date (`dateLisible` ligne 27).
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer par `Intl.DateTimeFormat('fr-FR', {...})` natif et retirer `moment` du package.json.

### F072 · mineure · `routes/trajets.js:38`

- **Règle** : GREEN-13
- **Problème** : `SELECT *` sur `commentaires` rapatrie toutes les colonnes et tous les commentaires sans limite alors que la vue n'en affiche que quelques champs.
- **Extrait** : `db.all("SELECT * FROM commentaires WHERE trajet_id = ?", [trajet.id], function (err2, commentaires) {`
- **Correction** : Lister uniquement les colonnes utilisées (auteur, texte) et ajouter un `LIMIT`.

### F073 · mineure · `server.js:12`

- **Règle** : GREEN-16
- **Problème** : Les fichiers statiques (images PNG de plusieurs Mo, CSS, JS) sont servis sans middleware de compression et sans `maxAge`/`Cache-Control`, donc retéléchargés à chaque visite.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Ajouter `app.use(require("compression")())` avant le static et servir `express.static(path.join(__dirname, "public"), { maxAge: "7d" })`.

### F074 · mineure · `server.js:15`

- **Règle** : OTHER
- **Problème** : `resave: true` combiné à `saveUninitialized: true` réécrit et crée une session dans le store pour chaque requête et chaque visiteur anonyme, ce qui génère du travail serveur et du stockage inutiles.
- **Extrait** : `resave: true,`
- **Correction** : Passer `resave: false` et `saveUninitialized: false` dans la config `session()` pour ne persister que les sessions réellement modifiées.

### F075 · mineure · `views/index.ejs:4`

- **Règle** : GREEN-02
- **Problème** : L'image d'accroche campus.png (comme les avatars membre-N.png) est servie en PNG alors qu'une photo serait bien plus légère en WebP ou AVIF.
- **Extrait** : `<img src="/public/img/campus.png" alt="Parking du campus de Beaulieu au petit matin">`
- **Correction** : Convertir campus.png et les avatars en WebP/AVIF (avec <picture> ou repli) et mettre à jour les chemins.

### F076 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03
- **Problème** : Chaque avatar de la boucle trajets.forEach est chargé immédiatement, sans loading="lazy" ni width/height, alors que la plupart sont sous la ligne de flottaison.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter loading="lazy" ainsi que width et height à l'<img class="avatar"> de la boucle.

### F077 · mineure · `views/trajet.ejs:16`

- **Règle** : GREEN-03
- **Problème** : L'iframe OpenStreetMap, placée sous la ligne de flottaison, est chargée immédiatement (sans loading="lazy") et télécharge tuiles et scripts tiers même si l'utilisateur ne descend jamais jusque-là.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter loading="lazy" à cette iframe (ou la remplacer par une image statique de carte cliquable) afin de différer son chargement.

### F078 · mineure · `views/trajet.ejs:16`

- **Règle** : GREEN-10
- **Problème** : La page trajet embarque une iframe OSM en plus de la carte Leaflet déjà chargée globalement : deux moteurs de carte pour un seul besoin.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html`
- **Correction** : Garder une seule carte (Leaflet local initialisé sur un conteneur visible, ou une image statique avec lien vers OSM).


## Méthode

- Inventaire : 20 fichiers. Scanners déterministes (tailles, secrets, HTML) + 28 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 7 faux positifs retirés, 9 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
