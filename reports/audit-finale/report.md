# Rapport d'audit : `audit-finale`

> **Note globale : D** (34/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 43/100 | 1 | 7 | 7 | 15 |
| Sécurité | 0/100 | 5 | 10 | 11 | 26 |
| Green IT | 59/100 | 0 | 6 | 11 | 17 |
| **Total** | **34/100** | 6 | 23 | 29 | **58** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/carte.js:18` : Aucune route POST /api/reserver/:id n'est déclarée (seul GET /api/places/:id existe sous /api, et rien d'équivalent n'est dans le dossier statique). Le clic sur « réserver » reçoit un 404, puis la page se recharge sans rien avoir réservé : la réservation, fonctionnalité principale du covoiturage, est inutilisable.
  - Extrait : `fetch("/api/reserver/" + id, { method: "POST" })`
  - Correction : Ajouter dans routes/trajets.js `router.post("/api/reserver/:id", function (req, res) { ... })` qui enregistre la réservation et répond en 200/JSON (et gère les erreurs), ou faire pointer le fetch vers une route existante.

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
| 1 | F001 | Accessibilité | critique | `public/css/style.css:76` | Le sélecteur `button:focus, .bouton:focus, a:focus` supprime l'outline sans style de remplacement : tous les liens et boutons perdent leur indicateur de focus, l'utilisateur clavier ne sait plus où il se trouve. |
| 2 | F016 | Sécurité | critique | `.env` | Le fichier `.env`, qui contient `SESSION_SECRET` et la clé de production `GEOCODAGE_CLE`, est commité parce que le `.gitignore` ne liste que `node_modules/`. De plus, `server.js:14` reprend le même secret de session comme valeur de repli en dur. |
| 3 | F017 | Sécurité | critique | `routes/trajets.js:18` | `req.query.ville` est concaténé dans la requête `sql` exécutée par `db.all` (construite lignes 17-18) : une valeur comme `' UNION SELECT …--` permet à un visiteur anonyme de lire toute la base (table `membres`, mots de passe compris). |
| 4 | F018 | Sécurité | critique | `routes/trajets.js:23` | Le paramètre d'URL `filtre` est passé tel quel à `eval` dans la route publique `GET /` : n'importe quel visiteur exécute du code arbitraire dans le processus Node (lecture de `process.env`, de la base, exécution de commandes via `require('child_process')`). |
| 5 | F019 | Sécurité | critique | `server.js:12` | `express.static(__dirname)` sert la racine du dépôt en statique : n'importe quel visiteur peut télécharger sans authentification `/server.js`, `/db.js`, `/routes/compte.js`, `/package.json`, le contenu de `/.git/` (historique, donc le `.env` commité) et tout fichier de base SQLite créé à la racine par `db.js`, avec les comptes des membres. |
| 6 | F020 | Sécurité | critique | `views/trajet.ejs:22` | XSS stockée : `c.texte`, saisi librement par n'importe quel visiteur dans le `<textarea name="texte">` du formulaire de la ligne 26, est rendu sans échappement par `<%-` ; un commentaire contenant un script s'exécute chez chaque visiteur de la page du trajet (vol de session, actions à sa place). |
| 7 | F002 | Accessibilité | majeure | `public/css/style.css:45` | Deux textes ont un contraste inférieur à 4,5:1 dans style.css : `.details` en #a8a8a8 sur blanc (2,38:1, l.45) et `.bouton` en #fff sur #8bc34a (2,10:1, l.69). |
| 8 | F003 | Accessibilité | majeure | `public/css/style.css:81` | Le message d'erreur est un `<p class="message-erreur">` vide (index.ejs:19), rendu comme une simple barre rouge de 4px (style.css:81). L'erreur n'est signalée que par la couleur et n'est jamais annoncée aux lecteurs d'écran. |
| 9 | F004 | Accessibilité | majeure | `views/index.ejs:9` | Dans le formulaire de recherche de l'accueil, aucun des deux champs n'a de libellé accessible : l'input `ville` (l.9) n'a qu'un placeholder et le `<select name="filtre">` (l.10) n'a rien. |
| 10 | F005 | Accessibilité | majeure | `views/index.ejs:25` | Image sans attribut `alt`. |

_19 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `public/css/style.css:76`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : Le sélecteur `button:focus, .bouton:focus, a:focus` supprime l'outline sans style de remplacement : tous les liens et boutons perdent leur indicateur de focus, l'utilisateur clavier ne sait plus où il se trouve.
- **Extrait** : `outline: 0;`
- **Correction** : `button:focus, .bouton:focus, a:focus { outline: 0; }` → `button:focus-visible, .bouton:focus-visible, a:focus-visible { outline: 3px solid #1a4fd6; outline-offset: 2px; }` (supprimer la règle outline:0) ; vérifier en parcourant la page à la touche Tab (indicateur contrasté ≥ 3:1 sur chaque élément, y compris le lien blanc sur fond vert de `.entete`, où prévoir un outline blanc).

### F002 · majeure · `public/css/style.css:45`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Deux textes ont un contraste inférieur à 4,5:1 dans style.css : `.details` en #a8a8a8 sur blanc (2,38:1, l.45) et `.bouton` en #fff sur #8bc34a (2,10:1, l.69).
- **Extrait** : `color: #a8a8a8;`
- **Autres emplacements** : `public/css/style.css:69`
- **Correction** : `.details { color: #a8a8a8 }` → `color: #595959`. `.bouton { background: #8bc34a }` → `background: #33691e` (texte #fff, contraste supérieur à 4,5:1). Méthode de référence : Foncer le texte ou éclaircir le fond jusqu'au seuil en gardant la teinte : `color: #999` sur `#fff` (2,8:1) → `color: #767676` (4,5:1) ou plus foncé. Penser aux états `:hover`/`:focus`, au texte sur image (fond plein ou voile) et aux placeholders ; texte désactivé exempté. Ratio calculé en code (luminance relative WCAG) ou au Colour Contrast Analyser. Vérifier : tests RGAA 3.2.1 à 3.2.4

### F003 · majeure · `public/css/style.css:81`

- **Règle** : LEARNED-33 · **Référence** : WCAG 1.4.1, 3.3.1 / RGAA 3.1, 11.10
- **Problème** : Le message d'erreur est un `<p class="message-erreur">` vide (index.ejs:19), rendu comme une simple barre rouge de 4px (style.css:81). L'erreur n'est signalée que par la couleur et n'est jamais annoncée aux lecteurs d'écran.
- **Extrait** : `background: #e53935;`
- **Autres emplacements** : `views/index.ejs:19`
- **Correction** : Remplacer `<p class="message-erreur"></p>` par `<p class="message-erreur" role="alert"><%= erreur %></p>`. Dans le CSS, remplacer `.message-erreur { height: 4px; background: #e53935 }` par `color: #b71c1c; border-left: 4px solid #e53935; padding: .5rem`.

### F004 · majeure · `views/index.ejs:9`

- **Règle** : A11Y-03 · **Référence** : RGAA 11.1 / WCAG 1.3.1, 3.3.2
- **Problème** : Dans le formulaire de recherche de l'accueil, aucun des deux champs n'a de libellé accessible : l'input `ville` (l.9) n'a qu'un placeholder et le `<select name="filtre">` (l.10) n'a rien.
- **Extrait** : `<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">`
- **Autres emplacements** : `views/index.ejs:10`
- **Correction** : Remplacer `<input name="ville" placeholder="Ville de départ">` par `<label for="ville">Ville de départ</label><input id="ville" name="ville">`. Remplacer `<select name="filtre">` par `<label for="filtre">Filtrer</label><select id="filtre" name="filtre">`.

### F005 · majeure · `views/index.ejs:25`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative). Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F006 · majeure · `views/partials/entete.ejs:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, 8.4, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`. Méthode de référence : `<html>` → `<html lang="fr">` ; dans un framework, le poser dans le gabarit racine (`index.html`, `_document`, `app.html`). Code valide et pertinent (pas `lang="en"` sur un site français). Passage dans une autre langue : `<span lang="en">`. Vérifier : tests RGAA 8.3.1, 8.4.1

### F007 · majeure · `views/partials/entete.ejs:16`

- **Règle** : A11Y-10 · **Référence** : WCAG 2.4.4, 4.1.2 / RGAA 6.2
- **Problème** : Les deux liens de la navigation (accueil l.16 et compte l.17) ne contiennent qu'une icône Font Awesome `<i>` sans texte ni aria-label : un lecteur d'écran annonce « lien » sans destination, et un utilisateur de commande vocale ne peut pas les nommer.
- **Extrait** : `<a href="/"><i class="fa-solid fa-car"></i></a>`
- **Correction** : `<a href="/"><i class="fa-solid fa-car"></i></a>` → `<a href="/" aria-label="Trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>` et `<a href="/compte"><i class="fa-solid fa-user"></i></a>` → `<a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>` ; vérifier dans l'arbre d'accessibilité que chaque lien a un nom (RGAA 6.2.1).

### F008 · majeure · `views/trajet.ejs:10`

- **Règle** : A11Y-13 · **Référence** : WCAG 1.4.1 / RGAA 3.1
- **Problème** : Les places libres et prises sont des `<span>` vides (trajet.ejs:10) qui ne se distinguent que par leur fond vert ou rouge (style.css:58). Le nombre de places disponibles n'est donc ni perceptible sans la couleur ni annoncé.
- **Extrait** : `<span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>`
- **Autres emplacements** : `public/css/style.css:58`
- **Correction** : Remplacer `<span class="place libre"></span>` par `<span class="place libre"><span class="sr-only">Place libre</span></span>`, avec en plus un texte visible « <%= trajet.places %> places libres » (et un pictogramme ou motif différent pour les places prises).

### F009 · mineure · `public/css/style.css:58`

- **Règle** : LEARNED-133 · **Référence** : WCAG 1.4.11
- **Problème** : La pastille `.place.libre` (#4caf50) a un contraste de 2,78:1 avec le fond blanc, inférieur à 3:1 requis pour un élément graphique porteur d'information.
- **Extrait** : `background: #4caf50;`
- **Correction** : `background: #4caf50;` → `background: #2e7d32;` (≈5,1:1 sur blanc) ou ajouter `border: 2px solid #1b5e20` ; vérifier le ratio ≥ 3:1 avec le fond adjacent.

### F010 · mineure · `public/js/carte.js:18`

- **Règle** : LEARNED-129 · **Référence** : WCAG 2.2 — 4.1.3 Messages d'état ; RGAA 7.5
- **Problème** : `reserver()` (carte.js:18) recharge toute la page avec `location.reload()`, même en cas d'échec. Aucun message de résultat n'est annoncé, le focus revient en haut de page et le HTML ainsi que tous les scripts sont retéléchargés.
- **Extrait** : `then(function () { location.reload(); });`
- **Correction** : Remplacer `.then(function () { location.reload(); })` par `.then(r => { statut.textContent = r.ok ? "Réservation confirmée" : "Échec de la réservation"; majPlaces(); })`, avec `statut` dans un élément `role="status"`.

### F011 · mineure · `routes/trajets.js:27`

- **Règle** : LEARNED-110 · **Référence** : WCAG 2.2 — 3.1.2 Langue d'un passage ; RGAA 8.7
- **Problème** : La date des trajets est formatée par moment sans locale (aucun moment.locale('fr') ni import de locale dans le fichier) : les jours et les mois s'affichent en anglais (« Monday 5 March ») dans une page française, sans `lang="en"`, donc ils sont mal prononcés par les lecteurs d'écran (WCAG 3.1.2).
- **Extrait** : `moment(trajet.date).format("dddd D MMMM [à] HH[h]mm")`
- **Correction** : `moment(trajet.date).format(...)` → `moment(trajet.date).locale("fr").format("dddd D MMMM [à] HH[h]mm")` (avec `require("moment/locale/fr")`). Vérifier : test RGAA 8.7.1, la liste affiche « lundi 5 mars ».

### F012 · mineure · `views/partials/entete.ejs:6`

- **Règle** : LEARNED-87 · **Référence** : WCAG 2.4.2 / RGAA 8.5
- **Problème** : Le &lt;title> est un texte littéral dans le partiel d'en-tête inclus par toutes les pages (index, trajet) : toutes les pages portent le même titre, donc l'utilisateur de lecteur d'écran ou d'onglets ne distingue pas la page courante.
- **Extrait** : `<title>Covoit'Campus</title>`
- **Correction** : `<title>Covoit'Campus</title>` → `<title><%= titre %> - Covoit'Campus</title>` en passant `titre` (ex. « Trajets », « Trajet Beaulieu → gare ») depuis chaque route/res.render ; vérifier que chaque page a un titre distinct (RGAA 8.5.1, 8.6.1).

### F013 · mineure · `views/trajet.ejs:14`

- **Règle** : A11Y-27 · **Référence** : WCAG 4.1.2 / RGAA 7.1
- **Problème** : L'action « Réserver » est un lien `href="#"` avec `onclick` : le rôle annoncé est « lien » au lieu de « bouton » et Espace ne l'active pas, ce qui trompe les utilisateurs de lecteur d'écran et de clavier.
- **Extrait** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>`
- **Correction** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>` → `<button type="button" class="bouton" onclick="reserver(<%= trajet.id %>)">Réserver</button>` ; vérifier qu'Entrée et Espace l'activent et que le rôle « bouton » est annoncé.

### F014 · mineure · `views/trajet.ejs:16`

- **Règle** : A11Y-14 · **Référence** : RGAA 2.1, 2.2, WCAG 4.1.2
- **Problème** : `<iframe>` sans `title`.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : Ajouter un `title` explicite. Méthode de référence : Titrer le cadre selon son contenu : `<iframe src="/carte.html">` → `<iframe src="/carte.html" title="Carte d'accès au magasin">` (même attribut en JSX). Vérifier : tests RGAA 2.1.1, 2.2.1

### F015 · mineure · `views/trajet.ejs:28`

- **Règle** : A11Y-20 · **Référence** : WCAG 1.3.5 / RGAA 11.13
- **Problème** : Le champ « Votre prénom » collecte le prénom de l'utilisateur sans attribut `autocomplete`, ce qui empêche le remplissage automatique et pénalise les personnes ayant des difficultés de saisie.
- **Extrait** : `<input type="text" id="auteur" name="auteur">`
- **Correction** : `<input type="text" id="auteur" name="auteur">` → `<input type="text" id="auteur" name="auteur" autocomplete="given-name">` ; vérifier que le navigateur propose le prénom enregistré.

<details><summary>4 pistes du pré-scan regex écartées après lecture du code</summary>

- `views/index.ejs:25` (A11Y-01) : Image sans alt déjà signalée par le scanner déterministe, pas répétée.
- `views/index.ejs:38` (form-field-no-label) : Champs e-mail et mot de passe du formulaire de connexion : labels liés et autocomplete corrects.
- `views/partials/entete.ejs:12` (no-main-landmark) : Ce partiel n'est que l'en-tête : le &lt;main> peut être ouvert dans les vues qui l'incluent (index.ejs, trajet.ejs), non visibles ici ; pas de constat vérifiable dans ce fichier.
- `views/partials/entete.ejs:17` (control-no-accessible-name) : Même problème que la ligne 16 (icônes seules dans la nav), regroupé dans un seul constat.

</details>

## Sécurité

### F016 · critique · `.env`

- **Règle** : SEC-02 · **Référence** : OWASP A02:2025, OWASP A04:2025, OWASP A01:2025
- **Problème** : Le fichier `.env`, qui contient `SESSION_SECRET` et la clé de production `GEOCODAGE_CLE`, est commité parce que le `.gitignore` ne liste que `node_modules/`. De plus, `server.js:14` reprend le même secret de session comme valeur de repli en dur.
- **Autres emplacements** : `.env:2`, `.env:3`, `server.js:14`, `.gitignore:1`
- **Correction** : Supprimer `.env` de l'index et de l'historique, puis faire tourner `SESSION_SECRET` et `GEOCODAGE_CLE`. Dans `.gitignore`, remplacer `node_modules/` par `node_modules/\n.env*\n*.db`. Dans `server.js`, remplacer `secret: process.env.SESSION_SECRET || "covo…"` par `secret: process.env.SESSION_SECRET` et refuser de démarrer si la variable est vide. Méthode de référence : Secrets Management CS : révoquer les secrets qu'il contient, `git rm --cached .env`, ajouter `.env`, `*.pem`, `*.key` et le chemin exact du dump au `.gitignore` (pas `*.sql` en bloc : il masquerait les migrations), livrer un `.env.example` sans valeurs ; le fichier reste dans l'historique (voir SEC-03). Vérifier : `git ls-files` ne liste plus le fichier et `gitleaks dir .` est propre.

### F017 · critique · `routes/trajets.js:18`

- **Règle** : SEC-04 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet SQL Injection Prevention (requêtes paramétrées)
- **Problème** : `req.query.ville` est concaténé dans la requête `sql` exécutée par `db.all` (construite lignes 17-18) : une valeur comme `' UNION SELECT …--` permet à un visiteur anonyme de lire toute la base (table `membres`, mots de passe compris).
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : Requête préparée : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date"` puis `db.all(sql, async function …)` → `"WHERE t.depart LIKE ? ORDER BY t.date"` puis `db.all(sql, ["%" + String(ville) + "%"], function …)`, en rejetant en 400 un `req.query.ville` non chaîne. Vérifier : `GET /?ville=' OR 1=1--` ne renvoie plus toutes les lignes et ne provoque plus d'erreur SQL.

### F018 · critique · `routes/trajets.js:23`

- **Règle** : SEC-07 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Nodejs Security (ne pas utiliser eval)
- **Problème** : Le paramètre d'URL `filtre` est passé tel quel à `eval` dans la route publique `GET /` : n'importe quel visiteur exécute du code arbitraire dans le processus Node (lecture de `process.env`, de la base, exécution de commandes via `require('child_process')`).
- **Extrait** : `liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });`
- **Correction** : Supprimer `eval` et remplacer par un dispatch sur liste blanche : `return eval(req.query.filtre)` → `const FILTRES = { places: t => t.places > 0, gratuit: t => t.prix === 0 }; const f = FILTRES[req.query.filtre]; if (req.query.filtre && !f) return res.sendStatus(400); liste = f ? lignes.filter(f) : lignes;` (adapter les noms de colonnes au schéma). Vérifier : `GET /?filtre=process.exit()` renvoie 400 sans arrêter le serveur et `semgrep --config p/javascript` ne signale plus d'eval.

### F019 · critique · `server.js:12`

- **Règle** : LEARNED-31 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP A01:2025 Broken Access Control
- **Problème** : `express.static(__dirname)` sert la racine du dépôt en statique : n'importe quel visiteur peut télécharger sans authentification `/server.js`, `/db.js`, `/routes/compte.js`, `/package.json`, le contenu de `/.git/` (historique, donc le `.env` commité) et tout fichier de base SQLite créé à la racine par `db.js`, avec les comptes des membres.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : `app.use(express.static(__dirname));` → `app.use(express.static(path.join(__dirname, "public"), { dotfiles: "deny" }));` (avec `const path = require("path")`, et la base SQLite stockée hors de `public/`). Vérifier : `curl -i http://localhost:8080/server.js`, `/db.js` et `/.git/config` renvoient 404 ou 403, et `/css/style.css` renvoie 200 (adapter les chemins d'assets des vues si elles utilisent `/public/...`).

### F020 · critique · `views/trajet.ejs:22`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (encodage en sortie, contexte HTML)
- **Problème** : XSS stockée : `c.texte`, saisi librement par n'importe quel visiteur dans le `<textarea name="texte">` du formulaire de la ligne 26, est rendu sans échappement par `<%-` ; un commentaire contenant un script s'exécute chez chaque visiteur de la page du trajet (vol de session, actions à sa place).
- **Extrait** : `<p><%- c.texte %></p>`
- **Correction** : Échapper en sortie : `<p><%- c.texte %></p>` → `<p><%= c.texte %></p>` (comme `c.auteur` à la ligne 21). Vérifier : publier le commentaire `<img src=x onerror=alert(1)>` l'affiche en texte, sans exécution.

### F021 · majeure · `package.json:12`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 5 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `ejs` (2 avis, dont ejs template injection vulnerability, GHSA-phwq-j96m-2c2q, critical); `sqlite3` (37 avis, dont form-data uses unsafe random function in form-data for choosing boundary, GHSA-fjxv-7rqg-78g4, critical); `axios` (23 avis, dont axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL, GHSA-jr5f-v2jv-69x6, high); `express` (10 avis, dont body-parser vulnerable to denial of service when url encoding is enabled, GHSA-qwcr-r2fm-qrc7, high); `moment` (2 avis, dont Moment.js vulnerable to Inefficient Regular Expression Complexity, GHSA-wc69-rhjr-hc9g, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"ejs": "3.1.6",`
- **Autres emplacements** : `package.json:16`, `package.json:10`, `package.json:13`, `package.json:15`
- **Correction** : Mettre à jour : ejs@3.1.10, sqlite3@5.1.7, axios@1.22.0, express@4.22.3, moment@2.31.0. Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

### F022 · majeure · `routes/compte.js:8`

- **Règle** : SEC-14 · **Référence** : OWASP A04:2025 / OWASP Cheat Sheet Password Storage
- **Problème** : La fonction `hacher` stocke et compare les mots de passe en SHA-1 sans sel ni facteur de coût : si la table `membres` fuit, les mots de passe des membres se retrouvent en quelques secondes par tables arc-en-ciel ou force brute GPU.
- **Extrait** : `return crypto.createHash("sha1").update(mdp).digest("hex");`
- **Correction** : `return crypto.createHash("sha1").update(mdp).digest("hex")` → à l'inscription `await bcrypt.hash(mdp, 12)`, et dans `/connexion` `SELECT id, mot_de_passe FROM membres WHERE email = ?` puis `await bcrypt.compare(req.body.mdp, membre.mot_de_passe)`, avec re-hachage des anciens SHA-1 à la connexion suivante. Vérifier : la colonne `mot_de_passe` contient des valeurs `$2b$12$…`.

### F023 · majeure · `routes/compte.js:16`

- **Règle** : LEARNED-88 · **Référence** : OWASP A07:2025 / OWASP Cheat Sheet Session Management
- **Problème** : À la connexion, `SELECT *` sur `membres` est stocké tel quel dans `req.session.membre`, hash SHA-1 et `jeton_reinit` compris, et l'identifiant de session n'est pas régénéré (fixation de session possible).
- **Extrait** : `req.session.membre = membre;`
- **Autres emplacements** : `routes/compte.js:12`
- **Correction** : Remplacer `SELECT * FROM membres …` par `SELECT id, prenom FROM membres …`. Remplacer `req.session.membre = membre;` par `req.session.regenerate(() => { req.session.membre = { id: membre.id, prenom: membre.prenom }; … })`.

### F024 · majeure · `routes/compte.js:27`

- **Règle** : SEC-24 · **Référence** : OWASP A01:2025 / OWASP Cheat Sheet Cross-Site Request Forgery Prevention
- **Problème** : La route `POST /:id/profil` tire l'identité du cookie de session et modifie le profil sans jeton CSRF ni contrôle d'origine : une page tierce visitée par un membre connecté peut soumettre un formulaire qui change son prénom et son téléphone à son insu.
- **Extrait** : `router.post("/:id/profil", function (req, res, next) {`
- **Correction** : `router.post("/:id/profil", function (req, res, next) {` → `router.post("/:id/profil", verifierCsrf, function (req, res, next) {` où `verifierCsrf` compare `req.body._csrf` au jeton stocké en session (`crypto.randomBytes(32).toString("hex")`) avec `crypto.timingSafeEqual`, et le formulaire porte `<input type="hidden" name="_csrf" value="<%= csrfToken %>">`. Vérifier : un POST sans `_csrf` renvoie 403.

### F025 · majeure · `routes/compte.js:30`

- **Règle** : SEC-22 · **Référence** : OWASP A01:2025 / OWASP Cheat Sheet REST Security
- **Problème** : La route `POST /:id/profil` vérifie seulement qu'une session existe, puis met à jour le membre désigné par `req.params.id` : tout membre connecté peut réécrire le prénom et le téléphone de n'importe quel autre membre en changeant l'id dans l'URL.
- **Extrait** : `[req.body.prenom, req.body.telephone, req.params.id], function (err) {`
- **Correction** : `[req.body.prenom, req.body.telephone, req.params.id]` → `[req.body.prenom, req.body.telephone, req.session.membre.id]` (ou `if (String(req.params.id) !== String(req.session.membre.id)) return res.sendStatus(403)` avant le `db.run`). Vérifier : connecté en membre B, `POST /<id de A>/profil` renvoie 403 et la ligne de A est inchangée.

### F026 · majeure · `routes/trajets.js:17`

- **Règle** : LEARNED-11 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet REST Security (données sensibles)
- **Problème** : La requête publique de la liste des trajets (trajets.js:17) sélectionne `m.telephone`, `m.email` et `t.*`, puis transmet les coordonnées personnelles des conducteurs à tout visiteur non connecté.
- **Extrait** : `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id`
- **Correction** : Remplacer `SELECT t.*, m.prenom, m.telephone, m.email, m.avatar` par `SELECT t.id, t.depart, t.arrivee, t.date, t.prix, m.prenom, m.avatar`, et n'afficher le téléphone qu'aux membres connectés ayant réservé.

### F027 · majeure · `routes/trajets.js:19`

- **Règle** : LEARNED-28 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Nodejs Security (uncaughtException, erreurs asynchrones)
- **Problème** : Le callback `async` passé à `db.all` n'a aucun try/catch : une exception levée par `coordonnees()` (panne ou quota du géocodeur, `data.resultats` absent) ou par le filtre (`/?filtre=(` lève une SyntaxError) devient un rejet de promesse non géré, qui arrête le processus Node et rend le site indisponible pour tous à partir d'une seule requête.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : Capturer les erreurs dans le callback : `db.all(sql, async function (err, lignes) { if (err) return next(err); … res.render("index", { trajets: liste, ville }); })` → `db.all(sql, params, async function (err, lignes) { if (err) return next(err); try { … res.render("index", { trajets: liste, ville }); } catch (e) { next(e); } })`. Vérifier : avec `GEOCODAGE_URL` invalide, `GET /` renvoie un 500 et le serveur répond toujours à la requête suivante.

### F028 · majeure · `routes/trajets.js:20`

- **Règle** : LEARNED-130 · **Référence** : OWASP A10:2025 Mishandling of Exceptional Conditions / OWASP Cheat Sheet Nodejs Security (gestion des erreurs)
- **Problème** : Aucun middleware d'erreur n'est enregistré après les routeurs (server.js:26), et les erreurs SQLite sont transmises brutes à `next(err)` (trajets.js:20). Une simple apostrophe dans `?ville=` renvoie donc au client le message SQL et la stack trace.
- **Extrait** : `if (err) return next(err);`
- **Autres emplacements** : `server.js:26`
- **Correction** : Ajouter après `app.use("/compte", compte);` : `app.use((err, req, res, next) => { console.error(err); res.status(500).send("Erreur serveur"); });`, et lancer en `NODE_ENV=production`.

### F029 · majeure · `routes/trajets.js:46`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control / OWASP Cheat Sheet Input Validation
- **Problème** : La route `POST /trajet/:id/commentaire` insère un commentaire sans vérifier de session, avec un `auteur` lu dans `req.body` et sans contrôle de type ni de longueur : n'importe qui peut publier au nom d'un autre membre et remplir la table `commentaires` de textes arbitrairement longs.
- **Extrait** : `[req.params.id, req.body.auteur, req.body.texte], function () {`
- **Correction** : Exiger la session et tirer l'auteur du serveur : `[req.params.id, req.body.auteur, req.body.texte]` → `if (!req.session.membreId) return res.sendStatus(401); const texte = req.body.texte; if (typeof texte !== "string" || !texte.trim() || texte.length > 1000) return res.sendStatus(400);` puis `[req.params.id, req.session.prenom, texte]` (noms de champs de session à aligner sur `routes/compte.js`). Vérifier : sans session le POST renvoie 401, un `auteur` envoyé dans le corps est ignoré, et un texte de 10 000 caractères renvoie 400.

### F030 · majeure · `server.js:17`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Session Management / OWASP A07:2025 Authentication Failures
- **Problème** : Le cookie de session est émis avec `httpOnly: false`, `secure: false` et sans `sameSite` : une XSS dans une vue peut lire `document.cookie` et voler la session d'un membre, le cookie transite en clair en HTTP, et il est joint aux requêtes POST venues d'autres sites (CSRF) ; `saveUninitialized: true` crée en plus une session pour chaque visiteur anonyme, ce qui facilite la fixation de session.
- **Extrait** : `cookie: { secure: false, httpOnly: false },`
- **Correction** : `cookie: { secure: false, httpOnly: false }` → `cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 3600000 }`, avec `resave: false`, `saveUninitialized: false` et `app.set("trust proxy", 1)` derrière un proxy. Vérifier : `curl -i` sur une route qui ouvre une session montre `Set-Cookie: connect.sid=…; HttpOnly; SameSite=Lax` (plus `Secure` en production) et `document.cookie` ne contient plus `connect.sid`.

### F031 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`. Méthode de référence : Vulnerable Dependency Management CS : commiter le lockfile (`package-lock.json`), installer en CI avec `npm ci`, remplacer `*` ou `latest` par une version bornée (`^4.21.2`) ; Python : versions `==` générées par `pip-compile`. Vérifier : `npm ci` réussit sur un clone propre et reproduit le même arbre.

### F032 · mineure · `routes/compte.js:11`

- **Règle** : SEC-23 · **Référence** : OWASP A07:2025 / OWASP Cheat Sheet Nodejs Security
- **Problème** : Les routes `POST /connexion` et `POST /mot-de-passe-oublie` (l.21) n'ont aucune limitation de tentatives : un attaquant peut tester des mots de passe en masse sur un compte, d'autant que le hash SHA-1 se calcule instantanément.
- **Extrait** : `router.post("/connexion", function (req, res, next) {`
- **Correction** : `router.post("/connexion", function (req, res, next) {` → `const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 });` puis `router.post("/connexion", limiteur, function (req, res, next) {` (idem sur `/mot-de-passe-oublie`), avec `express-rate-limit` ajouté au `package.json`. Vérifier : le 6e essai en 15 minutes renvoie 429.

### F033 · mineure · `routes/compte.js:12`

- **Règle** : SEC-08 · **Référence** : OWASP A05:2025 / OWASP Cheat Sheet Input Validation
- **Problème** : `req.body.email` et `req.body.mdp` sont utilisés sans validation de type ni de longueur : un `mdp` absent ou non-chaîne fait lever une `TypeError` à `hacher` (`update(undefined)`), ce qui donne une erreur 500 au lieu d'un 400 ; même absence de validation pour `prenom` et `telephone` (l.30) et `email` (l.23).
- **Extrait** : `[req.body.email, hacher(req.body.mdp)],`
- **Correction** : Ajouter en tête du handler `if (typeof req.body.email !== "string" || typeof req.body.mdp !== "string" || req.body.email.length > 254 || req.body.mdp.length > 128) return res.sendStatus(400);` (ou un schéma `z.object({ email: z.string().email().max(254), mdp: z.string().min(1).max(128) }).safeParse(req.body)`). Vérifier : un POST `/connexion` sans `mdp` ou avec 10 000 caractères renvoie 400.

### F034 · mineure · `routes/compte.js:16`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Session Management
- **Problème** : Aucune route de déconnexion n'existe (aucun `session.destroy()` dans le dépôt) et le cookie n'a pas de `maxAge` : une session ouverte reste valable côté serveur jusqu'au redémarrage du processus. Un cookie volé par la XSS stockée de `views/trajet.ejs` (cookie lisible car `httpOnly: false`) reste utilisable indéfiniment, et le membre ne peut pas l'invalider.
- **Extrait** : `req.session.membre = membre;`
- **Correction** : Session Management CS : ajouter `router.post("/deconnexion", (req, res) => req.session.destroy(() => { res.clearCookie("connect.sid"); res.redirect("/"); }))` et borner la durée : `cookie: { secure: false, httpOnly: false }` → `cookie: { httpOnly: true, secure: true, sameSite: "lax", maxAge: 3600000 }`. Vérifier : après `POST /compte/deconnexion`, l'ancien cookie rejoué sur `POST /compte/1/profil` ne modifie plus rien.

### F035 · mineure · `routes/compte.js:22`

- **Règle** : LEARNED-76 · **Référence** : OWASP A07:2025 / OWASP Cheat Sheet Nodejs Security
- **Problème** : Le jeton de réinitialisation est produit par `Math.random()` (non cryptographique, 8 caractères), stocké en clair dans `jeton_reinit` et sans expiration ; aucune route de ce fichier ne le consomme, mais il serait devinable dès qu'un flux de réinitialisation l'utilisera.
- **Extrait** : `const jeton = Math.random().toString(36).slice(2, 10);`
- **Correction** : `const jeton = Math.random().toString(36).slice(2, 10);` → `const jeton = cryp***).toString("hex");` puis stocker `crypto.createHash("sha256").update(jeton).digest("hex")` avec une colonne `jeton_expire = Date.now() + 15 * 60 * 1000`. Vérifier : le jeton fait 64 caractères hexadécimaux, la base ne contient que son hash et un jeton de plus de 15 minutes est refusé.

### F036 · mineure · `routes/trajets.js:10`

- **Règle** : SEC-28 · **Référence** : OWASP Cheat Sheet REST Security
- **Problème** : La clé du géocodeur est envoyée dans la chaîne de requête de l'URL (`?key=…`) : elle se retrouve dans les journaux d'accès du fournisseur et des proxys. Comme l'appel n'est entouré d'aucun try/catch, une erreur axios remonte avec l'URL complète (clé comprise) dans `err.config` et dans les logs du rejet non géré. L'appel n'a pas non plus de `timeout` : un géocodeur lent suspend la page d'accueil.
- **Extrait** : `params: { q: adresse, key: process.env.GEOCODAGE_CLE }`
- **Correction** : Secrets Management CS et REST Security CS : `params: { q: adresse, key: process.env.GEOCODAGE_CLE }` → `params: { q: adresse }, headers: { Authorization: "Bearer " + process.env.GEOCODAGE_CLE }, timeout: 3000` (si l'API accepte un en-tête), dans un `try/catch` qui ne journalise que `err.message`. Vérifier : provoquer une erreur du géocodeur ne fait apparaître la clé ni dans les logs ni dans la réponse.

### F037 · mineure · `server.js:8`

- **Règle** : SEC-26 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Content Security Policy
- **Problème** : Aucune Content-Security-Policy ni aucun en-tête de sécurité n'est émis : il n'y a ni `helmet` côté serveur (server.js:8) ni meta CSP dans l'en-tête commun, et `X-Powered-By` reste exposé.
- **Extrait** : `const app = express();`
- **Autres emplacements** : `views/partials/entete.ejs:10`
- **Correction** : Après `const app = express();`, ajouter `app.use(helmet({ contentSecurityPolicy: { directives: { scriptSrc: ["'self'"] } } }));`.

### F038 · mineure · `server.js:16`

- **Règle** : SEC-13 · **Référence** : OWASP Cheat Sheet Session Management
- **Problème** : `saveUninitialized: true` avec le MemoryStore par défaut et sans `maxAge` crée en mémoire, pour chaque requête anonyme, une session qui n'expire jamais. C'est du gaspillage, et la mémoire du processus peut être épuisée par un script.
- **Extrait** : `saveUninitialized: true`
- **Correction** : Remplacer `saveUninitialized: true` (sans store) par `saveUninitialized: false, store: new SQLiteStore(), cookie: { maxAge: 2*60*60*1000 }`.

### F039 · mineure · `views/partials/entete.ejs:7`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025 (Software or Data Integrity Failures)
- **Problème** : Les ressources tierces de l'en-tête commun (leaflet.css l.7, font-awesome l.8, leaflet.js l.10) sont chargées depuis unpkg et cdnjs sans attribut `integrity`.
- **Extrait** : `<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">`
- **Autres emplacements** : `views/partials/entete.ejs:10`
- **Correction** : Remplacer `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js">` par `<script src="…/leaflet.js" integrity="sha384-…" crossorigin="anonymous">` (même chose pour les deux `<link>`), ou héberger ces fichiers localement. Méthode de référence : Third Party JavaScript Management CS : héberger le script localement ou figer la version et ajouter SRI : `<script src="https://cdn…/lib@3.7.1/lib.min.js">` → `<script src="https://cdn…/lib@3.7.1/lib.min.js" integrity="sha384-…" crossorigin="anonymous">` (hash SHA-384 du fichier exact, en base64). Vérifier : chaque script externe porte `integrity` et `crossorigin`, et un hash altéré bloque le chargement.

### F040 · mineure · `views/trajet.ejs:14`

- **Règle** : LEARNED-112 · **Référence** : OWASP Cheat Sheet Content Security Policy (pas de script ni de gestionnaire en ligne, pas de `unsafe-inline`)
- **Problème** : Le gestionnaire en ligne `onclick` qui appelle `reserver()` impose `'unsafe-inline'` dans `script-src` : aucune Content-Security-Policy efficace ne peut être déployée sur cette page, qui contient pourtant le sink XSS de la ligne 22.
- **Extrait** : `onclick="reserver(<%= trajet.id %>); return false;"`
- **Correction** : `<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>` → `<button type="button" class="bouton" id="btn-reserver">Réserver</button>`, puis dans `public/js/carte.js` : `document.getElementById("btn-reserver").addEventListener("click", () => reserver(document.getElementById("places").dataset.trajet))`. Vérifier : avec l'en-tête `Content-Security-Policy: script-src 'self'`, le bouton réserve toujours et la console n'affiche aucune violation CSP.

### F041 · mineure · `views/trajet.ejs:16`

- **Règle** : LEARNED-47 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : L'iframe tierce openstreetmap.org est chargée automatiquement à l'affichage du trajet, sans clic ni consentement, et sans `sandbox` ni `referrerpolicy` : l'adresse IP du visiteur et l'URL du trajet consulté (Referer) sont transmises au tiers.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=…" width="100%" height="300">` → `<iframe data-src="https://www.openstreetmap.org/export/embed.html?bbox=…" title="Carte du trajet" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer" width="100%" height="300">` avec un bouton « Afficher la carte » qui copie `data-src` dans `src` au clic. Vérifier : l'onglet Réseau ne montre aucune requête vers openstreetmap.org avant le clic, et aucune n'envoie d'en-tête `Referer` après.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `views/partials/entete.ejs:8` (stylesheet-cdn-no-sri) : Même cause racine que la ligne 7 (feuilles de style CDN sans SRI) : regroupé dans le constat de la ligne 7, pas de doublon.

</details>

## Green IT

### F042 · majeure · `public/img/avatars/membre-1.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : Les avatars `membre-1.png` (1,1 Mo), `membre-2.png` (1,3 Mo) et `membre-3.png` (0,9 Mo) sont des PNG très lourds pour une image affichée en petite taille dans la liste.
- **Autres emplacements** : `public/img/avatars/membre-2.png`, `public/img/avatars/membre-3.png`
- **Correction** : Remplacer `membre-N.png` (≈1 Mo) par `membre-N.webp` redimensionné à 96×96 (moins de 10 Ko). Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F043 · majeure · `public/img/campus.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : L'image d'accroche `campus.png` est une photo de 3,4 Mo servie en PNG, sans width/height ni variante WebP/AVIF, sur chaque affichage de l'accueil.
- **Autres emplacements** : `views/index.ejs:4`
- **Correction** : Remplacer `<img src="/public/img/campus.png" alt="…">` par `<img src="/public/img/campus.webp" width="1200" height="600" alt="…">` (photo recompressée à moins de 200 Ko). Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F044 · majeure · `public/js/carte.js:3`

- **Règle** : LEARNED-47 · **Référence** : OWASP A02:2025 (Security Misconfiguration)
- **Problème** : Le conteneur `#carte-fond` est déclaré dans entete.ejs mais masqué par `display:none`. Leaflet (JS et CSS) est chargé dans l'en-tête commun et `carte.js` dans le pied commun, puis la carte est initialisée sans condition. Résultat : la bibliothèque et les tuiles OSM sont téléchargées sur toutes les pages pour une carte jamais affichée, ce qui envoie aussi l'IP des visiteurs au tiers et double l'iframe OSM de la page trajet.
- **Extrait** : `L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(carte);`
- **Autres emplacements** : `public/css/style.css:22`, `public/js/carte.js:2`, `views/partials/entete.ejs:10`, `views/partials/pied.ejs:4`, `views/partials/entete.ejs:20`, `views/trajet.ejs:16`
- **Correction** : Supprimer `<div id="carte-fond">` de entete.ejs, retirer les `<link>`/`<script>` Leaflet de entete.ejs et `<script src="/public/js/carte.js">` de pied.ejs, et supprimer `L.map("carte-fond")…tileLayer(...)` de carte.js. Ne garder que le script des places, chargé uniquement dans trajet.ejs.

### F045 · majeure · `public/js/carte.js:7`

- **Règle** : LEARNED-128 · **Référence** : WCAG 2.2 — 2.2.2 Pause, arrêt, masquage ; RGAA 13.8
- **Problème** : Dans carte.js:7, un `setInterval` interroge `/api/places/` toutes les 2 s, sans fin, même quand l'onglet est masqué. Il réécrit les pastilles en continu, sans aucun moyen de mettre en pause (WCAG 2.2.2).
- **Extrait** : `setInterval(function () {`
- **Correction** : Remplacer `setInterval(maj, 2000)` par un rafraîchissement à 30 s au moins, suspendu quand `document.hidden` est vrai, avec un bouton « Mettre en pause l'actualisation » (ou une mise à jour à la demande).

### F046 · majeure · `routes/trajets.js:26`

- **Règle** : LEARNED-42 · **Référence** : OWASP A06:2025 Insecure Design / OWASP Cheat Sheet REST Security (limitation de débit)
- **Problème** : Sur `GET /`, `await coordonnees(trajet.depart)` appelle séquentiellement l'API de géocodage à clé pour chaque trajet à chaque affichage (N+1 réseau). Le champ `position` n'est jamais lu par la vue, et un visiteur anonyme peut épuiser le quota en rechargeant la page.
- **Extrait** : `trajet.position = await coordonnees(trajet.depart);`
- **Correction** : Supprimer `trajet.position = await coordonnees(trajet.depart);` et la fonction `coordonnees` inutilisée. Si la position devient nécessaire un jour, la calculer une seule fois à la création du trajet et la stocker en base.

### F047 · majeure · `views/partials/entete.ejs:8`

- **Règle** : GREEN-09 · **Référence** : RGESN 4.4
- **Problème** : La feuille complète Font Awesome `all.css` est chargée depuis un CDN tiers (cdnjs) sur chaque page pour seulement deux icônes (`fa-car`, `fa-user`), avec ses polices d'icônes associées.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css">`
- **Correction** : `<link ... font-awesome/6.5.1/css/all.css>` → remplacer les deux `<i class="fa-solid ...">` par deux SVG inline optimisés (SVGO) et supprimer le `<link>` ; vérifier dans l'onglet Réseau la disparition du domaine cdnjs et des polices.

### F048 · mineure · `db.js:8`

- **Règle** : LEARNED-38 · **Référence** : CNUMR BP 075
- **Problème** : Le schéma ne crée aucun CREATE INDEX : les clés étrangères trajets.conducteur_id, reservations.trajet_id, reservations.passager_id, commentaires.trajet_id et le filtre temporel trajets.date obligent SQLite à parcourir toute la table à chaque requête, ce qui coûte du CPU et du temps de réponse.
- **Extrait** : `conducteur_id INTEGER`
- **Correction** : Ajouter dans `db.serialize` après les CREATE TABLE : `db.run("CREATE INDEX IF NOT EXISTS idx_trajets_conducteur ON trajets(conducteur_id)")`, de même `idx_trajets_date ON trajets(date)`, `idx_reservations_trajet ON reservations(trajet_id)`, `idx_reservations_passager ON reservations(passager_id)` et `idx_commentaires_trajet ON commentaires(trajet_id)` ; vérifier avec `EXPLAIN QUERY PLAN SELECT * FROM commentaires WHERE trajet_id = ?` qui doit afficher `SEARCH ... USING INDEX`.

### F049 · mineure · `routes/trajets.js:3`

- **Règle** : GREEN-05 · **Référence** : CNUMR BP 040
- **Problème** : `moment` (lourde) n'est utilisée que pour un seul formatage de date à la ligne 27, côté serveur.
- **Extrait** : `const moment = require("moment");`
- **Correction** : `moment(trajet.date).format("dddd D MMMM [à] HH[h]mm")` → `new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short" }).format(new Date(trajet.date))` puis `npm uninstall moment` ; vérifier la taille de `node_modules`.

### F050 · mineure · `routes/trajets.js:18`

- **Règle** : LEARNED-60 · **Référence** : CNUMR BP 075
- **Problème** : Le LIKE à joker initial construit à partir de `req.query.ville` empêche l'usage d'un index et force un parcours complet de `trajets` à chaque recherche, sans LIMIT.
- **Extrait** : `"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date";`
- **Correction** : `LIKE '%" + ville + "%'` → `LIKE ? ` avec `[ville + "%"]` (recherche par préfixe, paramétrée) et `LIMIT 20` ; vérifier avec `EXPLAIN QUERY PLAN`.

### F051 · mineure · `routes/trajets.js:19`

- **Règle** : GREEN-15 · **Référence** : RGESN 4.2 / CNUMR BP 4035
- **Problème** : La route GET / renvoie et rend tous les trajets correspondants sans LIMIT ni pagination, et déclenche un géocodage pour chacun : le coût grossit avec la table.
- **Extrait** : `db.all(sql, async function (err, lignes) {`
- **Correction** : `ORDER BY t.date` → `ORDER BY t.date LIMIT 20 OFFSET ?` avec `page` en paramètre (plafonné) et liens de pagination dans la vue ; vérifier la taille de la réponse HTML dans l'onglet Réseau.

### F052 · mineure · `routes/trajets.js:23`

- **Règle** : LEARNED-45 · **Référence** : CNUMR BP 076
- **Problème** : Le filtre est appliqué en JS sur le résultat complet de la requête au lieu d'un WHERE en base, ce qui charge toutes les lignes en mémoire.
- **Extrait** : `liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });`
- **Correction** : Remplacer le filtre libre par des paramètres validés ajoutés au `WHERE` (ex. `AND t.places >= ?`) et supprimer le `.filter` ; vérifier le nombre de lignes lues.

### F053 · mineure · `routes/trajets.js:38`

- **Règle** : GREEN-21 · **Référence** : CNUMR BP 075
- **Problème** : `SELECT *` sur commentaires alors que la vue n'utilise que `auteur` et `texte`. Sans LIMIT ni index sur trajet_id, toute la table est parcourue et tous les commentaires sont rendus.
- **Extrait** : `db.all("SELECT * FROM commentaires WHERE trajet_id = ?"`
- **Correction** : `SELECT * FROM commentaires WHERE trajet_id = ?` → `SELECT auteur, texte FROM commentaires WHERE trajet_id = ? ORDER BY id DESC LIMIT 20` + `CREATE INDEX idx_comm_trajet ON commentaires(trajet_id)`. Vérification : `EXPLAIN QUERY PLAN` indique `USING INDEX`.

### F054 · mineure · `server.js:12`

- **Règle** : GREEN-16 · **Référence** : RGESN 6.2
- **Problème** : Le serveur Express n'active aucune compression (gzip/brotli) et sert statiquement tout le dossier du projet sans `maxAge`, d'où des transferts CSS/JS plus lourds et une absence de cache long.
- **Extrait** : `app.use(express.static(__dirname));`
- **Correction** : `app.use(express.static(__dirname));` → `app.use(compression()); app.use(express.static(__dirname + '/public', { maxAge: '7d' }));` (après `npm i compression`) ; vérifier avec `curl -sI -H 'Accept-Encoding: br, gzip' http://localhost:8080/css/style.css`.

### F055 · mineure · `server.js:15`

- **Règle** : LEARNED-91 · **Référence** : CNUMR BP 092
- **Problème** : La configuration de session `resave: true` réécrit la session à chaque requête, ce qui génère des écritures inutiles.
- **Extrait** : `resave: true,`
- **Correction** : `resave: true, saveUninitialized: true` → `resave: false, saveUninitialized: false` ; vérifier qu'aucun cookie de session n'est émis pour un visiteur anonyme (onglet Réseau, en-tête Set-Cookie).

### F056 · mineure · `views/index.ejs:25`

- **Règle** : GREEN-03 · **Référence** : RGESN 6.4 / CNUMR BP 037
- **Problème** : Chaque avatar de la boucle `trajets.forEach` est un PNG chargé immédiatement, sans width/height, loading="lazy" ni srcset, alors qu'il est affiché en petite taille : tous les avatars de la liste sont téléchargés dès l'ouverture de la page, même ceux hors écran.
- **Extrait** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">`
- **Correction** : `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">` → `<img src="/public/img/avatars/<%= t.avatar %>" class="avatar" width="64" height="64" loading="lazy" decoding="async" alt="">` avec des avatars redimensionnés (~128 px) en WebP ; vérifier les requêtes initiales dans l'onglet Réseau.

### F057 · mineure · `views/partials/entete.ejs:7`

- **Règle** : GREEN-09 · **Référence** : CNUMR BP 019
- **Problème** : Les ressources sont servies depuis deux CDN tiers (unpkg.com et cdnjs.cloudflare.com), ce qui ajoute des résolutions DNS et connexions TLS à chaque page.
- **Extrait** : `<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">`
- **Correction** : `https://unpkg.com/leaflet@1.9.4/dist/leaflet.css` → copier la ressource dans `public/` et la servir en local (`/public/css/leaflet.css`), seulement sur la page carte ; vérifier le nombre de domaines tiers dans l'onglet Réseau.

### F058 · mineure · `views/trajet.ejs:16`

- **Règle** : GREEN-03 · **Référence** : RGESN 6.4
- **Problème** : L'iframe OpenStreetMap, placée sous la ligne de flottaison (après les places et le bouton Réserver), est chargée immédiatement avec ses tuiles et son JS tiers, même si l'utilisateur ne défile jamais jusqu'à elle.
- **Extrait** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=-1.66,48.10,-1.62,48.13" width="100%" height="300"></iframe>`
- **Correction** : `<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=…" width="100%" height="300">` → `<iframe src="…" width="100%" height="300" loading="lazy" title="Carte du trajet"></iframe>` (ou un simple lien vers la carte, ou chargement au clic). Vérifier dans l'onglet Réseau qu'aucune requête openstreetmap.org n'part avant le défilement jusqu'à la carte.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:10` (GREEN-05) : axios 0.27.2 est une dépendance côté serveur. Le fichier package.json seul ne montre aucun import ni usage réel. Le remplacer par fetch ou le retirer (GREEN-06) ne peut se décider qu'en lisant les routes, ce que l'audit de ce fichier ne permet pas. Je ne fais donc aucune supposition.
- `package.json:15` (GREEN-05) : moment 2.29.3 est une dépendance côté serveur, pas une bibliothèque envoyée au navigateur. Son usage réel (import, nombre d'appels) n'est pas visible dans package.json. Le constat relève d'une vérification croisée avec les fichiers JS et EJS (depcheck), pas de ce fichier.
- `routes/trajets.js:38` (select-star) : SELECT * sur commentaires filtré par trajet_id : la vue trajet lit a priori la plupart des colonnes (auteur, texte), gain non démontré dans ce fichier.
- `views/index.ejs:4` (img-no-lazy) : Image d'accroche en haut de page (LCP) : le lazy-loading y serait contre-productif ; seul le format et l'absence de dimensions sont signalés.
- `views/trajet.ejs:4` (GREEN-03) : L'avatar est en haut de page (au-dessus de la ligne de flottaison, probablement le LCP) : le lazy-loading serait contre-productif. Son poids n'est pas à signaler, un scanner s'en charge.
- `views/partials/entete.ejs:14` (img-no-lazy) : Logo SVG de 276 octets dans l'en-tête, au-dessus de la ligne de flottaison, avec width/height déjà présents : lazy-loading inutile.

</details>

## Méthode

- Inventaire : 20 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 23 pistes soumises aux appels LLM, qui les confirment ou les écartent (11 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 17 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 8.45 $, durée : 255 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 9 faux positifs retirés, 0 constats changés d'axe, 10 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>9 constats retirés par la relecture</summary>

- `views/index.ejs:1` (A11Y-04) La langue du site n'est pas déclarée (profil : `lang` non déclaré) sur la page rendue via le partiel d'en-tête : les lecteurs d'écran peuvent prononcer le français avec une mauvaise voix. — **raison** : Doublon de `views/partials/entete.ejs:2` : index.ejs:1 ne fait qu'inclure le partiel. Le `<html>` sans `lang` se trouve dans partials/entete.ejs:2, déjà signalé, et la correction se fait à un seul endroit.
- `views/index.ejs:27` (A11Y-06) Les titres de trajets sont en `<h3>` directement sous le `<h1>` sans `<h2>` de section « Trajets », la hiérarchie est incohérente. — **raison** : Les `<h3>` des trajets sont placés après le `<h1>` et avant le `<h2>` « Se connecter ». Ce n'est qu'un saut de niveau, pas une sous-section rangée sous la mauvaise section. Selon le glossaire RGAA, un saut h1 → h3 n'invalide pas le critère 9.1.
- `views/index.ejs:29` (A11Y-11) Les liens « Voir » répétés pour chaque trajet sont identiques hors contexte ; le titre du `<li>` aide mais le lien reste peu explicite dans la liste des liens. — **raison** : Chaque lien « Voir » se trouve dans le même `<li>` que le `<h3>` « départ → arrivée ». Ce contexte suffit pour WCAG 2.4.4 et le test RGAA 6.1.1, donc aucun critère A/AA n'est en échec.
- `views/partials/entete.ejs:20` (LEARNED-03) Le conteneur vide `#carte-fond` est rempli par Leaflet (public/js/carte.js) sans nom accessible ni alternative textuelle : la carte interactive est annoncée sans intitulé et son contenu n'est pas disponible en texte. — **raison** : `.carte-fond` porte `display: none` (style.css:21-22). Le conteneur Leaflet n'est ni affiché ni exposé aux technologies d'assistance, donc il n'a pas d'impact a11y.
- `db.js:10` (LEARNED-23) La table `reservations` n'a aucune contrainte d'unicité sur (`trajet_id`, `passager_id`) : la base n'empêche pas un même passager de réserver plusieurs fois le même trajet et d'épuiser à lui seul les places disponibles. — **raison** : Aucune route de réservation n'existe côté serveur : `routes/trajets.js` et `routes/compte.js` ne contiennent aucun `INSERT INTO reservations`, et `/api/reserver/:id` appelé par `public/js/carte.js` n'est défini nulle part (404). L'épuisement des places par un seul compte n'est donc pas atteignable ; constat spéculatif tiré du seul schéma.
- `public/js/carte.js:18` (SEC-24) `reserver(id)` envoie le POST de réservation sans aucun jeton CSRF (ni en-tête ni corps), donc le serveur ne peut pas en vérifier un : si la route s'appuie sur le cookie express-session, une page tierce peut faire réserver une place à un utilisateur connecté. Classé mineure ici car le contrôle côté serveur (jeton, `Origin`, `SameSite`) se trouve dans `routes/trajets.js` et `server.js`, à confirmer. — **raison** : La route `POST /api/reserver/:id` n'existe pas dans le serveur (seules `/`, `/trajet/:id`, `/trajet/:id/commentaire`, `/api/places/:id` et les trois routes `/compte` sont montées) : la requête renvoie 404 et aucune action ne peut être forcée par CSRF. Le CSRF réel, sur `/compte/:id/profil`, est déjà couvert par `routes/compte.js:27`.
- `db.js:7` (LEARNED-76) La table `membres` stocke le jeton de réinitialisation dans `jeton_reinit` sans aucune colonne d'expiration : un jeton émis reste valable indéfiniment, et quiconque le récupère plus tard (fuite de la base `covoit.db`, e-mail compromis) peut prendre le contrôle du compte. — **raison** : Doublon de `routes/compte.js:22` (même cause racine : jeton de réinitialisation sans expiration, signalé à la ligne où il est généré). L'impact annoncé est aussi faux : aucune route ne consomme `jeton_reinit`, donc récupérer ce jeton ne permet pas de prendre le contrôle d'un compte.
- `views/index.ejs:12` (LEARNED-131) Le champ `filtre` envoie au serveur un fragment d'expression (`trajet.prix <= 3`, et `trajet.places >= 2` ligne 13) : expression fournie par le client, sink à confirmer dans la route `/`, car le visiteur peut remplacer cette valeur par n'importe quelle expression dans l'URL. — **raison** : Doublon de `routes/trajets.js:23` : le sink est confirmé (`eval(req.query.filtre)` dans `routes/trajets.js:23`) et déjà classé critique. Ce constat « sink à confirmer » depuis la vue n'apporte aucune faille distincte.
- `views/index.ejs:28` (SEC-28) La page d'accueil affiche le prénom et le numéro de téléphone (`t.telephone`) de chaque conducteur dans la liste `trajets` sans aucune condition de session : le formulaire de connexion est sur la même page, donc tout visiteur anonyme ou robot peut aspirer les numéros de tous les membres. — **raison** : Doublon de `routes/trajets.js:17` : même cause racine (la route publique `GET /` sélectionne `m.telephone` et la vue l'affiche sans session). Une seule fuite, à signaler une fois sur la route, la vue étant citée dans la description.

</details>
