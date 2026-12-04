# Rapport d'audit : `audit-finale`

> **Note globale : D** (33/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 34/100 | 1 | 9 | 6 | 16 |
| Sécurité | 0/100 | 5 | 13 | 10 | 28 |
| Green IT | 66/100 | 0 | 5 | 9 | 14 |
| **Total** | **33/100** | 6 | 27 | 25 | **58** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `public/js/carte.js:18` | Aucune route POST /api/reserver/:id n'est déclarée côté serveur (seules GET /api/places/:id et les routes de trajets/compte existent, et ce n'est pas un fichier statique). La requête renvoie un 404, puis la page se recharge sans rien changer : l'utilisateur ne peut jamais réserver une place. |
| 2 | F017 | Sécurité | critique | `.env` | Le fichier .env est commité avec des secrets de production : SESSION_SECRET (ligne 2) et la clé d'API de géocodage gk_live_ (ligne 3). server.js:14 reprend en dur la même valeur de session comme valeur de repli, ce qui permet de forger des cookies de session. |
| 3 | F018 | Sécurité | critique | `routes/trajets.js:18` | La variable `ville` issue de `req.query.ville` est concaténée dans la requête SQL de la route GET /, ce qui permet une injection SQL (lecture de toute la base, dont les téléphones et e-mails des membres). |
| 4 | F019 | Sécurité | critique | `routes/trajets.js:23` | Le paramètre `req.query.filtre` est passé directement à `eval` dans la route GET /, ce qui permet à n'importe quel visiteur d'exécuter du code arbitraire sur le serveur. |
| 5 | F020 | Sécurité | critique | `server.js:12` | Le dossier servi en statique est la racine du projet (__dirname), donc .env (qui contient les secrets), server.js, db.js, package.json et toute base SQLite éventuelle sont téléchargeables publiquement via /.env, /db.js, etc. |
| 6 | F021 | Sécurité | critique | `views/trajet.ejs:22` | Le commentaire `c.texte`, saisi par n'importe quel visiteur via le formulaire POST /trajet/:id/commentaire, est rendu non échappé avec `<%-`, ce qui permet une XSS stockée exécutée chez tous les lecteurs de la page. |
| 7 | F002 | Accessibilité | majeure | `public/css/style.css:57` | L'état des places (libre ou prise) n'est donné que par la couleur de fond des pastilles `.place.libre` et `.place.prise` (style.css:57). Dans trajet.ejs:10, ce sont des `<span>` vides, sans texte ni icône. |
| 8 | F003 | Accessibilité | majeure | `public/css/style.css:69` | Le contraste du texte est insuffisant à deux endroits de style.css : `.bouton` (#fff sur #8bc34a, 2.10:1, ligne 69) et `.details` (#a8a8a8 sur blanc, environ 2.38:1, ligne 45). |
| 9 | F004 | Accessibilité | majeure | `public/css/style.css:76` | Le bloc `button:focus, .bouton:focus, a:focus` supprime l'outline sans fournir de style de focus de remplacement, donc le focus clavier est invisible sur les liens et boutons. |
| 10 | F005 | Accessibilité | majeure | `public/css/style.css:79` | Le message d'erreur est un `<p class="message-erreur"></p>` vide (index.ejs:19). Il est stylé comme une barre rouge de 4px (style.css:79) : l'erreur n'est signalée que par la couleur et n'est pas annoncée. |

_23 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `public/js/carte.js:18`

- **Règle** : CROSS-01
- **Problème** : Aucune route POST /api/reserver/:id n'est déclarée côté serveur (seules GET /api/places/:id et les routes de trajets/compte existent, et ce n'est pas un fichier statique). La requête renvoie un 404, puis la page se recharge sans rien changer : l'utilisateur ne peut jamais réserver une place.
- **Extrait** : `fetch("/api/reserver/" + id, { method: "POST" })`
- **Correction** : Ajouter dans routes/trajets.js une route router.post("/api/reserver/:id", ...) qui enregistre la réservation et renvoie un statut de succès. Sinon, faire pointer le fetch vers une route existante.

### F002 · majeure · `public/css/style.css:57`

- **Règle** : A11Y-13
- **Problème** : L'état des places (libre ou prise) n'est donné que par la couleur de fond des pastilles `.place.libre` et `.place.prise` (style.css:57). Dans trajet.ejs:10, ce sont des `<span>` vides, sans texte ni icône.
- **Extrait** : `.place.libre {`
- **Autres emplacements** : `views/trajet.ejs:10`
- **Correction** : Ajouter un texte dans chaque pastille (visible, ou masqué visuellement avec une classe sr-only), par exemple « Place libre » ou « Place prise ». Ajouter aussi un indicateur non coloré (icône, motif), ou afficher le décompte « 2 places libres sur 4 ».

### F003 · majeure · `public/css/style.css:69`

