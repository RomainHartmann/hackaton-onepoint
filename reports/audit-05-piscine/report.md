# Rapport d'audit : `audit-05-piscine`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 1 | 1 | 2 |
| Sécurité | 1 | 1 | 3 | 5 |
| Green IT | 0 | 0 | 5 | 5 |
| **Total** | 1 | 2 | 9 | **12** |

### À corriger en priorité

- **F003** Sécurité · `.env.example:4` : Secret en dur en dur dans le code.

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F002 · mineure · `public/css/style.css:20`

- **Règle** : OTHER
- **Problème** : Le contour de focus `:focus-visible` en #f2a900 a un contraste d'environ 2:1 sur le fond blanc (`--fond`), inférieur au minimum de 3:1 exigé pour les indicateurs de focus (WCAG 1.4.11).
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Utiliser pour `:focus-visible` une couleur d'au moins 3:1 sur blanc, par exemple `var(--bleu)`, ou doubler l'outline orange d'un `box-shadow` sombre.


## Sécurité

### F003 · critique · `.env.example:4`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `JWT_SECRET=remp***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F004 · majeure · `scripts/initialiser.js:1`

- **Règle** : SEC-01
- **Problème** : Le commentaire en tête de `scripts/initialiser.js` écrit en clair le mot de passe du compte `demo@tilleuls.example` inséré à la ligne 12-13, donc si le script est lancé en production, un compte avec des identifiants publics et connus existe dans la table `nageurs`.
- **Extrait** : `Crée le schéma et un compte de démonstration`
- **Correction** : Retirer le mot de passe du commentaire et ne créer le compte de démonstration que hors production (ex. `if (process.env.NODE_ENV !== "production")`), ou le générer aléatoirement à l'exécution.

### F005 · mineure · `package.json:15`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json) n'apparaît dans l'arborescence du dépôt, donc les dépendances transitives de express, bcrypt ou jsonwebtoken ne sont pas figées et les installations ne sont pas reproductibles.
- **Extrait** : `"dependencies": {`
- **Correction** : Générer et commiter package-lock.json (npm install) puis utiliser `npm ci` pour les installations et le déploiement.

### F006 · mineure · `src/routes/auth.js:18`

- **Règle** : OTHER
- **Problème** : Quand l'email n'existe pas, `bcrypt.compare` n'est pas appelé, donc la réponse est nettement plus rapide et permet d'énumérer les emails valides par mesure de temps.
- **Extrait** : `const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));`
- **Correction** : Comparer systématiquement `motDePasse` à un hash factice constant lorsque `nageur` est absent pour égaliser le temps de réponse.

### F007 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08
- **Problème** : `req.query.tri` indexe directement l'objet `TRI` sans vérification de propriété propre, donc `?tri=constructor` ou `?tri=toString` renvoie une valeur héritée du prototype qui est interpolée dans le `ORDER BY` et provoque une erreur SQL (500) ; ce n'est pas une injection car la chaîne reste fixe.
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Utiliser `Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` (ou transformer `TRI` en `Map`) pour n'accepter que les clés prévues.


## Green IT

### F008 · mineure · `public/index.html:43`

- **Règle** : GREEN-03
- **Problème** : L'image séparateur vague.svg, placée sous le tableau des horaires, n'a ni width/height ni loading="lazy", ce qui provoque un chargement immédiat et un décalage de mise en page.
- **Extrait** : `<img src="img/vague.svg" alt="" class="separateur">`
- **Correction** : Ajouter width, height et loading="lazy" à l'<img> de vague.svg.

### F009 · mineure · `public/index.html:68`

- **Règle** : GREEN-03
- **Problème** : L'image plan.svg, située en bas de page dans la section #acces, n'a pas d'attribut loading="lazy" et est donc chargée dès l'ouverture de la page.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter loading="lazy" (et decoding="async") à l'<img> de plan.svg.

### F010 · mineure · `public/js/app.js:4`

- **Règle** : GREEN-14
- **Problème** : formaterHeure recrée un Intl.DateTimeFormat (coûteux) à chaque appel, et il est appelé deux fois par créneau dans la boucle de chargerCreneaux.
- **Extrait** : `return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));`
- **Correction** : Instancier le Intl.DateTimeFormat une seule fois en constante au niveau du module et la réutiliser dans formaterHeure.

### F011 · mineure · `public/js/app.js:52`

- **Règle** : GREEN-11
- **Problème** : Après chaque réservation, reserver() relance chargerCreneaux() qui re-télécharge et reconstruit toute la liste, sans cache ni mise à jour ciblée.
- **Extrait** : `chargerCreneaux();`
- **Correction** : Mettre à jour uniquement la ligne du créneau réservé (places_restantes) à partir de la réponse du POST au lieu de recharger toute la liste.

### F012 · mineure · `public/js/app.js:58`

- **Règle** : GREEN-12
- **Problème** : chargerAffluence relance un fetch toutes les 60 s en permanence, même quand l'onglet est caché, ce qui génère des requêtes réseau inutiles.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Suspendre le setInterval quand document.hidden (événement visibilitychange) ou remplacer le polling par SSE/WebSocket ou un intervalle plus long.


## Méthode

- Inventaire : 19 fichiers. Scanners déterministes (tailles, secrets, HTML) + 28 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).

