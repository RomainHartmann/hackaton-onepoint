# Journal d'auto-amélioration : `audit-04-spa-react`

Boucle jusqu'à épuisement : 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 10 | 7 | 1 | 5 | Accessibilité 7/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 0 | 1 | 0 | 0 | Accessibilité 8/10, Sécurité 8/10, Green IT 9/10 |
| 3 | Sécurité | 0 | 0 | 0 | 0 | Sécurité 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-121 [a11y] (mineure) Dans un composant React/Vue qui affiche plusieurs vues par rendu conditionnel (vue === 'x' && ...), vérifier que chaque branche contient son propre <h1> : si le seul <h1> est dans une branche, les autres vues n'ont pas de titre principal (WCAG 1.3.1 / 2.4.6).
- LEARNED-122 [a11y] (mineure) Un gestionnaire de suppression qui appelle directement l'API (delete, DELETE, remove) sans étape de confirmation (confirm, dialogue) ni possibilité d'annuler doit être signalé (WCAG 3.3.4).
- LEARNED-123 [security] (mineure) Dans un composant ou module front qui gère la déconnexion, vérifier qu'elle appelle une route serveur d'invalidation du jeton/de la session ; si elle se limite à vider localStorage/sessionStorage ou un cookie côté client, signaler qu'un jeton déjà volé reste valable après la déconnexion.
- LEARNED-124 [green] (mineure) Dans une configuration de bundler (vite, webpack, rollup), signaler `sourcemap: true` ou `devtool: 'source-map'` pour le build de production : des fichiers .map volumineux sont générés et déployés pour rien. Préférer false ou 'hidden' sans les déployer.
- LEARNED-125 [green] (mineure) Pour un fichier de police .ttf/.otf issu d'une bibliothèque d'icônes ou d'un build, vérifier si une version .woff2 du même nom existe à côté. Si c'est le cas, ne pas signaler le .ttf comme un téléchargement, car c'est un repli que les navigateurs modernes ne chargent pas. Signaler plutôt la feuille qui déclare toutes les familles.

**Faux positifs retirés :**
- `src/App.jsx:24` : Doublon de `index.html:2`. L'attribut lang se déclare sur <html> dans index.html, déjà signalé. Le <div className="app"> de App.jsx:24 n'est pas l'endroit où le corriger, et moment.locale ne relève pas de ce critère.
- `src/App.jsx:30` : Le contrôle activé lors de la déconnexion est le bouton « Se déconnecter » de Connexion.jsx, pas l'onglet Administration (un div non focalisable, déjà couvert par `src/App.jsx:28`). La perte de focus est déjà signalée en `src/components/Connexion.jsx:23`. Que la vue admin reste affichée après la déconnexion est un défaut fonctionnel ou de sécurité, pas un problème d'accessibilité.
- `src/components/ListeEvenements.jsx:32` : main.jsx importe "moment/min/locales" et App.jsx:12 appelle moment.locale("fr") de façon globale. Dans cette SPA, tout est dans un seul bundle chargé sur toutes les vues : les dates de ListeEvenements s'affichent donc en français (LEARNED-102).
- `dist/assets/index-B_TXm7Th.js.map:1` : Doublon : même JWT (`ADMIN_TOKEN` de src/config.js:4) déjà signalé en `src/config.js:4` (source) et `dist/assets/index-B_TXm7Th.js:234` (bundle). La sourcemap ne fait que recopier le source ; une seule cause racine, une seule révocation. L'exposition par la sourcemap est par ailleurs déjà couverte par `vite.config.js:11`.
- `src/components/Connexion.jsx:13` : Doublon de `src/api.js:7` : même cause racine (jeton de session conservé dans localStorage), signalée une fois à l'écriture (Connexion.jsx:13) et une fois à la lecture (api.js:7). Un seul constat suffit.
- `.github/workflows/deploy.yml:21` : Doublon de `package.json` (absence de lockfile), déjà répété en `Dockerfile:5` : trois constats pour la même cause racine. Le risque d'exécution de scripts d'installation avec les secrets FTP est déjà porté par `.github/workflows/deploy.yml:15`.
- `Dockerfile:5` : Doublon de `package.json` (absence de lockfile) : même cause racine vue depuis le Dockerfile, sans impact distinct.

