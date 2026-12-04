# Rapport d'audit : `audit-05-piscine`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 0 | 1 | 0 | 1 |
| Sécurité | 1 | 1 | 2 | 4 |
| Green IT | 0 | 0 | 3 | 3 |
| **Total** | 1 | 2 | 5 | **8** |

### À corriger en priorité

- **F002** Sécurité · `.env.example:4` : Secret en dur en dur dans le code.

## Accessibilité

### F001 · majeure · `public/index.html:68`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/plan.svg" width="480" height="300">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).


## Sécurité

### F002 · critique · `.env.example:4`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `JWT_SECRET=remp***`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F003 · majeure · `scripts/initialiser.js:1`

- **Règle** : SEC-01
- **Problème** : Le commentaire en tête de fichier divulgue le mot de passe en clair du compte demo@tilleuls.example, que le script insère (ligne 12-13) dans la table nageurs à chaque exécution, y compris en production.
- **Extrait** : `Crée le schéma et un compte de démonstration`
- **Correction** : Retirer le mot de passe du commentaire et ne créer le compte de démonstration que hors production, ou générer un mot de passe aléatoire à l'initialisation puis l'afficher une seule fois.

### F004 · mineure · `package.json:15`

- **Règle** : SEC-17
- **Problème** : L'arborescence ne contient aucun lockfile (package-lock.json), donc les dépendances transitives de express, bcrypt ou jsonwebtoken ne sont pas figées et l'installation n'est pas reproductible.
- **Extrait** : `"dependencies": {`
- **Correction** : Générer et commiter `package-lock.json` (npm install) puis installer avec `npm ci` en CI et en production.

### F005 · mineure · `src/routes/creneaux.js:10`

- **Règle** : SEC-08
- **Problème** : `TRI[req.query.tri]` accepte les clés héritées du prototype (`constructor`, `toString`…), donc `colonne` devient une fonction interpolée dans le `ORDER BY` à la ligne 14, ce qui provoque une erreur SQL/500 déclenchable par n'importe quel visiteur (pas d'injection SQL possible).
- **Extrait** : `const colonne = TRI[req.query.tri] || "debut";`
- **Correction** : Utiliser `Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"` (ou définir `TRI` avec `Object.create(null)`/une `Map`) et vérifier que `req.query.tri` est une chaîne.


## Green IT

### F006 · mineure · `public/index.html:43`

- **Règle** : GREEN-03
- **Problème** : L'image séparatrice `vague.svg`, placée sous le tableau des horaires, n'a ni `width`/`height` ni `loading="lazy"`, ce qui provoque un décalage de mise en page et un chargement immédiat inutile.
- **Extrait** : `<img src="img/vague.svg" alt="" class="separateur">`
- **Correction** : Ajouter des attributs `width` et `height` à l'`<img>` de `vague.svg` ainsi que `loading="lazy"`, ou en faire un arrière-plan CSS.

### F007 · mineure · `public/js/app.js:4`

- **Règle** : GREEN-14
- **Problème** : `formaterHeure` recrée un `Intl.DateTimeFormat` (coûteux) à chaque appel, et elle est appelée deux fois par créneau dans la boucle de `chargerCreneaux` (lignes 28 et 32).
- **Extrait** : `return new Intl.DateTimeFormat("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));`
- **Correction** : Instancier le formateur une seule fois en constante de module (`const FORMAT_HEURE = new Intl.DateTimeFormat(...)`) et l'utiliser dans `formaterHeure`, en calculant aussi le texte une seule fois par créneau.

### F008 · mineure · `public/js/app.js:58`

- **Règle** : GREEN-12
- **Problème** : Le polling `setInterval(chargerAffluence, 60 * 1000)` appelle l'API chaque minute, même quand l'onglet est caché ou inactif, ce qui génère des requêtes inutiles.
- **Extrait** : `setInterval(chargerAffluence, 60 * 1000);`
- **Correction** : Suspendre le polling quand `document.hidden` est vrai (évènement `visibilitychange`) ou espacer l'intervalle, voire passer à des évènements serveur (SSE) pour `chargerAffluence`.


## Méthode

- Inventaire : 19 fichiers. Scanners déterministes (tailles, secrets, HTML) + 28 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).

