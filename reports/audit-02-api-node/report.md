# Rapport d'audit : `audit-02-api-node`

> **Note globale : D** (47/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 76/100 | 0 | 4 | 4 | 8 |
| Sécurité | 0/100 | 8 | 12 | 24 | 44 |
| Green IT | 66/100 | 0 | 3 | 19 | 22 |
| **Total** | **47/100** | 8 | 19 | 47 | **74** |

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
| 1 | F009 | Sécurité | critique | `.env` | Le fichier `.env` est commité parce que le `.gitignore` n'exclut que `node_modules/` et `data/`. Il expose `JWT_SECRET` (l.3) et `SMTP_PASSWORD` (l.6). Le même mot de passe SMTP est aussi écrit en dur comme valeur de repli dans `src/utils/mail.js:10`. |
| 2 | F010 | Sécurité | critique | `src/middleware/authentification.js:8` | `authentifier` utilise `jwt.decode`, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut fabriquer un jeton avec `{"role":"admin"}` (même en `alg: none`), l'envoyer dans l'en-tête `Authorization` et passer `exigerAdmin`, ce qui contourne toute l'authentification et rend chaque route protégée par ce middleware exploitable sans prérequis (identité et rôle forgeables). |
| 3 | F011 | Sécurité | critique | `src/routes/auth.js:29` | La requête de `/login` concatène `req.body.email` dans le SQL : un e-mail comme `admin@ville.fr' --` neutralise le contrôle du mot de passe et délivre un jeton pour n'importe quel compte (contournement d'authentification), et une injection `UNION` permet de lire la table `utilisateurs`. |
| 4 | F012 | Sécurité | critique | `src/routes/export.js:24` | Dans `GET /archive`, `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec` : `?nom=x;id` exécute une commande arbitraire sur le serveur avec les droits du processus Node (lecture de `.env`, de la base SQLite, prise de contrôle). La route exige un jeton admin (`authentifier, exigerAdmin`), seul prérequis. |
| 5 | F013 | Sécurité | critique | `src/routes/export.js:32` | Dans `GET /fichier`, `req.query.nom` est joint à `DOSSIER` sans contrôle : `?nom=../.env` ou `?nom=../src/db.js` renvoie n'importe quel fichier lisible par le processus (secrets, base SQLite, code). La même variable sert aussi à l'écriture ligne 23 (`fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv)`), ce qui permet de créer ou d'écraser un fichier `.csv` hors du dossier `exports`. |
| 6 | F014 | Sécurité | critique | `src/routes/salles.js:25` | La route publique `GET /recherche` concatène `req.query.q` (non validé, peut aussi arriver en tableau ou objet) dans la requête SQL : un visiteur anonyme peut envoyer `q=' UNION SELECT ...--` et lire n'importe quelle table de la base SQLite (comptes, hash de mots de passe, réservations). |
| 7 | F015 | Sécurité | critique | `src/server.js:28` | Le dossier `exports/` est servi par `express.static` avec un listage `serveIndex`, sans aucun middleware d'authentification : n'importe quel visiteur peut lister `/exports/` et télécharger les fichiers d'export qui y sont déposés. |
| 8 | F016 | Sécurité | critique | `src/utils/preferences.js:8` | Le middleware `lire` passe le cookie `prefs` (décodé en base64, non signé, entièrement contrôlé par le client) à `serialize.unserialize` de `node-serialize`, qui évalue les fonctions sérialisées (`_$$ND_FUNC$$_…()`, CVE-2017-5941) : un visiteur sans compte peut exécuter du code arbitraire sur le serveur et lire `.env` ou la base SQLite ; le cookie écrit par `ecrire` (l.14) utilise le même format. |
| 9 | F001 | Accessibilité | majeure | `src/templates/confirmation.html:2` | `<html>` sans attribut `lang`. |
| 10 | F002 | Accessibilité | majeure | `src/templates/confirmation.html:10` | Image sans attribut `alt`. |

_17 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · majeure · `src/templates/confirmation.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, 8.4, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`. Méthode de référence : `<html>` → `<html lang="fr">` ; dans un framework, le poser dans le gabarit racine (`index.html`, `_document`, `app.html`). Code valide et pertinent (pas `lang="en"` sur un site français). Passage dans une autre langue : `<span lang="en">`. Vérifier : tests RGAA 8.3.1, 8.4.1

### F002 · majeure · `src/templates/confirmation.html:10`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="https://reservsalles.villebrune.example/img/logo-mairie.png" width="180">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative). Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F003 · majeure · `src/templates/confirmation.html:18`

- **Règle** : A11Y-13 · **Référence** : WCAG 1.4.1 / RGAA 3.1
- **Problème** : Dans `confirmation.html:18`, le statut de la demande n'est donné que par une pastille orange #f39c12 sans texte, avec un contraste d'environ 2,2:1 : l'information passe par la couleur seule et le repère graphique est peu visible.
- **Extrait** : `<span style="display:inline-block;width:12px;height:12px;background:#f39c12;"></span>`
- **Correction** : `<span style="...background:#f39c12;"></span>` → `<span aria-hidden="true" style="...background:#c46a00;"></span> En attente de validation`.

