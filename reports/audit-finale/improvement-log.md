# Journal d'auto-amélioration : `audit-finale`

Boucle jusqu'à épuisement : 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 10 | 9 | 0 | 6 | Accessibilité 7/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 0 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 9/10, Green IT 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-137 [a11y] (mineure) Avant de signaler un conteneur (carte, widget, bloc), vérifier dans la feuille CSS du même projet si sa classe ou son id reçoit display:none ou visibility:hidden ; si oui, ne pas le signaler, car un élément masqué n'a pas d'impact a11y.
- LEARNED-138 [a11y] (mineure) Quand un gabarit ne fait qu'inclure un partiel (include, extends), ne pas signaler sur ce gabarit un défaut qui se trouve dans le partiel (lang, title, nav) : un seul constat, sur la ligne du partiel.
- LEARNED-139 [security] (mineure) Dans un fichier qui configure un middleware de session, signaler l'absence de store persistant (store mémoire par défaut) combinée à la création de sessions pour les visiteurs anonymes ou à l'absence de durée maximale : les sessions s'accumulent sans expirer et un client sans cookie peut faire grossir la mémoire du processus.
- LEARNED-140 [security] (mineure) Dans un fichier de routes qui enregistre un utilisateur en session ou émet un jeton à la connexion, vérifier qu'une route de déconnexion détruit la session côté serveur (destroy/invalidate) ; si aucune n'existe, signaler qu'une session volée reste valable sans que la victime puisse la révoquer.
- LEARNED-141 [green] (majeure) Dans un handler qui ajoute un champ à chaque élément d'une liste via `await` dans une boucle (appel HTTP, géocodage, sous-requête), chercher le nom de ce champ dans les templates et scripts clients du dépôt. S'il n'y apparaît jamais, le constat principal est un calcul inutile à supprimer, pas un manque de cache ou de batch.
- LEARNED-142 [green] (mineure) Dans une page HTML ou un template, s'il y a à la fois une iframe de carte tierce et un script ou un conteneur de bibliothèque de carte (Leaflet, Mapbox, Google Maps), signaler la double carte. Il faut n'en garder qu'une, chargée à la demande.

