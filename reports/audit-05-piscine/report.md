# Rapport d'audit : `audit-05-piscine`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 1 | 2 | 3 |
| Sécurité | 0 | 1 | 5 | 6 |
| Green IT | 0 | 0 | 4 | 4 |
| **Total** | 0 | 2 | 11 | **13** |

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F002 · mineure · `public/css/style.css:20`

- **Règle** : A11Y-12
- **Problème** : L'indicateur de focus jaune #f2a900 sur fond blanc a un contraste d'environ 1,9:1. C'est sous le minimum de 3:1 exigé pour les composants non textuels (WCAG 1.4.11 / 2.4.11). Le focus est donc peu visible sur tout le contenu principal.
- **Extrait** : `outline: 3px solid #f2a900;`
- **Correction** : Utiliser une couleur de focus d'au moins 3:1 contre le blanc et le bleu (ex. double contour sombre + clair) ou adapter la couleur selon le fond.

### F003 · mineure · `public/js/app.js:50`

- **Règle** : LEARNED-01
- **Problème** : Le résultat de la réservation (succès/échec) est écrit dans la zone d'affluence, loin du bouton activé, et écrase l'information d'affluence. Le message est annoncé hors contexte, puis il est remplacé au prochain polling. La liste des créneaux rechargée n'est pas annoncée non plus.
- **Extrait** : `document.getElementById("texte-affluence").textContent =`
- **Correction** : Ajouter une zone de statut dédiée (role="status") dans la section #creneaux pour le résultat de la réservation, et laisser #texte-affluence réservé à l'affluence.


## Sécurité

### F004 · majeure · `scripts/initialiser.js:1`

- **Règle** : SEC-01
- **Problème** : Le mot de passe en clair du compte demo@tilleuls.example est documenté dans le commentaire et le script l'insère sans condition dans la table nageurs, ce qui crée un identifiant connu et valide en production si le script y est exécuté.
- **Extrait** : `Crée le schéma et un compte de démonstration`
- **Correction** : Ne pas documenter le mot de passe, lire le mot de passe et l'email du compte démo depuis des variables d'environnement, et n'insérer ce compte que si NODE_ENV n'est pas 'production'.

### F005 · mineure · `.gitignore:3`

- **Règle** : LEARNED-15
- **Problème** : Le .gitignore n'exclut que `.env` exactement. Les variantes `.env.local` ou `.env.production` et les clés `*.pem` / `*.key` ne sont pas ignorées et peuvent être commitées par erreur.
- **Extrait** : `.env`
- **Correction** : Ajouter `.env*` avec `!.env.example`, ainsi que `*.pem` et `*.key`.

### F006 · mineure · `package.json:15`

- **Règle** : LEARNED-20
- **Problème** : Aucun lockfile (package-lock.json ou yarn.lock) n'est présent à côté de package.json dans l'arborescence, donc les dépendances transitives de express, bcrypt ou jsonwebtoken ne sont pas figées et les installations ne sont pas reproductibles.
- **Extrait** : `"dependencies": {`
- **Correction** : Générer et commiter un package-lock.json (`npm install`) puis utiliser `npm ci` pour les installations en CI et en production.

### F007 · mineure · `public/js/app.js:42`

- **Règle** : A11Y-11
- **Problème** : La redirection pointe vers `connexion.html`, une page absente du dépôt. Aucun parcours ne permet d'obtenir un jeton, donc la réservation est inaccessible en pratique et l'utilisateur tombe sur une 404.
- **Extrait** : `window.location.href = "connexion.html?retour=" + encodeURIComponent("#creneaux");`
- **Correction** : Ajouter la page de connexion (formulaire accessible appelant /api/auth/connexion) ou retirer la redirection.

### F008 · mineure · `src/routes/auth.js:20`

- **Règle** : LEARNED-24
- **Problème** : Le jeton signé dans la route /connexion expire après 30 jours sans mécanisme de révocation ni jeton de rafraîchissement, donc un jeton volé reste utilisable pendant un mois.
- **Extrait** : `{ algorithm: "HS256", expiresIn: "30d" }`
- **Correction** : Réduire `expiresIn` à 24 h au plus (par exemple "15m" ou "1h") et ajouter un jeton de rafraîchissement ou une liste de révocation.

### F009 · mineure · `src/routes/creneaux.js:37`

- **Règle** : LEARNED-23
- **Problème** : La route POST /:id/reservation ne vérifie pas si `req.utilisateur.id` a déjà réservé ce créneau et `reserver` décrémente `places_restantes` à chaque appel, donc un seul compte peut épuiser toutes les places en répétant la requête.
- **Extrait** : `if (!reserver(id, req.utilisateur.id)) return res.status(409).json({ erreur: "Créneau complet" });`
- **Correction** : Dans `reserver`, refuser la réservation si une ligne (creneau_id, nageur_id) existe déjà (ou ajouter une contrainte UNIQUE sur `reservations(creneau_id, nageur_id)` et renvoyer 409), et ajouter un quota par utilisateur.


## Green IT

### F010 · mineure · `public/index.html:43`

- **Règle** : GREEN-03
- **Problème** : L'image séparatrice vague.svg, située sous la ligne de flottaison, n'a ni `width`/`height` ni `loading="lazy"`, donc elle est chargée immédiatement et provoque un décalage de mise en page.
- **Extrait** : `<img src="img/vague.svg" alt="" class="separateur">`
- **Correction** : Ajouter `width`, `height` et `loading="lazy"` à l'`<img>` de vague.svg (ou l'intégrer en fond CSS).

### F011 · mineure · `public/js/app.js:4`

- **Règle** : GREEN-14
- **Problème** : `formaterHeure` instancie un nouvel `Intl.DateTimeFormat` à chaque appel, soit deux fois par créneau dans la boucle de `chargerCreneaux`, ce qui est coûteux à recréer.
- **Extrait** : `return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));`
- **Correction** : Créer le formateur une seule fois au niveau module (`const formateurHeure = new Intl.DateTimeFormat(...)`) et l'utiliser dans `formaterHeure`.

### F012 · mineure · `public/js/app.js:58`

- **Règle** : GREEN-12
- **Problème** : Le polling `setInterval(chargerAffluence, 60 * 1000)` relance un fetch toutes les minutes, même quand l'onglet est masqué, alors que l'affluence pourrait être rafraîchie sur évènement (visibilité de l'onglet, après une réservation) ou via SSE.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Suspendre le polling quand `document.hidden` est vrai (évènement `visibilitychange`) ou espacer l'intervalle, voire passer à Server-Sent Events pour `chargerAffluence`.

### F013 · mineure · `src/routes/creneaux.js:16`

- **Règle** : GREEN-16
- **Problème** : La liste des créneaux contient `places_restantes`, une donnée qui change à chaque réservation, mais elle est mise en cache 60 s en `public`. Après une réservation, `chargerCreneaux()` peut recevoir la réponse en cache et afficher un nombre de places périmé. La requête est alors refaite pour rien.
- **Extrait** : `res.set("Cache-Control", "public, max-age=60");`
- **Correction** : Utiliser `no-cache` avec un ETag (revalidation conditionnelle 304) ou un max-age très court, et contourner le cache après une réservation.


## Méthode

- Inventaire : 19 fichiers. Scanners déterministes (tailles, secrets, HTML) + 28 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 1 faux positifs retirés, 5 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
