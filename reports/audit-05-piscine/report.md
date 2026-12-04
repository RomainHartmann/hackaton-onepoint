# Rapport d'audit : `audit-05-piscine`

> **Note globale : A** (86/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 82/100 | 0 | 3 | 3 | 6 |
| Sécurité | 79/100 | 0 | 3 | 6 | 9 |
| Green IT | 97/100 | 0 | 0 | 3 | 3 |
| **Total** | **86/100** | 0 | 6 | 12 | **18** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Anomalies fonctionnelles (hors axes, hors score)

Trouvées par le contrôle de cohérence entre fichiers : une URL appelée par le front qui n'existe pas côté serveur. Elles bloquent tous les utilisateurs ; elles ne relèvent d'aucun des trois axes mais sont à corriger en premier.

- **critique** · `public/js/app.js:42` : La redirection pointe vers public/connexion.html, qui n'existe pas dans le dépôt (seuls index.html et mentions.html sont présents) et n'est servi par aucune route. L'utilisateur non connecté obtient une erreur 404 au lieu d'un formulaire de connexion. Il ne peut donc pas s'authentifier, et la réservation d'un créneau (POST /api/creneaux/:id/reservation, protégée par authentifier) est inutilisable.
  - Extrait : `window.location.href = "connexion.html?retour="`
  - Correction : Créer public/connexion.html avec un formulaire qui appelle POST /api/auth/connexion et gère le paramètre `retour`. Sinon, rediriger vers une page existante.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | majeure | `public/index.html:68` | Image sans attribut `alt`. |
| 2 | F002 | Accessibilité | majeure | `public/js/app.js:52` | Après activation du bouton « Réserver » (créé dans #liste-creneaux), reserver() rappelle chargerCreneaux() qui fait liste.innerHTML = "" puis reconstruit tous les boutons. Le bouton focalisé est détruit et aucun focus() ne replace le focus : l'utilisateur clavier/lecteur d'écran revient en haut du document (WCAG 2.4.3 Parcours du focus). |
| 3 | F003 | Accessibilité | majeure | `public/js/app.js:58` | Le `setInterval(chargerAffluence, 60 * 1000)` de public/js/app.js:58 recharge et réécrit l'affluence toutes les 60 s dans la zone aria-live #texte-affluence. Le lecteur d'écran la réannonce donc en continu, sans contrôle de pause (WCAG 2.2.2), et les requêtes continuent même quand l'onglet est masqué. |
| 4 | F007 | Sécurité | majeure | `package.json:18` | 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé. |
| 5 | F008 | Sécurité | majeure | `src/routes/creneaux.js:34` | La route de réservation ne vérifie pas si `req.utilisateur.id` a déjà réservé ce créneau (ni quota ni rate limiting) : dans `reserver`, un seul compte peut répéter la requête jusqu'à vider `places_restantes` et bloquer le créneau pour tous (sauf contrainte UNIQUE en base, non visible ici). |
| 6 | F009 | Sécurité | majeure | `src/server.js:39` | Le serveur n'écoute que sur 127.0.0.1, donc il est prévu derrière un reverse proxy, mais `trust proxy` n'est jamais configuré. Le limiteur express-rate-limit de /api/auth/connexion (10 requêtes par 15 min, clé = req.ip) voit alors tous les visiteurs avec l'IP du proxy. Un seul attaquant qui envoie 10 tentatives bloque la connexion pour tous les nageurs pendant 15 minutes. C'est un déni de service sur l'authentification, et il ne coûte presque rien. |

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F002 · majeure · `public/js/app.js:52`

- **Règle** : LEARNED-34
- **Problème** : Après activation du bouton « Réserver » (créé dans #liste-creneaux), reserver() rappelle chargerCreneaux() qui fait liste.innerHTML = "" puis reconstruit tous les boutons. Le bouton focalisé est détruit et aucun focus() ne replace le focus : l'utilisateur clavier/lecteur d'écran revient en haut du document (WCAG 2.4.3 Parcours du focus).
- **Extrait** : `  chargerCreneaux();`
- **Correction** : Après reconstruction, rendre le focus au bouton du même créneau (data-id) ou à un message de confirmation focalisable (tabindex="-1"), ou mettre à jour la liste sans détruire les éléments.

### F003 · majeure · `public/js/app.js:58`

- **Règle** : LEARNED-70
- **Problème** : Le `setInterval(chargerAffluence, 60 * 1000)` de public/js/app.js:58 recharge et réécrit l'affluence toutes les 60 s dans la zone aria-live #texte-affluence. Le lecteur d'écran la réannonce donc en continu, sans contrôle de pause (WCAG 2.2.2), et les requêtes continuent même quand l'onglet est masqué.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Ajouter un bouton « Mettre en pause / reprendre la mise à jour » qui fait clearInterval puis relance le minuteur. Suspendre aussi le polling sur `visibilitychange` quand `document.hidden` est vrai. Ne mettre à jour la zone live que si la valeur a changé.

### F004 · mineure · `public/css/style.css:20`

- **Règle** : LEARNED-25
- **Problème** : L'indicateur de focus `:focus-visible` orange #f2a900 a un contraste d'environ 2:1 contre le fond de page blanc (--fond), sous le seuil de 3:1 exigé par WCAG 1.4.11.
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Remplacer la couleur de l'outline dans `:focus-visible` par une teinte plus foncée (par ex. var(--bleu) #0b4f7c ou #b36b00) offrant au moins 3:1 contre #ffffff.

### F005 · mineure · `public/js/app.js:21`

- **Règle** : LEARNED-35
- **Problème** : chargerCreneaux() n'a ni try/catch ni test de reponse.ok : en cas d'échec, la liste reste vide sans aucun message textuel annoncé (WCAG 4.1.3 / 3.3.1).
- **Extrait** : `const reponse = await fetch(API + "?tri=" + encodeURIComponent(tri));`
- **Correction** : Entourer d'un try/catch, vérifier reponse.ok et écrire un message d'erreur dans une zone role="status".

### F006 · mineure · `public/js/app.js:51`

- **Règle** : LEARNED-35
- **Problème** : Le résultat de la réservation est écrit dans #texte-affluence, dans une autre section loin du bouton activé, puis écrasé au prochain setInterval de chargerAffluence. Toute erreur (401 session expirée, 5xx) affiche « plus disponible » : le message est trompeur et éphémère (WCAG 3.3.1 / 4.1.3).
- **Extrait** : `reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible."`
- **Correction** : Afficher le résultat dans une zone role="status"/"alert" dédiée dans la section #creneaux, avec un texte distinct selon le code HTTP.


## Sécurité

### F007 · majeure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : 2 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `compression` (1 avis, dont compression vulnerable to Denial of Service via memory leak on premature response close, GHSA-vc2v-76pw-4v95, high); `express` (6 avis, dont body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body, GHSA-27r3-jxmh-p828, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"compression": "1.7.5",`
- **Autres emplacements** : `package.json:19`
- **Correction** : Mettre à jour : compression@1.8.2, express@4.22.3.

### F008 · majeure · `src/routes/creneaux.js:34`

- **Règle** : LEARNED-23
- **Problème** : La route de réservation ne vérifie pas si `req.utilisateur.id` a déjà réservé ce créneau (ni quota ni rate limiting) : dans `reserver`, un seul compte peut répéter la requête jusqu'à vider `places_restantes` et bloquer le créneau pour tous (sauf contrainte UNIQUE en base, non visible ici).
- **Extrait** : `router.post("/:id/reservation", authentifier, function (req, res) {`
- **Correction** : Ajouter une contrainte UNIQUE(creneau_id, nageur_id) sur `reservations` et refuser le doublon dans `reserver` (ou un quota par utilisateur), avec un rate limiter sur la route.

### F009 · majeure · `src/server.js:39`

- **Règle** : LEARNED-36
- **Problème** : Le serveur n'écoute que sur 127.0.0.1, donc il est prévu derrière un reverse proxy, mais `trust proxy` n'est jamais configuré. Le limiteur express-rate-limit de /api/auth/connexion (10 requêtes par 15 min, clé = req.ip) voit alors tous les visiteurs avec l'IP du proxy. Un seul attaquant qui envoie 10 tentatives bloque la connexion pour tous les nageurs pendant 15 minutes. C'est un déni de service sur l'authentification, et il ne coûte presque rien.
- **Extrait** : `app.listen(port, "127.0.0.1", function () {`
- **Correction** : Ajouter `app.set('trust proxy', 1)` (ou le nombre exact de proxys) avant les routes et vérifier que req.ip renvoie bien l'IP du client ; ajouter éventuellement une clé de limitation par e-mail.

### F010 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F011 · mineure · `scripts/initialiser.js:1`

- **Règle** : OTHER
- **Problème** : Le script de seed crée en base le compte demo@tilleuls.example dont le mot de passe est publié en clair dans le commentaire, ce qui donne un identifiant connu de tous si la base est un jour utilisée hors démonstration.
- **Extrait** : `mot de passe : demo***`
- **Correction** : Générer le mot de passe du compte de démo aléatoirement (ou le lire depuis une variable d'environnement) et ne créer ce compte que si NODE_ENV !== 'production'.

### F012 · mineure · `src/routes/auth.js:18`

- **Règle** : LEARNED-37
- **Problème** : Le court-circuit `nageur && bcrypt.compare(...)` saute le calcul bcrypt quand l'e-mail n'existe pas, ce qui permet d'énumérer les comptes existants par le temps de réponse de /connexion.
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Comparer systématiquement avec un hash factice constant (`nageur ? nageur.mot_de_passe : HASH_FACTICE`) afin que bcrypt.compare s'exécute dans tous les cas.

### F013 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24
- **Problème** : Le jeton JWT signé dans la route /connexion est valable 30 jours sans aucun mécanisme de révocation ni jeton de rafraîchissement, donc un jeton volé reste exploitable très longtemps.
- **Extrait** : `expiresIn: "30d"`
- **Correction** : Réduire `expiresIn` à 15 min–24 h et ajouter un jeton de rafraîchissement révocable (ou une liste de révocation).

### F014 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08
- **Problème** : `TRI[req.query.tri]` accepte les clés héritées du prototype (`?tri=constructor` ou `__proto__`), ce qui injecte une chaîne non-colonne dans `ORDER BY ${colonne}` et provoque une erreur SQL 500 (pas d'injection exploitable, car la valeur n'est pas contrôlée).
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Utiliser `Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` ou transformer `TRI` en `Map`.

### F015 · mineure · `src/server.js:9`

- **Règle** : SEC-13
- **Problème** : Le démarrage vérifie seulement que JWT_SECRET est présent, pas qu'il est différent de la valeur publique de .env.example (`remplacer-par-une-valeur-aleatoire...`) ni qu'il est assez long. Le README demande `cp .env.example .env` : si la valeur n'est pas changée, n'importe qui peut forger un JWT HS256 `{id: N}` et réserver des créneaux au nom de n'importe quel nageur.
- **Extrait** : `if (!process.env.JWT_SECRET) {`
- **Correction** : Refuser le démarrage si JWT_SECRET vaut la valeur d'exemple ou fait moins de 32 octets.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/js/app.js:23` (SEC-06) : `liste.innerHTML = ""` assigne une chaîne vide constante pour vider la liste, sans donnée externe. Les créneaux sont ensuite construits avec createElement et textContent, donc il n'y a pas de sink XSS.
- `src/routes/creneaux.js:13` (sql-concat) : Faux positif : `${colonne}` ne provient jamais directement de l'entrée utilisateur mais d'une liste blanche (`TRI`) ; la valeur par défaut est fixe, et `LIMIT ? OFFSET ?` sont paramétrés. L'attaquant ne peut pas injecter de SQL.

</details>

## Green IT

### F016 · mineure · `scripts/initialiser.js:7`

- **Règle** : LEARNED-38
- **Problème** : Les colonnes clés étrangères `creneau_id` et `nageur_id` de `reservations` (ainsi que `debut` de `creneaux`, filtre temporel) n'ont aucun CREATE INDEX, d'où un parcours complet de la table à chaque requête.
- **Extrait** : `creneau_id INTEGER, nageur_id INTEGER`
- **Correction** : Ajouter dans le db.exec `CREATE INDEX IF NOT EXISTS idx_reservations_creneau ON reservations(creneau_id)`, un index équivalent sur `nageur_id`, et un sur `creneaux(debut)`.

### F017 · mineure · `src/routes/creneaux.js:13`

- **Règle** : GREEN-13
- **Problème** : La colonne `fin` est lue en base et sérialisée pour chacun des 20 créneaux de chaque réponse. Pourtant, public/js/app.js (l.28 et l.32) n'utilise que id, debut, bassin et places_restantes. Cette donnée est calculée et transférée à chaque chargement et à chaque changement de tri, sans jamais être affichée.
- **Extrait** : `SELECT id, bassin, debut, fin, places_restantes FROM creneaux`
- **Correction** : Retirer `fin` du SELECT, ou l'afficher si elle est utile à l'usager.

### F018 · mineure · `src/routes/creneaux.js:21`

- **Règle** : LEARNED-39
- **Problème** : Le handler de `/affluence` recompile à chaque appel une requête SQL constante via `db.prepare`, et la même chose est faite pour les deux requêtes UPDATE/INSERT de la transaction `reserver`.
- **Extrait** : `db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get()`
- **Correction** : Préparer une seule fois au niveau du module (par ex. `const stmtAffluence = db.prepare(...)`, `stmtMaj`, `stmtInsert`) puis appeler `.get()`/`.run()` dans les handlers.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `public/index.html:14` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à imposer. Il a déjà width/height et c'est un SVG de 283 o.
- `public/js/app.js:58` (GREEN-12) : Piste scanner retenue comme constat unique (mineure, 60 s, continue onglet masqué), pas de doublon.

</details>

## Méthode

- Inventaire : 19 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 29 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 4 pistes soumises aux appels LLM, qui les confirment ou les écartent (4 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 1 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 1.62 $, durée : 95 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 0 faux positifs retirés, 0 constats changés d'axe, 7 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.
