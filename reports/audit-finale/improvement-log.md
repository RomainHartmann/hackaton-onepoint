# Journal d'auto-amélioration : `audit-finale`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 74 | 0 | 9 | 7 | 7/10 | 3 |
| 2 | 76 | 0 | 9 | 7 | 8/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-28 [security] (majeure) Dans un handler serveur, toute fonction async passée en callback (à une API de base de données, un timer ou un événement) doit capturer ses erreurs (try/catch → next(err)) ; sinon une seule requête qui lève une exception provoque un rejet non géré qui peut arrêter le processus.
- LEARNED-29 [security] (majeure) Dans un fichier serveur ou de routes avec authentification par cookie de session, chaque route POST/PUT/DELETE qui modifie l'état doit être protégée par un jeton CSRF ou par un cookie SameSite=Lax/Strict ; sinon signaler le CSRF.
- LEARNED-30 [green] (mineure) Dans un script inclus sur toutes les pages, toute initialisation de widget lourd (carte, graphique, lecteur) doit être conditionnée à l'existence de son conteneur sur la page ; une initialisation inconditionnelle est à signaler, car elle télécharge des bibliothèques et des ressources pour rien.

**Faux positifs signalés :**
- F011 : L'image de trajet.ejs:4 a bien alt="". L'avatar est décoratif puisque le prénom du conducteur est écrit juste après, donc A11Y-01 est respectée.
- F029 : Le filtre n'est jamais concaténé dans le SQL : il est passé à eval (déjà signalé par F026). Le classer en SEC-04 est faux, et c'est un doublon.
- F015 : #carte-fond est en display:none dans le CSS, donc absent de l'arbre d'accessibilité. Le vrai problème est green : une carte chargée pour rien.
- F020 : Doublon de F019 (même fichier .env, même règle SEC-02).
- F062 : Doublon de F060 (absence de pagination sur la même liste).
- F065 : Doublon de F058 (moment, GREEN-05).
- F031 : Doublon de F021/F028 (même SESSION_SECRET faible).

## Round 2

**Règles apprises :**
- LEARNED-31 [security] (critique) Dans un fichier serveur, si le dossier servi en statique est la racine du projet (__dirname, '.', racine du dépôt), signaler chaque fichier sensible qui y est créé ou lu par le code (base SQLite *.db, .env, logs, uploads) comme téléchargeable publiquement.
- LEARNED-32 [security] (majeure) Dans un serveur Express/Koa, vérifier qu'un middleware d'erreur final (4 arguments) existe et que NODE_ENV=production est garanti au lancement ; sinon next(err) renvoie la stack trace au client.
- LEARNED-33 [a11y] (majeure) Un message d'erreur ou de succès rendu par un gabarit doit contenir du texte : un élément vide stylé seulement par une couleur ou une bordure est à signaler (information par la couleur seule, non annoncée).

**Faux positifs signalés :**
- F010 : L'image de trajet.ejs:4 a bien un attribut alt="". C'est un avatar décoratif, le prénom du conducteur est donné juste en dessous : il n'y a pas d'alt manquant.
- F026 : La valeur du select filtre n'est pas concaténée dans le SQL : elle est passée à eval() (déjà signalé en F024). Le classement en injection SQL est faux et fait doublon.
- F045 : trajet.id est la clé primaire INTEGER lue en base, pas une entrée libre : aucune injection JS n'est exploitable. Seul l'argument CSP est vrai, et il est déjà couvert par F053.
- F071 : Express pose par défaut un ETag faible sur res.json, donc l'affirmation « ni ETag » est fausse. En plus, LEARNED-26 vise un Cache-Control public présent, alors qu'ici il n'y en a aucun.
- F055 : trajet.ejs inclut le partial d'en-tête : l'absence de CSP est déjà signalée en F053 (doublon).
- F017 : Doublon de F018 (même fichier .env, même règle SEC-02).
- F056 : maxlength/required côté client ne sont pas un contrôle de sécurité. La vraie absence de validation côté serveur est déjà signalée en F040.