### F004 · majeure · `src/templates/confirmation.html:25`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le pied de message (mentions « Ne pas répondre… ») est en #bbbbbb sur fond blanc, soit environ 1,9:1 en corps 10 px, très en dessous du seuil de 4,5:1 : texte illisible pour les personnes malvoyantes.
- **Extrait** : `<td style="padding:16px 24px;color:#bbbbbb;font-size:10px;">`
- **Correction** : `color:#bbbbbb;font-size:10px;` → `color:#595959;font-size:12px;` (≈7:1 sur #ffffff) ; vérifier un ratio ≥ 4,5:1 au Colour Contrast Analyser (RGAA 3.2.1).

### F005 · mineure · `src/templates/confirmation.html:4`

- **Règle** : LEARNED-98 · **Référence** : RGAA 4.1 critère 8.5 ; WCAG 2.2 2.4.2
- **Problème** : Le &lt;head> de l'e-mail de confirmation (envoyé par src/utils/mail.js:26-29) n'a pas de &lt;title>. Les clients webmail et les lecteurs d'écran n'annoncent donc aucun titre pour le document. Critère en échec : WCAG 2.4.2 (Titre de page, niveau A) / RGAA 8.5.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : `<meta charset="utf-8">` → `<meta charset="utf-8"><title>Réservation n°{{numero}} enregistrée - Mairie de Villebrune</title>`. Vérification : test RGAA 8.5.1, le &lt;title> existe, n'est pas vide et reprend bien le numéro substitué dans l'e-mail reçu.

### F006 · mineure · `src/templates/confirmation.html:7`

- **Règle** : LEARNED-16 · **Référence** : WCAG 1.3.1 / RGAA 5.4
- **Problème** : Le `<table>` sert uniquement à la mise en page de l'e-mail mais n'a pas `role="presentation"` : les lecteurs d'écran l'annoncent comme un tableau de données (lignes/colonnes) et alourdissent la lecture.
- **Extrait** : `<table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#ffffff;">`
- **Correction** : `<table width="600" cellpadding="0"` → `<table role="presentation" width="600" cellpadding="0"` ; vérifier dans l'arbre d'accessibilité que le tableau n'est plus exposé comme tableau (RGAA 5.4 / 5.6).

### F007 · mineure · `src/templates/confirmation.html:7`

- **Règle** : A11Y-REFLOW · **Référence** : WCAG 2.2 1.4.10 ; RGAA 10.11
- **Problème** : Le seul gabarit HTML (e-mail de confirmation envoyé par src/utils/mail.js:25-29) fixe la largeur du conteneur à 600 px, sans max-width ni media query. Sur un écran de 320 px CSS ou avec un zoom à 400 % dans un webmail, le message déborde : il faut faire défiler horizontalement pour lire chaque ligne (numéro de réservation, lien de suivi). Critère en échec : WCAG 1.4.10 Redistribution (AA).
- **Extrait** : `<table width="600" cellpadding="0"`
- **Correction** : `<table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#ffffff;">` → `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:600px;width:100%;background:#ffffff;">`. Vérifier : ouvrir l'e-mail dans une fenêtre de 320 px de large (ou à 400 % de zoom) : aucun défilement horizontal.

### F008 · mineure · `src/templates/confirmation.html:15`

- **Règle** : LEARNED-16 · **Référence** : WCAG 1.3.1 / RGAA 9.1
- **Problème** : Le titre principal « Réservation n°… » est un `<p>` stylé en gras grande taille : il n'est pas exposé comme titre, les utilisateurs de lecteur d'écran ne peuvent pas le repérer ni naviguer par titres.
- **Extrait** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>`
- **Correction** : `<p style="font-size:20px;font-weight:bold;">Réservation n°{{numero}}</p>` → `<h1 style="font-size:20px;font-weight:bold;margin:0 0 16px;">Réservation n°{{numero}}</h1>` ; vérifier la liste des titres dans l'arbre d'accessibilité (RGAA 9.1.1).

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/templates/confirmation.html:21` (generic-link-text) : Le lien « cliquez ici » est dans une phrase qui précise la destination (« suivre ou annuler votre demande ») : le contexte du paragraphe suffit à WCAG 2.4.4.
- `src/templates/confirmation.html:7` (table-no-th) : Tableau de mise en page, pas de données : il ne faut pas de `<th>` ; le vrai défaut (absence de `role="presentation"`) est signalé séparément.
- `src/templates/confirmation.html:6` (no-main-landmark) : Gabarit d'e-mail sans navigation répétée : pas de lien d'évitement requis, aucun critère WCAG A/AA en échec.

</details>

## Sécurité

### F009 · critique · `.env`

- **Règle** : SEC-02 · **Référence** : OWASP A02:2025, OWASP A04:2025, OWASP A01:2025
- **Problème** : Le fichier `.env` est commité parce que le `.gitignore` n'exclut que `node_modules/` et `data/`. Il expose `JWT_SECRET` (l.3) et `SMTP_PASSWORD` (l.6). Le même mot de passe SMTP est aussi écrit en dur comme valeur de repli dans `src/utils/mail.js:10`.
- **Autres emplacements** : `.env:3`, `.env:6`, `src/utils/mail.js:10`, `.gitignore:1`
- **Correction** : Retirer `.env` de l'historique (`git rm --cached .env` + purge) et changer les secrets. Dans `.gitignore`, `node_modules/` → `node_modules/\n.env*\n!.env.example\nexports/`. Dans `mail.js`, `pass: process.env.SMTP_PASSWORD || "Mairie-…"` → `pass: process.env.SMTP_PASSWORD` avec un arrêt au démarrage si la variable est absente. Méthode de référence : Secrets Management CS : révoquer les secrets qu'il contient, `git rm --cached .env`, ajouter `.env`, `*.pem`, `*.key` et le chemin exact du dump au `.gitignore` (pas `*.sql` en bloc : il masquerait les migrations), livrer un `.env.example` sans valeurs ; le fichier reste dans l'historique (voir SEC-03). Vérifier : `git ls-files` ne liste plus le fichier et `gitleaks dir .` est propre.

### F010 · critique · `src/middleware/authentification.js:8`

- **Règle** : SEC-29 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet REST Security (JWT)
- **Problème** : `authentifier` utilise `jwt.decode`, qui ne vérifie ni la signature ni l'expiration : n'importe qui peut fabriquer un jeton avec `{"role":"admin"}` (même en `alg: none`), l'envoyer dans l'en-tête `Authorization` et passer `exigerAdmin`, ce qui contourne toute l'authentification et rend chaque route protégée par ce middleware exploitable sans prérequis (identité et rôle forgeables).
- **Extrait** : `const charge = jwt.decode(jeton);`
- **Correction** : `const charge = jwt.decode(jeton);` → `let charge; try { charge = jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ["HS256"] }); } catch (e) { return res.status(401).json({ erreur: "Jeton invalide" }); }` (secret aléatoire d'au moins 256 bits lu dans l'environnement, jeton signé avec `expiresIn`) ; vérifier : un jeton forgé `alg: none`, re-signé avec un autre secret ou expiré reçoit 401 sur une route admin.

### F011 · critique · `src/routes/auth.js:29`

- **Règle** : SEC-04 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet SQL Injection Prevention
- **Problème** : La requête de `/login` concatène `req.body.email` dans le SQL : un e-mail comme `admin@ville.fr' --` neutralise le contrôle du mot de passe et délivre un jeton pour n'importe quel compte (contournement d'authentification), et une injection `UNION` permet de lire la table `utilisateurs`.
- **Extrait** : `const sql = "SELECT * FROM utilisateurs WHERE email = '" + email + "' AND mot_de_passe = '" + hacher(motDePasse) + "'";`
- **Correction** : Requête préparée : `db.get(sql, function …)` avec concaténation → `db.get("SELECT id, email, role, mot_de_passe FROM utilisateurs WHERE email = ?", [email], function (err, utilisateur) { … })`, puis comparaison du hash en code. Vérifier : un POST `/api/auth/login` avec `email = "x' OR 1=1 --"` renvoie 401 et non un jeton.

### F012 · critique · `src/routes/export.js:24`

- **Règle** : SEC-05 · **Référence** : OWASP A05:2025 (Injection) / OWASP Cheat Sheet Nodejs Security
- **Problème** : Dans `GET /archive`, `req.query.nom` est concaténé sans validation dans la commande shell passée à `exec` : `?nom=x;id` exécute une commande arbitraire sur le serveur avec les droits du processus Node (lecture de `.env`, de la base SQLite, prise de contrôle). La route exige un jeton admin (`authentifier, exigerAdmin`), seul prérequis.
- **Extrait** : `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", function (err2) {`
- **Correction** : Valider le nom puis supprimer le shell : `const nom = req.query.nom || "reservations"` → `const nom = req.query.nom || "reservations"; if (typeof nom !== "string" || !/^[a-zA-Z0-9_]{1,64}$/.test(nom)) return res.sendStatus(400);` et `exec("cd " + DOSSIER + " && zip " + nom + ".zip " + nom + ".csv", cb)` → `execFile("zip", [nom + ".zip", nom + ".csv"], { cwd: DOSSIER }, cb)` (importer `execFile` au lieu de `exec`). Vérifier : `GET /archive?nom=x;id` renvoie 400 et n'exécute rien.

### F013 · critique · `src/routes/export.js:32`

- **Règle** : SEC-09 · **Référence** : OWASP A01:2025 (Broken Access Control) / OWASP Cheat Sheet Input Validation
- **Problème** : Dans `GET /fichier`, `req.query.nom` est joint à `DOSSIER` sans contrôle : `?nom=../.env` ou `?nom=../src/db.js` renvoie n'importe quel fichier lisible par le processus (secrets, base SQLite, code). La même variable sert aussi à l'écriture ligne 23 (`fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv)`), ce qui permet de créer ou d'écraser un fichier `.csv` hors du dossier `exports`.
- **Extrait** : `const fichier = path.join(DOSSIER, req.query.nom);`
- **Correction** : `const fichier = path.join(DOSSIER, req.query.nom); const contenu = fs.readFileSync(fichier); res.send(contenu);` → `const nom = req.query.nom; if (typeof nom !== "string" || !/^[a-zA-Z0-9_]{1,64}\.(zip|csv)$/.test(nom)) return res.sendStatus(400); res.sendFile(nom, { root: DOSSIER }, (err) => { if (err) res.sendStatus(404); });` et appliquer la même liste blanche à `nom` avant le `writeFileSync` de la ligne 23. Vérifier : `GET /fichier?nom=../.env` et `?nom=..%2f.env` renvoient 400 ou 404.

### F014 · critique · `src/routes/salles.js:25`

