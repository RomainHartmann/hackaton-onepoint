# Journal d'auto-amélioration : `audit-04-spa-react`

Boucle jusqu'à épuisement : 4 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 10 | 6 | 0 | 6 | Accessibilité 7/10, Sécurité 7/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 1 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 8/10, Green IT 9/10 |
| 3 | Sécurité | 0 | 1 | 0 | 0 | Sécurité 8/10 |
| 4 | Sécurité | 0 | 0 | 0 | 0 | Sécurité 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-158 [a11y] (mineure) Un &lt;button> dont l'icône, la classe ou le libellé changent selon un état booléen (favori, j'aime, actif/inactif) doit exposer cet état par aria-pressed (ou un libellé qui change, par exemple « Retirer des favoris ») ; sinon signaler un état non restitué (WCAG 4.1.2).
- LEARNED-159 [a11y] (majeure) Dans un composant de formulaire, chaque &lt;input> qui n'a qu'un placeholder doit être signalé comme champ sans étiquette, même s'il a un type explicite (email, password) : le type ne donne pas de nom accessible (WCAG 1.3.1 / 3.3.2).
- LEARNED-160 [security] (majeure) Dans un composant front d'administration, vérifier quel client HTTP porte les appels : s'ils utilisent un jeton statique ou partagé au lieu du jeton de session de l'utilisateur connecté, signaler que le serveur ne peut ni contrôler le rôle ni attribuer l'action, et que tout contrôle de rôle côté client devient le seul rempart.
- LEARNED-161 [security] (mineure) Quand un même secret ou une même cause racine apparaît dans la source, dans son fichier d'usage, dans le bundle et dans la sourcemap, n'émettre qu'un seul constat à la ligne de définition et lister les autres emplacements dans sa description, au lieu d'un constat par fichier.
- LEARNED-162 [green] (mineure) Dans une configuration de bundler, signaler tout relèvement du seuil d'alerte de taille (chunkSizeWarningLimit, performance.maxAssetSize/hints: false) au-delà de la valeur par défaut. Cela masque un bundle obèse au lieu de le découper.
- LEARNED-163 [green] (mineure) Dans un composant rendu sous condition (onglet, route) qui fait un fetch dans son useEffect au montage, vérifier qu'un cache existe (état remonté au parent, React Query/SWR, Map module). Sinon, signaler qu'à chaque retour sur l'onglet la même requête est refaite.

