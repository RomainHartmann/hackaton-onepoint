# Journal d'auto-amélioration : `audit-finale`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 73 | 0 | 11 | 5 | Accessibilité 7/10, Sécurité 8/10, Green IT 7/10 | 6 |

## Round 1

**Règles apprises :**
- LEARNED-40 [a11y] (majeure) Dans un fichier de routeur, lister les chemins GET déclarés. Si le routeur ne déclare aucune route GET pour sa racine ou pour une page nommée (compte, profil, panier…), signaler que tout lien de navigation vers ce chemin aboutit à un 404 sans message explicite (WCAG 3.3.1 / 4.1.3).
- LEARNED-41 [a11y] (mineure) Un formatage de date ou de nombre côté serveur (moment, date-fns, toLocaleString sans argument) appelé sans locale explicite produit du texte anglais sur un site non anglophone : le signaler (WCAG 3.1.2).
- LEARNED-42 [security] (majeure) Dans un handler de route publique, signaler tout appel à une API externe payante ou à quota (clé d'API en paramètre) exécuté à chaque requête, ou dans une boucle sur les résultats, sans cache ni limitation de débit : un seul visiteur peut épuiser le quota ou la facture.
- LEARNED-43 [security] (mineure) Pour express.static, rappeler que les dotfiles (.env, .git) sont ignorés par défaut (option dotfiles:'ignore') : ne pas affirmer qu'ils sont téléchargeables sauf si dotfiles:'allow' est configuré. Signaler plutôt les fichiers non cachés exposés (*.db, *.js serveur, package.json, logs).
- LEARNED-44 [green] (majeure) Dans une feuille CSS, toute règle `display: none` sur un conteneur dont le nom évoque un widget lourd (map, carte, chart, player, slider) est à signaler pour vérification : si ce widget est initialisé sans condition, sa bibliothèque et ses ressources (tuiles, données) sont téléchargées alors que rien n'est affiché.
- LEARNED-45 [green] (mineure) Dans un handler, signaler tout `.filter()`/`.find()` appliqué au résultat complet d'une requête SQL quand le critère porte sur des colonnes de la table : le filtrage doit être fait en base par un WHERE.

**Faux positifs signalés :**
- F013 : views/trajet.ejs:4 porte bien alt="" : l'avatar est décoratif, car le prénom du conducteur est donné en texte juste en dessous (ligne 5). Le constat « image sans attribut alt » est faux.
- F017 : #carte-fond a la classe .carte-fond, qui vaut display:none dans style.css:21-24. Ce conteneur est donc absent de l'arbre d'accessibilité et n'a aucun impact a11y. Le seul effet est un chargement de tuiles inutile, ce qui relève de l'axe green.
- F027 : `filtre` n'est jamais injecté dans une requête SQL : routes/trajets.js:23 le passe à eval() côté JavaScript. La vulnérabilité réelle est l'exécution de code, déjà signalée par F025. Ce constat est un doublon avec un mauvais mécanisme et le mauvais fichier (la vue ne fait que proposer des valeurs).
- F048 : La connexion fait une seule requête SQL `WHERE email = ? AND mot_de_passe = ?` et calcule toujours hacher(req.body.mdp) avant. Il n'y a pas de court-circuit `user && compare()`, donc pas de différence de temps exploitable pour énumérer les comptes.
- F055 : trajet.id vient d'une colonne INTEGER PRIMARY KEY renvoyée par une requête paramétrée. L'attaquant ne peut pas en contrôler la valeur, donc aucun chemin d'injection JS n'existe. Le constat lui-même admet qu'il n'est pas démontré.

