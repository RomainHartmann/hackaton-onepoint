# Rapport d'audit : `audit-05-piscine`

> **Note globale : A** (86/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 83/100 | 0 | 3 | 2 | 5 |
| Sécurité | 79/100 | 0 | 3 | 6 | 9 |
| Green IT | 96/100 | 0 | 0 | 4 | 4 |
| **Total** | **86/100** | 0 | 6 | 12 | **18** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/app.js:42` : Le code redirige vers connexion.html, mais public/connexion.html n'existe pas dans le dépôt et aucune route serveur ne la sert (le static ne sert que public/). Un visiteur non connecté qui veut réserver un créneau arrive sur une 404. Comme POST /api/creneaux/:id/reservation exige une authentification, la réservation est impossible, et la route POST /api/auth/connexion n'est appelée par aucune page.
  - Extrait : `window.location.href = "connexion.html?retour="`
  - Correction : Créer public/connexion.html (formulaire envoyant un POST vers /api/auth/connexion, puis redirection vers le paramètre `retour`). Sinon, faire pointer la redirection vers une page de connexion existante.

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
| 1 | F001 | Accessibilité | majeure | `public/index.html:68` | Image sans attribut `alt`. |
| 2 | F002 | Accessibilité | majeure | `public/js/app.js:52` | Le clic sur un bouton « Réserver » appelle reserver(), qui relance chargerCreneaux(). Cette fonction vide la liste (liste.innerHTML = "") puis la reconstruit, ce qui supprime le bouton focalisé. Aucun focus() ne replace le focus ensuite. L'utilisateur clavier ou lecteur d'écran se retrouve en haut du document et perd sa position à chaque réservation (WCAG 2.4.3 Parcours du focus). |
| 3 | F003 | Accessibilité | majeure | `public/js/app.js:58` | Dans public/js/app.js:58, le `setInterval(chargerAffluence, 60 * 1000)` relance la mise à jour de l'affluence sans fin et sans aucun contrôle. Le texte et la jauge, placés dans une zone aria-live, sont réécrits et réannoncés chaque minute sans possibilité de pause (WCAG 2.2.2). Le message de réservation est aussi écrasé, et les requêtes continuent quand l'onglet est masqué. |
| 4 | F006 | Sécurité | majeure | `package.json:18` | 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé. |
| 5 | F007 | Sécurité | majeure | `src/routes/creneaux.js:34` | La route de réservation ne vérifie ni unicité (creneau_id, nageur_id) ni quota, et aucun rate limiter n'y est appliqué : un seul compte authentifié peut rejouer le POST jusqu'à ramener `places_restantes` à 0 sur tous les créneaux via `reserver`. |
| 6 | F008 | Sécurité | majeure | `src/server.js:39` | Le serveur n'écoute que sur 127.0.0.1 (donc derrière un reverse proxy) sans aucun `app.set("trust proxy", …)`, alors que le projet utilise express-rate-limit : `req.ip` vaut l'IP du proxy pour tous les clients, et un seul visiteur qui épuise le quota bloque les routes limitées (connexion) pour tout le monde. |

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F002 · majeure · `public/js/app.js:52`

- **Règle** : LEARNED-34 · **Référence** : WCAG 2.2 – 2.4.3 Focus Order ; RGAA 4.1 critère 12.8
- **Problème** : Le clic sur un bouton « Réserver » appelle reserver(), qui relance chargerCreneaux(). Cette fonction vide la liste (liste.innerHTML = "") puis la reconstruit, ce qui supprime le bouton focalisé. Aucun focus() ne replace le focus ensuite. L'utilisateur clavier ou lecteur d'écran se retrouve en haut du document et perd sa position à chaque réservation (WCAG 2.4.3 Parcours du focus).
- **Extrait** : `  chargerCreneaux();`
- **Correction** : Mémoriser l'id du créneau activé. Après le re-rendu, appeler focus() sur le bouton équivalent, ou sur un message de confirmation placé près de la liste avec tabindex="-1".

### F003 · majeure · `public/js/app.js:58`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2 – 2.2.2 Pause, Stop, Hide ; RGAA 4.1 critère 13.8
- **Problème** : Dans public/js/app.js:58, le `setInterval(chargerAffluence, 60 * 1000)` relance la mise à jour de l'affluence sans fin et sans aucun contrôle. Le texte et la jauge, placés dans une zone aria-live, sont réécrits et réannoncés chaque minute sans possibilité de pause (WCAG 2.2.2). Le message de réservation est aussi écrasé, et les requêtes continuent quand l'onglet est masqué.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Ajouter un bouton « Mettre en pause / Reprendre l'actualisation » qui appelle clearInterval puis relance l'intervalle. Suspendre aussi le polling sur `visibilitychange` quand `document.hidden` est vrai. Ne déclencher l'annonce aria-live que si la valeur change vraiment.

### F004 · mineure · `public/css/style.css:20`

- **Règle** : LEARNED-25 · **Référence** : WCAG 1.4.11 / RGAA 10.7
- **Problème** : L'outline de `:focus-visible` (#f2a900) a un contraste d'environ 2:1 contre le fond de page blanc (var(--fond)), sous le seuil de 3:1 requis pour l'indicateur de focus.
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Utiliser pour l'outline de `:focus-visible` une couleur d'au moins 3:1 contre #ffffff (par exemple var(--bleu) ou #8a5d00), ou ajouter un second anneau contrasté.

### F005 · mineure · `public/js/app.js:50`

- **Règle** : LEARNED-84 · **Référence** : WCAG 2.2 – 4.1.3 Status Messages ; RGAA 4.1 critère 7.5
- **Problème** : Le résultat de la réservation (« Créneau réservé. » ou « Ce créneau n'est plus disponible. ») est écrit dans le paragraphe d'affluence d'une autre section, pas près du contrôle déclencheur. Le message est donc hors contexte visuellement. Il remplace l'information d'affluence et sera écrasé par le prochain rafraîchissement automatique. L'utilisateur qui réserve depuis la liste ne voit pas le retour de son action (WCAG 4.1.3 / 3.3.1).
- **Extrait** : `document.getElementById("texte-affluence").textContent =`
- **Correction** : Ajouter dans la section #creneaux un <p role="status"> dédié au résultat de la réservation et y écrire le message.


## Sécurité

### F006 · majeure · `package.json:18`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"compression": "1.7.5",`
- **Autres emplacements** : `package.json:19`
- **Correction** : Mettre à jour : compression@1.8.2, express@4.22.3.

### F007 · majeure · `src/routes/creneaux.js:34`

- **Règle** : LEARNED-23 · **Référence** : OWASP A06:2025 Insecure Design / OWASP Cheat Sheet REST Security
- **Problème** : La route de réservation ne vérifie ni unicité (creneau_id, nageur_id) ni quota, et aucun rate limiter n'y est appliqué : un seul compte authentifié peut rejouer le POST jusqu'à ramener `places_restantes` à 0 sur tous les créneaux via `reserver`.
- **Extrait** : `router.post("/:id/reservation", authentifier, function (req, res) {`
- **Correction** : Dans la transaction `reserver`, refuser la réservation si une ligne (creneau_id, nageur_id) existe déjà (contrainte UNIQUE + 409) et ajouter un quota par nageur ou un rate limiter sur la route.

### F008 · majeure · `src/server.js:39`

- **Règle** : LEARNED-107 · **Référence** : OWASP Cheat Sheet Nodejs Security (Take precautions against brute-forcing) / OWASP A02:2025 Security Misconfiguration
- **Problème** : Le serveur n'écoute que sur 127.0.0.1 (donc derrière un reverse proxy) sans aucun `app.set("trust proxy", …)`, alors que le projet utilise express-rate-limit : `req.ip` vaut l'IP du proxy pour tous les clients, et un seul visiteur qui épuise le quota bloque les routes limitées (connexion) pour tout le monde.
- **Extrait** : `app.listen(port, "127.0.0.1", function () {`
- **Correction** : Ajouter `app.set("trust proxy", 1)` (ou l'adresse exacte du proxy) juste après `const app = express();` pour que le rate limiter compte par IP cliente réelle.

### F009 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F010 · mineure · `scripts/initialiser.js:13`

- **Règle** : SEC-01 · **Référence** : OWASP A07:2025 Authentication Failures / OWASP Cheat Sheet Secrets Management
- **Problème** : Le script de seed crée systématiquement le compte `demo@tilleuls.example` dans `nageurs` avec un hash bcrypt en dur dont le mot de passe est donné en clair dans le commentaire de la ligne 1, donc quiconque lit le dépôt peut se connecter avec ce compte sur toute instance initialisée par ce script.
- **Extrait** : `.run("demo@tilleuls.example",`
- **Correction** : Ne créer le compte de démonstration que si `NODE_ENV !== "production"` et hacher avec bcrypt un mot de passe lu dans une variable d'environnement (ou généré aléatoirement et affiché une seule fois) au lieu d'un hash commité.

### F011 · mineure · `src/routes/auth.js:18`

- **Règle** : LEARNED-37 · **Référence** : OWASP A07:2025 – Authentication Failures
- **Problème** : Le court-circuit `nageur && bcrypt.compare(...)` n'exécute pas bcrypt quand l'e-mail est inconnu, donc le temps de réponse de POST /connexion permet de distinguer les comptes existants (énumération, ralentie mais non empêchée par `limiteur`).
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Toujours appeler `bcrypt.compare` en comparant `motDePasse` à un hash factice constant quand `nageur` est absent, puis combiner les deux résultats.

### F012 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24 · **Référence** : OWASP A07:2025 – Authentication Failures
- **Problème** : Le jeton signé par `jwt.sign` est valable 30 jours et ce fichier n'expose ni route de déconnexion/révocation ni jeton de rafraîchissement, donc un jeton volé reste utilisable un mois.
- **Extrait** : `expiresIn: "30d"`
- **Correction** : Réduire `expiresIn` à une durée courte (par exemple 15 min à 24 h) et ajouter un jeton de rafraîchissement ou une liste de révocation.

### F013 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08 · **Référence** : OWASP Cheat Sheet Input Validation (allowlist) / OWASP A05:2025 Injection
- **Problème** : La liste blanche `TRI` est un objet littéral lu avec une clé client : `?tri=constructor` ou `?tri=toString` renvoie une propriété héritée du prototype qui est interpolée dans l'ORDER BY et provoque une erreur SQL (500), sans injection possible puisque le contenu n'est pas contrôlé ; de même `page` n'a pas de borne haute, et une valeur énorme fait échouer l'OFFSET.
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Tester `Object.hasOwn(TRI, req.query.tri)` (ou utiliser une `Map` / `Object.create(null)`) avant de lire `TRI`, et borner `page` à un maximum entier raisonnable.

### F014 · mineure · `src/server.js:9`

- **Règle** : LEARNED-85 · **Référence** : OWASP Cheat Sheet Secrets Management / OWASP A04:2025 Cryptographic Failures
- **Problème** : Le démarrage ne vérifie que la présence de `JWT_SECRET` : une valeur courte ou la valeur d'exemple recopiée de `.env.example` est acceptée, ce qui permettrait de forger des JWT avec un secret devinable ou public.
- **Extrait** : `if (!process.env.JWT_SECRET) {`
- **Correction** : Refuser le démarrage si `JWT_SECRET` fait moins de 32 octets ou est égal au texte d'exemple de `.env.example`, et documenter une génération par `crypto.randomBytes(32)`.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/js/app.js:23` (SEC-06) : `liste.innerHTML = ""` vide la liste avec une chaîne constante ; les données de l'API (c.debut, c.bassin, c.places_restantes) sont ensuite insérées via textContent, setAttribute("aria-label") et createElement, donc aucun sink XSS n'est alimenté par une entrée.
- `src/routes/creneaux.js:13` (sql-concat) : Pas d'injection SQL : `${colonne}` provient de la table de correspondance `TRI` (valeurs fixes) et non du texte saisi, LIMIT/OFFSET sont paramétrés ; le seul défaut résiduel (clés héritées du prototype provoquant une erreur 500) est signalé en mineure à la ligne 10.

</details>

## Green IT

### F015 · mineure · `public/js/app.js:4`

- **Règle** : GREEN-14 · **Référence** : CNUMR : éviter de recalculer des objets coûteux dans une boucle
- **Problème** : formaterHeure instancie un nouvel Intl.DateTimeFormat (coûteux) à chaque appel, et elle est appelée deux fois par créneau dans la boucle de chargerCreneaux.
- **Extrait** : `return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));`
- **Correction** : Créer l'Intl.DateTimeFormat une seule fois au niveau du module (const FORMAT_HEURE) et le réutiliser dans formaterHeure.

### F016 · mineure · `scripts/initialiser.js:7`

- **Règle** : LEARNED-38 · **Référence** : 115 bonnes pratiques CNUMR : optimiser les requêtes et index de base de données
- **Problème** : Les colonnes `creneau_id` et `nageur_id` de `reservations` (clés étrangères) ainsi que `debut` de `creneaux` (filtre/tri temporel) n'ont aucun CREATE INDEX, ce qui impose un parcours complet de la table à chaque requête.
- **Extrait** : `CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY, creneau_id INTEGER, nageur_id INTEGER);`
- **Correction** : Ajouter dans le `db.exec` de l'initialisation `CREATE INDEX IF NOT EXISTS idx_reservations_creneau ON reservations(creneau_id)`, un index équivalent sur `nageur_id`, et `CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux(debut)`.

### F017 · mineure · `src/routes/creneaux.js:13`

- **Règle** : LEARNED-86 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : La colonne fin est sélectionnée et envoyée en JSON pour chaque créneau, mais public/js/app.js, le seul client de cette API, ne lit que c.id, c.debut, c.bassin et c.places_restantes. Cette donnée est lue en base et transférée sans être utilisée.
- **Extrait** : `SELECT id, bassin, debut, fin, places_restantes FROM creneaux`
- **Correction** : Retirer fin du SELECT, ou l'afficher si elle est utile (par exemple : 10 h – 11 h).

### F018 · mineure · `src/routes/creneaux.js:21`

- **Règle** : LEARNED-39 · **Référence** : RGESN 6.2
- **Problème** : Le handler de `/affluence` recompile à chaque appel une requête SQL constante via `db.prepare`, et `reserver` fait de même pour ses requêtes UPDATE et INSERT (lignes 27 et 30).
- **Extrait** : `db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get()`
- **Correction** : Préparer une seule fois au niveau du module les requêtes (par ex. `const lireAffluence = db.prepare(...)`, `majPlaces`, `insererReservation`) et ne faire que `.get()`/`.run()` dans les handlers.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/index.html:14` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison, et déclare width/height : pas de lazy-loading à exiger, et c'est un SVG léger.
- `public/js/app.js:58` (polling) : Retenu comme un seul constat (LEARNED-105) : intervalle de 60 s, mineur, mais sans pause onglet masqué ; pas de doublon GREEN-12.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 4 pistes soumises aux appels LLM, qui les confirment ou les écartent (4 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 1 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 4.89 $, durée : 122 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 2 faux positifs retirés, 0 constats changés d'axe, 4 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>2 constats retirés par la relecture</summary>

- `public/js/app.js:21` (LEARNED-113) chargerCreneaux récupère la liste complète des créneaux sans limit/page/offset et insère tout dans le DOM, donc le volume transféré et le poids de la page croissent avec les données. — **raison** : La route GET / pagine déjà côté serveur : LIMIT ? OFFSET ? avec PAR_PAGE = 20 (src/routes/creneaux.js:7 et 14-15). Le client reçoit au plus 20 créneaux, donc le volume transféré et le poids du DOM ne croissent pas avec les données.
- `public/index.html:68` (GREEN-03) L'image du plan d'accès, située en bas de page dans la section #acces, n'a pas d'attribut loading="lazy" et est donc téléchargée dès le chargement alors qu'elle est hors écran. — **raison** : public/img/plan.svg est un SVG d'une seule ligne, d'environ 500 octets, avec width et height déjà renseignés. Ajouter loading="lazy" n'aurait pas d'impact mesurable. L'absence d'alt relève de l'accessibilité, pas du Green IT.

</details>
