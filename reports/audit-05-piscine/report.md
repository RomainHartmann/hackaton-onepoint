# Rapport d'audit : `audit-05-piscine`

> **Note globale : B** (81/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 72/100 | 1 | 2 | 3 | 6 |
| Sécurité | 75/100 | 0 | 4 | 5 | 9 |
| Green IT | 95/100 | 0 | 0 | 5 | 5 |
| **Total** | **81/100** | 1 | 6 | 13 | **20** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `public/js/app.js:42` | La redirection pointe vers public/connexion.html, qui n'existe pas dans le dépôt (seuls index.html et mentions.html sont présents) et aucune route serveur ne la sert. Un utilisateur non connecté qui tente de réserver arrive sur une 404 et ne peut jamais s'authentifier. La réservation (POST /api/creneaux/:id/reservation, protégée par authentifier) est donc inutilisable. L'API POST /api/auth/connexion existe mais n'a pas de page pour l'appeler. |
| 2 | F002 | Accessibilité | majeure | `public/index.html:68` | Image sans attribut `alt`. |
| 3 | F003 | Accessibilité | majeure | `public/js/app.js:23` | Après un clic sur « Réserver », reserver() appelle chargerCreneaux() (ligne 52), qui vide la liste avec innerHTML="" et recrée tous les boutons. Le bouton qui avait le focus est supprimé : le focus retombe sur <body>, et l'utilisateur clavier ou lecteur d'écran est renvoyé en haut de la page sans repère (WCAG 2.4.3). Même chose quand on change le tri. |
| 4 | F007 | Sécurité | majeure | `package.json:18` | `compression` : 1 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont compression : compression vulnerable to Denial of Service via memory leak on premature response close (GHSA-vc2v-76pw-4v95, high). |
| 5 | F008 | Sécurité | majeure | `package.json:19` | `express` : 6 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont body-parser : body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body (GHSA-27r3-jxmh-p828, high); path-to-regexp : path-to-regexp vulnerable to Regular Expression Denial of Service via multiple route parameters (GHSA-37ch-88jc-xwx2, high); qs : qs's arrayLimit bypass in its bracket notation allows DoS via memory exhaustion (GHSA-6rw7-vpxm-498p, moderate). |
| 6 | F009 | Sécurité | majeure | `src/routes/auth.js:8` | Le serveur écoute sur 127.0.0.1 (server.js:39), donc il tourne derrière un reverse proxy, mais `app.set('trust proxy', …)` n'est configuré nulle part. Pour express-rate-limit, req.ip vaut alors 127.0.0.1 pour tous les clients : le quota de 10 tentatives par 15 min est partagé par tout le monde. Un attaquant anonyme qui envoie 10 requêtes POST /api/auth/connexion bloque la connexion de tous les nageurs pendant 15 minutes, et il peut recommencer sans fin. |
| 7 | F010 | Sécurité | majeure | `src/routes/creneaux.js:37` | La route de réservation ne vérifie pas si `req.utilisateur.id` a déjà réservé ce créneau : `reserver` décrémente `places_restantes` et insère une ligne à chaque appel, donc un seul compte peut épuiser toutes les places d'un créneau. |

## Accessibilité

### F001 · critique · `public/js/app.js:42`

- **Règle** : CROSS-01
- **Problème** : La redirection pointe vers public/connexion.html, qui n'existe pas dans le dépôt (seuls index.html et mentions.html sont présents) et aucune route serveur ne la sert. Un utilisateur non connecté qui tente de réserver arrive sur une 404 et ne peut jamais s'authentifier. La réservation (POST /api/creneaux/:id/reservation, protégée par authentifier) est donc inutilisable. L'API POST /api/auth/connexion existe mais n'a pas de page pour l'appeler.
- **Extrait** : `window.location.href = "connexion.html?retour="`
- **Correction** : Créer public/connexion.html avec un formulaire qui appelle POST /api/auth/connexion puis redirige vers le paramètre `retour`. Sinon, corriger la redirection vers une page de connexion existante.

### F002 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F003 · majeure · `public/js/app.js:23`

- **Règle** : LEARNED-01
- **Problème** : Après un clic sur « Réserver », reserver() appelle chargerCreneaux() (ligne 52), qui vide la liste avec innerHTML="" et recrée tous les boutons. Le bouton qui avait le focus est supprimé : le focus retombe sur <body>, et l'utilisateur clavier ou lecteur d'écran est renvoyé en haut de la page sans repère (WCAG 2.4.3). Même chose quand on change le tri.
- **Extrait** : `liste.innerHTML = "";`
- **Correction** : Avant de re-rendre, mémoriser l'id du créneau focalisé puis remettre le focus sur le bouton correspondant (ou sur le message de statut, rendu focalisable avec tabindex="-1"). Mieux encore : mettre à jour les nœuds existants au lieu de vider la liste.

### F004 · mineure · `public/css/style.css:20`

- **Règle** : LEARNED-25
- **Problème** : L'outline de `:focus-visible` en #f2a900 a un contraste d'environ 2:1 contre le fond de page blanc (`--fond`), sous le seuil de 3:1 de WCAG 1.4.11, donc l'indicateur de focus est peu visible sur le contenu principal.
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Utiliser pour l'outline de `:focus-visible` une couleur à au moins 3:1 sur blanc, par exemple `var(--bleu)` ou #8a5a00, en conservant un contraste suffisant sur le fond `.entete`.

### F005 · mineure · `public/js/app.js:22`

- **Règle** : LEARNED-01
- **Problème** : chargerCreneaux() ne gère aucune erreur (pas de try/catch ni de test sur reponse.ok). Si l'API échoue, la liste reste vide sans aucun message : l'utilisateur ne sait pas que la réservation est indisponible (WCAG 4.1.3). Au contraire, chargerAffluence affiche bien un message de repli.
- **Extrait** : `const creneaux = await reponse.json();`
- **Correction** : Entourer l'appel d'un try/catch, tester reponse.ok et afficher un message textuel dans une zone role="status"/"alert". Afficher aussi un message quand la liste ne contient aucun créneau.

### F006 · mineure · `public/js/app.js:51`

- **Règle** : LEARNED-01
- **Problème** : Le résultat de la réservation s'écrit dans #texte-affluence, une autre section loin du bouton. setInterval(chargerAffluence) l'écrase au bout de 60 s au plus. En plus, toutes les erreurs (401 jeton expiré, 400, 500) s'affichent comme « plus disponible ». L'erreur est donc mal identifiée et le message disparaît (WCAG 3.3.1, 4.1.3).
- **Extrait** : `reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible."`
- **Correction** : Ajouter une zone role="status" (ou role="alert" pour les erreurs) dédiée dans la section #creneaux. Donner un message par code HTTP (409 complet, 401 session expirée avec lien de connexion, autre erreur) et ne pas réutiliser une zone rafraîchie périodiquement.


## Sécurité

### F007 · majeure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : `compression` : 1 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont compression : compression vulnerable to Denial of Service via memory leak on premature response close (GHSA-vc2v-76pw-4v95, high).
- **Extrait** : `"compression": "1.7.5",`
- **Correction** : Mettre à jour vers compression@1.8.2.

### F008 · majeure · `package.json:19`

- **Règle** : SEC-16
- **Problème** : `express` : 6 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont body-parser : body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body (GHSA-27r3-jxmh-p828, high); path-to-regexp : path-to-regexp vulnerable to Regular Expression Denial of Service via multiple route parameters (GHSA-37ch-88jc-xwx2, high); qs : qs's arrayLimit bypass in its bracket notation allows DoS via memory exhaustion (GHSA-6rw7-vpxm-498p, moderate).
- **Extrait** : `"express": "4.21.2",`
- **Correction** : Mettre à jour vers express@4.22.3.

### F009 · majeure · `src/routes/auth.js:8`

- **Règle** : LEARNED-14
- **Problème** : Le serveur écoute sur 127.0.0.1 (server.js:39), donc il tourne derrière un reverse proxy, mais `app.set('trust proxy', …)` n'est configuré nulle part. Pour express-rate-limit, req.ip vaut alors 127.0.0.1 pour tous les clients : le quota de 10 tentatives par 15 min est partagé par tout le monde. Un attaquant anonyme qui envoie 10 requêtes POST /api/auth/connexion bloque la connexion de tous les nageurs pendant 15 minutes, et il peut recommencer sans fin.
- **Extrait** : `const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10`
- **Correction** : Configurer `app.set('trust proxy', 1)` (ou le nombre exact de proxies) dans server.js et ajouter une clé de limitation par email en plus de l'IP.

### F010 · majeure · `src/routes/creneaux.js:37`

- **Règle** : LEARNED-23
- **Problème** : La route de réservation ne vérifie pas si `req.utilisateur.id` a déjà réservé ce créneau : `reserver` décrémente `places_restantes` et insère une ligne à chaque appel, donc un seul compte peut épuiser toutes les places d'un créneau.
- **Extrait** : `if (!reserver(id, req.utilisateur.id)) return res.status(409).json({ erreur: "Créneau complet" });`
- **Correction** : Vérifier dans la transaction `reserver` qu'il n'existe pas déjà une réservation (creneau_id, nageur_id), idéalement avec une contrainte UNIQUE(creneau_id, nageur_id) sur `reservations`, et renvoyer 409 en cas de doublon.

### F011 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F012 · mineure · `scripts/initialiser.js:1`

- **Règle** : SEC-01
- **Problème** : Le script de seed crée en base le compte demo@tilleuls.example dont le mot de passe est publié en clair dans le commentaire, donc n'importe qui peut se connecter si le script est exécuté sur une instance exposée.
- **Extrait** : `mot de passe : demo-piscine, à changer`
- **Correction** : Ne pas créer ce compte en dehors du développement : le conditionner à NODE_ENV !== 'production' ou générer un mot de passe aléatoire affiché une seule fois à l'exécution de scripts/initialiser.js, sans le documenter dans le commentaire.

### F013 · mineure · `src/routes/auth.js:18`

- **Règle** : SEC-08
- **Problème** : Si l'email est inconnu, bcrypt.compare n'est pas appelé et la réponse 401 part en quelques millisecondes. Si l'email existe, elle prend environ 250 ms (coût 12). L'écart de temps permet de savoir quels emails sont inscrits, dans la limite fixée par le rate limit.
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Lancer quand même bcrypt.compare contre un hash factice de même coût quand l'utilisateur n'existe pas.

### F014 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24
- **Problème** : Le jeton JWT émis par la route /connexion expire après 30 jours sans jeton de rafraîchissement ni mécanisme de révocation, donc un jeton volé reste valable un mois.
- **Extrait** : `expiresIn: "30d"`
- **Correction** : Réduire `expiresIn` à 15 min–24 h dans le `jwt.sign` de /connexion et ajouter un jeton de rafraîchissement ou une liste de révocation.

### F015 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08
- **Problème** : `TRI` est un objet ordinaire : `?tri=constructor` ou `?tri=__proto__` renvoie une valeur non vide qui contourne la liste blanche et est injectée dans l'`ORDER BY`, ce qui provoque une erreur SQL (500) sans injection possible.
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Utiliser `Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` ou transformer `TRI` en `Map` / objet à prototype nul.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/js/app.js:23` (SEC-06) : innerHTML reçoit une chaîne vide constante pour vider la liste ; aucune donnée utilisateur ou serveur n'est injectée. Les contenus des créneaux sont insérés via textContent/setAttribute (l.28, 31, 32).
- `src/routes/creneaux.js:13` (sql-concat) : Faux positif d'injection SQL : `${colonne}` ne reçoit que des valeurs d'une liste blanche (`TRI`) ou « debut » ; `LIMIT` et `OFFSET` sont paramétrés et `page` est converti par parseInt. Le seul défaut est le contournement par clé de prototype, signalé séparément comme mineur.

</details>

## Green IT

### F016 · mineure · `public/js/app.js:4`

- **Règle** : GREEN-14
- **Problème** : formaterHeure recrée un Intl.DateTimeFormat (coûteux) à chaque appel, deux fois par créneau dans la boucle de chargerCreneaux (lignes 28 et 32).
- **Extrait** : `return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));`
- **Correction** : Instancier le formateur une seule fois en constante de module et le réutiliser dans formaterHeure, en calculant le texte une fois par créneau.

### F017 · mineure · `public/js/app.js:58`

- **Règle** : GREEN-12
- **Problème** : Le polling de chargerAffluence toutes les 60 s continue même quand l'onglet est masqué, ce qui génère des requêtes inutiles.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Suspendre l'intervalle quand document.hidden est vrai (écouter visibilitychange) et relancer chargerAffluence à la réaffichage de l'onglet.

### F018 · mineure · `scripts/initialiser.js:6`

- **Règle** : GREEN-13
- **Problème** : Aucun index sur creneaux.debut. Or la route GET /api/creneaux, appelée à chaque chargement de page et à chaque changement de tri, filtre `WHERE debut >= datetime('now')` puis trie par debut, bassin ou places_restantes. SQLite parcourt toute la table et la trie à chaque appel. De plus, reservations.creneau_id et reservations.nageur_id n'ont pas d'index non plus.
- **Extrait** : `CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER);`
- **Correction** : Ajouter `CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux(debut);`, plus les index sur reservations(creneau_id) et reservations(nageur_id).

### F019 · mineure · `src/routes/creneaux.js:16`

- **Règle** : LEARNED-26
- **Problème** : La liste des créneaux renvoie `places_restantes`, décrémenté par la route POST `/:id/reservation`, mais elle est servie avec `public, max-age=60` : les places affichées sont périmées jusqu'à 60 s et les utilisateurs retentent des réservations sur des créneaux déjà complets.
- **Extrait** : `res.set("Cache-Control", "public, max-age=60");`
- **Correction** : Remplacer l'en-tête dans le handler GET `/` par `Cache-Control: no-cache` avec un ETag, pour revalider à chaque requête sans retélécharger si rien n'a changé.

### F020 · mineure · `src/routes/creneaux.js:21`

- **Règle** : GREEN-14
- **Problème** : Les requêtes sont recompilées (db.prepare) à chaque requête HTTP. Cela touche la route d'affluence, interrogée par polling, et l'UPDATE/INSERT de la transaction de réservation (lignes 27 et 30). Pourtant, auth.js prépare déjà sa requête une seule fois au chargement du module : le bon modèle existe dans le dépôt mais n'est pas appliqué ici.
- **Extrait** : `db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get()`
- **Correction** : Préparer les requêtes fixes une fois au niveau du module (const stmtAffluence = db.prepare(...)) et appeler seulement .get()/.run() dans les handlers.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/index.html:14` (GREEN-03) : Logo dans l'en-tête, donc au-dessus de la ligne de flottaison : pas de lazy-loading attendu, et width/height sont déjà renseignés.
- `public/js/app.js:58` (GREEN-12) : Gardé comme constat mineur (60 s, pas de pause onglet masqué), pas majeur car intervalle non inférieur à 10 s.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 4 pistes soumises aux appels LLM, qui les confirment ou les écartent (4 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 0 regroupements par cause racine, 0 sévérités recalibrées sur le barème.
- Coût LLM : 1.41 $, durée : 92 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 2 faux positifs retirés, 0 constats changés d'axe, 7 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>2 constats retirés par la relecture</summary>

- `public/index.html:8` (LEARNED-04) La page charge js/app.js (qui alimente la liste des créneaux et l'affluence) sans Content-Security-Policy (ni meta http-equiv ni en-tête visible), donc rien ne limite l'impact d'une éventuelle XSS. — **raison** : server.js:17 applique `app.use(helmet())`. Helmet 8 envoie par défaut un en-tête Content-Security-Policy (default-src 'self', script-src 'self', object-src 'none'…) sur toutes les réponses, y compris les fichiers statiques de public/ servis après. Le seul innerHTML (app.js:23) affecte une chaîne vide.
- `public/index.html:68` (GREEN-03) L'image du plan en bas de page (section #acces) est chargée immédiatement faute d'attribut loading="lazy", alors qu'elle est sous la ligne de flottaison. — **raison** : public/img/plan.svg est un SVG d'une seule ligne d'environ 600 octets, avec width/height déjà présents. Ajouter loading="lazy" ne ferait gagner aucun octet mesurable, donc ce constat n'a pas d'impact réel.

</details>
