# Rapport d'audit : `audit-finale`

> **Note globale : D** (32/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 37/100 | 1 | 8 | 8 | 17 |
| Sécurité | 0/100 | 5 | 9 | 11 | 25 |
| Green IT | 59/100 | 0 | 6 | 11 | 17 |
| **Total** | **32/100** | 6 | 23 | 30 | **59** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/carte.js:18` : Aucune route POST /api/reserver/:id n'est déclarée (seule GET /api/places/:id existe sous /api, et le dossier statique ne gère pas les POST). L'appel renvoie une 404, puis la page se recharge sans erreur visible : l'utilisateur croit avoir réservé mais rien n'est enregistré. La réservation d'une place, fonction centrale du covoiturage, est inutilisable.
  - Extrait : `fetch("/api/reserver/" + id, { method: "POST" })`
  - Correction : Ajouter dans routes/trajets.js `router.post("/api/reserver/:id", ...)` qui enregistre la réservation (en vérifiant la session), et ne recharger la page que si la réponse est ok (`res.ok`), sinon afficher une erreur.
- **majeure** · `views/partials/entete.ejs:17` : Le routeur compte est monté sur /compte mais ne déclare aucun GET "/" (seulement POST /connexion, POST /mot-de-passe-oublie, POST /:id/profil), et aucun fichier statique `compte` n'existe. Le lien « compte » de l'en-tête, présent sur toutes les pages, mène à une 404 : impossible d'accéder à son espace personnel.
  - Extrait : `href="/compte"`
  - Correction : Ajouter `router.get("/", ...)` dans routes/compte.js qui affiche la page du compte (ou redirige vers la connexion si non connecté), avec la vue correspondante.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : CSS, HTML (EJS), JavaScript · Express · EJS · SQLite
- **Protections déjà en place** : express-session
- **Conventions déclarées** : `.gitignore`
- **Langue du site** : non déclarée ; README : pédagogique / démo, ne pas déployer
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Nodejs Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [OWASP Cheat Sheet NPM Security](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [OWASP Cheat Sheet Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [OWASP Cheat Sheet Cross-Site Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [OWASP Cheat Sheet SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `public/css/style.css:76` | La règle `button:focus, .bouton:focus, a:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier est invisible sur tous les liens et boutons du site. |
| 2 | F018 | Sécurité | critique | `.env` | Le fichier .env est commité avec le SESSION_SECRET et la clé d'API de géocodage de production, car le .gitignore n'exclut que node_modules/. server.js:14 reprend en plus le secret de session en dur comme valeur de repli, lisible publiquement via /server.js. |
| 3 | F019 | Sécurité | critique | `routes/trajets.js:18` | La variable `ville` issue de `req.query.ville` est concaténée dans la requête `sql` passée à `db.all`, ce qui permet sans authentification une injection SQL (par exemple un UNION SELECT sur la table `membres`) et l'extraction de toute la base. |
| 4 | F020 | Sécurité | critique | `routes/trajets.js:23` | Le paramètre d'URL `filtre` est passé tel quel à `eval` sur une route GET publique, ce qui permet à n'importe quel visiteur d'exécuter du code arbitraire dans le processus Node (lecture du .env, de la base, exécution de commandes). |
| 5 | F021 | Sécurité | critique | `server.js:12` | `express.static(__dirname)` sert la racine du projet sans authentification : `/server.js`, `/db.js`, `/routes/compte.js`, `/package.json`, le contenu de `.git/` et tout fichier de données créé à la racine (base SQLite ouverte par `db.js`) sont téléchargeables par n'importe quel visiteur (`/.env` reste refusé par défaut, pas `/.git/config`). |
| 6 | F022 | Sécurité | critique | `views/trajet.ejs:22` | Le commentaire `c.texte` est rendu avec la balise EJS non échappée `<%-`, alors qu'il provient du champ `texte` du formulaire anonyme de la ligne 26 : un visiteur peut publier un `<script>` qui s'exécute chez tous les lecteurs du trajet (XSS stockée, vol de session ou actions au nom de la victime). |
| 7 | F002 | Accessibilité | majeure | `public/css/style.css:45` | `.details` utilise #a8a8a8 en 0.8rem sur le fond blanc de la page (aucun fond défini sur `body` ni `.trajet`), soit un contraste d'environ 2.38:1, inférieur à 4.5:1. |
| 8 | F003 | Accessibilité | majeure | `public/css/style.css:62` | Le nombre de places libres ou prises n'est indiqué que par la couleur (vert #4caf50 ou rouge #e53935) de spans vides générés dans la boucle de views/trajet.ejs:10 et stylés dans public/css/style.css:62. Cette information est inaccessible aux lecteurs d'écran et aux personnes daltoniennes. |
| 9 | F004 | Accessibilité | majeure | `public/css/style.css:69` | Contraste insuffisant, calculé : `.bouton` : #fff sur #8bc34a = 2.10:1 (minimum 4.5:1). |
| 10 | F005 | Accessibilité | majeure | `public/css/style.css:79` | Le message d'erreur `<p class="message-erreur"></p>` (views/index.ejs:19) est rendu vide et réduit en CSS à un bandeau rouge de 4px (public/css/style.css:79). L'erreur n'est signalée que par la couleur et n'est jamais annoncée. |

_19 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `public/css/style.css:76`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : La règle `button:focus, .bouton:focus, a:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier est invisible sur tous les liens et boutons du site.
- **Extrait** : `outline: 0;`
- **Correction** : Supprimer `outline: 0` ou le remplacer par un indicateur `:focus-visible` explicite, par ex. `outline: 3px solid #1a237e; outline-offset: 2px;`.

### F002 · majeure · `public/css/style.css:45`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : `.details` utilise #a8a8a8 en 0.8rem sur le fond blanc de la page (aucun fond défini sur `body` ni `.trajet`), soit un contraste d'environ 2.38:1, inférieur à 4.5:1.
- **Extrait** : `color: #a8a8a8;`
- **Correction** : Assombrir la couleur de `.details`, par ex. #595959 (7:1) ou au minimum #767676 (4.5:1).

### F003 · majeure · `public/css/style.css:62`

- **Règle** : A11Y-13 · **Référence** : WCAG 1.4.1 / RGAA 3.1
- **Problème** : Le nombre de places libres ou prises n'est indiqué que par la couleur (vert #4caf50 ou rouge #e53935) de spans vides générés dans la boucle de views/trajet.ejs:10 et stylés dans public/css/style.css:62. Cette information est inaccessible aux lecteurs d'écran et aux personnes daltoniennes.
- **Extrait** : `background: #e53935;`
- **Autres emplacements** : `views/trajet.ejs:10`
- **Correction** : Ajouter un texte explicite, par exemple « 2 places libres sur 4 » dans un élément visible ou un `<span class="sr-only">` par pastille (« libre », « prise »), et différencier aussi les pastilles par la forme (pastille pleine ou vide, icône) en plus de la couleur.

### F004 · majeure · `public/css/style.css:69`

- **Règle** : A11Y-12 · **Référence** : RGAA 3.2, WCAG 1.4.3
- **Problème** : Contraste insuffisant, calculé : `.bouton` : #fff sur #8bc34a = 2.10:1 (minimum 4.5:1).
- **Extrait** : `color: #fff;`
- **Correction** : Assombrir le texte ou éclaircir le fond pour atteindre le ratio WCAG 1.4.3.

### F005 · majeure · `public/css/style.css:79`

- **Règle** : LEARNED-33 · **Référence** : WCAG 3.3.1 / RGAA 11.10
- **Problème** : Le message d'erreur `<p class="message-erreur"></p>` (views/index.ejs:19) est rendu vide et réduit en CSS à un bandeau rouge de 4px (public/css/style.css:79). L'erreur n'est signalée que par la couleur et n'est jamais annoncée.
- **Extrait** : `.message-erreur {`
- **Autres emplacements** : `views/index.ejs:19`
- **Correction** : Rendre un texte d'erreur explicite dans l'élément, lui donner `role="alert"` (ou `aria-live="assertive"`) et remplacer le bandeau de 4px par un bloc lisible dont le texte a un contraste suffisant.

### F006 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-02 · **Référence** : WCAG 1.3.1 / 3.3.2 / 4.1.2 ; RGAA 11.1
- **Problème** : Les deux champs du formulaire de recherche de views/index.ejs (input « ville » l.9 et select « filtre » l.10) n'ont aucun label associé. Le champ texte ne s'appuie que sur un placeholder.
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Autres emplacements** : `views/index.ejs:10`
- **Correction** : Ajouter un `<label for="ville">Ville de départ</label>` et un `<label for="filtre">…</label>` (visibles ou en classe sr-only), avec les `id` correspondants sur l'input et le select.

### F007 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F008 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F009 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10 · **Référence** : WCAG 2.4.4 / 4.1.2 / RGAA 6.1
- **Problème** : Les deux liens de la navigation (accueil l.16 et compte l.17) ne contiennent qu'une icône Font Awesome sans texte ni aria-label, donc ils n'ont pas de nom accessible pour un lecteur d'écran.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Correction** : Ajouter un texte masqué visuellement (ex. <span class="sr-only">Trajets</span>) ou un aria-label (« Trajets », « Mon compte ») sur chaque <a>, et mettre aria-hidden="true" sur les <i>.

### F010 · mineure · `public/css/style.css:58`

- **Règle** : A11Y-12 · **Référence** : WCAG 2.2 – 1.4.11 Contraste du contenu non textuel (AA) ; RGAA 4.1 critère 3.3
- **Problème** : Les pastilles de places libres (`.place.libre`, rond plein de 1.5rem sans bordure) sont vert #4caf50 sur le fond blanc de la page, soit environ 2.8:1. C'est en dessous du minimum de 3:1 exigé pour un objet graphique nécessaire à la compréhension (WCAG 1.4.11 Contraste du contenu non textuel, RGAA 3.3). Ce problème s'ajoute à l'information transmise par la couleur seule (F003/F013) : une personne malvoyante distingue mal la pastille verte du fond.
- **Extrait** : `background: #4caf50;`
- **Correction** : Foncer le vert, par exemple #2e7d32 (environ 5.1:1 sur blanc), ou ajouter une bordure sombre d'au moins 3:1 autour de chaque pastille, en plus d'un texte ou d'une icône qui indique l'état.

### F011 · mineure · `public/js/carte.js:18`

- **Règle** : LEARNED-84 · **Référence** : WCAG 2.2 — 4.1.3 Status Messages (AA), 3.3.1 Error Identification (A)
- **Problème** : reserver() envoie la réservation puis recharge la page sans aucun message de succès ou d'échec, et la promesse n'a même pas de catch. L'utilisateur de lecteur d'écran ne sait pas si sa réservation a réussi, et le focus revient en haut de page (WCAG 4.1.3 Messages d'état, 3.3.1).
- **Extrait** : `location.reload(); });`
- **Correction** : Ne pas recharger la page. Tester r.ok, écrire « Réservation confirmée » ou le message d'erreur dans une zone role="status" (ou role="alert") placée près du bouton, puis mettre à jour les places.

### F012 · mineure · `routes/trajets.js:27`

- **Règle** : LEARNED-110 · **Référence** : WCAG 2.2 — 3.1.2 Language of Parts (AA) ; RGAA 4.1 critère 8.7
- **Problème** : La date des trajets est formatée avec moment, avec les noms de jour et de mois, sans locale. Aucun moment.locale('fr') n'existe dans le dépôt. La page française affiche donc « Monday 3 March à 08h00 » : un passage en anglais qui n'est pas balisé comme tel (WCAG 3.1.2).
- **Extrait** : `moment(trajet.date).format("dddd D MMMM [à] HH[h]mm")`
- **Correction** : Ajouter require('moment/locale/fr') et moment.locale('fr'), ou appeler .locale('fr') avant .format().

### F013 · mineure · `views/index.ejs:27`

- **Règle** : A11Y-06 · **Référence** : WCAG 1.3.1 / RGAA 9.1
- **Problème** : Saut de niveau de titre : le <h3> des trajets suit directement le <h1> sans <h2>.
- **Extrait** : `<h3><%= t.depart %> → <%= t.arrivee %></h3>`
- **Correction** : Remplacer le <h3> par un <h2> (et garder le <h2> « Se connecter » au même niveau).

### F014 · mineure · `views/partials/entete.ejs:6`

- **Règle** : LEARNED-87 · **Référence** : WCAG 2.4.2 / RGAA 8.6
- **Problème** : Le <title> est un texte littéral dans le partiel d'en-tête inclus par toutes les pages (index, trajet), donc toutes les pages ont le même titre non distinctif.
- **Extrait** : `<title>Covoit'Campus</title>`
- **Correction** : Rendre le titre dynamique, par exemple <title><%= typeof titre !== 'undefined' ? titre + ' – ' : '' %>Covoit'Campus</title>, avec une variable `titre` passée par chaque route.

### F015 · mineure · `views/trajet.ejs:14`

- **Règle** : OTHER · **Référence** : WCAG 4.1.2 / RGAA 7.1
- **Problème** : Le lien `<a href="#">` fait office de bouton d'action (appel de `reserver()`), ce qui expose un rôle « lien » au lieu de « bouton » aux technologies d'assistance.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>`
- **Correction** : Remplacer par `<button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>`.

### F016 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14 · **Référence** : RGAA 2.1
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter un `title` explicite.

### F017 · mineure · `views/trajet.ejs:28`

- **Règle** : LEARNED-46 · **Référence** : WCAG 1.3.5 / RGAA 11.13
- **Problème** : Le champ « Votre prénom » collecte une donnée personnelle sans attribut `autocomplete`, ce qui empêche la saisie automatique.
- **Extrait** : `<input type="text" id="auteur" name="auteur">`
- **Correction** : Ajouter `autocomplete="given-name"` à l'input `#auteur`.

<details><summary>4 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/css/style.css:76` (outline-none) : Piste outline-none retenue comme constat réel (A11Y-09), pas écartée.
- `public/css/style.css:45` (low-contrast-inherited-bg) : Piste retenue : aucun fond défini sur body/.trajet, le fond blanc est bien celui de la page (constat A11Y-12).
- `views/index.ejs:9` (A11Y-03) : Doublon du constat ligne 9 déjà retenu (placeholder seul = pas de label), signalé une seule fois sous A11Y-02 au lieu de A11Y-03.
- `views/index.ejs:25` (A11Y-01) : Absence d'alt déjà signalée par le scanner déterministe.

</details>

## Sécurité

### F018 · critique · `.env`

- **Règle** : SEC-02
- **Problème** : Le fichier .env est commité avec le SESSION_SECRET et la clé d'API de géocodage de production, car le .gitignore n'exclut que node_modules/. server.js:14 reprend en plus le secret de session en dur comme valeur de repli, lisible publiquement via /server.js.
- **Autres emplacements** : `.env:2`, `.env:3`, `server.js:14`, `.gitignore:1`
- **Correction** : Révoquer et régénérer SESSION_SECRET et GEOCODAGE_CLE. Retirer .env de l'historique (git rm --cached puis git filter-repo) et ajouter `.env*`, `*.pem`, `*.key` et `*.db` au .gitignore. Supprimer le repli en dur dans server.js et faire échouer le démarrage si SESSION_SECRET est absent ou trop court.

### F019 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet SQL Injection Prevention (Defense Option 1 : Prepared Statements)
- **Problème** : La variable `ville` issue de `req.query.ville` est concaténée dans la requête `sql` passée à `db.all`, ce qui permet sans authentification une injection SQL (par exemple un UNION SELECT sur la table `membres`) et l'extraction de toute la base.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Utiliser une requête paramétrée `WHERE t.depart LIKE ?` avec `db.all(sql, ['%' + ville + '%'], ...)` après avoir vérifié que `ville` est une chaîne de longueur bornée.

### F020 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Nodejs Security (Do not use dangerous functions : eval)
- **Problème** : Le paramètre d'URL `filtre` est passé tel quel à `eval` sur une route GET publique, ce qui permet à n'importe quel visiteur d'exécuter du code arbitraire dans le processus Node (lecture du .env, de la base, exécution de commandes).
- **Extrait** : `return eval(req.query.filtre);`
- **Correction** : Supprimer `eval` et remplacer `req.query.filtre` par une liste blanche de filtres nommés (ex. `places`, `date`) appliqués par des fonctions de comparaison écrites en dur.

### F021 · critique · `server.js:12`

- **Règle** : LEARNED-31 · **Référence** : OWASP A01:2025 Broken Access Control / A02:2025 Security Misconfiguration
- **Problème** : `express.static(__dirname)` sert la racine du projet sans authentification : `/server.js`, `/db.js`, `/routes/compte.js`, `/package.json`, le contenu de `.git/` et tout fichier de données créé à la racine (base SQLite ouverte par `db.js`) sont téléchargeables par n'importe quel visiteur (`/.env` reste refusé par défaut, pas `/.git/config`).
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Servir uniquement le dossier public avec `express.static(path.join(__dirname, "public"), { dotfiles: "deny" })` et placer la base SQLite hors de tout dossier servi.

### F022 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (Output Encoding for HTML Contexts)
- **Problème** : Le commentaire `c.texte` est rendu avec la balise EJS non échappée `<%-`, alors qu'il provient du champ `texte` du formulaire anonyme de la ligne 26 : un visiteur peut publier un `<script>` qui s'exécute chez tous les lecteurs du trajet (XSS stockée, vol de session ou actions au nom de la victime).
- **Extrait** : `<p><%- c.texte %></p>`
- **Correction** : Remplacer `<%- c.texte %>` par `<%= c.texte %>` pour échapper le HTML, comme c'est déjà fait pour `c.auteur`.

### F023 · majeure · `package.json:12`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 5 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `ejs` (2 avis, dont ejs template injection vulnerability, GHSA-phwq-j96m-2c2q, critical); `sqlite3` (37 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `axios` (23 avis, dont axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL, GHSA-jr5f-v2jv-69x6, high); `express` (10 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `moment` (2 avis, dont Moment.js vulnerable to Inefficient Regular Expression Complexity, GHSA-wc69-rhjr-hc9g, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"ejs": "3.1.6",`
- **Autres emplacements** : `package.json:16`, `package.json:10`, `package.json:13`, `package.json:15`
- **Correction** : Mettre à jour : ejs@3.1.10, sqlite3@5.1.7, axios@1.22.0, express@4.22.3, moment@2.31.0.

### F024 · majeure · `routes/compte.js:8`

- **Règle** : SEC-14 · **Référence** : OWASP A04:2025 Cryptographic Failures / OWASP Cheat Sheet Password Storage
- **Problème** : La fonction hacher() stocke et compare les mots de passe en SHA-1 sans sel ni étirement, donc une fuite de la table membres permet de retrouver les mots de passe par tables précalculées ou force brute GPU.
- **Extrait** : `return crypto.createHash("sha1").update(mdp).digest("hex");`
- **Correction** : Remplacer hacher() par argon2id ou bcrypt (hash salé par membre, vérification via compare) et migrer les hashs existants à la prochaine connexion.

### F025 · majeure · `routes/compte.js:16`

- **Règle** : LEARNED-88 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Session Management
- **Problème** : La connexion enregistre la ligne complète issue de SELECT * (hash mot_de_passe et jeton_reinit compris) dans la session sans appeler req.session.regenerate(), ce qui permet une fixation de session et diffuse le hash dans le magasin de sessions.
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Appeler req.session.regenerate() puis ne stocker que { id, prenom } du membre dans la session.

### F026 · majeure · `routes/compte.js:30`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : La route POST /:id/profil vérifie seulement qu'une session existe puis met à jour le membre désigné par req.params.id, si bien que tout membre connecté peut modifier le prénom et le téléphone de n'importe quel autre compte (IDOR).
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id], function (err) {`
- **Correction** : Utiliser req.session.membre.id dans la clause WHERE (ou refuser en 403 si req.params.id diffère de l'identifiant de session).

### F027 · majeure · `routes/trajets.js:17`

- **Règle** : LEARNED-11 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : La route `GET /` n'a aucun middleware d'authentification et transmet à la vue `index` le téléphone et l'e-mail de chaque conducteur, exposant ces données personnelles des membres à tout visiteur anonyme.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m`
- **Correction** : Retirer `m.telephone` et `m.email` du SELECT de la liste publique, ou ne les fournir qu'à un utilisateur connecté via un middleware vérifiant `req.session`.

### F028 · majeure · `routes/trajets.js:19`

- **Règle** : LEARNED-28 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Nodejs Security (Handle uncaughtException, errors in asynchronous calls)
- **Problème** : Le callback `async` passé à `db.all` n'a aucun try/catch : une exception levée par `eval(req.query.filtre)` (un simple `?filtre=x`) ou un échec de `coordonnees()` produit un rejet non géré qui arrête le processus Node, soit un déni de service en une requête.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Entourer le corps du callback d'un `try { ... } catch (e) { next(e); }` et gérer le cas où `data.resultats` est vide dans `coordonnees`.

### F029 · majeure · `routes/trajets.js:20`

- **Règle** : SEC-12 · **Référence** : OWASP Cheat Sheet Nodejs Security
- **Problème** : Aucun middleware d'erreur final n'est enregistré dans server.js et NODE_ENV=production n'est pas garanti. Les erreurs transmises par next(err), par exemple `GET /?ville='` dans routes/trajets.js:20 ou routes/compte.js:14, renvoient donc au visiteur anonyme le message SQLite et la stack trace, ce qui sert d'oracle pour l'injection SQL.
- **Extrait** : `if (err) return next(err);`
- **Autres emplacements** : `server.js:28`
- **Correction** : Enregistrer avant app.listen un middleware `(err, req, res, next)` qui journalise l'erreur côté serveur et renvoie une page 500 générique, et lancer l'application avec NODE_ENV=production.

### F030 · majeure · `routes/trajets.js:46`

- **Règle** : SEC-08 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet Input Validation
- **Problème** : La route `POST /trajet/:id/commentaire` insère `req.body.auteur` et `req.body.texte` sans session ni validation de type ou de longueur : un anonyme peut publier sous le nom de n'importe quel membre, inonder la table `commentaires` et y stocker du contenu arbitraire affiché ensuite par la vue `trajet`.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Exiger une session, prendre l'auteur depuis `req.session` au lieu du corps de la requête, et valider `texte` (chaîne, longueur maximale) ainsi que l'existence du trajet `req.params.id` avant l'INSERT.

### F031 · majeure · `server.js:17`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Session Management (Cookies : Secure, HttpOnly, SameSite)
- **Problème** : Le cookie de session (server.js:17) est émis sans HttpOnly, sans Secure et sans SameSite, et aucune route POST (dont /:id/profil dans routes/compte.js:27) ne vérifie de jeton CSRF. Le cookie peut être volé par XSS, il circule en clair et les actions authentifiées sont exposées au CSRF.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Autres emplacements** : `routes/compte.js:27`
- **Correction** : Configurer `cookie: { httpOnly: true, secure: true, sameSite: 'lax' }` (avec `app.set('trust proxy', 1)` si l'application est derrière un proxy) et ajouter une protection CSRF (jeton synchronisé, par exemple csrf-csrf) sur les routes POST qui modifient l'état.

### F032 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F033 · mineure · `public/js/carte.js:3`

- **Règle** : LEARNED-47 · **Référence** : OWASP Top 10:2025 A02 Security Misconfiguration
- **Problème** : Les tuiles de `tile.openstreetmap.org` sont chargées automatiquement par `L.tileLayer` dès l'exécution du script, sans clic ni consentement, ce qui transmet l'IP et le référent de chaque visiteur à un tiers.
- **Extrait** : `L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(carte);`
- **Correction** : Ne créer `L.map` et `L.tileLayer` qu'après un clic ou un consentement explicite (image statique locale en attendant), ou servir les tuiles via un proxy/cache du même domaine.

### F034 · mineure · `routes/compte.js:11`

- **Règle** : LEARNED-14 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : Les routes POST /connexion et POST /mot-de-passe-oublie (l.21) n'ont ni limitation de débit ni verrouillage après échecs, ce qui autorise la force brute des mots de passe et l'écrasement en boucle de jeton_reinit pour un e-mail donné.
- **Extrait** : `router.post("/connexion", function (req, res, next) {`
- **Correction** : Appliquer un middleware de rate limiting (ex. express-rate-limit par IP et par e-mail) sur ces deux routes.

### F035 · mineure · `routes/compte.js:12`

- **Règle** : SEC-08 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Input Validation
- **Problème** : Les champs req.body.email et req.body.mdp ne sont pas validés : un mdp absent ou non textuel fait lever une TypeError dans hacher() (réponse 500), et prenom/telephone (l.30) sont enregistrés sans contrôle de type ni de longueur.
- **Extrait** : `[req.body.email, hacher(req.body.mdp)],`
- **Correction** : Valider type et longueur de email, mdp, prenom et telephone en début de handler et répondre 400 si la validation échoue.

### F036 · mineure · `routes/compte.js:16`

- **Règle** : LEARNED-123 · **Référence** : OWASP Cheat Sheet Session Management
- **Problème** : Aucune route de déconnexion n'existe dans le projet (aucun `session.destroy`) et le cookie n'a ni `maxAge` ni expiration côté serveur. Sur un poste partagé du campus, la session reste ouverte tant que le navigateur n'est pas fermé, et un identifiant de session volé (cookie lisible en JS, XSS stockée de trajet.ejs) ne peut être révoqué qu'en redémarrant le processus.
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Ajouter `POST /compte/deconnexion` qui appelle `req.session.destroy()` et `res.clearCookie('connect.sid')` ; fixer `cookie.maxAge` et une expiration d'inactivité.

### F037 · mineure · `routes/compte.js:22`

- **Règle** : LEARNED-76 · **Référence** : OWASP A04:2025 Cryptographic Failures / OWASP Cheat Sheet Session Management
- **Problème** : Le jeton de réinitialisation est produit par Math.random() (non cryptographique, 8 caractères), enregistré en clair dans jeton_reinit sans expiration, et aucune route de ce fichier ne l'envoie ni ne le vérifie.
- **Extrait** : `const jeton = Math.random().toString(36).slice(2, 10);`
- **Correction** : Générer le jeton avec crypto.randomBytes(32), n'en stocker que le hash avec une date d'expiration, et le vérifier dans une route dédiée à usage unique.

### F038 · mineure · `server.js:8`

- **Règle** : LEARNED-06 · **Référence** : OWASP Cheat Sheet Content Security Policy / OWASP Cheat Sheet Nodejs Security (Use appropriate security headers)
- **Problème** : L'application ne pose aucun en-tête de sécurité : pas de Content-Security-Policy, ni X-Frame-Options, ni X-Content-Type-Options, ni Referrer-Policy, et X-Powered-By reste actif (server.js:8). Rien ne limite donc l'impact d'une XSS ou d'un script tiers chargé depuis unpkg (entete.ejs:10).
- **Extrait** : `const app = express();`
- **Autres emplacements** : `views/partials/entete.ejs:10`
- **Correction** : Ajouter helmet() dans server.js avec une CSP restrictive (script-src 'self' et les CDN nécessaires, sans 'unsafe-inline'), frame-ancestors 'none' et `app.disable('x-powered-by')`.

### F039 · mineure · `server.js:16`

- **Règle** : OTHER · **Référence** : OWASP Cheat Sheet Session Management / OWASP Cheat Sheet Nodejs Security
- **Problème** : La configuration express-session de server.js:15-16 (`resave: true`, `saveUninitialized: true` sur le MemoryStore par défaut) crée et réécrit une session pour chaque requête anonyme, fichiers statiques compris. Un script en boucle fait croître la mémoire sans limite, et un identifiant de session est posé avant toute connexion.
- **Extrait** : `saveUninitialized: true,`
- **Autres emplacements** : `server.js:15`
- **Correction** : Passer à `resave: false` et `saveUninitialized: false`, utiliser un store persistant avec expiration (par exemple connect-sqlite3) et déclarer express.static avant le middleware de session.

### F040 · mineure · `views/partials/entete.ejs:8`

- **Règle** : SEC-18 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : Les ressources tierces de views/partials/entete.ejs (leaflet.css et leaflet.js sur unpkg, all.css de Font Awesome sur cdnjs, l.7 à 10) sont chargées sans attributs `integrity` ni `crossorigin`.
- **Extrait** : `cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css`
- **Autres emplacements** : `views/partials/entete.ejs:10`
- **Correction** : Ajouter `integrity="sha384-…"` et `crossorigin="anonymous"` sur chaque balise link et script tierce, ou auto-héberger ces fichiers.

### F041 · mineure · `views/trajet.ejs:14`

- **Règle** : LEARNED-112 · **Référence** : OWASP Cheat Sheet Content Security Policy (refactoring inline code)
- **Problème** : Le gestionnaire en ligne `onclick` impose `unsafe-inline` et empêche de déployer une Content-Security-Policy efficace sur cette page qui contient une XSS stockée, et il injecte `trajet.id` dans un contexte JavaScript où l'échappement HTML de `<%=` ne protège que si la valeur est un entier.
- **Extrait** : `onclick="reserver(<%= trajet.id %>); return false;"`
- **Correction** : Supprimer l'attribut `onclick` et attacher l'écouteur dans `public/js/carte.js` (ou un script externe) en lisant l'identifiant depuis `data-trajet` déjà présent sur `#places`.

### F042 · mineure · `views/trajet.ejs:16`

- **Règle** : LEARNED-47 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Content Security Policy (frame-src)
- **Problème** : L'iframe OpenStreetMap est chargée automatiquement à l'affichage du trajet, sans clic ni consentement et sans attributs `sandbox` / `referrerpolicy` : l'adresse IP et l'URL du trajet consulté par chaque visiteur sont transmises à un tiers.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Charger la carte seulement après un clic (image ou bouton de substitution) et ajouter `sandbox="allow-scripts allow-same-origin"` et `referrerpolicy="no-referrer"` à l'iframe.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `views/partials/entete.ejs:7` (stylesheet-cdn-no-sri) : Même cause racine que l'absence de SRI déjà signalée par le scanner ligne 10 (ressource Leaflet du même CDN unpkg) ; SEC-18 vise les scripts, et une feuille de style à version figée présente un risque moindre, à corriger en même temps que la ligne 10.
- `views/partials/entete.ejs:8` (stylesheet-cdn-no-sri) : Feuille de style Font Awesome à version figée sur cdnjs : SEC-18 vise les scripts, et l'absence de SRI relève de la même cause racine que le constat déjà émis ligne 10 ; pas de constat distinct.

</details>

## Green IT

### F043 · majeure · `public/css/style.css:22`

- **Règle** : LEARNED-44 · **Référence** : RGESN 4.1 / CNUMR : ne charger que les ressources nécessaires
- **Problème** : Le gabarit commun entete.ejs charge Leaflet (JS bloquant et CSS depuis unpkg) sur toutes les pages pour un conteneur `.carte-fond` masqué par `display: none` (public/css/style.css:22). La bibliothèque est téléchargée et initialisée sans rien afficher.
- **Extrait** : `display: none;`
- **Autres emplacements** : `views/partials/entete.ejs:10`
- **Correction** : Retirer Leaflet et le conteneur #carte-fond du partiel commun. Ne charger la carte (avec `defer`) que sur la page qui l'affiche réellement, ou la supprimer si l'iframe OSM suffit.

### F044 · majeure · `public/css/style.css:39`

- **Règle** : LEARNED-49 · **Référence** : RGESN 3.2 / CNUMR : adapter la taille des images à leur affichage
- **Problème** : Les avatars public/img/avatars/membre-*.png pèsent de 0,9 à 1,3 Mo chacun alors qu'ils sont affichés à 48 px (public/css/style.css:39).
- **Extrait** : `width: 48px;`
- **Autres emplacements** : `public/img/avatars/membre-1.png`, `public/img/avatars/membre-2.png`, `public/img/avatars/membre-3.png`
- **Correction** : Redimensionner les avatars en 96×96 px (pour la double densité) et les convertir en WebP ou AVIF, ce qui les ramène à quelques Ko. Ajouter width et height dans la balise img.

### F045 · majeure · `public/img/campus.png`

- **Règle** : GREEN-01
- **Problème** : L'image d'accroche public/img/campus.png pèse 3,4 Mo en PNG et est affichée à chaque visite de la page d'accueil (views/index.ejs:4), sans dimensions ni srcset.
- **Autres emplacements** : `views/index.ejs:4`
- **Correction** : Convertir la photo en WebP ou AVIF à la largeur maximale d'affichage, fournir un srcset de plusieurs tailles et ajouter width et height (cible : moins de 200 Ko).

### F046 · majeure · `public/js/carte.js:7`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2 — 2.2.2 Pause, Stop, Hide (A) ; RGAA 4.1 critère 13.8
- **Problème** : public/js/carte.js:7 lance un setInterval qui interroge /api/places toutes les 2 s en permanence, même onglet masqué. La boucle réécrit aussi les pastilles de places sans moyen de mettre en pause, ce qui enfreint WCAG 2.2.2.
- **Extrait** : `setInterval(function () {`
- **Correction** : Supprimer le polling, ou le porter à 60 s au minimum. Il doit s'arrêter sur `document.hidden` (événement visibilitychange) et être accompagné d'un bouton « Suspendre les mises à jour ». Une mise à jour à la demande (bouton « Actualiser ») suffit aussi.

### F047 · majeure · `routes/trajets.js:26`

- **Règle** : LEARNED-42 · **Référence** : OWASP A06:2025 Insecure Design / OWASP Cheat Sheet REST Security (rate limiting)
- **Problème** : La route publique GET / (routes/trajets.js:26) appelle séquentiellement l'API de géocodage à clé pour chaque trajet, à chaque requête et sans cache, alors que `position` n'est jamais lu par views/index.ejs. Ces appels sont un N+1 réseau inutile, et un seul visiteur peut épuiser le quota ou la facture de la clé.
- **Extrait** : `trajet.position = await coordonnees(trajet.depart);`
- **Correction** : Supprimer l'appel à coordonnees() de la route. Si les coordonnées deviennent utiles un jour, les calculer une seule fois à la création du trajet et les stocker en base.

### F048 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-05
- **Problème** : La feuille complète all.css de Font Awesome (toutes les familles de polices d'icônes) est chargée sur chaque page alors que le gabarit n'utilise que deux icônes (fa-car et fa-user).
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : Remplacer les deux <i class="fa-solid ..."> par deux SVG inline (ou un sprite local) et supprimer le <link> vers all.css.

### F049 · mineure · `db.js:8`

- **Règle** : LEARNED-38 · **Référence** : RGESN 6.2 / CNUMR : optimiser les requêtes et les accès à la base de données
- **Problème** : Aucun CREATE INDEX n'existe pour les colonnes conducteur_id et date (trajets), trajet_id et passager_id (reservations) ni trajet_id (commentaires), donc chaque jointure ou filtre/tri sur ces colonnes parcourt toute la table.
- **Extrait** : `CREATE TABLE IF NOT EXISTS trajets (id INTEGER PRIMARY KEY, conducteur_id INTEGER, depart TEXT,`
- **Correction** : Ajouter dans db.serialize des CREATE INDEX IF NOT EXISTS sur trajets(conducteur_id), trajets(date), reservations(trajet_id), reservations(passager_id) et commentaires(trajet_id).

### F050 · mineure · `public/js/carte.js:18`

- **Règle** : GREEN-11 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : Après la réservation, la page est entièrement rechargée (HTML, Leaflet, Font Awesome, images de plusieurs Mo si le cache est expiré, iframe de carte). Le rechargement a lieu même en cas d'échec : la route /api/reserver n'existe pas, donc la réponse est un 404. Mettre à jour les pastilles de places à partir de la réponse suffirait.
- **Extrait** : `fetch("/api/reserver/" + id, { method: "POST" }).then(function () { location.reload(); });`
- **Correction** : Renvoyer le nouveau nombre de places en JSON, puis mettre à jour le DOM sans recharger la page. Vérifier `r.ok` et ne rien faire en cas d'erreur.

### F051 · mineure · `routes/compte.js:12`

- **Règle** : GREEN-13 · **Référence** : RGESN 4.1 / CNUMR : limiter les données transférées et stockées au strict nécessaire
- **Problème** : Le handler /connexion fait un SELECT * sur membres et stocke la ligne entière dans req.session.membre, alors que seules quelques colonnes (id, prenom) sont utiles, ce qui alourdit la lecture et la session à chaque connexion.
- **Extrait** : `db.get("SELECT * FROM membres WHERE email = ? AND mot_de_passe = ?"`
- **Correction** : Sélectionner uniquement les colonnes nécessaires (par ex. `SELECT id, prenom FROM membres WHERE ...`) et ne stocker que celles-ci dans req.session.membre.

### F052 · mineure · `routes/trajets.js:3`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.x / CNUMR : limiter le nombre de dépendances
- **Problème** : La bibliothèque moment, lourde, n'est utilisée qu'une seule fois (moment(trajet.date).format) dans la boucle de la route GET /.
- **Extrait** : `const moment = require("moment");`
- **Correction** : Remplacer par Intl.DateTimeFormat natif (toLocaleString('fr-FR', ...)) et retirer la dépendance moment.

### F053 · mineure · `routes/trajets.js:17`

- **Règle** : LEARNED-86 · **Référence** : RGESN
- **Problème** : La requête de la page d'accueil rapatrie `m.email` et toutes les colonnes de trajets (`t.*`, dont conducteur_id), alors que le template n'affiche ni l'email ni conducteur_id. Ces données sont lues puis gardées en mémoire pour rien à chaque recherche.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t`
- **Correction** : Lister seulement les colonnes affichées (t.id, t.depart, t.arrivee, t.date, t.prix, m.prenom, m.avatar).

### F054 · mineure · `routes/trajets.js:18`

- **Règle** : LEARNED-60 · **Référence** : CNUMR : optimiser les requêtes de base de données
- **Problème** : Le motif LIKE commence par un joker construit à partir de la saisie ville, ce qui force un parcours complet de la table trajets à chaque recherche.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date"`
- **Correction** : Utiliser un LIKE par préfixe (ville + '%') avec paramètre lié sur une colonne indexée, ainsi qu'un LIMIT.

### F055 · mineure · `routes/trajets.js:19`

- **Règle** : GREEN-15 · **Référence** : CNUMR : paginer les listes / RGESN 6.x (limiter les données transférées)
- **Problème** : La route GET / renvoie tous les trajets correspondants sans LIMIT ni pagination, et chacun déclenche ensuite un appel de géocodage et un rendu, donc le coût croît avec les données.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Ajouter LIMIT/OFFSET à la requête sql avec des paramètres page et taille bornés, et paginer la vue index.

### F056 · mineure · `routes/trajets.js:38`

- **Règle** : GREEN-15 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : La page détail d'un trajet (celle qui fait aussi le polling toutes les 2 s) rapatrie et affiche tous les commentaires du trajet, sans LIMIT ni pagination. La requête fait un SELECT * alors que le template ne lit que auteur et texte, et elle n'a pas d'index sur trajet_id. Le poids de la page et le coût de la requête augmentent avec chaque commentaire publié.
- **Extrait** : `db.all("SELECT * FROM commentaires WHERE trajet_id = ?"`
- **Correction** : SELECT auteur, texte FROM commentaires WHERE trajet_id = ? ORDER BY id DESC LIMIT 20, avec un lien « plus de commentaires » et CREATE INDEX sur commentaires(trajet_id).

### F057 · mineure · `server.js:12`

- **Règle** : GREEN-16
- **Problème** : Le middleware statique est servi sans compression (aucun middleware `compression`) et sans `maxAge` explicite, donc CSS/JS/SVG sont transférés non compressés et sans Cache-Control long.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : Ajouter le middleware `compression()` avant `express.static` et servir uniquement `public/` avec l'option `maxAge`.

### F058 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03 · **Référence** : RGESN 4.1 / CNUMR : chargement différé des images hors écran
- **Problème** : Chaque avatar de la boucle `trajets.forEach` est un PNG chargé immédiatement, sans loading="lazy" ni width/height, alors que la liste se trouve sous la ligne de flottaison.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter loading="lazy" width="48" height="48" (taille d'affichage réelle) et servir des avatars miniatures en WebP.

### F059 · mineure · `views/trajet.ejs:16`

- **Règle** : LEARNED-50 · **Référence** : RGESN 4.1 / CNUMR : chargement différé des contenus hors écran
- **Problème** : L'iframe OpenStreetMap, placée sous le bloc des places et le bouton Réserver, charge immédiatement la page de carte et ses tuiles tierces sans attribut loading="lazy".
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter loading="lazy" à l'iframe (ou ne la charger qu'au clic sur un bouton « Voir la carte ») pour différer le téléchargement de la carte tant qu'elle n'est pas visible.

<details><summary>8 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:10` (GREEN-05) : axios est une dépendance serveur légère. Le package.json ne permet pas de compter ses usages réels, donc rien de concret à signaler.
- `package.json:15` (GREEN-05) : moment est côté serveur (dépendance serveur, mineure au mieux). Son usage réel (require dans server.js, routes ou vues) n'est pas visible dans ce fichier, et signaler sans compter les imports serait une supposition.
- `routes/compte.js:12` (select-star) : Gardé comme constat mineur GREEN-13 : la ligne entière est mise en session, ce qui dépasse le besoin réel.
- `routes/trajets.js:38` (select-star) : SELECT * sur la table commentaires, qui a peu de colonnes (id, trajet_id, auteur, texte) et est filtrée par trajet_id : impact négligeable.
- `routes/trajets.js:3` (full-lib-import) : Repris dans le constat GREEN-05 sur moment (usage unique), pas de doublon.
- `views/index.ejs:4` (img-no-lazy) : L'image d'accroche est en haut de page, au-dessus de la ligne de flottaison : le lazy-loading ne s'applique pas (le format est signalé à part).
- `views/trajet.ejs:4` (img-no-lazy) : L'avatar du conducteur est en haut de page, au-dessus de la ligne de flottaison, donc pas de lazy-loading à exiger ; le poids des PNG est déjà couvert par le scanner.
- `views/partials/entete.ejs:14` (img-no-lazy) : Logo SVG de 276 octets, situé dans l'en-tête au-dessus de la ligne de flottaison, avec width et height déjà renseignés : le lazy-loading n'apporterait rien.

</details>

## Méthode

- Inventaire : 20 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 23 pistes soumises aux appels LLM, qui les confirment ou les écartent (14 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 14 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 6.42 $, durée : 283 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 11 faux positifs retirés, 0 constats changés d'axe, 12 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>11 constats retirés par la relecture</summary>

- `views/partials/entete.ejs:20` (LEARNED-03) Le conteneur vide #carte-fond est rempli par Leaflet (public/js/carte.js) sans nom accessible (aria-label ou title) ni alternative textuelle à côté (adresse, lien). — **raison** : #carte-fond porte la classe .carte-fond, qui est en display:none (style.css:21-24). Le conteneur Leaflet n'est donc jamais rendu, ni visuellement ni dans l'arbre d'accessibilité : aucun impact a11y.
- `views/index.ejs:29` (A11Y-11) Le lien « Voir » est répété pour chaque trajet ; le contexte du <li> aide mais le nom accessible reste peu explicite hors contexte. — **raison** : Chaque lien « Voir » est dans le même <li> que son <h3> « départ → arrivée » (index.ejs:27-29). Le contexte du lien suffit donc à WCAG 2.4.4 (A). Il n'y a pas de critère A/AA en échec.
- `views/index.ejs:1` (A11Y-04) La langue du site n'est pas déclarée (profil) : l'en-tête inclus doit porter <html lang="fr"> ; à vérifier/corriger dans partials/entete.ejs. — **raison** : Doublon de `views/partials/entete.ejs:2` : index.ejs:1 ne fait qu'inclure le partiel. L'absence de lang se trouve dans partials/entete.ejs:2, déjà signalée par `views/partials/entete.ejs:2`.
- `views/index.ejs:12` (SEC-04) Le champ `filtre` du formulaire GET `/` transmet au serveur un fragment de clause SQL brut (`trajet.prix <= 3`, et `trajet.places >= 2` ligne 13), qu'un visiteur anonyme peut remplacer par n'importe quelle expression SQL dans l'URL ; un tel fragment ne peut pas être passé en paramètre lié, donc la route (non visible ici, à confirmer dans `routes/trajets.js`) est conduite à le concaténer dans la requête. — **raison** : Classe de faille erronée : `filtre` n'est jamais concaténé dans du SQL. routes/trajets.js:23 le passe à `eval()` comme expression JavaScript (`trajet.prix <= 3` est du JS appliqué à chaque ligne). La vraie faille est déjà `routes/trajets.js:23` (SEC-07) ; ce constat est un doublon mal qualifié.
- `db.js:10` (LEARNED-23) La table `reservations` n'a aucune contrainte d'unicité sur (`trajet_id`, `passager_id`) ni clé étrangère, donc la base n'empêche pas un même passager de réserver plusieurs fois le même trajet et d'en épuiser les `places`. — **raison** : Aucun chemin atteignable : aucune route serveur n'insère dans `reservations`. `/api/reserver/:id`, appelée par public/js/carte.js:18, n'existe ni dans routes/trajets.js ni dans routes/compte.js. L'épuisement des places par un compte est donc impossible dans ce dépôt.
- `views/index.ejs:28` (OTHER) La page d'accueil publique affiche le prénom et le numéro de téléphone (`t.telephone`) de chaque conducteur à tout visiteur non connecté (le formulaire de connexion est sur la même page), ce qui permet de collecter en masse les numéros des membres. — **raison** : Doublon de `routes/trajets.js:17` : même cause racine (la route publique `GET /` sélectionne `m.telephone` et `m.email`), signalée une seconde fois côté vue.
- `package.json:9` (SEC-14) Aucune bibliothèque de hachage de mot de passe (`bcrypt`, `argon2`) n'est déclarée alors que le projet gère des comptes (`routes/compte.js`) : les mots de passe sont donc stockés en clair ou hachés avec le module natif `crypto`, à vérifier dans ce fichier de routes. — **raison** : Constat spéculatif déduit du manifeste (« en clair ou crypto, à vérifier ») ; le fait réel est déjà `routes/compte.js:8` (SHA-1 sans sel dans routes/compte.js:8).
- `package.json:14` (OTHER) Le manifeste déclare `express-session` mais aucun paquet de durcissement (`helmet`, `express-rate-limit`, protection CSRF) : les routes à session de `routes/compte.js` et `routes/trajets.js` ne peuvent donc avoir ni en-têtes de sécurité, ni limitation de débit, ni jeton CSRF fournis par une bibliothèque. — **raison** : L'absence de paquets dans le manifeste n'est pas une faille en soi ; les impacts réels sont déjà couverts par `server.js:8` (en-têtes), `routes/compte.js:11` (limitation de débit) et `routes/compte.js:27`/`server.js:17` (CSRF).
- `package.json:7` (LEARNED-32) Le script `start` lance `node server.js` sans fixer `NODE_ENV=production`, donc le gestionnaire d'erreur par défaut d'Express 4 renvoie la stack trace au client dès qu'une route appelle `next(err)` (à confirmer dans `server.js` et `.env`, non lus ici). — **raison** : Doublon de `server.js:28` (même absence de NODE_ENV=production et de middleware d'erreur), formulé « à confirmer » depuis package.json.
- `db.js:7` (LEARNED-76) La table `membres` stocke `jeton_reinit` dans une simple colonne TEXT sans colonne d'expiration associée, donc un jeton de réinitialisation enregistré reste valable indéfiniment et le schéma ne prévoit rien pour le borner dans le temps. — **raison** : Doublon de `routes/compte.js:22` : même cause racine (jeton de réinitialisation sans expiration), et aucune route ne vérifie ce jeton, donc « reste valable indéfiniment » n'a pas d'impact propre.
- `public/js/carte.js:2` (LEARNED-30) La carte Leaflet est initialisée sans vérifier que le conteneur #carte-fond existe, alors que le bloc #places juste dessous est conditionné : sur toute page qui inclut ce script sans ce conteneur, la bibliothèque et les tuiles OpenStreetMap sont chargées pour rien (et L.map lève une erreur qui interrompt le reste du script). — **raison** : Le scénario décrit ne se produit jamais. carte.js n'est inclus que par partials/pied.ejs, et toutes les vues incluent aussi partials/entete.ejs, qui contient toujours <div id="carte-fond"> (ligne 20). Le conteneur existe donc sur toutes les pages : L.map ne lève pas d'erreur, et vérifier l'existence du conteneur ne changerait rien. Le vrai gaspillage vient de la carte chargée alors qu'elle est masquée par display:none. Il est déjà signalé par `public/css/style.css:22` (majeure) et `views/partials/entete.ejs:10` : `public/js/carte.js:2` fait doublon, avec une justification fausse.

</details>