**Faux positifs retirés :**
- `src/components/ListeEvenements.jsx:32` : src/main.jsx:6 importe `moment/min/locales` et src/App.jsx:12 appelle `moment.locale("fr")`. Dans cette SPA à bundle unique (un seul point d'entrée), ce réglage global s'applique à tous les appels, y compris celui de ListeEvenements, et le bundle dist contient bien « janvier ». Les dates s'affichent en français, donc WCAG 3.1.2 n'est pas en échec (voir LEARNED-102).
- `src/components/FiltreCategorie.jsx:15` : Le chevron Font Awesome est rendu en pseudo-élément ::before avec un glyphe de la zone d'usage privé, à l'intérieur d'un div déjà signalé (`src/components/FiltreCategorie.jsx:14`). Il n'y a ni rôle inexistant, ni attribut aria-* erroné, ni aria-hidden sur un élément focusable : A11Y-18 ne s'applique pas. Ajouter aria-hidden est une bonne pratique, mais aucun critère WCAG A/AA n'est démontré en échec.
- `dist/assets/index-B_TXm7Th.js.map:1` : Doublon de `dist/assets/index-B_TXm7Th.js:234` et `src/config.js:4` : c'est le même JWT `ADMIN_TOKEN` (une seule occurrence dans la sourcemap, issue de `src/config.js:4`). Même cause racine, même révocation ; la sourcemap est déjà couverte par `dist/assets/index-B_TXm7Th.js.map`/`vite.config.js:11`. À fusionner dans `src/config.js:4` (LEARNED-95) au lieu de compter un quatrième critique.
- `src/api.js:19` : Doublon de `src/config.js:4` : `src/api.js:19` ne contient aucun secret, il ne fait qu'utiliser `ADMIN_TOKEN` défini dans `src/config.js:4` (la description le reconnaît elle-même). L'usage doit être cité dans la description de `src/config.js:4`, pas compté comme un secret en dur distinct sous SEC-01.
- `src/api.js:13` : L'impact décrit n'existe pas dans le code : l'instance `api` ne sert qu'à `/evenements`, `/stats/frequentation` (données publiques) et `/auth/connexion` (le propre jeton de l'utilisateur, déjà lisible dans `localStorage`). Les « données d'autres inscrits » passent par `adminApi`, qui n'a pas cet intercepteur. Le log reste dans la console du navigateur, sans collecte : exclu par LEARNED-73.
- `src/api.js:7` : Doublon de `src/components/Connexion.jsx:13` : même cause racine (jeton de session conservé dans `localStorage`). `src/api.js:7` n'en est que la lecture ; le choix de stockage est fait à `Connexion.jsx:13`. Un seul constat suffit, avec la lecture citée dans sa description.

**Oublis ajoutés (extrait vérifié) :**
- `src/components/Connexion.jsx:39` [a11y] Les deux champs du formulaire de connexion (e-mail ligne 39, mot de passe ligne 46) n'ont qu'un placeholder pour libellé : pas de &lt;label>, pas d'aria-label. Le placeholder disparaît dès la saisie, et selon le lecteur d'écran le champ n'a pas de nom fiable. Le formulaire essentiel de l'application n'est pas étiqueté (WCAG 1.3.1, 3.3.2, 4.1.2).
- `src/App.jsx:54` [a11y] Le lien « Annuaire des associations » du pied de page prend la couleur de lien par défaut de Bootstrap 5 (#0d6efd), car `.pied` ne définit que la couleur du texte. Sur le fond #f4f6f8 de `.pied`, le contraste est d'environ 4,2:1, sous le seuil de 4,5:1 (WCAG 1.4.3). Ce problème est distinct de F022, qui ne porte que sur le texte des paragraphes.
- `src/components/Administration.jsx:8` [security] L'espace d'administration n'utilise jamais le jeton de la personne connectée : la lecture des inscrits (nom, e-mail, téléphone, ligne 8) et la suppression (`adminApi.delete`, ligne 12) passent par le compte de service partagé `adminApi`. L'API ne peut donc ni vérifier le rôle de l'appelant ni attribuer une action. Combiné au contrôle de rôle purement client de `App.jsx` (F043), un visiteur qui écrit `{"role":"admin"}` dans `localStorage` obtient un panneau pleinement fonctionnel : il lit les données personnelles de tous les inscrits et supprime des inscriptions sans s'être connecté. Le rapport signale le jeton (F037/F039) mais pas ce chemin d'accès, dont la correction est différente.
- `src/main.jsx:3` [green] Toute la feuille Bootstrap (~230 Ko non compressés, ~30 Ko gzip) est importée globalement alors que le code n'utilise que 4 classes du framework : `container` (App.jsx:39), puis `table` et `btn btn-sm btn-danger` dans la seule vue Administration, réservée aux admins. Chaque visiteur télécharge et analyse des centaines de règles CSS jamais appliquées. Le constat F114 ne vise que le JS de Bootstrap, pas sa feuille CSS.
- `src/App.jsx:27` [a11y] Avant le &lt;main>, la page répète le logo, le menu de navigation, le formulaire de connexion et le bandeau. Il n'existe aucun lien d'évitement vers le contenu principal, donc l'utilisateur au clavier doit traverser tout l'en-tête sur chaque vue (WCAG 2.4.1).
- `src/components/ListeEvenements.jsx:36` [a11y] Le bouton favori est un bouton à bascule, mais son état (ajouté ou non aux favoris) n'est rendu que par le changement visuel de l'icône, plein ou vide. Aucun aria-pressed n'expose cet état, donc un utilisateur de lecteur d'écran ne sait pas si l'événement est en favori (WCAG 4.1.2). Ce constat s'ajoute à F010, qui ne porte que sur l'absence de nom.
- `src/styles/app.css:20` [a11y] `.entete` est en display:flex sans flex-wrap, et aucune media query ne le modifie. Sur une même ligne, il aligne le logo, trois onglets, deux champs de saisie et un bouton, avec un gap de 2rem et un padding de 2rem. La largeur dépasse nettement 320px CSS, ce qui provoque un défilement horizontal au zoom 400 % ou sur mobile (WCAG 1.4.10).
- `.gitignore:1` [security] Le `.gitignore` ne contient que `node_modules/` et `.DS_Store` : ni `dist/`, ni `.env*`, ni `*.pem` / `*.key`. C'est la cause racine des constats F035, F036 et F055 : le dossier de build est commité avec le bundle et la sourcemap de 4 Mo qui embarquent le jeton d'administration, et un futur `.env` (étape logique pour sortir `ADMIN_TOKEN` du code) serait commité de la même façon, puis copié dans l'image par `COPY . .`.
- `vite.config.js:12` [green] Le seuil d'alerte de taille de chunk passe de 500 Ko à 5 Mo. L'avertissement de Vite sur le bundle unique, qui contient moment avec toutes ses locales, lodash, jQuery, chart.js et Bootstrap, est ainsi masqué. L'obésité du JS n'est plus signalée au build, alors qu'aucun découpage (manualChunks, import()) n'est configuré.
- `src/App.jsx:44` [green] ListeEvenements est démonté dès qu'on quitte l'onglet Agenda (rendu conditionnel `vue === "agenda"`) et ne met rien en cache. Chaque retour sur l'onglet refait le GET /evenements complet (liste entière, non paginée), alors que les données sont déjà venues. Ce problème persiste une fois corrigé le tableau de dépendances (F071).

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- `index.html:4` [security] La page ne définit aucune Content-Security-Policy (ni balise meta, ni configuration serveur dans le dépôt), alors qu'elle charge trois scripts tiers (lignes 8 à 10) et que le bundle contient un sink XSS alimenté par l'API (`dangerouslySetInnerHTML` sur `evenement.description`, `src/components/ListeEvenements.jsx:34`). Une description d'événement piégée ou un script tiers compromis peut donc exécuter du code sans restriction, lire `localStorage.jeton` et l'exfiltrer vers n'importe quel domaine. `dist/index.html` a le même défaut.

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- `dist/assets/index-B_TXm7Th.js:234` : Doublon de `src/config.js:4` : c'est le même `ADMIN_TOKEN` défini à `src/config.js:4`, simplement recopié par le build dans le bundle. Même cause racine et même correction (révoquer le jeton, le sortir du code client). Le constat jumeau sur la sourcemap a déjà été retiré pour cette raison ; l'emplacement `dist/assets/index-B_TXm7Th.js` doit être cité dans la description de `src/config.js:4` (LEARNED-161/LEARNED-95), pas compté comme un second constat critique.

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

## Round 4

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

