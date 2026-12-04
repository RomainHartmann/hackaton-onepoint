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

- **critique** · `public/js/app.js:42` : La redirection pointe vers connexion.html, absent du dossier public/ (seuls index.html et mentions.html existent) et aucune route serveur ne le sert. L'utilisateur non connecté qui veut réserver un créneau arrive sur une 404. Comme POST /api/auth/connexion n'a aucune page front, il ne peut jamais s'authentifier, et la réservation (route protégée par authentifier) reste inutilisable.
  - Extrait : `window.location.href = "connexion.html?retour="`
  - Correction : Créer public/connexion.html avec un formulaire qui envoie POST /api/auth/connexion puis redirige vers le paramètre `retour`. Sinon, rediriger vers une page de connexion existante.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | majeure | `public/index.html:68` | Image sans attribut `alt`. |
| 2 | F002 | Accessibilité | majeure | `public/js/app.js:23` | Le clic sur « Réserver » appelle reserver(), puis chargerCreneaux(). Cette fonction vide la liste (innerHTML = "") et la reconstruit. Le bouton qui avait le focus est donc supprimé du DOM et aucun focus() ne le replace : le focus retombe sur body. L'utilisateur au clavier ou au lecteur d'écran perd sa position dans la liste (WCAG 2.4.3 Parcours du focus). |
| 3 | F003 | Accessibilité | majeure | `public/js/app.js:58` | Toutes les minutes, l'affluence est rechargée par fetch et réécrit le texte de #texte-affluence, qui porte aria-live="polite". Aucun contrôle ne permet de mettre en pause ou d'arrêter cette mise à jour automatique. Le lecteur d'écran l'annonce donc à chaque minute (WCAG 2.2.2 Mettre en pause, arrêter, masquer). |
| 4 | F006 | Sécurité | majeure | `package.json:18` | 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé. |
| 5 | F007 | Sécurité | majeure | `src/routes/creneaux.js:34` | La route de réservation ne vérifie pas qu'un nageur n'a pas déjà réservé le créneau : la transaction `reserver` décrémente `places_restantes` et insère une ligne à chaque appel, donc un seul compte authentifié peut répéter la requête et vider toutes les places de tous les créneaux (aucun quota ni rate limiting dans ce fichier). |
| 6 | F008 | Sécurité | majeure | `src/server.js:39` | Le serveur écoute uniquement sur 127.0.0.1, donc en production il tourne forcément derrière un reverse proxy. `trust proxy` n'est configuré nulle part. Le limiteur IP de /api/auth/connexion (auth.js:8, 10 requêtes par 15 min) voit alors tous les visiteurs avec l'IP du proxy. Un attaquant envoie 10 POST /connexion et bloque la connexion de tous les nageurs pendant 15 minutes, en recommençant autant qu'il veut. En plus, le limiteur ne compte pas les tentatives par compte ciblé. |

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F002 · majeure · `public/js/app.js:23`

- **Règle** : LEARNED-34
- **Problème** : Le clic sur « Réserver » appelle reserver(), puis chargerCreneaux(). Cette fonction vide la liste (innerHTML = "") et la reconstruit. Le bouton qui avait le focus est donc supprimé du DOM et aucun focus() ne le replace : le focus retombe sur body. L'utilisateur au clavier ou au lecteur d'écran perd sa position dans la liste (WCAG 2.4.3 Parcours du focus).
- **Extrait** : `liste.innerHTML = "";`
- **Correction** : Après la reconstruction, replacer le focus sur le bouton du même créneau (repéré par son id) ou sur un message de confirmation avec tabindex="-1". Autre option : mettre à jour les éléments existants au lieu de tout vider.

### F003 · majeure · `public/js/app.js:58`

- **Règle** : LEARNED-70
- **Problème** : Toutes les minutes, l'affluence est rechargée par fetch et réécrit le texte de #texte-affluence, qui porte aria-live="polite". Aucun contrôle ne permet de mettre en pause ou d'arrêter cette mise à jour automatique. Le lecteur d'écran l'annonce donc à chaque minute (WCAG 2.2.2 Mettre en pause, arrêter, masquer).
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Ajouter un <button> natif « Suspendre l'actualisation » qui appelle clearInterval, ou remplacer l'actualisation automatique par un bouton « Actualiser ».

### F004 · mineure · `public/css/style.css:20`