**Oublis ajoutés (extrait vérifié) :**
- `src/components/Connexion.jsx:39` [a11y] Le champ e-mail du formulaire de connexion n'a ni <label>, ni aria-label, ni aria-labelledby : le placeholder est son seul libellé. Il disparaît dès la saisie et n'est pas un nom fiable. WCAG 1.3.1, 3.3.2 et 4.1.2 (RGAA 11.1) en échec.
- `src/components/Connexion.jsx:46` [a11y] Le champ mot de passe n'a pas de label associé : son seul libellé est le placeholder. Le formulaire de connexion est donc mal identifié par les lecteurs d'écran. WCAG 1.3.1, 3.3.2 et 4.1.2 en échec.
- `src/App.jsx:54` [a11y] Le lien « Annuaire des associations » du pied de page n'a pas de couleur propre dans app.css. Il garde donc la couleur de lien de Bootstrap 5 (#0d6efd, importé dans main.jsx) sur le fond #f4f6f8 de .pied. Le contraste est d'environ 4,2:1, sous le seuil de 4.5:1 pour du texte normal. WCAG 1.4.3 en échec.
- `src/components/Bandeau.jsx:20` [green] Les trois PNG de 3,3 à 4 Mo sont rendus en même temps dès le premier affichage, soit environ 11 Mo téléchargés sur chaque visite, y compris sur mobile. Le bandeau ne fait que 360 px de haut (app.css:48), et deux images sur trois sont invisibles (opacity 0). Il n'y a ni srcset ni sizes : l'image n'est pas adaptée à sa taille d'affichage. Ce constat s'ajoute au simple poids de fichier (F068-F079).
- `src/components/Administration.jsx:12` [a11y] Un clic sur « Supprimer » efface définitivement l'inscription d'une personne, sans confirmation et sans possibilité d'annuler. Un appui accidentel au clavier ou une mauvaise ligne ne peut pas être rattrapé. WCAG 3.3.4 en échec : suppression de données dans un système de stockage.
- `src/components/Graphique.jsx:33` [a11y] Le seul <h1> de l'application est rendu dans la branche vue === "agenda" de App.jsx. Les vues Statistiques et Administration (Administration.jsx:17) commencent donc par un <h2> et n'ont aucun titre principal. La structure de titres est incohérente selon la vue. WCAG 1.3.1 / 2.4.6 (RGAA 9.1).
- `src/components/ListeEvenements.jsx:31` [a11y] Les titres des cartes d'événement sont des <h3> placés directement sous le <h1> « Agenda des associations », sans <h2> entre les deux. Ce saut de niveau h1 → h3 fausse la navigation par titres. WCAG 1.3.1 (RGAA 9.1).
- `.gitignore:1` [security] Le .gitignore n'exclut que `node_modules/` et `.DS_Store` : ni `dist/` ni `.env*`, `*.pem`, `*.key`. C'est la cause racine du bundle et de la sourcemap commités (dist/assets/index-B_TXm7Th.js et .map, qui contiennent le JWT d'administration), et un futur `.env` local serait commité puis copié dans l'image par `COPY . .`. Le rapport signale les conséquences mais aucun constat ne vise ce fichier.
- `src/components/Connexion.jsx:22` [security] La déconnexion se limite à vider le stockage local : aucun appel à l'API n'invalide le jeton de session. Un jeton déjà capté (lecture de localStorage par la XSS stockée de ListeEvenements, trafic HTTP en clair vers l'API, console journalisée par src/api.js:13) reste donc utilisable après que la victime s'est déconnectée.
- `vite.config.js:11` [green] Les sourcemaps sont activées pour le build de production : dist/assets/index-B_TXm7Th.js.map est généré, commité, puis renvoyé par FTP à chaque déploiement (la boucle deploy.yml envoie tous les fichiers de dist/). C'est un fichier volumineux, aussi gros que le bundle ou plus, stocké et transféré pour rien en production.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- `src/config.js:4` : Doublon de `src/api.js:19` (LEARNED-95) : même cause racine, le JWT `ADMIN_TOKEN` défini dans src/config.js:4 et utilisé dans src/api.js:19. `src/config.js:4` n'ajoute ni déclencheur ni impact (« JWT en dur dans le code ») alors que `src/api.js:19` décrit déjà l'extraction depuis le bundle et l'accès à l'API d'administration. Fusionner en un seul constat, en citant la ligne de définition.

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

