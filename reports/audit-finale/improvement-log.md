# Journal d'auto-amélioration : `audit-finale`

Boucle jusqu'à épuisement : 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 10 | 10 | 0 | 5 | Accessibilité 7/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 2 | 1 | 0 | 2 | Accessibilité 9/10, Sécurité 9/10, Green IT 8/10 |
| 3 | Accessibilité, Green IT | 0 | 0 | 0 | 0 | Accessibilité 9/10, Green IT 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-128 [a11y] (majeure) Un setInterval qui modifie l'apparence d'éléments visibles (className, style, couleur), même sans toucher à leur texte, est une mise à jour automatique : sans contrôle natif pause/arrêt, signaler WCAG 2.2.2.
- LEARNED-129 [a11y] (mineure) Si une action déclenchée par un fetch/POST se conclut par location.reload() ou une redirection sans écrire de message de résultat ni gérer l'échec, signaler l'absence de message d'état (WCAG 4.1.3 / 3.3.1).
- LEARNED-130 [security] (majeure) Dans un fichier de routes, quand un handler transmet une erreur de base de données à next(err) et que la requête est construite avec une entrée utilisateur, signaler la fuite de stack trace et de message SQL en majeure en citant l'entrée qui la déclenche (ex. une apostrophe), sans attendre de voir le fichier serveur.
- LEARNED-131 [security] (mineure) Dans une vue ou un formulaire, quand la valeur d'un champ (option, hidden) est un fragment de code ou d'expression, signaler « expression fournie par le client, sink à confirmer » sans présumer du langage (SQL ou eval) ; ne pas émettre depuis un manifeste, un schéma ou une vue un constat qui ne fait que supposer une faille située dans un autre fichier.
- LEARNED-132 [green] (mineure) Dans un script client, signaler tout fetch/XHR dont le callback appelle location.reload() (ou réaffecte location.href vers la même page) : la page entière et ses ressources sont rechargées au lieu de mettre à jour le DOM avec la réponse, même quand la requête a échoué.

