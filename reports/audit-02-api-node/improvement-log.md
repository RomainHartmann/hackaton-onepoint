# Journal d'auto-amélioration : `audit-02-api-node`

Boucle jusqu'à épuisement : 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 9 | 3 | 0 | 4 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 0 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 9/10, Green IT 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-117 [security] (mineure) Dans un handler qui envoie un e-mail, vérifier d'où vient l'adresse du destinataire : si elle est lue dans le corps de la requête ou dans les claims d'un jeton au lieu d'un enregistrement en base lié à une identité vérifiée, signaler le relais d'envoi vers des adresses arbitraires.
- LEARNED-118 [security] (mineure) Dans une route d'inscription, vérifier que l'erreur de contrainte d'unicité sur l'identifiant (e-mail, login) est interceptée et donne une réponse générique ; si l'erreur brute de la base est transmise au client ou au middleware d'erreur, signaler l'énumération de comptes par l'inscription.
- LEARNED-119 [green] (mineure) Dans un handler de téléchargement, signaler toute lecture complète et synchrone d'un fichier (readFileSync puis res.send) au lieu d'un envoi en flux (sendFile/createReadStream) : la mémoire occupée grossit avec la taille du fichier et la boucle d'événements est bloquée.
- LEARNED-120 [green] (mineure) Dans le point d'entrée d'un serveur, signaler tout logger de requêtes en mode développement (morgan('dev'), niveau debug) activé sans condition sur l'environnement : il produit une ligne de log par requête en production.

**Faux positifs retirés :**
- `Dockerfile:8` : L'impact décrit n'existe pas dans ce dépôt : src/server.js:39-42 définit un middleware d'erreur à 4 arguments qui renvoie lui-même `err.stack`, quel que soit NODE_ENV. Le gestionnaire par défaut d'Express n'est donc jamais atteint et la fuite de pile est déjà couverte par `src/server.js:41`. LEARNED-64 vise un serveur de développement réseau (vite, webpack-dev-server) avec des avis de lecture de fichiers ; nodemon ne fait que relancer node et n'ouvre aucun port. Il reste une mauvaise pratique (nodemon en production), mineure au plus et déjà couverte par `package.json:22`.
- `src/server.js:4` : Doublon de `package.json:12` : le même constat sur body-parser redondant avec express.json() d'Express 4.16 est déjà signalé dans package.json:12. Il faut fusionner les deux.
- `src/jobs/rappels.js:23` : Le constat est juste, mais la sévérité est surévaluée. L'intervalle vaut exactement 10 * 1000 ms : selon le barème, un polling de 10 à 60 s est mineur. La gravité réelle vient du N+1 répété toutes les 10 s, déjà couvert par `src/jobs/rappels.js:10`.

**Oublis ajoutés (extrait vérifié) :**
- `src/templates/confirmation.html:4` [a11y] Le <head> de l'e-mail de confirmation (envoyé par utils/mail.js) ne contient pas de <title>. Quand le message HTML est ouvert dans un webmail ou un navigateur, aucun titre ne décrit le document.
- `.gitignore:1` [security] Le .gitignore n'exclut que `node_modules/` et `data/` : ni `.env*`, ni les clés (*.pem, *.key), ni le contenu généré de `exports/` (CSV et zip de toutes les réservations). C'est la cause racine du `.env` commité, et un `git add .` après un export publierait aussi les données des associations.
- `src/routes/reservations.js:30` [security] Le destinataire du mail de confirmation vient du claim `email` du jeton, que `authentifier` ne vérifie pas (jwt.decode). Sans aucun compte, un attaquant forge un jeton avec une adresse quelconque et fait envoyer des e-mails officiels de la mairie à des tiers, un par POST, sans limite de débit. C'est un second relais d'envoi, distinct de celui de `/mot-de-passe-oublie`.
- `src/routes/auth.js:20` [security] Sur `/register`, un e-mail déjà inscrit viole la contrainte UNIQUE et l'erreur SQLite part vers le middleware d'erreur, qui renvoie `SQLITE_CONSTRAINT: UNIQUE constraint failed: utilisateurs.email` avec la pile. Un visiteur anonyme peut ainsi énumérer les comptes par l'inscription, en plus de la voie `/login` déjà signalée, et apprend le nom de la table et de la colonne.
- `src/utils/preferences.js:14` [security] Le cookie `prefs` est posé sans `httpOnly`, `secure`, `sameSite` ni signature, alors que sa valeur est relue par `unserialize`. `ecrire` n'est appelée nulle part aujourd'hui, donc l'impact est nul pour l'instant ; le défaut deviendra réel dès que la fonction sera branchée.
- `package.json:23` [green] Le paquet `request` (obsolète, avec un arbre de dépendances lourd) est déclaré dans dependencies, mais aucun fichier de src/ ne fait de require("request"). Il est installé à chaque `npm install` (Dockerfile compris) pour rien.
- `src/routes/export.js:33` [green] La route /fichier lit tout l'archive en mémoire de façon synchrone avant de l'envoyer. Cela bloque la boucle d'événements et occupe une mémoire proportionnelle à la taille de l'export, alors qu'un envoi en flux suffirait.
- `src/routes/export.js:21` [green] Le CSV est construit par concaténation de chaînes ligne par ligne sur toute la table. Chaque ajout recopie potentiellement la chaîne, puis tout est écrit d'un coup avec writeFileSync, qui est bloquant.
- `src/server.js:22` [green] Le logger morgan au format "dev" (coloré, pensé pour le développement) est actif sans condition, y compris en production. Chaque requête écrit une ligne sur la console, ce qui produit du volume de logs et des I/O permanents.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

