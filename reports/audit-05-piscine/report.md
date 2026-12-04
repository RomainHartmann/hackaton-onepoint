# Rapport d'audit : `audit-05-piscine`

> **Note globale : B** (84/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 78/100 | 0 | 4 | 2 | 6 |
| Sécurité | 79/100 | 0 | 3 | 6 | 9 |
| Green IT | 96/100 | 0 | 0 | 4 | 4 |
| **Total** | **84/100** | 0 | 7 | 12 | **19** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/app.js:42` : Le front redirige vers connexion.html, mais ce fichier n'existe pas dans public/ (seuls index.html et mentions.html sont présents) et aucune route serveur ne le sert. L'utilisateur non connecté qui veut réserver un créneau arrive sur une 404 : impossible de se connecter, donc impossible de réserver (POST /api/creneaux/:id/reservation exige authentifier).
  - Extrait : `window.location.href = "connexion.html?retour="`
  - Correction : Créer public/connexion.html avec un formulaire qui envoie POST /api/auth/connexion puis redirige vers le paramètre `retour`, ou rediriger vers une page de connexion existante.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : CSS, HTML, JavaScript · Express · SQLite
- **Protections déjà en place** : bcrypt, express-rate-limit, helmet, jsonwebtoken
- **Conventions déclarées** : `.env.example`, `.gitignore`
- **Langue du site** : fr ; README : pédagogique / démo, ne pas déployer
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Nodejs Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [OWASP Cheat Sheet NPM Security](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [OWASP Cheat Sheet Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [OWASP Cheat Sheet SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | majeure | `public/css/style.css:20` | L'indicateur de focus `:focus-visible` est orange #f2a900 sur le fond blanc de la page (environ 2:1, sous les 3:1 requis) : les utilisateurs au clavier distinguent mal l'élément focalisé sur les zones à fond blanc (liens, boutons .creneau, lien d'évitement). |
| 2 | F002 | Accessibilité | majeure | `public/index.html:68` | Image sans attribut `alt`. |
| 3 | F003 | Accessibilité | majeure | `public/js/app.js:23` | Le bouton « Réserver » est créé dans #liste-creneaux. Son gestionnaire `reserver()` rappelle `chargerCreneaux()`, qui vide la liste (`innerHTML = ""`) puis la reconstruit. Le bouton qui avait le focus est détruit et aucun `focus()` ne replace le focus : il retombe sur `<body>` et l'utilisateur au clavier ou au lecteur d'écran doit repartir du haut de la page. Le tri via le `<select>` reconstruit la liste de la même façon. Critère en échec : WCAG 2.4.3 (Parcours du focus), RGAA 12.8. |
| 4 | F004 | Accessibilité | majeure | `public/js/app.js:58` | Toutes les 60 s, `chargerAffluence` réécrit le texte de #texte-affluence (zone en aria-live) et la jauge `<progress>`, sans fin et sans aucun contrôle pour mettre en pause ou arrêter la mise à jour. Le lecteur d'écran annonce donc l'affluence chaque minute, même pendant une réservation. Critère en échec : WCAG 2.2.2 (Mettre en pause, arrêter, masquer), RGAA 13.8. |
| 5 | F007 | Sécurité | majeure | `package.json:18` | 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé. |
| 6 | F008 | Sécurité | majeure | `src/routes/creneaux.js:30` | La transaction `reserver` décrémente `places_restantes` et insère une réservation sans vérifier que `nageurId` n'a pas déjà réservé ce créneau, et la route `POST /:id/reservation` n'a ni quota ni limitation de débit dans ce fichier : un seul compte authentifié peut répéter l'appel et vider toutes les places de tous les créneaux, ce qui bloque la réservation pour les autres nageurs. |
| 7 | F009 | Sécurité | majeure | `src/server.js:39` | Le serveur n'écoute que sur 127.0.0.1 (donc joignable seulement via un proxy inverse) et `app` ne configure jamais `trust proxy` : le limiteur express-rate-limit du projet voit l'IP du proxy pour tous les clients, si bien qu'un seul visiteur qui épuise le quota bloque la connexion pour tous les usagers. |

## Accessibilité

### F001 · majeure · `public/css/style.css:20`

- **Règle** : LEARNED-25 · **Référence** : WCAG 1.4.11 / 2.4.7 / RGAA 10.7
- **Problème** : L'indicateur de focus `:focus-visible` est orange #f2a900 sur le fond blanc de la page (environ 2:1, sous les 3:1 requis) : les utilisateurs au clavier distinguent mal l'élément focalisé sur les zones à fond blanc (liens, boutons .creneau, lien d'évitement).
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : `outline: 3px solid #f2a900;` → `outline: 3px solid #0b4f7c;` (bleu --bleu, environ 8,5:1 sur blanc) avec un `box-shadow: 0 0 0 5px #fff` ou un liseré clair pour rester visible sur le bandeau `.entete` bleu (ex. `.entete :focus-visible { outline-color: #fff; }`) ; vérifier à la touche Tab que chaque élément focusable a un indicateur à 3:1 minimum contre son fond.

### F002 · majeure · `public/index.html:68`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative). Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F003 · majeure · `public/js/app.js:23`

- **Règle** : LEARNED-34 · **Référence** : WCAG 2.2 — 2.4.3 Focus Order ; RGAA 4.1 critère 12.8
- **Problème** : Le bouton « Réserver » est créé dans #liste-creneaux. Son gestionnaire `reserver()` rappelle `chargerCreneaux()`, qui vide la liste (`innerHTML = ""`) puis la reconstruit. Le bouton qui avait le focus est détruit et aucun `focus()` ne replace le focus : il retombe sur `<body>` et l'utilisateur au clavier ou au lecteur d'écran doit repartir du haut de la page. Le tri via le `<select>` reconstruit la liste de la même façon. Critère en échec : WCAG 2.4.3 (Parcours du focus), RGAA 12.8.
- **Extrait** : `liste.innerHTML = "";`
- **Correction** : Après reconstruction, remettre le focus explicitement : `chargerCreneaux();` → `await chargerCreneaux(); (liste.querySelector('button') || document.getElementById('msg-creneau')).focus();` (ou mémoriser l'id du créneau et refocaliser son bouton). Vérifier : réserver au clavier (Tab puis Entrée), puis vérifier que `document.activeElement` n'est pas `body`.

### F004 · majeure · `public/js/app.js:58`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2 — 2.2.2 Pause, Stop, Hide ; RGAA 4.1 critère 13.8
- **Problème** : Toutes les 60 s, `chargerAffluence` réécrit le texte de #texte-affluence (zone en aria-live) et la jauge `<progress>`, sans fin et sans aucun contrôle pour mettre en pause ou arrêter la mise à jour. Le lecteur d'écran annonce donc l'affluence chaque minute, même pendant une réservation. Critère en échec : WCAG 2.2.2 (Mettre en pause, arrêter, masquer), RGAA 13.8.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Ajouter un contrôle natif : `setInterval(chargerAffluence, 60000)` → `let t = setInterval(chargerAffluence, 60000);` + `<button type="button" id="pause-affluence">Suspendre la mise à jour</button>` dont le clic appelle `clearInterval(t)` (ou relance la mise à jour), avec un libellé qui bascule. Vérifier : test RGAA 13.8.1, le texte ne change plus après la pause.

### F005 · mineure · `public/css/style.css:62`

- **Règle** : LEARNED-116 · **Référence** : WCAG 2.2 — 1.4.10 Reflow ; RGAA 4.1 critère 10.11
- **Problème** : La liste de navigation de l'en-tête reste en `display:flex` sur une seule ligne, sans `flex-wrap` et sans aucune media query. Ses quatre libellés (« Horaires », « Affluence », « Réserver un créneau », « Accès ») plus les trois gaps de 1rem dépassent largement 288 px (320 px moins le padding). À 320 px de large, ou au zoom 400 %, la navigation déborde et oblige à défiler horizontalement. Critère en échec : WCAG 1.4.10 (Redistribution), RGAA 10.11.
- **Extrait** : `display: flex;`
- **Correction** : Permettre le retour à la ligne : `.entete ul { display: flex; gap: 1rem; }` → `.entete ul { display: flex; flex-wrap: wrap; gap: 1rem; }`. Vérifier : test RGAA 10.11.1 avec une fenêtre de 320 px CSS de large, sans barre de défilement horizontale.

### F006 · mineure · `public/js/app.js:50`

- **Règle** : LEARNED-84 · **Référence** : WCAG 2.2 — 4.1.3 Status Messages ; RGAA 4.1 critère 7.5
- **Problème** : Le résultat de la réservation (« Créneau réservé. » ou « Ce créneau n'est plus disponible. ») est écrit dans le paragraphe d'affluence d'une autre section, loin du bouton déclencheur. En plus, `chargerAffluence` écrase ce texte à la mise à jour suivante. Le message d'erreur n'est pas présenté comme une alerte et perd son contexte. Critères en échec : WCAG 4.1.3 (Messages d'état) et 3.3.1, RGAA 7.5.
- **Extrait** : `document.getElementById("texte-affluence").textContent =`
- **Correction** : Ajouter une zone dédiée dans la section #creneaux : `<p id="msg-creneau" role="status"></p>` présente dès le chargement, puis `document.getElementById("texte-affluence").textContent = …` → `document.getElementById("msg-creneau").textContent = …`. Pour l'échec, utiliser une zone `role="alert"`. Vérifier : tests RGAA 7.5.1 à 7.5.3 avec un lecteur d'écran.


## Sécurité

### F007 · majeure · `package.json:18`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"compression": "1.7.5",`
- **Autres emplacements** : `package.json:19`
- **Correction** : Mettre à jour : compression@1.8.2, express@4.22.3. Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

### F008 · majeure · `src/routes/creneaux.js:30`

- **Règle** : LEARNED-23 · **Référence** : OWASP A06:2025 / OWASP Cheat Sheet REST Security
- **Problème** : La transaction `reserver` décrémente `places_restantes` et insère une réservation sans vérifier que `nageurId` n'a pas déjà réservé ce créneau, et la route `POST /:id/reservation` n'a ni quota ni limitation de débit dans ce fichier : un seul compte authentifié peut répéter l'appel et vider toutes les places de tous les créneaux, ce qui bloque la réservation pour les autres nageurs.
- **Extrait** : `db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);`
- **Correction** : Dans `reserver`, refuser le doublon avant l'UPDATE : `if (db.prepare("SELECT 1 FROM reservations WHERE creneau_id = ? AND nageur_id = ?").get(creneauId, nageurId)) return false;`, ajouter `UNIQUE (creneau_id, nageur_id)` sur la table `reservations`, et un limiteur sur la route : `router.post("/:id/reservation", authentifier, handler)` → `router.post("/:id/reservation", authentifier, limiteReservation, handler)` avec `rateLimit({ windowMs: 60 * 1000, limit: 5 })`. Vérifier : un second POST du même compte sur le même créneau renvoie 409 et `places_restantes` ne baisse qu'une fois.

### F009 · majeure · `src/server.js:39`

- **Règle** : LEARNED-107 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Nodejs Security
- **Problème** : Le serveur n'écoute que sur 127.0.0.1 (donc joignable seulement via un proxy inverse) et `app` ne configure jamais `trust proxy` : le limiteur express-rate-limit du projet voit l'IP du proxy pour tous les clients, si bien qu'un seul visiteur qui épuise le quota bloque la connexion pour tous les usagers.
- **Extrait** : `app.listen(port, "127.0.0.1", function () {`
- **Correction** : Ajouter après `const app = express();` : `app.set("trust proxy", 1);` (1 = un seul proxy de confiance, jamais `true`). Vérifier : derrière le proxy, `req.ip` renvoie l'IP du client transmise par `X-Forwarded-For`, et un 429 obtenu depuis une IP ne bloque pas une autre IP.

### F010 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`. Méthode de référence : Vulnerable Dependency Management CS : commiter le lockfile (`package-lock.json`), installer en CI avec `npm ci`, remplacer `*` ou `latest` par une version bornée (`^4.21.2`) ; Python : versions `==` générées par `pip-compile`. Vérifier : `npm ci` réussit sur un clone propre et reproduit le même arbre.

### F011 · mineure · `scripts/initialiser.js:13`

- **Règle** : SEC-01 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Secrets Management
- **Problème** : Le script de seed crée systématiquement le compte `demo@tilleuls.example` avec un hash bcrypt en dur dont le mot de passe est publié en clair dans le commentaire de la ligne 1 : toute instance initialisée avec `node scripts/initialiser.js` a un compte valide connu de quiconque lit le dépôt, ce qui permet de se connecter et de réserver des créneaux à sa place.
- **Extrait** : `.run("demo@tilleuls.example",`
- **Correction** : Lire le mot de passe de démo dans l'environnement et ne créer le compte que s'il est fourni : `.run("demo@tilleuls.example", "$2b$12$…")` → `if (process.env.DEMO_PASSWORD) db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)").run("demo@tilleuls.example", require("bcrypt").hashSync(process.env.DEMO_PASSWORD, 12))`, retirer le mot de passe du commentaire ligne 1 et ajouter `DEMO_PASSWORD=` sans valeur dans `.env.example`. Vérifier : sans `DEMO_PASSWORD`, `SELECT count(*) FROM nageurs` renvoie 0 après le script, la connexion avec l'ancien mot de passe renvoie 401 et `gitleaks dir .` ne remonte rien.

### F012 · mineure · `src/routes/auth.js:18`

- **Règle** : LEARNED-37 · **Référence** : OWASP A07:2025
- **Problème** : Dans `POST /connexion`, le court-circuit `nageur && bcrypt.compare(...)` saute le calcul bcrypt quand l'e-mail est inconnu : la réponse 401 arrive nettement plus vite, ce qui permet d'énumérer les comptes des nageurs par le temps de réponse (dans la limite de 10 essais par 15 min et par IP).
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Comparer toujours contre un hash : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));` → `const HASH_FACTICE = bcrypt.hashSync("factice", 12);` (hors du handler, même coût que les vrais hashs) puis `const ok = await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE); const valide = Boolean(nageur) && ok;`. Vérifier : le temps de réponse du 401 est équivalent pour un e-mail existant et un e-mail inconnu.

### F013 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24 · **Référence** : OWASP A07:2025
- **Problème** : Le jeton signé par `jwt.sign` dans `/connexion` est valable 30 jours et ce fichier n'offre ni route de déconnexion, ni révocation, ni jeton de rafraîchissement : un jeton volé donne accès au compte du nageur pendant un mois, sans autre recours que de changer `JWT_SECRET`.
- **Extrait** : `expiresIn: "30d"`
- **Correction** : Raccourcir la durée : `{ algorithm: "HS256", expiresIn: "30d" }` → `{ algorithm: "HS256", expiresIn: "15m" }` (ou 24 h au plus), et si une session longue est nécessaire, ajouter un jeton de rafraîchissement révocable stocké haché en base. Vérifier : décoder le jeton renvoyé et contrôler que `exp - iat` vaut 900, puis qu'un jeton expiré est rejeté en 401.

### F014 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08 · **Référence** : OWASP A05:2025 / OWASP Cheat Sheet Input Validation
- **Problème** : La liste blanche `TRI` est un objet littéral lu avec `req.query.tri` sans contrôle de propriété propre : `GET /?tri=constructor` (ou `toString`, `__proto__`) renvoie une fonction ou un objet hérité du prototype, interpolé dans `ORDER BY ${colonne}`, ce qui donne une erreur de syntaxe SQL et une réponse 500 déclenchable par un visiteur anonyme (pas d'injection : le texte injecté n'est pas maîtrisé par l'attaquant) ; `req.query.page` n'a pas non plus de borne haute, donc une très grande valeur peut faire échouer `OFFSET` de la même façon.
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : `const colonne = TRI[req.query.tri] || "debut"` → `const colonne = Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` (ou `const TRI = new Map(...)` avec `TRI.get(req.query.tri) ?? "debut"`), et borner la page : `const page = Math.min(1000, Math.max(0, parseInt(req.query.page, 10) || 0))`. Vérifier : `GET /?tri=constructor` et `GET /?page=99999999999999999999` répondent 200 (ou 400), plus jamais 500.

### F015 · mineure · `src/server.js:9`

- **Règle** : LEARNED-85 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Secrets Management
- **Problème** : Le contrôle de démarrage ne vérifie que la présence de `JWT_SECRET` : une valeur courte ou le texte d'exemple recopié de `.env.example` est acceptée, ce qui permettrait de forger des jetons JWT valides avec un secret devinable ou public.
- **Extrait** : `if (!process.env.JWT_SECRET) {`
- **Correction** : `if (!process.env.JWT_SECRET) {` → `if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32 || process.env.JWT_SECRET === VALEUR_EXEMPLE) {`, `VALEUR_EXEMPLE` étant le texte d'exemple de `.env.example` (ou laisser la variable vide dans ce fichier). Vérifier : `JWT_SECRET=court npm start` s'arrête avec le code 1, et un secret généré par `openssl rand -hex 32` démarre.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/js/app.js:23` (SEC-06) : `liste.innerHTML = ""` vide la liste avec une chaîne littérale constante : aucune donnée de l'API ou de l'URL n'y est injectée. Les données des créneaux sont ensuite insérées via `textContent`, `setAttribute("aria-label", …)` et `createElement`, donc sans sink XSS.
- `src/routes/creneaux.js:13` (sql-concat) : Pas d'injection SQL : `${colonne}` vient de la liste blanche `TRI` (noms de colonnes fixes) et jamais directement de `req.query.tri` ; `LIMIT` et `OFFSET` passent par des placeholders `?`. Le seul défaut (clés héritées du prototype comme `constructor` qui provoquent un 500) est signalé ligne 10 sous SEC-08.

</details>

## Green IT

### F016 · mineure · `public/js/app.js:58`

- **Règle** : GREEN-25 · **Référence** : RGESN 6.5 / CNUMR BP 4022
- **Problème** : Le `setInterval` qui appelle `chargerAffluence` interroge `/api/creneaux/affluence` chaque minute même quand l'onglet est masqué, ce qui génère des requêtes réseau et du travail serveur sans aucun utilisateur devant l'écran.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : `setInterval(chargerAffluence, 60 * 1000);` → `let id = setInterval(chargerAffluence, 60000); document.addEventListener('visibilitychange', () => { clearInterval(id); if (!document.hidden) { chargerAffluence(); id = setInterval(chargerAffluence, 60000); } });` ; vérifier dans l'onglet Réseau qu'aucune requête `/affluence` ne part onglet en arrière-plan.

### F017 · mineure · `scripts/initialiser.js:7`

- **Règle** : LEARNED-38 · **Référence** : CNUMR BP 075
- **Problème** : Les colonnes `creneau_id` et `nageur_id` de `reservations` (clés étrangères) et `debut` de `creneaux` (filtre/tri temporel) n'ont aucun `CREATE INDEX` : chaque recherche de réservations ou de créneaux par date parcourt toute la table, ce qui coûte du CPU et des lectures disque inutiles.
- **Extrait** : `CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, creneau_id INTEGER, nageur_id INTEGER);`
- **Correction** : Ajouter après les CREATE TABLE dans le `db.exec` : `CREATE INDEX IF NOT EXISTS idx_reservations_creneau ON reservations(creneau_id); CREATE INDEX IF NOT EXISTS idx_reservations_nageur ON reservations(nageur_id); CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux(debut);` puis vérifier avec `EXPLAIN QUERY PLAN SELECT * FROM reservations WHERE nageur_id = ?` (doit afficher `SEARCH ... USING INDEX` et non `SCAN`).

### F018 · mineure · `src/routes/creneaux.js:13`

- **Règle** : LEARNED-86 · **Référence** : CNUMR BP 075
- **Problème** : La route GET /api/creneaux sélectionne et sérialise la colonne `fin` pour chaque créneau, mais le seul client (public/js/app.js, chargerCreneaux) ne lit que c.id, c.debut, c.bassin et c.places_restantes. `fin` est lue en base puis envoyée sur le réseau à chaque chargement et à chaque changement de tri pour rien.
- **Extrait** : `SELECT id, bassin, debut, fin, places_restantes FROM creneaux`
- **Correction** : `SELECT id, bassin, debut, fin, places_restantes FROM creneaux` → `SELECT id, bassin, debut, places_restantes FROM creneaux`. Vérification : la réponse JSON de /api/creneaux ne contient plus `fin` (onglet Réseau) et sa taille baisse.

### F019 · mineure · `src/routes/creneaux.js:21`

- **Règle** : LEARNED-39 · **Référence** : CNUMR BP 064
- **Problème** : Le handler GET /affluence (route interrogée régulièrement pour l'affluence en temps réel) recompile la même requête SQL constante à chaque appel via db.prepare ; de même, `reserver` (lignes 27 et 30) re-prépare ses deux requêtes constantes à chaque réservation, d'où du CPU gaspillé inutilement.
- **Extrait** : `db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get()`
- **Correction** : Préparer une fois au niveau du module : `const lireAffluence = db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1")` puis `lireAffluence.get()` dans le handler (idem `majPlaces` et `insererReservation` hors de `db.transaction`) ; vérifier en mesurant le temps de réponse de /api/creneaux/affluence avant/après.

<details><summary>5 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/index.html:14` (GREEN-03) : Le logo est dans l'en-tête, donc au-dessus de la ligne de flottaison : pas de lazy-loading. C'est un SVG de 283 octets avec width/height déjà renseignés.
- `public/index.html:43` (GREEN-03) : vague.svg est un SVG décoratif de 198 octets. Un lazy-loading n'aurait aucun impact mesurable (LEARNED-127).
- `public/index.html:68` (GREEN-03) : plan.svg est un SVG de 551 octets avec width/height. Ce n'est pas une image matricielle de plus de 50 Ko (LEARNED-127). L'absence d'alt relève de l'accessibilité, pas du Green IT.
- `public/index.html:53` (LEARNED-56) : Le formulaire n'a ni champ texte ni bouton d'envoi, donc aucune soumission implicite ne recharge la page. Rien ne prouve non plus que le résultat soit calculé à partir de paramètres d'URL.
- `public/index.html:8` (LEARNED-07) : Le script local js/app.js est chargé avec defer et pilote la page (affluence, créneaux, tri). Ce n'est pas du code mort.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 4 pistes soumises aux appels LLM, qui les confirment ou les écartent (7 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 0 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 7.37 $, durée : 129 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 0 faux positifs retirés, 0 constats changés d'axe, 5 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.