- **Règle** : LEARNED-25
- **Problème** : L'indicateur de focus `:focus-visible` utilise #f2a900 sur le fond de page blanc (--fond), soit un contraste d'environ 2:1, inférieur au minimum de 3:1 (WCAG 1.4.11).
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Remplacer la couleur de l'outline de `:focus-visible` par une teinte plus sombre atteignant au moins 3:1 sur blanc (par exemple var(--bleu) ou #8a5a00), ou ajouter un second anneau contrasté via box-shadow.

### F005 · mineure · `public/js/app.js:50`

- **Règle** : LEARNED-84
- **Problème** : Le résultat de la réservation (« Créneau réservé. » ou « Ce créneau n'est plus disponible. ») est écrit dans la zone d'affluence, une autre section éloignée de la liste des créneaux. Le setInterval de chargerAffluence efface ensuite ce message dans la minute. Le retour de l'action n'est ni situé près du contrôle ni durable (WCAG 4.1.3 / 3.3.1).
- **Extrait** : `document.getElementById("texte-affluence").textContent =`
- **Correction** : Ajouter dans la section #creneaux une zone dédiée <p role="status"> et y écrire le résultat de la réservation.


## Sécurité

### F006 · majeure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"compression": "1.7.5",`
- **Autres emplacements** : `package.json:19`
- **Correction** : Mettre à jour : compression@1.8.2, express@4.22.3.

### F007 · majeure · `src/routes/creneaux.js:34`

- **Règle** : LEARNED-23
- **Problème** : La route de réservation ne vérifie pas qu'un nageur n'a pas déjà réservé le créneau : la transaction `reserver` décrémente `places_restantes` et insère une ligne à chaque appel, donc un seul compte authentifié peut répéter la requête et vider toutes les places de tous les créneaux (aucun quota ni rate limiting dans ce fichier).
- **Extrait** : `router.post("/:id/reservation", authentifier, function (req, res) {`
- **Correction** : Ajouter une contrainte UNIQUE (creneau_id, nageur_id) sur `reservations` et vérifier dans `reserver` l'absence de réservation existante (réponse 409), avec en plus un quota par utilisateur ou un rate limiter sur cette route.

### F008 · majeure · `src/server.js:39`

- **Règle** : LEARNED-36
- **Problème** : Le serveur écoute uniquement sur 127.0.0.1, donc en production il tourne forcément derrière un reverse proxy. `trust proxy` n'est configuré nulle part. Le limiteur IP de /api/auth/connexion (auth.js:8, 10 requêtes par 15 min) voit alors tous les visiteurs avec l'IP du proxy. Un attaquant envoie 10 POST /connexion et bloque la connexion de tous les nageurs pendant 15 minutes, en recommençant autant qu'il veut. En plus, le limiteur ne compte pas les tentatives par compte ciblé.
- **Extrait** : `app.listen(port, "127.0.0.1", function () {`
- **Correction** : Ajouter `app.set('trust proxy', 1)` (ou le nombre exact de proxys de confiance) avant les routes. Ajouter aussi une clé de limitation par e-mail (keyGenerator) ou un verrouillage par compte, avec skipSuccessfulRequests.

### F009 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F010 · mineure · `scripts/initialiser.js:13`

- **Règle** : OTHER
- **Problème** : Le script de seed crée systématiquement le compte demo@tilleuls.example dont le mot de passe est écrit en clair dans le commentaire de la ligne 1, donc tout visiteur du dépôt peut s'y connecter si la base initialisée est exposée.
- **Extrait** : `.run("demo@tilleuls.example"`
- **Correction** : Ne créer le compte de démonstration que si NODE_ENV !== "production" (ou via un flag explicite), ou générer un mot de passe aléatoire affiché une seule fois à l'initialisation et retirer le mot de passe du commentaire.

### F011 · mineure · `src/routes/auth.js:18`

- **Règle** : LEARNED-37
- **Problème** : Le court-circuit `nageur && bcrypt.compare(...)` saute le calcul du hash quand l'e-mail n'existe pas, ce qui permet d'énumérer les comptes par le temps de réponse de /connexion.
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Comparer toujours avec bcrypt, en utilisant un hash factice constant quand `nageur` est absent, par exemple `bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HASH_FACTICE)`.

### F012 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24
- **Problème** : Le jeton JWT signé dans /connexion reste valable 30 jours sans jeton de rafraîchissement ni mécanisme de révocation, donc un jeton volé reste utilisable très longtemps.
- **Extrait** : `expiresIn: "30d"`
- **Correction** : Réduire `expiresIn` à 15 min–24 h et ajouter un jeton de rafraîchissement ou une liste de révocation.

### F013 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08
- **Problème** : La liste blanche `TRI` est un objet ordinaire : `?tri=constructor` (ou `toString`, `__proto__`) renvoie une propriété héritée truthy, dont la chaîne est insérée dans le `ORDER BY` et provoque une erreur SQL, donc un 500 déclenchable par n'importe quel visiteur (pas d'injection, la chaîne est fixe).
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Utiliser `Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` ou créer `TRI` avec `Object.create(null)` / une `Map`.