- **Règle** : SEC-04 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet SQL Injection Prevention (requêtes paramétrées)
- **Problème** : La route publique `GET /recherche` concatène `req.query.q` (non validé, peut aussi arriver en tableau ou objet) dans la requête SQL : un visiteur anonyme peut envoyer `q=' UNION SELECT ...--` et lire n'importe quelle table de la base SQLite (comptes, hash de mots de passe, réservations).
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {`
- **Correction** : Requête préparée et validation du type : `const q = req.query.q || ""` → `const q = req.query.q; if (typeof q !== "string" || q.length > 100) return res.sendStatus(400);` puis `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", cb)` → `db.all("SELECT * FROM salles WHERE nom LIKE ?", ["%" + q + "%"], cb)`. Vérifier : `GET /api/salles/recherche?q=' OR 1=1--` renvoie une liste vide, `?q[]=a` renvoie 400.

### F015 · critique · `src/server.js:28`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : Le dossier `exports/` est servi par `express.static` avec un listage `serveIndex`, sans aucun middleware d'authentification : n'importe quel visiteur peut lister `/exports/` et télécharger les fichiers d'export qui y sont déposés.
- **Extrait** : `app.use("/exports", express.static(path.join(__dirname, "../exports")), serveIndex(path.join(__dirname, "../exports")));`
- **Correction** : Retirer le listage et exiger une authentification avec rôle : `app.use("/exports", express.static(...), serveIndex(...))` → `app.use("/exports", exigerAuth, exigerRole("admin"), express.static(path.join(__dirname, "../exports"), { index: false }))` (noms à adapter au middleware de `src/middleware/authentification.js`), et supprimer `serve-index`. Vérifier : `curl -i http://localhost:3000/exports/` sans jeton renvoie 401, et 403 avec un compte simple.

### F016 · critique · `src/utils/preferences.js:8`

- **Règle** : SEC-07 · **Référence** : OWASP A08:2025 (Software or Data Integrity Failures) / OWASP Cheat Sheet Nodejs Security
- **Problème** : Le middleware `lire` passe le cookie `prefs` (décodé en base64, non signé, entièrement contrôlé par le client) à `serialize.unserialize` de `node-serialize`, qui évalue les fonctions sérialisées (`_$$ND_FUNC$$_…()`, CVE-2017-5941) : un visiteur sans compte peut exécuter du code arbitraire sur le serveur et lire `.env` ou la base SQLite ; le cookie écrit par `ecrire` (l.14) utilise le même format.
- **Extrait** : `req.preferences = serialize.unserialize(brut);`
- **Correction** : Supprimer `node-serialize` et utiliser du JSON avec liste blanche : `req.preferences = serialize.unserialize(brut);` → `try { const p = JSON.parse(brut); req.preferences = { langue: ["fr", "en"].includes(p.langue) ? p.langue : "fr", vue: ["mois", "semaine"].includes(p.vue) ? p.vue : "mois" }; } catch (e) { /* valeurs par défaut conservées */ }` (valeurs autorisées à ajuster aux langues et vues réellement proposées), et dans `ecrire` : `serialize.serialize(prefs)` → `JSON.stringify(prefs)` ; puis `npm uninstall node-serialize`. Vérifier : un cookie `prefs` contenant une charge `_$$ND_FUNC$$_function(){…}()` encodée en base64 n'exécute rien et laisse les préférences par défaut, et `semgrep --config p/javascript` ne signale plus de désérialisation non sûre.

### F017 · majeure · `Dockerfile:4`

- **Règle** : LEARNED-15 · **Référence** : OWASP Cheat Sheet Secrets Management / OWASP A02:2025
- **Problème** : Dans `Dockerfile:4`, `COPY . .` n'a pas de `.dockerignore`. Tout le contexte (`.env`, `.git/`, `exports/`, `node_modules` local) entre dans l'image : les secrets sont récupérables et l'image est plus lourde. De plus, le cache de couches est invalidé à chaque changement de code.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un `.dockerignore` (`.env*`, `.git`, `node_modules`, `exports`, `data`) et remplacer `COPY . .` puis `RUN npm install` par `COPY package*.json ./` → `RUN npm ci --omit=dev` → `COPY . .`.

### F018 · majeure · `package.json:17`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 11 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `lodash` (6 avis, dont Prototype Pollution in lodash, GHSA-jf85-cpcp-j695, critical); `morgan` (4 avis, dont Code Injection in morgan, GHSA-gwg9-rgvj-4h5j, critical); `node-serialize` (1 avis, dont Code Execution through IIFE in node-serialize, GHSA-q4v7-4rhw-9hqm, critical); `nodemailer` (23 avis, dont Command injection in nodemailer, GHSA-48ww-j4fc-435p, critical); `nodemon` (3 avis, dont cross-spawn: Command injection on Windows when spawning batch files, GHSA-ghv9-86vm-4v8m, critical); `request` (8 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `sqlite3` (31 avis, dont node-tar: Decompression/parse DoS via unlimited input, GHSA-23hp-3jrh-7fpw, critical); `body-parser` (5 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `express` (9 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `jsonwebtoken` (3 avis, dont jsonwebtoken unrestricted key type could lead to legacy keys usage , GHSA-8cf7-32gw-wr33, high); `moment` (2 avis, dont Path Traversal: 'dir/../../filename' in moment.locale, GHSA-8hfj-j24r-96c4, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"lodash": "4.17.11",`
- **Autres emplacements** : `package.json:19`, `package.json:20`, `package.json:21`, `package.json:22`, `package.json:23`, `package.json:25`, `package.json:12`, `package.json:15`, `package.json:16`, `package.json:18`
- **Correction** : Mettre à jour : lodash@4.18.1, morgan@1.12.1, nodemailer@10.6.3, nodemon@2.0.22, sqlite3@4.2.0, sqlite3@4.2.0, express@4.22.3, express@4.22.3, jsonwebtoken@9.0.3, moment@2.31.0. Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

### F019 · majeure · `src/routes/auth.js:8`

- **Règle** : SEC-29 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Secrets Management
- **Problème** : Si `JWT_SECRET` est absent de l'environnement, `SECRET` retombe sur une valeur en dur publiée dans le dépôt : n'importe qui peut alors signer un jeton avec `role: "admin"` et accéder au back-office.
- **Extrait** : `const SECRET = process.env.JWT_SECRET || "reservsalles-secret";`
- **Correction** : `const SECRET = process.env.JWT_SECRET || "reservsalles-…"` → `const SECRET = process.env.JWT_SECRET; if (!SECRET || Buffer.byteLength(SECRET) < 32) throw new Error("JWT_SECRET manquant ou trop court");`. Vérifier : l'API refuse de démarrer sans `JWT_SECRET`, et un jeton signé avec l'ancienne valeur par défaut est rejeté en 401.

### F020 · majeure · `src/routes/auth.js:11`

- **Règle** : SEC-14 · **Référence** : OWASP A04:2025 Cryptographic Failures / OWASP Cheat Sheet Password Storage
- **Problème** : `hacher()` stocke les mots de passe en MD5 sans sel : en cas de fuite de la table `utilisateurs` (possible via l'injection SQL de `/login`), les mots de passe des associations se retrouvent en quelques secondes par table arc-en-ciel.
- **Extrait** : `return crypto.createHash("md5").update(motDePasse).digest("hex");`
- **Correction** : `crypto.createHash("md5").update(motDePasse).digest("hex")` → `await bcrypt.hash(motDePasse, 12)` à l'inscription et `await bcrypt.compare(motDePasse, utilisateur.mot_de_passe)` à la connexion (ou `argon2.hash` en argon2id), avec re-hachage des anciens comptes à la connexion suivante. Vérifier : la colonne `mot_de_passe` contient `$2b$…` ou `$argon2id$…`.

### F021 · majeure · `src/routes/auth.js:31`

- **Règle** : LEARNED-130 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions
- **Problème** : Le middleware d'erreur global (`src/server.js:41`) renvoie `err.message` et `err.stack` au client. Les erreurs transmises par `next(err)` dans `/login` (`auth.js:31`), `/recherche` (`salles.js:26`) et l'export (`export.js:17,25,33`) révèlent donc le SQL, les commandes shell et les chemins du serveur.
- **Extrait** : `if (err) return next(err);`
- **Autres emplacements** : `src/routes/export.js:33`, `src/routes/salles.js:26`, `src/server.js:41`
- **Correction** : `res.status(500).json({ erreur: err.message, pile: err.stack })` → `console.error(err); res.status(500).json({ erreur: "Erreur interne" })`.

### F022 · majeure · `src/routes/auth.js:39`

- **Règle** : SEC-28 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet REST Security
- **Problème** : `/login` fait un `SELECT *` sur `utilisateurs` (`auth.js:29`) puis renvoie la ligne entière avec `res.json({ jeton, utilisateur })` (`auth.js:39`). Le hash MD5 et le téléphone partent donc au client.
- **Extrait** : `res.json({ jeton, utilisateur });`
- **Autres emplacements** : `src/routes/auth.js:29`
- **Correction** : `res.json({ jeton, utilisateur })` → `res.json({ jeton, utilisateur: { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role } })`, et sélectionner uniquement ces colonnes.

### F023 · majeure · `src/routes/export.js:23`

- **Règle** : LEARNED-28 · **Référence** : OWASP Cheat Sheet Nodejs Security
- **Problème** : `fs.writeFileSync` est appelé dans le callback asynchrone de `db.all`, hors de la pile d'Express : son exception n'atteint ni `next` ni le middleware d'erreur. Un `GET /api/export/archive?nom=inexistant/x` (dossier absent → ENOENT) lève une exception non capturée qui arrête le processus Node. Le jeton admin étant forgeable (`jwt.decode`, F011), une seule requête anonyme suffit ; lancé par `nodemon` (Dockerfile), le serveur reste arrêté jusqu'à une modification de fichier. Le rapport ne cite cette ligne que pour l'écriture hors dossier (F014), pas pour l'arrêt du service.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : Valider le nom et capturer l'erreur dans le callback : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv)` → `if (!/^[\w-]{1,64}$/.test(nom)) return res.sendStatus(400); try { fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv) } catch (e) { return next(e) }`. Vérifier : `?nom=a/b` renvoie 400 et le processus répond toujours à `/api/sante`.

### F024 · majeure · `src/routes/reservations.js:12`

- **Règle** : SEC-22 · **Référence** : OWASP A01:2025
- **Problème** : Le handler `GET /:id` lit une réservation par `req.params.id` sans vérifier qu'elle appartient à `req.utilisateur.id` : tout compte association peut énumérer les identifiants et lire les réservations (motif, dates, tarif) des autres ; le `DELETE /:id` (ligne 53) a le même défaut et permet de supprimer la réservation d'un autre compte.
- **Extrait** : `db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {`
- **Correction** : `"SELECT * FROM reservations WHERE id = ?", [req.params.id]` → `"SELECT id, salle_id, debut, fin, motif, statut FROM reservations WHERE id = ? AND utilisateur_id = ?", [req.params.id, req.utilisateur.id]` et, ligne 53, `"DELETE FROM reservations WHERE id = ? AND utilisateur_id = ?", [req.params.id, req.utilisateur.id]` avec 404 si `this.changes === 0`. Vérifier : le compte B qui demande ou supprime `/api/reservations/<id de A>` reçoit 404.

### F025 · majeure · `src/routes/reservations.js:20`

- **Règle** : LEARNED-75 · **Référence** : OWASP A03:2025
- **Problème** : Avec moment 2.24.0 (< 2.29.4), le ReDoS du parseur RFC 2822 est exploitable : `req.body.debut` et `fin` (`reservations.js:20`) sont parsés sans format strict, et la valeur stockée est reparsée toutes les 10 s par le job (`rappels.js:12`). Une chaîne longue bloque la boucle d'événements, et une date invalide contourne le contrôle des 72 h.
- **Extrait** : `const debut = moment(req.body.debut);`
- **Autres emplacements** : `src/jobs/rappels.js:12`
- **Correction** : `moment(req.body.debut)` → `moment(req.body.debut, moment.ISO_8601, true)` avec un rejet si `!isValid()` ou si la longueur dépasse 30, et passer moment à ≥ 2.29.4 (ou utiliser `Date`).

### F026 · majeure · `src/routes/reservations.js:26`

- **Règle** : LEARNED-23 · **Référence** : OWASP A06:2025
- **Problème** : `POST /` insère la réservation sans vérifier que la salle existe, que le créneau est libre ni combien de réservations le compte détient déjà : un seul compte peut répéter l'appel et bloquer toutes les salles municipales sur tous les créneaux (et déclencher autant d'e-mails via `mail.confirmation`), d'autant que `fin` peut précéder `debut` puisque seule la borne haute de 72 h est testée.
- **Extrait** : `"INSERT INTO reservations (salle_id, utilisateur_id, debut, fin, motif) VALUES (?, ?, ?, ?, ?)",`
- **Correction** : Avant l'`INSERT`, ajouter `db.get("SELECT (SELECT COUNT(*) FROM reservations WHERE salle_id = ? AND debut < ? AND fin > ?) AS conflits, (SELECT COUNT(*) FROM reservations WHERE utilisateur_id = ? AND fin > ?) AS actives", [req.body.salle_id, fin.toISOString(), debut.toISOString(), req.utilisateur.id, new Date().toISOString()], ...)` puis `if (r.conflits > 0) return res.status(409).json({ erreur: "Créneau déjà réservé" }); if (r.actives >= 5) return res.status(429).json({ erreur: "Quota de réservations atteint" });`. Vérifier : un second POST sur le même créneau renvoie 409 et le 6e POST d'un même compte renvoie 429.

### F027 · majeure · `src/routes/reservations.js:40`

- **Règle** : SEC-30 · **Référence** : OWASP A01:2025
- **Problème** : Dans `PUT /:id`, `Object.assign(resa, req.body)` recopie tout le corps de la requête dans la réservation, chargée sans contrôle de propriété, puis l'UPDATE écrit `statut`, `tarif` et `utilisateur_id` : n'importe quel compte peut valider sa propre réservation, mettre son tarif à 0, ou modifier et s'approprier la réservation d'une autre association.
- **Extrait** : `const maj = Object.assign(resa, req.body);`
- **Correction** : `const maj = Object.assign(resa, req.body);` → `const { salle_id, debut, fin, motif } = req.body;` puis `db.run("UPDATE reservations SET salle_id = ?, debut = ?, fin = ?, motif = ? WHERE id = ? AND utilisateur_id = ?", [salle_id, debut, fin, motif, req.params.id, req.utilisateur.id], ...)` avec 404 si `this.changes === 0` (statut et tarif réservés à une route back-office). Vérifier : un PUT avec `{"tarif":0,"statut":"validee","utilisateur_id":1}` ne change aucun de ces trois champs, et le compte B reçoit 404 sur la réservation de A.

### F028 · majeure · `src/routes/salles.js:14`

- **Règle** : LEARNED-11 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet REST Security (contrôle d'accès)
- **Problème** : La route `GET /` renvoie pour chaque salle toutes les colonnes de toutes les réservations (`SELECT * FROM reservations`) alors qu'aucun middleware d'authentification n'est appliqué au routeur ni à la route dans ce fichier : n'importe quel visiteur peut lire les réservations de toutes les associations (identifiant du demandeur, motif, coordonnées éventuelles).
- **Extrait** : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {`
- **Correction** : Exiger l'authentification et ne renvoyer que les colonnes nécessaires à l'affichage des créneaux : `router.get("/", function (req, res, next) {` → `router.get("/", authentification, function (req, res, next) {` (middleware de `../middleware/authentification`) et `"SELECT * FROM reservations WHERE salle_id = " + salle.id` → `db.all("SELECT id, salle_id, debut, fin FROM reservations WHERE salle_id = ?", [salle.id], cb)` avec les noms de colonnes réels de la table. Vérifier : `curl /api/salles` sans jeton renvoie 401 et la réponse authentifiée ne contient plus de champ lié à un utilisateur.

### F029 · mineure · `.env.example:3`

- **Règle** : SEC-29 · **Référence** : OWASP A07:2025 / OWASP Cheat Sheet Secrets Management
- **Problème** : La variable `JWT_SECRET` est livrée avec une valeur d'exemple non vide et publique (`a-remplacer`) : un `cp .env.example .env` sans modification démarre l'API avec un secret de signature connu de tous, ce qui permet de forger un jeton JWT pour n'importe quel compte.
- **Extrait** : `JWT_SECRET=a-remplacer`
- **Correction** : Livrer l'exemple sans valeur : `JWT_SECRET=a-remplacer` → `JWT_SECRET=` (avec en commentaire `# openssl rand -base64 48`), et faire refuser au démarrage une valeur vide, de moins de 32 octets ou égale à `a-remplacer`. Vérifier : `gitleaks dir .` ne remonte rien sur ce fichier et l'app refuse de démarrer après un `cp .env.example .env` non modifié.

### F030 · mineure · `Dockerfile`

- **Règle** : SEC-19 · **Référence** : OWASP A02:2025, OWASP A01:2025
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`. Méthode de référence : Docker Security CS : `USER node` (ou utilisateur dédié créé par `adduser`) avant `CMD`, image de base minimale et figée, `chown` + droits minimaux au lieu de `chmod 777`, n'exposer que le port applicatif. Vérifier : `docker run --rm --entrypoint id image` ne renvoie pas `uid=0`.

### F031 · mineure · `Dockerfile:1`

- **Règle** : SEC-19 · **Référence** : OWASP Cheat Sheet Docker Security / OWASP A03:2025
- **Problème** : `Dockerfile:1` part de `FROM node:latest` : l'image n'est pas épinglée et c'est une Debian complète. Les builds ne sont pas reproductibles, la surface d'attaque est plus grande et l'image est plus lourde.
- **Extrait** : `FROM node:latest`
- **Correction** : `FROM node:latest` → `FROM node:20-alpine` (version épinglée, idéalement par digest).

### F032 · mineure · `Dockerfile:5`

- **Règle** : SEC-17 · **Référence** : OWASP Cheat Sheet NPM Security / OWASP A03:2025
- **Problème** : Le dépôt n'a aucun lockfile et `Dockerfile:5` lance `RUN npm install` : les dépendances transitives sont résolues à nouveau à chaque build, qui n'est donc pas reproductible.
- **Extrait** : `RUN npm install`
- **Autres emplacements** : `package.json`
- **Correction** : Commiter `package-lock.json` et remplacer `RUN npm install` → `RUN npm ci --omit=dev`. Méthode de référence : Vulnerable Dependency Management CS : commiter le lockfile (`package-lock.json`), installer en CI avec `npm ci`, remplacer `*` ou `latest` par une version bornée (`^4.21.2`) ; Python : versions `==` générées par `pip-compile`. Vérifier : `npm ci` réussit sur un clone propre et reproduit le même arbre.

### F033 · mineure · `Dockerfile:8`

- **Règle** : SEC-12 · **Référence** : OWASP Cheat Sheet Nodejs Security / OWASP A02:2025
- **Problème** : Le conteneur démarre avec `CMD ["npm", "run", "dev"]` sans `NODE_ENV=production` : Express tourne en mode développement, avec nodemon qui surveille les fichiers et consomme des ressources en continu.
- **Extrait** : `CMD ["npm", "run", "dev"]`
- **Correction** : `CMD ["npm", "run", "dev"]` → `ENV NODE_ENV=production` + `CMD ["node", "src/server.js"]`.

### F034 · mineure · `package.json:22`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025 / OWASP Cheat Sheet NPM Security
- **Problème** : `nodemon`, un outil de développement, est déclaré dans `dependencies` (`package.json:22`), et `RUN npm install` (`Dockerfile:5`) installe tout. L'image de production embarque donc l'outillage de dev et son arbre de dépendances vulnérable.
- **Extrait** : `"nodemon": "2.0.2"`
- **Autres emplacements** : `Dockerfile:5`
- **Correction** : Déplacer `"nodemon": "2.0.2"` de `dependencies` vers `devDependencies` et remplacer `RUN npm install` → `RUN npm ci --omit=dev`.

### F035 · mineure · `package.json:23`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : La dépendance `request` 2.88.0 (`package.json:23`) est abandonnée et alourdit l'installation. Aucun usage n'est démontré alors que `fetch` est natif.
- **Extrait** : `"request": "2.88.0"`
- **Correction** : Supprimer `"request": "2.88.0"` de `package.json` et utiliser `fetch` natif si un appel HTTP est nécessaire. Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

### F036 · mineure · `src/routes/auth.js:15`

- **Règle** : SEC-08 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Input Validation
- **Problème** : `/register` et `/login` (l.28) utilisent `req.body` sans validation de type ni de longueur : un `motDePasse` absent ou non-chaîne fait lever `hacher()` (erreur 500), et aucun format d'e-mail ni robustesse de mot de passe n'est imposé.
- **Extrait** : `const { email, motDePasse, association, telephone } = req.body;`
- **Correction** : `const { email, motDePasse, association, telephone } = req.body` → `const r = z.object({ email: z.string().email().max(254), motDePasse: z.string().min(12).max(72), association: z.string().min(1).max(120), telephone: z.string().max(20) }).safeParse(req.body); if (!r.success) return res.sendStatus(400);`. Vérifier : un corps vide, un objet à la place d'une chaîne ou 10 000 caractères renvoient 400.

### F037 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-118 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : Dans `/register`, l'erreur brute de `db.run` est transmise à `next(err)` : si la colonne `email` porte une contrainte d'unicité, une inscription avec un e-mail déjà pris renvoie une erreur distincte (`SQLITE_CONSTRAINT`) qui permet d'énumérer les comptes.
- **Extrait** : `if (err) return next(err);`
- **Correction** : `if (err) return next(err);` → `if (err) { if (err.code === "SQLITE_CONSTRAINT") return res.status(201).json({ message: "Inscription enregistrée" }); console.error(err); return res.status(500).json({ erreur: "Erreur interne" }); }` (même réponse, sans `id`, que le compte existe ou non). Vérifier : s'inscrire deux fois avec le même e-mail donne la même réponse.

### F038 · mineure · `src/routes/auth.js:27`

- **Règle** : LEARNED-14 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet REST Security
- **Problème** : Aucune limitation de débit sur `/login`, `/register` (l.14) ni `/mot-de-passe-oublie` (l.43) : les mots de passe peuvent être testés en force brute sans limite et les deux autres routes servent à envoyer des e-mails en masse.
- **Extrait** : `router.post("/login", function (req, res, next) {`
- **Correction** : `router.post("/login", function …)` → `const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 }); router.post("/login", limiteur, function …)`, même middleware sur `/register` et `/mot-de-passe-oublie` (`express-rate-limit`, avec `app.set("trust proxy", 1)` derrière un proxy). Vérifier : le 6e essai en 15 minutes renvoie 429.

### F039 · mineure · `src/routes/auth.js:34`

- **Règle** : SEC-23 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : `/login` répond un message différent selon que l'e-mail existe : un attaquant peut dresser la liste des comptes d'associations inscrits avant de cibler leurs mots de passe.
- **Extrait** : `res.status(401).json({ erreur: existe ? "Mot de passe incorrect" : "Aucun compte pour cet e-mail" });`
- **Correction** : Supprimer le second `db.get` et répondre `res.status(401).json({ erreur: "Identifiants invalides" })` pour tout échec, avec un hachage factice quand le compte est absent. Vérifier : un e-mail inconnu et un mauvais mot de passe renvoient exactement le même corps et le même statut.

### F040 · mineure · `src/routes/auth.js:38`

- **Règle** : LEARNED-24 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : `jwt.sign` est appelé sans `expiresIn` et le fichier n'offre aucune route de déconnexion ou de révocation : un jeton volé reste valable indéfiniment, jusqu'au changement de `SECRET`.
- **Extrait** : `const jeton = jwt.sign({ id: utilisateur.id, email: utilisateur.email, role: utilisateur.role }, SECRET);`
- **Correction** : `jwt.sign({ … }, SECRET)` → `jwt.sign({ id: utilisateur.id, role: utilisateur.role }, SECRET, { expiresIn: "15m", algorithm: "HS256" })`. Vérifier : le payload décodé contient un claim `exp` et le jeton est rejeté en 401 après 15 minutes.

### F041 · mineure · `src/routes/auth.js:45`

- **Règle** : LEARNED-76 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : `/mot-de-passe-oublie` envoie un e-mail à l'adresse brute de `req.body.email` sans vérifier qu'un compte existe, et le `jeton` généré n'est jamais enregistré ni vérifié : la route sert de relais d'envoi vers des adresses arbitraires et le flux de réinitialisation ne protège rien.
- **Extrait** : `mail.reinitialisation(req.body.email, jeton);`
- **Correction** : Chercher d'abord le compte : `db.get("SELECT id, email FROM utilisateurs WHERE email = ?", [req.body.email], …)`, n'appeler `mail.reinitialisation(utilisateur.email, jeton)` que s'il existe, et stocker `sha256(jeton)` avec une expiration (colonne ou table dédiée) vérifiée par une route de réinitialisation. Vérifier : une adresse inconnue ne déclenche aucun envoi et la réponse reste identique.

### F042 · mineure · `src/routes/export.js:21`

- **Règle** : LEARNED-58 · **Référence** : OWASP A05:2025 (Injection) / OWASP Cheat Sheet Input Validation
- **Problème** : Le CSV est construit par simple `join(";")` sans échappement : le champ `l.motif`, saisi par les associations, peut contenir `;`, un saut de ligne ou commencer par `=`, `+`, `-`, `@`, ce qui décale les colonnes ou exécute une formule (ex. `=HYPERLINK(...)`) dans le tableur de l'agent qui ouvre l'export.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].join(";") + "\n";`
- **Correction** : Échapper chaque cellule : `[l.id, …, l.tarif].join(";")` → `[l.id, l.salle_id, l.utilisateur_id, l.debut, l.fin, l.motif, l.statut, l.tarif].map(cellule).join(";")` avec `const cellule = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };`. Vérifier : une réservation dont le motif vaut `=1+1;x` apparaît dans une seule cellule, en texte, à l'ouverture dans un tableur.

### F043 · mineure · `src/routes/reservations.js:27`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : `req.body.salle_id` et `req.body.motif` sont insérés sans validation de type ni de longueur : un motif de plusieurs mégaoctets ou un `salle_id` inexistant ou non entier est stocké tel quel, puis renvoyé par l'API et réutilisé dans les exports et l'e-mail de confirmation.
- **Extrait** : `[req.body.salle_id, req.utilisateur.id, debut.toISOString(), fin.toISOString(), req.body.motif],`
- **Correction** : `[req.body.salle_id, ..., req.body.motif]` → en entrée de route `const r = z.object({ salle_id: z.number().int().positive(), debut: z.string().max(40), fin: z.string().max(40), motif: z.string().trim().min(1).max(500) }).strict().safeParse(req.body); if (!r.success) return res.status(400).json({ erreur: "Requête invalide" });` puis utiliser `r.data.salle_id` et `r.data.motif`. Vérifier : un `motif` de 10 000 caractères ou un `salle_id` objet renvoie 400.

### F044 · mineure · `src/routes/reservations.js:30`

- **Règle** : LEARNED-117 · **Référence** : OWASP Cheat Sheet REST Security
- **Problème** : Le destinataire de l'e-mail de confirmation est lu dans les claims du jeton (`req.utilisateur.email`), jeton dont la signature n'est jamais vérifiée (`jwt.decode`). Un visiteur anonyme forge un jeton avec l'adresse de son choix et fait envoyer, à chaque `POST /api/reservations`, un e-mail officiel de la mairie à une adresse arbitraire, sans limite de débit : relais de spam et risque de mise en liste noire du domaine d'envoi. F030 évoque le volume d'e-mails, pas le destinataire arbitraire.
- **Extrait** : `mail.confirmation(req.utilisateur.email, this.lastID);`
- **Correction** : Lire l'adresse en base à partir de l'identité vérifiée : `mail.confirmation(req.utilisateur.email, this.lastID)` → `db.get("SELECT email FROM utilisateurs WHERE id = ?", [req.utilisateur.id], (e, u) => u && mail.confirmation(u.email, id))`, après passage à `jwt.verify`. Vérifier : un jeton portant un autre `email` n'envoie rien à cette adresse.

### F045 · mineure · `src/routes/reservations.js:43`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : `PUT /:id` écrit `debut` en texte libre (aucun passage par `moment` ni validation, contrairement au POST) et `utilisateur_id` choisi par le client. Le job de rappels envoie ensuite `resa.debut` tel quel dans un e-mail officiel de la mairie (« Votre réservation commence le … ») au compte désigné par `utilisateur_id`. Un compte (ou un jeton forgé) peut donc faire envoyer un texte ou un lien de son choix à n'importe quelle association inscrite, dès que la valeur reste lisible par `moment` comme une date dans les 24 h (par exemple une date RFC 2822 suivie d'un commentaire entre parenthèses — à confirmer en test). F031 traite le mass assignment, pas ce flux vers l'e-mail.
- **Extrait** : `[maj.salle_id, maj.debut, maj.fin, maj.motif, maj.statut, maj.tarif, maj.utilisateur_id, resa.id],`
- **Correction** : Valider et normaliser les dates dans le PUT comme dans le POST, et ne jamais prendre `utilisateur_id` du client : `[maj.salle_id, maj.debut, maj.fin, …, maj.utilisateur_id, resa.id]` → `const d = moment(req.body.debut, moment.ISO_8601, true); if (!d.isValid()) return res.sendStatus(400)` puis `[salle_id, d.toISOString(), f.toISOString(), motif, resa.id, req.utilisateur.id]` avec `WHERE id = ? AND utilisateur_id = ?`. Vérifier : un `debut` contenant du texte libre renvoie 400.

### F046 · mineure · `src/server.js:19`

- **Règle** : SEC-26 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : L'application Express ne pose aucun en-tête de sécurité (`helmet` absent) : pas de CSP, HSTS ni `X-Content-Type-Options`, et `X-Powered-By: Express` est exposé, alors que `/exports` sert des fichiers et un listage HTML.
- **Extrait** : `const app = express();`
- **Correction** : Ajouter `const helmet = require("helmet")` puis `app.use(helmet())` comme premier middleware, juste après `const app = express();` (et déclarer `helmet` dans `package.json`). Vérifier : `curl -I http://localhost:3000/api/sante` montre `Content-Security-Policy` et `X-Content-Type-Options: nosniff`, sans `X-Powered-By`.

### F047 · mineure · `src/server.js:21`

- **Règle** : SEC-11 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : `cors` autorise toutes les origines avec `credentials: true` sur une API privée : les navigateurs refusent le littéral `*` avec credentials (d'où la sévérité mineure), mais toute réponse non authentifiée par cookie, dont `/exports`, reste lisible depuis n'importe quel site.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : `cors({ origin: "*", credentials: true })` → `cors({ origin: ALLOWED_ORIGINS, credentials: true })` avec `const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || "").split(",").filter(Boolean)` (origines exactes). Vérifier : `curl -I -H 'Origin: https://evil.test' http://localhost:3000/api/sante` ne renvoie pas d'en-tête `Access-Control-Allow-Origin`.

### F048 · mineure · `src/server.js:23`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Nodejs Security (Set request size limits)
- **Problème** : `bodyParser.json` et `bodyParser.urlencoded` (l.24) acceptent des corps de 50 Mo sur toutes les routes, y compris les routes publiques de connexion : quelques requêtes volumineuses en parallèle suffisent à saturer la mémoire et le CPU du processus.
- **Extrait** : `app.use(bodyParser.json({ limit: "50mb" }));`
- **Correction** : `bodyParser.json({ limit: "50mb" })` → `express.json({ limit: "100kb" })` et `bodyParser.urlencoded({ extended: true, limit: "50mb" })` → `express.urlencoded({ extended: false, limit: "100kb" })`. Vérifier : un POST de 1 Mo sur `/api/auth/login` renvoie 413.

### F049 · mineure · `src/server.js:36`

- **Règle** : OTHER · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : La route publique `/api/sante` divulgue la version de l'application et la version exacte de Node.js (`process.version`), ce qui permet à un attaquant de cibler les vulnérabilités connues de ce runtime.
- **Extrait** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version });`
- **Correction** : `res.json({ statut: "ok", version: require("../package.json").version, node: process.version })` → `res.json({ statut: "ok" })`. Vérifier : `curl http://localhost:3000/api/sante` ne renvoie plus que `{"statut":"ok"}`.

### F050 · mineure · `src/utils/mail.js:7`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 / OWASP Cheat Sheet Nodejs Security
- **Problème** : Le transport nodemailer est créé sur le port 587 sans `requireTLS` : STARTTLS n'est qu'opportuniste, donc un attaquant placé sur le réseau entre l'API et le serveur SMTP peut le supprimer et lire en clair l'authentification SMTP ainsi que les e-mails, dont les liens de `reinitialisation()` contenant le jeton.
- **Extrait** : `port: 587,`
- **Correction** : Imposer le chiffrement : `port: 587,` → `port: 587, requireTLS: true,` (ou `port: 465, secure: true`), sans jamais ajouter `tls: { rejectUnauthorized: false }`. Vérifier : pointer `SMTP_HOST` vers un serveur de test sans STARTTLS et constater que `transport.sendMail` échoue au lieu d'envoyer en clair.

### F051 · mineure · `src/utils/mail.js:20`

- **Règle** : LEARNED-13 · **Référence** : OWASP A09:2025 / OWASP Cheat Sheet Nodejs Security
- **Problème** : `bienvenue()` (`src/utils/mail.js:20`) journalise l'objet `utilisateur` entier à chaque inscription : des données personnelles finissent dans les logs, qui gonflent inutilement. L'exploitation suppose un accès aux logs.
- **Extrait** : `console.log("Nouveau compte :", JSON.stringify(utilisateur));`
- **Correction** : `console.log("Nouveau compte :", JSON.stringify(utilisateur))` → supprimer la ligne, ou `logger.info("Nouveau compte", { id: utilisateur.id })`.

### F052 · mineure · `src/utils/mail.js:22`

- **Règle** : LEARNED-117 · **Référence** : OWASP Cheat Sheet Input Validation
- **Problème** : À l'inscription (route publique, sans vérification d'adresse ni limite de débit), l'e-mail de bienvenue est envoyé à `req.body.email` et son corps contient `association`, texte libre sans limite de longueur. Un visiteur anonyme peut donc faire envoyer par l'adresse `noreply` de la mairie un message de son choix (texte d'hameçonnage, lien) à n'importe quelle adresse. F046 ne signale que le volume d'envois, pas le contenu contrôlé par l'attaquant.
- **Extrait** : `"Bonjour " + utilisateur.association + ", votre compte est créé.");`
- **Correction** : Ne pas insérer de texte libre dans le message et borner le champ à l'inscription : `"Bonjour " + utilisateur.association + ", votre compte est créé."` → `"Bonjour, votre compte ReservSalles est créé."`, avec `association: z.string().max(100)` et un lien de confirmation d'adresse avant activation. Vérifier : une inscription avec une URL dans `association` produit un e-mail sans cette URL.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/routes/export.js:4` (command-exec) : Simple import de `exec` depuis `child_process` : la ligne n'exécute rien ; l'usage dangereux est signalé une seule fois à la ligne 24 (SEC-05).
- `src/routes/salles.js:14` (sql-concat) : La valeur concaténée est `salle.id`, clé lue dans la table `salles` par la requête précédente et non une entrée utilisateur : pas d'injection SQL exploitable ici (un placeholder `?` reste préférable, repris dans la correction du constat d'accès public sur cette même ligne).

</details>

## Green IT

### F053 · majeure · `src/jobs/rappels.js:7`

- **Règle** : GREEN-19 · **Référence** : CNUMR BP 076
- **Problème** : Toute la table reservations est chargée sans WHERE ni LIMIT, puis filtrée en JS (`rappel_envoye`, fenêtre de 24 h) ; le volume lu croît avec l'historique complet.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, resas) {`
- **Correction** : `SELECT * FROM reservations` → `SELECT id, debut, utilisateur_id FROM reservations WHERE rappel_envoye = 0 AND debut > datetime('now') AND debut <= datetime('now','+1 day')` ; vérifier le nombre de lignes retournées.

### F054 · majeure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-13 · **Référence** : CNUMR BP 072
- **Problème** : Requête N+1 : dans `resas.forEach`, un `db.get` sur utilisateurs est exécuté pour chaque réservation, même celles déjà rappelées ou hors fenêtre, toutes les 10 s.
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Correction** : Une seule requête avec JOIN et filtre : `SELECT r.*, u.email FROM reservations r JOIN utilisateurs u ON u.id = r.utilisateur_id WHERE r.rappel_envoye = 0 AND r.debut > ? AND r.debut <= ?` puis `forEach` sans `db.get` ; vérifier le nombre de requêtes SQL par exécution (1 au lieu de N+1).

### F055 · majeure · `src/routes/salles.js:14`

- **Règle** : GREEN-13 · **Référence** : CNUMR BP 072, CNUMR BP 075
- **Problème** : La route GET / exécute une requête SQL sur les réservations pour chaque salle dans `salles.forEach` (N+1) : le nombre de requêtes par appel HTTP croît avec le nombre de salles.
- **Extrait** : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id, function (err2, resas) {`
- **Correction** : Remplacer la boucle par une seule requête : `db.all("SELECT * FROM reservations WHERE salle_id = " + salle.id)` dans forEach → `db.all("SELECT id, salle_id, debut, fin FROM reservations")` puis regroupement en JS via une `Map` par `salle_id` (ou un `LEFT JOIN`). Vérifier : 2 requêtes SQL par appel de /api/salles dans les logs.

### F056 · mineure · `package.json:12`

- **Règle** : LEARNED-101 · **Référence** : CNUMR BP 4018
- **Problème** : `body-parser` est déclaré dans `package.json:12` et importé dans `src/server.js:4`, alors qu'Express 4.16+ fournit déjà `express.json()` et `express.urlencoded()`.
- **Extrait** : `"body-parser": "1.18.2",`
- **Autres emplacements** : `src/server.js:4`
- **Correction** : `app.use(bodyParser.json({ limit: "50mb" }))` → `app.use(express.json({ limit: "100kb" }))` (idem pour urlencoded), puis retirer `body-parser`.

### F057 · mineure · `package.json:17`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : `lodash` complet est déclaré dans `package.json:17` uniquement pour un `_.sortBy` sur un résultat SQL dans `src/routes/salles.js:17`.
- **Extrait** : `"lodash": "4.17.11",`
- **Autres emplacements** : `src/routes/salles.js:17`
- **Correction** : `res.json(_.sortBy(salles, "nom"))` → `ORDER BY nom` dans la requête SQL puis `res.json(salles)`, et retirer `lodash` de `package.json`.

### F058 · mineure · `package.json:18`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : La bibliothèque lourde `moment` est déclarée dans `package.json:18` et importée dans `src/jobs/rappels.js:1` et `src/routes/reservations.js:2` pour quelques parsings et calculs d'écart en heures.
- **Extrait** : `"moment": "2.24.0",`
- **Autres emplacements** : `src/jobs/rappels.js:1`, `src/routes/reservations.js:2`
- **Correction** : `moment(resa.debut).diff(moment(), "hours")` → `(new Date(resa.debut) - Date.now()) / 36e5`, puis retirer `moment` de `package.json`.

### F059 · mineure · `src/db.js:37`

- **Règle** : LEARNED-38 · **Référence** : CNUMR BP 075
- **Problème** : Le schéma de `reservations` ne crée aucun index sur `salle_id`, `utilisateur_id` ni `debut`/`fin` : chaque requête filtrant par salle, utilisateur ou période (liste, conflits, rappels) parcourt toute la table, ce qui consomme du CPU et de l'énergie inutilement.
- **Extrait** : `    )ˋ, fini);`
- **Correction** : Après le CREATE TABLE de `reservations`, ajouter `db.run("CREATE INDEX IF NOT EXISTS idx_resa_salle_debut ON reservations(salle_id, debut)")` et `db.run("CREATE INDEX IF NOT EXISTS idx_resa_utilisateur ON reservations(utilisateur_id)")` ; vérifier avec `EXPLAIN QUERY PLAN SELECT * FROM reservations WHERE salle_id = ?` (SEARCH ... USING INDEX au lieu de SCAN).

### F060 · mineure · `src/jobs/rappels.js:10`

- **Règle** : GREEN-21 · **Référence** : CNUMR BP 075
- **Problème** : Seule la colonne `email` de utilisateurs est utilisée, mais `SELECT *` rapatrie aussi les autres champs (dont le hash du mot de passe).
- **Extrait** : `db.get("SELECT * FROM utilisateurs WHERE id = ?", [resa.utilisateur_id], function (err2, utilisateur) {`
- **Correction** : `SELECT * FROM utilisateurs WHERE id = ?` → `SELECT email FROM utilisateurs WHERE id = ?` (ou JOIN, voir N+1) ; vérifier que `utilisateur.email` reste seul usage.

### F061 · mineure · `src/jobs/rappels.js:23`

- **Règle** : GREEN-12 · **Référence** : CNUMR BP 4022
- **Problème** : Le job `demarrer` relance `verifier` toutes les 10 s, qui relit toute la table reservations et fait une requête par réservation, alors que les rappels sont émis la veille (granularité en heures) : charge DB et CPU permanents inutiles.
- **Extrait** : `setInterval(verifier, 10 * 1000);`
- **Correction** : `setInterval(verifier, 10 * 1000)` → `setInterval(verifier, 15 * 60 * 1000)` (ou cron horaire) ; vérifier avec des logs du nombre de requêtes SQL par minute au repos.

### F062 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-15 · **Référence** : RGESN 4.2, CNUMR BP 4035, CNUMR BP 076
- **Problème** : L'export charge toutes les lignes de `reservations` en mémoire d'un coup via `db.all` sans LIMIT ni pagination ; la mémoire et le temps de réponse croissent avec la table.
- **Extrait** : `db.all("SELECT * FROM reservations", function (err, lignes) {`
- **Correction** : `db.all("SELECT * FROM reservations", cb)` → `db.each("SELECT id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif FROM reservations", ligne => flux.write(...))` en écrivant par lots/flux ; vérifier la mémoire du process et le temps de réponse avec un grand jeu de données.

### F063 · mineure · `src/routes/export.js:16`

- **Règle** : GREEN-21 · **Référence** : CNUMR BP 075, CNUMR BP 076
- **Problème** : `SELECT *` alors que la boucle ne lit que 8 colonnes (id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif) ; les autres colonnes sont transférées pour rien.
- **Extrait** : `SELECT * FROM reservations`
- **Correction** : `SELECT * FROM reservations` → `SELECT id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif FROM reservations` ; vérifier avec `EXPLAIN QUERY PLAN` et la taille du résultat.

### F064 · mineure · `src/routes/export.js:21`

- **Règle** : GREEN-14 · **Référence** : CNUMR BP 064
- **Problème** : Le CSV de toute la table est construit par concaténation de chaînes dans une boucle : chaque tour recopie la chaîne entière (O(n²) en mémoire et en CPU), puis tout est gardé en mémoire avant writeFileSync. Le coût grossit vite avec l'historique des réservations.
- **Extrait** : `csv = csv + [l.id, l.salle_id, l.utilisateur_id`
- **Correction** : `csv = csv + [...].join(';') + '\n'` → écrire en flux : `const out = fs.createWriteStream(f); db.each('SELECT id, salle_id, utilisateur_id, debut, fin, motif, statut, tarif FROM reservations', (e, l) => out.write([...].join(';') + '\n'), () => out.end())` (ou `lignes.map(...).join('\n')` à défaut). Vérifier : mémoire maximale et durée de /archive sur 100 000 lignes.

### F065 · mineure · `src/routes/export.js:23`

- **Règle** : LEARNED-77
- **Problème** : Chaque appel de `/archive` régénère le CSV, le zip via un process `zip` externe et laisse les fichiers sur disque dans `exports/` sans nettoyage ; l'écriture synchrone bloque aussi la boucle d'événements.
- **Extrait** : `fs.writeFileSync(path.join(DOSSIER, nom + ".csv"), csv);`
- **Correction** : `fs.writeFileSync(...)` + `exec("zip ...")` → générer le CSV en flux dans la réponse (`res.setHeader('Content-Type','text/csv'); res.write(ligne)` par lot, `res.end()`), sans fichier ni process externe ; vérifier que `exports/` reste vide après appel.

### F066 · mineure · `src/routes/export.js:33`

- **Règle** : LEARNED-119
- **Problème** : La route `/fichier` lit tout le fichier de manière synchrone puis `res.send(contenu)` : mémoire proportionnelle à la taille du fichier et boucle d'événements bloquée pour toutes les requêtes.
- **Extrait** : `const contenu = fs.readFileSync(fichier);`
- **Correction** : `const contenu = fs.readFileSync(fichier); res.send(contenu);` → `res.sendFile(fichier)` (ou `fs.createReadStream(fichier).pipe(res)`) ; vérifier la mémoire et la latence des autres routes pendant un téléchargement.

### F067 · mineure · `src/routes/reservations.js:12`

- **Règle** : GREEN-21 · **Référence** : CNUMR BP 075
- **Problème** : La route GET /:id lit toutes les colonnes de `reservations` et renvoie l'objet entier en JSON, y compris des champs que le client n'a pas forcément besoin (ex. `tarif`, `utilisateur_id`), ce qui alourdit la réponse.
- **Extrait** : `db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (err, resa) {`
- **Correction** : `SELECT * FROM reservations WHERE id = ?` → `SELECT id, salle_id, debut, fin, motif, statut FROM reservations WHERE id = ?` ; vérifier la taille de la réponse dans l'onglet Réseau.

### F068 · mineure · `src/routes/salles.js:9`

- **Règle** : GREEN-15 · **Référence** : RGESN 4.2, CNUMR BP 4035, CNUMR BP 076
- **Problème** : La liste des salles est renvoyée avec toutes leurs réservations sans pagination ni LIMIT : la taille de la réponse JSON grossit indéfiniment avec les données.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : `SELECT * FROM salles` → `SELECT id, nom FROM salles ORDER BY nom LIMIT ? OFFSET ?` avec `limit` plafonné (ex. 20) lu dans `req.query`, et limiter les réservations (ex. à venir seulement). Vérifier la taille de la réponse JSON dans l'onglet Réseau.

### F069 · mineure · `src/routes/salles.js:9`

- **Règle** : GREEN-21 · **Référence** : CNUMR BP 075, CNUMR BP 076
- **Problème** : Les routes de liste et de recherche utilisent `SELECT *` sur salles et reservations, alors que la réponse n'a besoin que de quelques colonnes : données transférées inutilement.
- **Extrait** : `db.all("SELECT * FROM salles", function (err, salles) {`
- **Correction** : `SELECT * FROM salles` → `SELECT id, nom, capacite FROM salles` (idem pour reservations lignes 14 et 25, selon les colonnes lues par le client). Vérifier la taille de la réponse JSON.

### F070 · mineure · `src/routes/salles.js:25`

- **Règle** : LEARNED-60
- **Problème** : La recherche utilise un LIKE à joker initial construit depuis `q` et sans LIMIT : parcours complet de la table à chaque recherche, avec un nombre de résultats non borné.
- **Extrait** : `db.all("SELECT * FROM salles WHERE nom LIKE '%" + q + "%'", function (err, salles) {`
- **Correction** : `LIKE '%" + q + "%'` → `db.all("SELECT id, nom FROM salles WHERE nom LIKE ? LIMIT 20", [q + "%"], ...)` (préfixe ou index plein texte FTS5). Vérifier avec `EXPLAIN QUERY PLAN`.

### F071 · mineure · `src/server.js:21`

- **Règle** : GREEN-16 · **Référence** : RGESN 6.2 / CNUMR BP 078
- **Problème** : Aucune compression (gzip/brotli) n'est appliquée dans la chaîne de middlewares Express : toutes les réponses JSON (liste des salles avec réservations) sont transférées non compressées.
- **Extrait** : `app.use(cors({ origin: "*", credentials: true }));`
- **Correction** : Ajouter `const compression = require("compression"); app.use(compression());` avant les routes ; vérifier avec `curl -sI -H 'Accept-Encoding: br, gzip' http://localhost:3000/api/salles`.

### F072 · mineure · `src/server.js:22`

- **Règle** : LEARNED-120 · **Référence** : CNUMR BP 103
- **Problème** : Le logger morgan est activé en mode `dev` sans condition d'environnement : il écrit une ligne de log par requête en production, ce qui gonfle les logs inutilement.
- **Extrait** : `app.use(morgan("dev"));`
- **Correction** : `app.use(morgan("dev"))` → `if (process.env.NODE_ENV !== "production") app.use(morgan("tiny", { skip: function (req, res) { return res.statusCode < 400; } }))` ; vérifier le volume de logs par jour (`du -sh` du dossier de logs).

### F073 · mineure · `src/utils/mail.js:5`

- **Règle** : GREEN-11 · **Référence** : CNUMR BP 4022
- **Problème** : Le transport SMTP est créé sans `pool: true`, donc chaque `sendMail` ouvre une nouvelle connexion TCP+TLS et refait l'authentification. Le job de rappels envoie les mails en boucle (un par réservation), ce qui multiplie les poignées de main réseau.
- **Extrait** : `const transport = nodemailer.createTransport({`
- **Correction** : `nodemailer.createTransport({ host, port, auth })` → `nodemailer.createTransport({ pool: true, maxConnections: 2, host, port, auth })`. Vérifier : nombre de connexions SMTP ouvertes pendant un lot de rappels (logs `logger: true`).

### F074 · mineure · `src/utils/mail.js:26`

- **Règle** : GREEN-20 · **Référence** : CNUMR BP 064
- **Problème** : confirmation() relit de façon synchrone le gabarit statique confirmation.html sur le disque à chaque envoi de mail, ce qui bloque la boucle d'événements et gaspille des E/S pour un fichier qui ne change pas.
- **Extrait** : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");`
- **Correction** : Lire le gabarit une seule fois au niveau du module : `const modele = fs.readFileSync(path.join(__dirname, "../templates/confirmation.html"), "utf8");` placé hors de `confirmation()` (supprimer la lecture ligne 26) ; vérifier qu'un seul accès disque a lieu pour N appels (ex. `strace -c` ou compteur de lecture).

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/routes/reservations.js:37` (select-star) : Le SELECT * de la route PUT est nécessaire : tous les champs de la réservation sont fusionnés puis réécrits dans l'UPDATE, aucune projection n'est utile.
- `src/templates/confirmation.html:10` (GREEN-03) : Logo dans l'en-tête de l'e-mail, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger (et le loading=lazy n'est pas fiable dans les clients mail). Le poids/format du fichier n'est pas à signaler (scanner dédié).

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 29 pistes soumises aux appels LLM, qui les confirment ou les écartent (7 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 15 regroupements par cause racine, 3 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 11.28 $, durée : 316 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 1 faux positifs retirés, 2 constats changés d'axe, 9 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>1 constats retirés par la relecture</summary>

- `src/routes/auth.js:21` (SEC-28) Le mot de passe en clair `motDePasse` est transmis au module d'envoi d'e-mail `mail.bienvenue` à l'inscription : il sort du handler vers un canal non chiffré de bout en bout (e-mail, journaux du service de messagerie) où il reste lisible. — **raison** : L'impact décrit n'existe pas dans le code : `mail.bienvenue` (src/utils/mail.js:19-23) ne met que `association` dans le corps de l'e-mail, jamais `motDePasse`. La seule fuite réelle du mot de passe en clair est le `console.log(JSON.stringify(utilisateur))` de mail.js:20, déjà couvert par `src/utils/mail.js:20` : même cause racine, constat en double avec un impact erroné.

</details>