**Faux positifs retirés :**
- `views/partials/entete.ejs:20` : #carte-fond porte la classe .carte-fond, qui est en display:none (style.css:21-24). Le conteneur Leaflet n'est donc jamais rendu, ni visuellement ni dans l'arbre d'accessibilité : aucun impact a11y.
- `views/index.ejs:29` : Chaque lien « Voir » est dans le même <li> que son <h3> « départ → arrivée » (index.ejs:27-29). Le contexte du lien suffit donc à WCAG 2.4.4 (A). Il n'y a pas de critère A/AA en échec.
- `views/index.ejs:1` : Doublon de `views/partials/entete.ejs:2` : index.ejs:1 ne fait qu'inclure le partiel. L'absence de lang se trouve dans partials/entete.ejs:2, déjà signalée par `views/partials/entete.ejs:2`.
- `views/index.ejs:12` : Classe de faille erronée : `filtre` n'est jamais concaténé dans du SQL. routes/trajets.js:23 le passe à `eval()` comme expression JavaScript (`trajet.prix <= 3` est du JS appliqué à chaque ligne). La vraie faille est déjà `routes/trajets.js:23` (SEC-07) ; ce constat est un doublon mal qualifié.
- `db.js:10` : Aucun chemin atteignable : aucune route serveur n'insère dans `reservations`. `/api/reserver/:id`, appelée par public/js/carte.js:18, n'existe ni dans routes/trajets.js ni dans routes/compte.js. L'épuisement des places par un compte est donc impossible dans ce dépôt.
- `views/index.ejs:28` : Doublon de `routes/trajets.js:17` : même cause racine (la route publique `GET /` sélectionne `m.telephone` et `m.email`), signalée une seconde fois côté vue.
- `package.json:9` : Constat spéculatif déduit du manifeste (« en clair ou crypto, à vérifier ») ; le fait réel est déjà `routes/compte.js:8` (SHA-1 sans sel dans routes/compte.js:8).
- `package.json:14` : L'absence de paquets dans le manifeste n'est pas une faille en soi ; les impacts réels sont déjà couverts par `server.js:8` (en-têtes), `routes/compte.js:11` (limitation de débit) et `routes/compte.js:27`/`server.js:17` (CSRF).
- `package.json:7` : Doublon de `server.js:28` (même absence de NODE_ENV=production et de middleware d'erreur), formulé « à confirmer » depuis package.json.
- `db.js:7` : Doublon de `routes/compte.js:22` : même cause racine (jeton de réinitialisation sans expiration), et aucune route ne vérifie ce jeton, donc « reste valable indéfiniment » n'a pas d'impact propre.

**Oublis ajoutés (extrait vérifié) :**
- `public/js/carte.js:7` [a11y] Sur la page trajet, un setInterval interroge /api/places toutes les 2 s puis réécrit la classe (libre/prise) de chaque pastille. La zone visible des places change donc toute seule, sans aucun contrôle pour mettre en pause ou arrêter la mise à jour (WCAG 2.2.2 Mettre en pause, arrêter, masquer ; RGAA 13.8).
- `routes/trajets.js:20` [security] Le rapport classe la fuite de stack trace en mineure (F043, F053) faute de déclencheur, alors qu'il existe sur cette route publique : `GET /?ville='` casse la requête SQL concaténée, l'erreur SQLite part dans `next(err)` et, sans middleware d'erreur ni NODE_ENV=production, Express renvoie au visiteur anonyme le message SQLITE_ERROR et la stack trace avec les chemins absolus du serveur. Cela donne un oracle d'erreur qui facilite l'injection SQL de la ligne 18. Même effet sur `routes/compte.js:14` et sur `hacher()` quand `mdp` est absent.
- `routes/trajets.js:26` [green] Le champ `position`, obtenu par un appel HTTP de géocodage pour chaque trajet, n'est jamais lu par views/index.ejs : aucune référence à `t.position` dans le template. Tout l'appel externe est donc inutile à chaque affichage de la page d'accueil, et pas seulement mal mis en cache comme l'indique F066.
- `routes/trajets.js:27` [a11y] La date des trajets est formatée avec moment, avec les noms de jour et de mois, sans locale. Aucun moment.locale('fr') n'existe dans le dépôt. La page française affiche donc « Monday 3 March à 08h00 » : un passage en anglais qui n'est pas balisé comme tel (WCAG 3.1.2).
- `public/js/carte.js:18` [a11y] reserver() envoie la réservation puis recharge la page sans aucun message de succès ou d'échec, et la promesse n'a même pas de catch. L'utilisateur de lecteur d'écran ne sait pas si sa réservation a réussi, et le focus revient en haut de page (WCAG 4.1.3 Messages d'état, 3.3.1).
- `.gitignore:1` [security] Le .gitignore n'exclut que `node_modules/` : ni `.env*`, ni les clés (*.pem, *.key), ni la base `covoit.db` créée à la racine par db.js. C'est la cause du `.env` commité (F021), et la base contenant e-mails, téléphones, hashes SHA-1 et jetons de réinitialisation partira au prochain `git add .`.
- `routes/compte.js:16` [security] Aucune route de déconnexion n'existe dans le projet (aucun `session.destroy`) et le cookie n'a ni `maxAge` ni expiration côté serveur. Sur un poste partagé du campus, la session reste ouverte tant que le navigateur n'est pas fermé, et un identifiant de session volé (cookie lisible en JS, XSS stockée de trajet.ejs) ne peut être révoqué qu'en redémarrant le processus.
- `views/partials/entete.ejs:8` [security] F054 ne couvre que le script Leaflet. Les deux feuilles de style tierces (unpkg ligne 7, cdnjs ligne 8) sont chargées sur toutes les pages sans `integrity` ni `crossorigin`. Un CDN compromis peut injecter du CSS qui exfiltre des données (sélecteurs d'attributs sur le formulaire de connexion) ou maquille l'interface.
- `routes/trajets.js:17` [green] La requête de la page d'accueil rapatrie `m.email` et toutes les colonnes de trajets (`t.*`, dont conducteur_id), alors que le template n'affiche ni l'email ni conducteur_id. Ces données sont lues puis gardées en mémoire pour rien à chaque recherche.
- `public/js/carte.js:18` [green] Après la réservation, la page est entièrement rechargée (HTML, Leaflet, Font Awesome, images de plusieurs Mo si le cache est expiré, iframe de carte). Le rechargement a lieu même en cas d'échec : la route /api/reserver n'existe pas, donc la réponse est un 404. Mettre à jour les pastilles de places à partir de la réponse suffirait.

## Round 2

**Règles apprises :**
- LEARNED-133 [a11y] (mineure) Dans une feuille CSS, si un élément graphique sans texte porte une information (pastille d'état, indicateur, jauge, icône colorée), calculer le contraste de son background ou de sa border avec le fond adjacent. En dessous de 3:1, le signaler (WCAG 1.4.11), indépendamment du constat « information par la couleur seule ».
- LEARNED-134 [green] (mineure) Avant de signaler qu'un widget est initialisé sans vérifier que son conteneur existe, chercher si ce conteneur est déclaré dans un gabarit commun (en-tête ou layout inclus partout). Si c'est le cas, la vérification ne servirait à rien : signaler plutôt le conteneur masqué ou inutile sur la plupart des pages.

**Faux positifs retirés :**
- `public/js/carte.js:2` : Le scénario décrit ne se produit jamais. carte.js n'est inclus que par partials/pied.ejs, et toutes les vues incluent aussi partials/entete.ejs, qui contient toujours <div id="carte-fond"> (ligne 20). Le conteneur existe donc sur toutes les pages : L.map ne lève pas d'erreur, et vérifier l'existence du conteneur ne changerait rien. Le vrai gaspillage vient de la carte chargée alors qu'elle est masquée par display:none. Il est déjà signalé par `public/css/style.css:22` (majeure) et `views/partials/entete.ejs:10` : `public/js/carte.js:2` fait doublon, avec une justification fausse.

**Oublis ajoutés (extrait vérifié) :**
- `public/css/style.css:58` [a11y] Les pastilles de places libres (`.place.libre`, rond plein de 1.5rem sans bordure) sont vert #4caf50 sur le fond blanc de la page, soit environ 2.8:1. C'est en dessous du minimum de 3:1 exigé pour un objet graphique nécessaire à la compréhension (WCAG 1.4.11 Contraste du contenu non textuel, RGAA 3.3). Ce problème s'ajoute à l'information transmise par la couleur seule (F003/F013) : une personne malvoyante distingue mal la pastille verte du fond.
- `routes/trajets.js:38` [green] La page détail d'un trajet (celle qui fait aussi le polling toutes les 2 s) rapatrie et affiche tous les commentaires du trajet, sans LIMIT ni pagination. La requête fait un SELECT * alors que le template ne lit que auteur et texte, et elle n'a pas d'index sur trajet_id. Le poids de la page et le coût de la requête augmentent avec chaque commentaire publié.

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