**Faux positifs retirés :**
- `views/index.ejs:1` : Doublon de `views/partials/entete.ejs:2` : index.ejs:1 ne fait qu'inclure le partiel. Le `<html>` sans `lang` se trouve dans partials/entete.ejs:2, déjà signalé, et la correction se fait à un seul endroit.
- `views/index.ejs:27` : Les `<h3>` des trajets sont placés après le `<h1>` et avant le `<h2>` « Se connecter ». Ce n'est qu'un saut de niveau, pas une sous-section rangée sous la mauvaise section. Selon le glossaire RGAA, un saut h1 → h3 n'invalide pas le critère 9.1.
- `views/index.ejs:29` : Chaque lien « Voir » se trouve dans le même `<li>` que le `<h3>` « départ → arrivée ». Ce contexte suffit pour WCAG 2.4.4 et le test RGAA 6.1.1, donc aucun critère A/AA n'est en échec.
- `views/partials/entete.ejs:20` : `.carte-fond` porte `display: none` (style.css:21-22). Le conteneur Leaflet n'est ni affiché ni exposé aux technologies d'assistance, donc il n'a pas d'impact a11y.
- `db.js:10` : Aucune route de réservation n'existe côté serveur : `routes/trajets.js` et `routes/compte.js` ne contiennent aucun `INSERT INTO reservations`, et `/api/reserver/:id` appelé par `public/js/carte.js` n'est défini nulle part (404). L'épuisement des places par un seul compte n'est donc pas atteignable ; constat spéculatif tiré du seul schéma.
- `public/js/carte.js:18` : La route `POST /api/reserver/:id` n'existe pas dans le serveur (seules `/`, `/trajet/:id`, `/trajet/:id/commentaire`, `/api/places/:id` et les trois routes `/compte` sont montées) : la requête renvoie 404 et aucune action ne peut être forcée par CSRF. Le CSRF réel, sur `/compte/:id/profil`, est déjà couvert par `routes/compte.js:27`.
- `db.js:7` : Doublon de `routes/compte.js:22` (même cause racine : jeton de réinitialisation sans expiration, signalé à la ligne où il est généré). L'impact annoncé est aussi faux : aucune route ne consomme `jeton_reinit`, donc récupérer ce jeton ne permet pas de prendre le contrôle d'un compte.
- `views/index.ejs:12` : Doublon de `routes/trajets.js:23` : le sink est confirmé (`eval(req.query.filtre)` dans `routes/trajets.js:23`) et déjà classé critique. Ce constat « sink à confirmer » depuis la vue n'apporte aucune faille distincte.
- `views/index.ejs:28` : Doublon de `routes/trajets.js:17` : même cause racine (la route publique `GET /` sélectionne `m.telephone` et la vue l'affiche sans session). Une seule fuite, à signaler une fois sur la route, la vue étant citée dans la description.

**Oublis ajoutés (extrait vérifié) :**
- `public/js/carte.js:7` [a11y] Sur la page trajet, un setInterval toutes les 2 s récupère les places et réécrit la className des pastilles `.place` (vert/rouge) : contenu qui se met à jour automatiquement, sans fin et sans aucun contrôle pour le mettre en pause ou l'arrêter (WCAG 2.2.2, RGAA 13.8). Le script est chargé sur toutes les pages par pied.ejs et s'exécute dès que #places existe.
- `routes/trajets.js:26` [green] Le champ `position` calculé par un appel HTTP externe de géocodage pour chaque trajet n'est jamais lu : `views/index.ejs` n'utilise que depart, arrivee, dateLisible, prix, prenom, telephone, avatar et id. Aucune carte de liste n'est affichée (le conteneur de carte est en display:none). Tout l'appel est du travail inutile, à chaque affichage de l'accueil. F065 propose seulement de le mettre en cache, alors qu'il faut le supprimer.
- `public/js/carte.js:18` [a11y] `reserver()` envoie le POST puis recharge la page sans écrire de message de résultat ni traiter l'échec : l'utilisateur de lecteur d'écran ne sait pas si la réservation a réussi, et le rechargement le renvoie en haut de la page (WCAG 4.1.3, 3.3.1).
- `routes/trajets.js:27` [a11y] La date des trajets est formatée par moment sans locale (aucun moment.locale('fr') ni import de locale dans le fichier) : les jours et les mois s'affichent en anglais (« Monday 5 March ») dans une page française, sans `lang="en"`, donc ils sont mal prononcés par les lecteurs d'écran (WCAG 3.1.2).
- `.gitignore:1` [security] Le `.gitignore` ne contient que `node_modules/` : ni `.env*`, ni `*.pem`/`*.key`, ni la base `covoit.db` que `db.js` crée à la racine. C'est la cause du `.env` commité, et le prochain `git add .` publiera aussi la base SQLite avec les e-mails, téléphones et hashes SHA-1 des membres.
- `routes/compte.js:16` [security] Aucune route de déconnexion n'existe (aucun `session.destroy()` dans le dépôt) et le cookie n'a pas de `maxAge` : une session ouverte reste valable côté serveur jusqu'au redémarrage du processus. Un cookie volé par la XSS stockée de `views/trajet.ejs` (cookie lisible car `httpOnly: false`) reste utilisable indéfiniment, et le membre ne peut pas l'invalider.
- `server.js:16` [security] `session()` est configuré sans `store` (MemoryStore par défaut) avec `saveUninitialized: true` et sans `maxAge` : chaque requête anonyme sans cookie sur une route dynamique (`/`, `/api/places/1`) crée en mémoire une session qui n'expire jamais. Un script qui boucle sans renvoyer le cookie fait grossir la mémoire du processus jusqu'à l'arrêt, et toutes les sessions sont perdues à chaque redémarrage.
- `routes/trajets.js:10` [security] La clé du géocodeur est envoyée dans la chaîne de requête de l'URL (`?key=…`) : elle se retrouve dans les journaux d'accès du fournisseur et des proxys. Comme l'appel n'est entouré d'aucun try/catch, une erreur axios remonte avec l'URL complète (clé comprise) dans `err.config` et dans les logs du rejet non géré. L'appel n'a pas non plus de `timeout` : un géocodeur lent suspend la page d'accueil.
- `views/trajet.ejs:16` [green] La page trajet charge deux cartes. Il y a l'iframe OSM complète (JS, CSS et tuiles tiers), plus la carte Leaflet de `carte.js`, initialisée dans le conteneur masqué du gabarit commun. Ce sont deux bibliothèques et deux jeux de ressources pour une seule carte statique de la même zone, et la bbox est fixe : la même pour tous les trajets.
- `routes/trajets.js:38` [green] `SELECT *` sur commentaires alors que la vue n'utilise que `auteur` et `texte`. Sans LIMIT ni index sur trajet_id, toute la table est parcourue et tous les commentaires sont rendus.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