- **Règle** : A11Y-12
- **Problème** : Le contraste du texte est insuffisant à deux endroits de style.css : `.bouton` (#fff sur #8bc34a, 2.10:1, ligne 69) et `.details` (#a8a8a8 sur blanc, environ 2.38:1, ligne 45).
- **Extrait** : `color: #fff;`
- **Autres emplacements** : `public/css/style.css:45`
- **Correction** : Foncer les couleurs pour atteindre au moins 4.5:1. Par exemple, fond #33691e pour `.bouton` et texte #6b6b6b (ou plus foncé) pour `.details`.

### F004 · majeure · `public/css/style.css:76`

- **Règle** : A11Y-09
- **Problème** : Le bloc `button:focus, .bouton:focus, a:focus` supprime l'outline sans fournir de style de focus de remplacement, donc le focus clavier est invisible sur les liens et boutons.
- **Extrait** : `outline: 0;`
- **Correction** : Supprimer `outline: 0` ou ajouter un style `:focus-visible` (par ex. `outline: 3px solid #1a237e; outline-offset: 2px`) sur ces sélecteurs.

### F005 · majeure · `public/css/style.css:79`

- **Règle** : LEARNED-33
- **Problème** : Le message d'erreur est un `<p class="message-erreur"></p>` vide (index.ejs:19). Il est stylé comme une barre rouge de 4px (style.css:79) : l'erreur n'est signalée que par la couleur et n'est pas annoncée.
- **Extrait** : `.message-erreur {`
- **Autres emplacements** : `views/index.ejs:19`
- **Correction** : Afficher le texte de l'erreur dans le paragraphe (`<%= erreur %>`), lui ajouter `role="alert"`, et retirer la hauteur fixe de 4px dans `.message-erreur`.

### F006 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-03
- **Problème** : Les champs du formulaire de recherche de l'accueil n'ont pas de nom accessible : l'input `ville` n'a qu'un placeholder (index.ejs:9) et le `<select name="filtre">` n'a aucun label (index.ejs:10).
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Autres emplacements** : `views/index.ejs:10`
- **Correction** : Ajouter un `<label for>` visible associé à chaque champ, avec un `id` sur l'input et sur le select.

### F007 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01
- **Problème** : Les avatars des conducteurs sont rendus sans attribut `alt`, dans la liste de l'accueil (views/index.ejs:25) et sur la page d'un trajet (views/trajet.ejs:4).
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>`
- **Autres emplacements** : `views/trajet.ejs:4`
- **Correction** : Ajouter `alt="Photo de <%= t.prenom %>"`. Si le prénom est déjà affiché juste à côté, mettre `alt=""`.

### F008 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F009 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10
- **Problème** : Les deux liens de la navigation (accueil et compte, lignes 16 et 17) ne contiennent qu'une icône Font Awesome sans texte ni aria-label, donc aucun nom accessible.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Correction** : Ajouter un aria-label (« Trajets », « Mon compte ») ou un texte masqué visuellement dans chaque <a>, et aria-hidden="true" sur les <i>.

### F010 · majeure · `views/partials/entete.ejs:17`

- **Règle** : CROSS-01
- **Problème** : Le lien « compte » de la navigation principale, présent sur toutes les pages, mène à GET /compte. Or routes/compte.js ne déclare que des routes POST (/connexion, /mot-de-passe-oublie, /:id/profil) et aucune route GET n'est montée sous /compte. L'utilisateur arrive donc sur la page 404 brute d'Express, sans titre ni retour : le parcours « mon compte » est bloqué et l'échec n'est pas expliqué (WCAG 3.3.1 / 4.1.3).
- **Extrait** : `<a href="/compte"><i class="fa-solid fa-user"></i></a>`
- **Correction** : Ajouter une route router.get("/") dans routes/compte.js qui rend une vraie page de compte (avec un titre distinctif), ou retirer ou rediriger le lien. Prévoir aussi une page 404 accessible : titre, message clair et lien de retour.

### F011 · mineure · `routes/trajets.js:27`

- **Règle** : A11Y-04
- **Problème** : moment est utilisé sans locale française : les jours et les mois sont donc rendus en anglais (« Monday 4 December à 08h00 ») au milieu d'une page en français. Rien ne signale ce changement de langue, donc les lecteurs d'écran prononcent ces mots avec une phonétique française incorrecte (WCAG 3.1.2).
- **Extrait** : `moment(trajet.date).format("dddd D MMMM [à] HH[h]mm")`
- **Correction** : Charger la locale avec require("moment/locale/fr") puis appeler moment.locale("fr"), ou utiliser Intl.DateTimeFormat("fr-FR").

### F012 · mineure · `views/index.ejs:27`

- **Règle** : A11Y-06
- **Problème** : Saut de niveau de titre h1 → h3 : les titres de trajets sont en `<h3>` sans `<h2>` intermédiaire.
- **Extrait** : `<h3><%= t.depart %> → <%= t.arrivee %></h3>`
- **Correction** : Remplacer le `<h3>` par un `<h2>` (ou ajouter un `<h2>` « Trajets disponibles » avant la liste `.trajets`).

### F013 · mineure · `views/partials/entete.ejs:6`

- **Règle** : A11Y-05
- **Problème** : Le titre est codé en dur dans le partial d'en-tête, donc identique sur toutes les pages et non distinctif.
- **Extrait** : `<title>Covoit'Campus</title>`
- **Correction** : Passer une variable `titre` à l'include d'entete.ejs et écrire <title><%= titre %> – Covoit'Campus</title>.

### F014 · mineure · `views/trajet.ejs:8`

- **Règle** : LEARNED-01
- **Problème** : Toutes les 2 s, un setInterval dans carte.js (lignes 7-14) réécrit l'état des places de cette zone. Le conteneur n'a ni aria-live ni role="status", et ses pastilles ne contiennent aucun texte. Quand le nombre de places disponibles change, rien n'est annoncé aux lecteurs d'écran (WCAG 4.1.3).
- **Extrait** : `<div class="places" id="places" data-trajet="<%= trajet.id %>">`
- **Correction** : Ajouter dans la zone un texte du type « 2 places libres sur 4 », placé dans un élément role="status" (aria-live="polite") que le script met à jour seulement quand la valeur change.

### F015 · mineure · `views/trajet.ejs:14`

- **Règle** : A11Y-07
- **Problème** : L'action « Réserver » est un faux bouton <a href="#"> avec onclick, de sémantique lien alors qu'elle déclenche une action (reserver) et n'est pas activable à la barre d'espace.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>`
- **Correction** : Remplacer par <button type="button" class="bouton" data-trajet="<%= trajet.id %>"> et brancher reserver() via addEventListener.

### F016 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300">`
- **Correction** : Ajouter un `title` explicite.

<details><summary>9 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/css/style.css:76` (outline-none) : Retenu comme constat A11Y-09 : aucun style de focus de remplacement.
- `public/css/style.css:45` (low-contrast-inherited-bg) : Retenu comme constat A11Y-12 : `.trajet` n'a pas de fond, le fond réel est donc blanc et le contraste de 2.38:1 est confirmé.
- `views/index.ejs:9` (form-field-no-label) : Piste retenue sous A11Y-03 (placeholder seul comme label), pas de doublon.
- `views/index.ejs:10` (form-field-no-label) : Piste retenue : constat A11Y-02 sur le select sans label.
- `views/index.ejs:27` (heading-skip) : Piste retenue : constat A11Y-06 sur le saut h1 → h3.
- `views/index.ejs:29` (A11Y-11) : Le lien « Voir » est dans le même `<li>` que le titre du trajet, le contexte suffit (WCAG 2.4.4).
- `views/partials/entete.ejs:12` (no-main-landmark) : entete.ejs est un partial d'en-tête : <main> relève des vues qui l'incluent (index.ejs, trajet.ejs), pas de ce fichier.
- `views/partials/entete.ejs:16` (control-no-accessible-name) : Piste retenue : signalée en un seul constat A11Y-10 couvrant les lignes 16 et 17.
- `views/partials/entete.ejs:17` (control-no-accessible-name) : Fusionnée avec le constat de la ligne 16 (même problème).

</details>

## Sécurité

### F017 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier .env est commité avec des secrets de production : SESSION_SECRET (ligne 2) et la clé d'API de géocodage gk_live_ (ligne 3). server.js:14 reprend en dur la même valeur de session comme valeur de repli, ce qui permet de forger des cookies de session.
- **Autres emplacements** : `.env:2`, `.env:3`, `server.js:14`
- **Correction** : Retirer .env du dépôt (git rm --cached) et purger l'historique. Révoquer et régénérer SESSION_SECRET et la clé gk_live_. Dans server.js, supprimer la valeur de repli et faire échouer le démarrage si SESSION_SECRET est absent. Fournir un .env.example sans valeurs.

### F018 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04
- **Problème** : La variable `ville` issue de `req.query.ville` est concaténée dans la requête SQL de la route GET /, ce qui permet une injection SQL (lecture de toute la base, dont les téléphones et e-mails des membres).
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser une requête paramétrée : `WHERE t.depart LIKE ?` avec `["%" + ville + "%"]` passé à `db.all`.

### F019 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07
- **Problème** : Le paramètre `req.query.filtre` est passé directement à `eval` dans la route GET /, ce qui permet à n'importe quel visiteur d'exécuter du code arbitraire sur le serveur.
- **Extrait** : `return eval(req.query.filtre);`
- **Correction** : Supprimer `eval` et remplacer le filtre par des critères explicites validés (par exemple une liste blanche de champs et de comparaisons) appliqués dans `lignes.filter`.

### F020 · critique · `server.js:12`

- **Règle** : LEARNED-31
- **Problème** : Le dossier servi en statique est la racine du projet (__dirname), donc .env (qui contient les secrets), server.js, db.js, package.json et toute base SQLite éventuelle sont téléchargeables publiquement via /.env, /db.js, etc.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Servir uniquement le dossier public avec express.static(path.join(__dirname, 'public')) et ne jamais exposer la racine du dépôt.

### F021 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06
- **Problème** : Le commentaire `c.texte`, saisi par n'importe quel visiteur via le formulaire POST /trajet/:id/commentaire, est rendu non échappé avec `<%-`, ce qui permet une XSS stockée exécutée chez tous les lecteurs de la page.
- **Extrait** : `<p><%- c.texte %></p>`
- **Correction** : Remplacer `<%- c.texte %>` par `<%= c.texte %>` pour échapper le contenu du commentaire.

### F022 · majeure · `package.json:10`

- **Règle** : SEC-16
- **Problème** : `axios` : 23 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont axios : axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL (GHSA-jr5f-v2jv-69x6, high); axios : Axios: Incomplete Fix for CVE-2025-62718 — NO_PROXY Protection Bypassed via RFC 1122 Loopback Subnet (127.0.0.0/8) in Axios 1.15.0 (GHSA-pmwg-cvhr-8vh7, high); axios : Axios: Prototype Pollution Gadgets - Response Tampering, Data Exfiltration, and Request Hijacking (GHSA-pf86-5x62-jrwf, high).
- **Extrait** : `"axios": "0.27.2",`
- **Correction** : Mettre à jour vers axios@1.22.0.

### F023 · majeure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : `ejs` : 2 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont ejs : ejs template injection vulnerability (GHSA-phwq-j96m-2c2q, critical); ejs : ejs lacks certain pollution protection (GHSA-ghr5-ch3p-vcr6, moderate).
- **Extrait** : `"ejs": "3.1.6",`
- **Correction** : Mettre à jour vers ejs@3.1.10.

### F024 · majeure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : `express` : 10 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont body-parser : body-parser vulnerable to denial of service when url encoding is enabled (GHSA-qwcr-r2fm-qrc7, high); body-parser : body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body (GHSA-27r3-jxmh-p828, high); qs : qs vulnerable to Prototype Pollution (GHSA-hrpp-h998-j3pp, high).
- **Extrait** : `"express": "4.17.1",`
- **Correction** : Mettre à jour vers express@4.22.3.

### F025 · majeure · `package.json:15`

- **Règle** : SEC-16
- **Problème** : `moment` : 2 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont moment : Moment.js vulnerable to Inefficient Regular Expression Complexity (GHSA-wc69-rhjr-hc9g, high); moment : moment vulnerable to Path Traversal via crafted non-string locale name (GHSA-4p3w-j4w9-5jqw, moderate).
- **Extrait** : `"moment": "2.29.3",`
- **Correction** : Mettre à jour vers moment@2.31.0.

### F026 · majeure · `package.json:16`

- **Règle** : SEC-16
- **Problème** : `sqlite3` : 37 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont form-data : form-data uses unsafe random function in form-data for choosing boundary (GHSA-fjxv-7rqg-78g4, critical); tar : node-tar: Decompression/parse DoS via unlimited input (GHSA-23hp-3jrh-7fpw, critical); sqlite3 : Denial-of-Service when binding invalid parameters in sqlite3 (GHSA-9qrh-qjmc-5w2p, high).
- **Extrait** : `"sqlite3": "5.0.2"`
- **Correction** : Mettre à jour vers sqlite3@5.1.7.

### F027 · majeure · `routes/compte.js:8`

- **Règle** : SEC-14
- **Problème** : La fonction hacher() stocke et compare les mots de passe en SHA1 sans sel, ce qui les rend trivialement cassables (rainbow tables) en cas de fuite de la base.
- **Extrait** : `return crypto.createHash("sha1").update(mdp).digest("hex");`
- **Correction** : Remplacer hacher() par bcrypt ou argon2 avec sel (bcrypt.hash à l'inscription, bcrypt.compare à la connexion).

### F028 · majeure · `routes/compte.js:16`

- **Règle** : SEC-13
- **Problème** : La connexion fait un `SELECT *` puis place toute la ligne membre en session, y compris le hash du mot de passe et jeton_reinit (routes/compte.js:12-16). La session n'est pas régénérée à la connexion, ce qui permet une fixation de session.
- **Extrait** : `req.session.membre = membre;`
- **Autres emplacements** : `routes/compte.js:12`
- **Correction** : Sélectionner uniquement id, prénom et avatar, et ne stocker que ces champs en session. Appeler `req.session.regenerate()` avant d'y écrire le membre authentifié.

### F029 · majeure · `routes/compte.js:27`

- **Règle** : LEARNED-29
- **Problème** : Aucune protection CSRF n'existe sur les routes POST authentifiées par session (connexion, /:id/profil, commentaires). Le cookie n'a pas de SameSite (server.js:11) et les formulaires n'ont pas de jeton (trajet.ejs:26) : un site tiers peut donc forcer des actions au nom d'un membre connecté.
- **Extrait** : `router.post("/:id/profil", function (req, res, next) {`
- **Autres emplacements** : `server.js:11`, `views/trajet.ejs:26`
- **Correction** : Ajouter un middleware CSRF (par exemple csrf-sync ou csurf) qui injecte un jeton caché dans chaque formulaire et le vérifie côté serveur. Régler aussi `sameSite: 'lax'` sur le cookie de session.

### F030 · majeure · `routes/compte.js:27`

- **Règle** : SEC-10
- **Problème** : La route de modification de profil vérifie seulement qu'une session existe mais utilise req.params.id sans le comparer à req.session.membre.id, donc n'importe quel membre connecté peut modifier prénom et téléphone de n'importe quel autre (IDOR).
- **Extrait** : `router.post("/:id/profil", function (req, res, next) {`
- **Correction** : Ignorer req.params.id et utiliser req.session.membre.id dans la requête UPDATE, ou refuser (403) si les deux ids diffèrent.

### F031 · majeure · `routes/trajets.js:44`

- **Règle** : SEC-10
- **Problème** : La route POST d'ajout de commentaire n'a aucun contrôle d'authentification et `req.body.auteur` est librement choisi, ce qui permet à n'importe qui d'écrire des commentaires en usurpant l'identité d'un membre.
- **Extrait** : `router.post("/trajet/:id/commentaire", function (req, res) {`
- **Correction** : Ajouter un middleware d'authentification sur cette route et renseigner `auteur` à partir de la session plutôt que de `req.body.auteur`.

### F032 · majeure · `server.js:17`

- **Règle** : SEC-13
- **Problème** : Le cookie de session est lisible par JavaScript (httpOnly: false), sans Secure ni SameSite : il peut être volé par XSS et envoyé en clair, et n'a aucune protection CSRF.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Correction** : Configurer cookie: { httpOnly: true, secure: true, sameSite: 'lax' } (secure derrière HTTPS ou avec trust proxy).

### F033 · majeure · `server.js:26`

- **Règle** : LEARNED-32
- **Problème** : Aucun middleware d'erreur final à 4 arguments n'est défini et NODE_ENV=production n'est pas garanti : une erreur dans les routes renvoie la stack trace au client.
- **Extrait** : `app.use("/compte", compte);`
- **Correction** : Ajouter après les routes app.use(function (err, req, res, next) { res.status(500).send('Erreur serveur'); }) et lancer avec NODE_ENV=production.

### F034 · majeure · `views/index.ejs:28`

- **Règle** : OTHER
- **Problème** : Le numéro de téléphone de chaque conducteur est affiché dans la liste publique de la page d'accueil, accessible sans authentification (fuite de données personnelles).
- **Extrait** : `<%= t.prenom %> · <%= t.telephone %>`
- **Correction** : Retirer `t.telephone` de la liste et ne l'afficher sur la page du trajet qu'à un utilisateur connecté ayant réservé.

### F035 · mineure · `.gitignore:1`

- **Règle** : LEARNED-15
- **Problème** : Le .gitignore n'exclut ni `.env` (qui a effectivement été commité avec les secrets) ni la base `covoit.db` créée à la racine par db.js. La base, avec les hash SHA1 et les téléphones, finira commitée elle aussi.
- **Extrait** : `node_modules/`
- **Correction** : Ajouter `.env*`, `!.env.example`, `*.db`, `*.pem` et `*.key` au .gitignore.

### F036 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F037 · mineure · `routes/compte.js:11`

- **Règle** : LEARNED-14
- **Problème** : Les routes /connexion et /mot-de-passe-oublie n'ont aucune limitation de débit, ce qui permet le brute force des mots de passe et le spam d'e-mails.
- **Extrait** : `router.post("/connexion", function (req, res, next) {`
- **Correction** : Ajouter un middleware express-rate-limit sur ces deux routes ou verrouiller le compte après N échecs.

### F038 · mineure · `routes/compte.js:22`

- **Règle** : OTHER
- **Problème** : Le jeton de réinitialisation est généré avec Math.random(), non cryptographique et donc prévisible, ce qui permettrait de deviner un jeton pour prendre un compte si le flux de réinitialisation est utilisé.
- **Extrait** : `const jeton = Math.random().toString(36).slice(2, 10);`
- **Correction** : Générer le jeton avec crypto.randomBytes(32).toString("hex") et lui donner une date d'expiration.

### F039 · mineure · `routes/compte.js:23`

- **Règle** : SEC-14
- **Problème** : Le jeton de réinitialisation est stocké en clair et n'expire jamais. N'importe quel visiteur peut aussi écraser le jeton d'un autre membre en postant son e-mail, ce qui invalide une réinitialisation en cours. Le jeton est lisible via l'injection SQL de GET / et via la session.
- **Extrait** : `UPDATE membres SET jeton_reinit = ? WHERE email = ?`
- **Correction** : Stocker un hash du jeton (généré avec crypto.randomBytes) avec une date d'expiration courte, et limiter le débit de la route.

### F040 · mineure · `routes/compte.js:30`

- **Règle** : SEC-08
- **Problème** : Les champs saisis sont écrits en base sans validation de type ni de longueur : prenom et telephone dans la route de profil (compte.js:30), auteur et texte dans la route de commentaire (trajets.js:46).
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id]`
- **Autres emplacements** : `routes/trajets.js:46`
- **Correction** : Valider chaque champ (type string, longueur maximale, format du téléphone) avec express-validator ou une vérification manuelle avant l'INSERT ou l'UPDATE.

### F041 · mineure · `routes/trajets.js:19`

- **Règle** : LEARNED-28
- **Problème** : Le callback async de `db.all` appelle `coordonnees()` (axios) sans try/catch : une erreur du service de géocodage provoque un rejet non géré pouvant arrêter le processus.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Envelopper le corps du callback dans un try/catch qui appelle `next(e)` en cas d'erreur.

### F042 · mineure · `server.js:15`

- **Règle** : OTHER
- **Problème** : La configuration de session `resave: true` et `saveUninitialized: true` (server.js:15) crée une session et un cookie pour chaque visiteur anonyme dans le MemoryStore, et réécrit la session à chaque requête. Le magasin peut donc être rempli sans authentification, et CPU, mémoire et octets sont gaspillés.
- **Extrait** : `resave: true,`
- **Correction** : Passer `resave: false` et `saveUninitialized: false`, et utiliser un store persistant avec expiration (connect-sqlite3 par exemple) au lieu du MemoryStore.

### F043 · mineure · `views/partials/entete.ejs:10`

- **Règle** : LEARNED-04
- **Problème** : Aucune Content-Security-Policy n'est définie : ni dans l'en-tête commun, qui charge leaflet.js depuis unpkg (entete.ejs:10), ni pour la page trajet, qui intègre une iframe OSM (trajet.ejs:1).
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Autres emplacements** : `views/trajet.ejs:1`
- **Correction** : Ajouter une CSP via helmet côté serveur, avec script-src 'self' et unpkg.com, frame-src openstreetmap.org, et pas de 'unsafe-inline'.

### F044 · mineure · `views/partials/entete.ejs:10`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `routes/compte.js:8` (weak-hash) : Pas écarté : retenu comme constat SEC-14 (SHA1 sans sel pour les mots de passe).
- `routes/trajets.js:23` (eval) : Piste confirmée : signalée comme constat SEC-07.
- `routes/trajets.js:17` (sql-concat) : Piste confirmée : le même problème est signalé une seule fois sur la ligne 18 où `ville` est concaténée.
- `views/trajet.ejs:22` (xss-sink) : Non écarté : c'est un vrai problème, signalé en constat SEC-06 critique.
- `views/partials/entete.ejs:7` (stylesheet-cdn-no-sri) : Feuille de style Leaflet figée en version 1.9.4 ; SEC-18 vise les scripts tiers, risque d'exécution de code nul ici, et le script du même CDN est déjà signalé par le scanner.
- `views/partials/entete.ejs:8` (stylesheet-cdn-no-sri) : Feuille de style Font Awesome figée en 6.5.1 depuis cdnjs ; SEC-18 vise les scripts, pas de vecteur concret d'attaque dans ce fichier.

</details>

## Green IT

### F045 · majeure · `public/img/avatars/membre-1.png`

- **Règle** : GREEN-01
- **Problème** : Les images affichées sont des PNG non optimisés : campus.png fait 3.4 Mo (image d'accroche de index.ejs:4), et les avatars membre-1, membre-2 et membre-3 font entre 0.9 et 1.3 Mo.
- **Autres emplacements** : `public/img/avatars/membre-2.png`, `public/img/campus.png`, `public/img/avatars/membre-3.png`, `views/index.ejs:4`
- **Correction** : Convertir les images en WebP ou AVIF. Redimensionner les avatars à leur taille d'affichage (environ 96 px, moins de 20 Ko) et l'image d'accroche à la largeur utile (moins de 200 Ko). Utiliser `<picture>`/`srcset` si besoin.

### F046 · majeure · `public/js/carte.js:7`

- **Règle** : GREEN-12
- **Problème** : Le setInterval relance un fetch vers /api/places/ toutes les 2 secondes, même onglet masqué, alors que le nombre de places ne change que lors d'une réservation.
- **Extrait** : `setInterval(function () {`
- **Correction** : Remplacer ce polling par un évènement (SSE/WebSocket) ou au minimum un intervalle ≥ 30 s suspendu quand document.hidden est vrai.

### F047 · majeure · `routes/trajets.js:19`

- **Règle** : GREEN-15
- **Problème** : La route GET / renvoie tous les trajets sans pagination et appelle le service de géocodage payant une fois par trajet, de façon séquentielle et sans cache, à chaque visite (routes/trajets.js:19-26). C'est une requête N+1 réseau, et un visiteur anonyme peut aussi épuiser le quota de la clé gk_live_.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Autres emplacements** : `routes/trajets.js:26`
- **Correction** : Géocoder une seule fois à la création du trajet et stocker les coordonnées en base, ou à défaut mettre en cache par adresse. Ajouter LIMIT/OFFSET à la requête et une limitation de débit sur la route.

### F048 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-05
- **Problème** : La feuille complète Font Awesome (all.css, avec ses polices) est chargée depuis un CDN tiers sur chaque page alors que seules deux icônes (fa-car et fa-user) sont utilisées dans la navigation.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : Remplacer les deux icônes `fa-car` et `fa-user` par des SVG inline (ou un sous-ensemble) et supprimer le lien vers all.css.

### F049 · majeure · `views/partials/entete.ejs:10`

- **Règle** : LEARNED-30
- **Problème** : Leaflet (JS et CSS depuis unpkg) est chargé dans l'en-tête commun, donc sur toutes les pages. carte.js initialise L.map et les tuiles OSM alors que #carte-fond est masqué (`display: none`) : bibliothèque et tuiles sont téléchargées sans jamais être affichées.
- **Extrait** : `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`
- **Autres emplacements** : `public/js/carte.js:2`
- **Correction** : Supprimer la carte de fond masquée. Sinon, ne charger Leaflet et carte.js que sur les pages qui affichent réellement une carte, et vérifier que le conteneur existe et est visible avant d'appeler L.map.

### F050 · mineure · `db.js:8`

- **Règle** : LEARNED-38
- **Problème** : Aucun CREATE INDEX n'existe pour les colonnes trajets.conducteur_id, trajets.date, reservations.trajet_id, reservations.passager_id et commentaires.trajet_id, ce qui force un parcours complet de la table à chaque jointure, filtre ou tri.
- **Extrait** : `CREATE TABLE IF NOT EXISTS trajets (id INTEGER PRIMARY KEY, conducteur_id INTEGER, depart TEXT,`
- **Correction** : Ajouter dans db.serialize des CREATE INDEX IF NOT EXISTS sur trajets(conducteur_id), trajets(date), reservations(trajet_id), reservations(passager_id) et commentaires(trajet_id).

### F051 · mineure · `public/js/carte.js:18`

- **Règle** : GREEN-11
- **Problème** : Après une réservation, la page entière est rechargée (HTML, CSS, Font Awesome, Leaflet, tuiles, iframe OSM), alors qu'il suffirait de mettre à jour les places. La route /api/reserver n'existe d'ailleurs pas dans le routeur : on recharge tout pour rien.
- **Extrait** : `then(function () { location.reload(); });`
- **Correction** : Mettre à jour le DOM des places à partir de la réponse JSON au lieu de recharger la page.

### F052 · mineure · `routes/trajets.js:3`

- **Règle** : GREEN-05
- **Problème** : `moment`, bibliothèque lourde, est importée pour un seul usage (formatage de date à la ligne 27), côté serveur.
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer `moment(...).format(...)` par `Intl.DateTimeFormat('fr-FR', ...)` natif et retirer la dépendance.

### F053 · mineure · `routes/trajets.js:17`

- **Règle** : GREEN-13
- **Problème** : `t.*` ramène toutes les colonnes de `trajets` alors que la vue n'en utilise qu'une partie, ce qui alourdit les données lues et transférées.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t`
- **Correction** : Lister explicitement les colonnes de `trajets` nécessaires à la vue `index` à la place de `t.*`.

### F054 · mineure · `routes/trajets.js:18`

- **Règle** : GREEN-13
- **Problème** : `LIKE '%…%'` avec un joker en tête empêche tout usage d'index. Chaque recherche parcourt toute la table trajets, puis la trie sur une colonne date non indexée.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date"`
- **Correction** : Utiliser une recherche préfixe (`LIKE ? || '%'`) avec un index sur depart, ou un index FTS ; indexer date.

### F055 · mineure · `routes/trajets.js:23`

- **Règle** : GREEN-14
- **Problème** : Les filtres prix/places sont appliqués en JavaScript après avoir rapatrié toutes les lignes (et pour chacune, `eval` recompile l'expression). Ce filtrage devrait être fait en base par un WHERE.
- **Extrait** : `liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });`
- **Correction** : Traduire les filtres proposés (prix <= 3, places >= 2) en clauses WHERE paramétrées côté SQL.

### F056 · mineure · `server.js:12`

- **Règle** : GREEN-16
- **Problème** : Le serveur Express ne monte aucun middleware de compression (gzip/brotli) alors qu'il sert HTML, CSS et JS, et express.static n'a ni maxAge ni Cache-Control explicite.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Ajouter `app.use(require("compression")())` avant `express.static` et passer `{ maxAge: "1d" }` aux options de `express.static`.

### F057 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03
- **Problème** : Chaque avatar de la boucle `trajets.forEach` est chargé immédiatement, sans `loading="lazy"` ni `width`/`height`, alors que la liste s'étend sous la ligne de flottaison.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter `loading="lazy"`, `width` et `height` (et `decoding="async"`) à l'`<img class="avatar">` du `forEach`.

### F058 · mineure · `views/trajet.ejs:16`

- **Règle** : GREEN-03
- **Problème** : L'iframe OpenStreetMap, placée sous la ligne de flottaison après la liste des places, est chargée immédiatement avec toutes ses tuiles et scripts tiers faute d'attribut loading="lazy".
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter loading="lazy" à l'iframe de la carte OpenStreetMap pour ne la charger que lorsque l'utilisateur descend jusqu'à elle.

<details><summary>8 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:10` (GREEN-05) : axios est une dépendance côté serveur. Ce fichier ne montre aucun import réel, donc on ne peut pas prouver qu'elle est inutile. Le barème ne compte la dépendance lourde côté serveur qu'en mineure, et seulement avec un usage vérifié.
- `package.json:15` (GREEN-05) : moment est une dépendance côté serveur. Le package.json ne permet pas de compter ses usages, et rien n'indique qu'elle part au navigateur. Signaler ce point serait une supposition.
- `public/js/carte.js:7` (polling) : Piste retenue : confirmée comme vrai polling court (GREEN-12), signalée en constat.
- `routes/trajets.js:38` (select-star) : Requête paramétrée filtrée par trajet_id sur une table de commentaires dont la vue utilise a priori les colonnes ; gain négligeable, pas un vrai problème Green IT distinct.
- `routes/trajets.js:3` (full-lib-import) : Repris dans le constat GREEN-05 (moment côté serveur, usage unique), rattaché à la ligne 3 en mineure.
- `views/index.ejs:4` (img-no-lazy) : L'image d'accroche est au-dessus de la ligne de flottaison : le lazy-loading serait contre-productif (LCP), ce n'est pas un problème.
- `views/trajet.ejs:4` (img-no-lazy) : L'avatar du conducteur est en haut de page, au-dessus de la ligne de flottaison : le lazy-loading n'y est pas pertinent (le poids de l'image est déjà couvert par le scanner).
- `views/partials/entete.ejs:14` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à ajouter. Il a déjà width et height, et c'est un SVG léger.

</details>

## Méthode

- Inventaire : 20 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 23 pistes soumises aux appels LLM, qui les confirment ou les écartent (23 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 14 regroupements par cause racine, 3 sévérités recalibrées sur le barème.
- Coût LLM : 1.85 $, durée : 161 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 4 faux positifs retirés, 0 constats changés d'axe, 11 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>4 constats retirés par la relecture</summary>

- `views/partials/entete.ejs:20` (LEARNED-03) Le conteneur vide #carte-fond est rempli par Leaflet sans nom accessible ni alternative textuelle à côté. — **raison** : #carte-fond a la classe .carte-fond, qui vaut display:none dans style.css:21-24. Ce conteneur est donc absent de l'arbre d'accessibilité et n'a aucun impact a11y. Le seul effet est un chargement de tuiles inutile, ce qui relève de l'axe green.
- `views/index.ejs:12` (SEC-04) Le paramètre GET `filtre` contient un fragment SQL brut (`trajet.prix <= 3`, `trajet.places >= 2`) que le serveur doit injecter dans la requête. Un attaquant peut donc remplacer cette valeur par n'importe quelle clause SQL (injection SQL). — **raison** : `filtre` n'est jamais injecté dans une requête SQL : routes/trajets.js:23 le passe à eval() côté JavaScript. La vulnérabilité réelle est l'exécution de code, déjà signalée par F025. Ce constat est un doublon avec un mauvais mécanisme et le mauvais fichier (la vue ne fait que proposer des valeurs).
- `routes/compte.js:12` (LEARNED-37) La requête de connexion est faite en une seule étape sans comparaison de hash à temps constant, ce qui est un point de durcissement mineur contre l'énumération de comptes. — **raison** : La connexion fait une seule requête SQL `WHERE email = ? AND mot_de_passe = ?` et calcule toujours hacher(req.body.mdp) avant. Il n'y a pas de court-circuit `user && compare()`, donc pas de différence de temps exploitable pour énumérer les comptes.
- `views/trajet.ejs:14` (SEC-06) L'identifiant `trajet.id` est injecté dans un gestionnaire JS inline ; l'échappement HTML d'EJS ne protège pas un contexte JavaScript, mais l'id vient de la base et n'est pas démontré contrôlable par l'attaquant. — **raison** : trajet.id vient d'une colonne INTEGER PRIMARY KEY renvoyée par une requête paramétrée. L'attaquant ne peut pas en contrôler la valeur, donc aucun chemin d'injection JS n'existe. Le constat lui-même admet qu'il n'est pas démontré.

</details>