### F014 · mineure · `src/server.js:9`

- **Règle** : LEARNED-85
- **Problème** : Le démarrage ne vérifie que la présence de JWT_SECRET : une valeur trop courte ou le texte d'exemple de .env.example est accepté, ce qui permettrait de forger des jetons si le secret d'exemple reste en place.
- **Extrait** : `if (!process.env.JWT_SECRET) {`
- **Correction** : Refuser au lancement un JWT_SECRET de moins de 32 caractères ou égal à la valeur d'exemple de .env.example avant d'appeler process.exit(1).

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/js/app.js:23` (SEC-06) : liste.innerHTML = "" vide simplement la liste avec une chaîne constante : aucune donnée externe n'est injectée. Les contenus des créneaux (bassin, debut, places_restantes) sont insérés via textContent et setAttribute, ce qui est sûr.
- `src/routes/creneaux.js:13` (sql-concat) : Faux positif pour l'injection : `${colonne}` ne reçoit que des valeurs de la liste blanche `TRI` ou le littéral "debut", et LIMIT/OFFSET sont des paramètres liés (`?`) avec `page` converti par parseInt. Seul le contournement via le prototype de `TRI` est retenu (constat SEC-08, ligne 10).

</details>

## Green IT

### F015 · mineure · `public/js/app.js:58`

- **Règle** : LEARNED-105
- **Problème** : Le setInterval qui appelle chargerAffluence toutes les 60 s continue de faire une requête réseau et de mettre à jour le DOM même quand l'onglet est masqué.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Mettre le timer en pause avec un écouteur document 'visibilitychange' (clearInterval quand document.hidden, relance et appel immédiat de chargerAffluence au retour), ou allonger l'intervalle.

### F016 · mineure · `scripts/initialiser.js:7`

- **Règle** : LEARNED-38
- **Problème** : Les colonnes clés étrangères `creneau_id` et `nageur_id` de `reservations` (ainsi que `debut` de `creneaux`, utilisée comme filtre temporel) n'ont aucun CREATE INDEX, ce qui impose un parcours complet de la table à chaque requête.
- **Extrait** : `creneau_id INTEGER, nageur_id INTEGER`
- **Correction** : Ajouter dans le `db.exec` des `CREATE INDEX IF NOT EXISTS` sur `reservations(creneau_id)`, `reservations(nageur_id)` et `creneaux(debut)`.

### F017 · mineure · `src/routes/creneaux.js:13`

- **Règle** : LEARNED-86
- **Problème** : La colonne `fin` est sélectionnée et envoyée en JSON pour chaque créneau, mais public/js/app.js ne lit que id, debut, bassin et places_restantes. C'est une donnée lue en base et transférée pour rien à chaque chargement ou changement de tri.
- **Extrait** : `SELECT id, bassin, debut, fin, places_restantes FROM creneaux`
- **Correction** : Retirer `fin` du SELECT, ou l'afficher dans la liste si elle est utile.

### F018 · mineure · `src/routes/creneaux.js:21`

- **Règle** : LEARNED-39
- **Problème** : Le handler de `/affluence` recompile à chaque appel une requête SQL constante (et `reserver` fait de même avec ses `prepare` UPDATE et INSERT aux lignes 27 et 30), ce qui gaspille du CPU sur une route très sollicitée.
- **Extrait** : `db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get()`
- **Correction** : Déclarer ces requêtes une seule fois au niveau du module (par ex. `const stmtAffluence = db.prepare(...)`, `stmtMaj`, `stmtInsert`) et appeler `.get()`/`.run()` dans les handlers.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/index.html:14` (GREEN-03) : Le logo SVG est en en-tête, donc au-dessus de la ligne de flottaison : pas de lazy-loading à exiger. Il a déjà width et height.
- `public/js/app.js:58` (GREEN-12) : Intervalle de 60 s, pas un polling court (< 10 s) : traité uniquement comme le défaut d'absence de pause onglet masqué (LEARNED-105), pas comme un second constat.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 4 pistes soumises aux appels LLM, qui les confirment ou les écartent (4 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 0 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 1.81 $, durée : 92 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 0 faux positifs retirés, 0 constats changés d'axe, 5 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.
