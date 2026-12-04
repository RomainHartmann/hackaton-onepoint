# Journal d'auto-amélioration : `audit-02-api-node`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 77 | 1 | 12 | 8 | Accessibilité 6/10, Sécurité 8/10, Green IT 8/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-57 [a11y] (majeure) Dans un gabarit d'e-mail ou dans une fonction qui construit un message (texte ou HTML), relever chaque URL absolue ou relative vers le site lui-même (suivi, annulation, réinitialisation, validation). Si le fichier vient d'un dépôt d'API sans front et sans route GET correspondante, signaler que le lien mène à un 404 et bloque le parcours (WCAG 3.3.1 / 4.1.3).
- LEARNED-58 [security] (mineure) Dans un code qui génère un fichier CSV/Excel à partir de champs saisis par les utilisateurs, vérifier que chaque cellule est échappée (guillemets, séparateurs, sauts de ligne) et que les valeurs commençant par = + - @ sont neutralisées ; sinon signaler l'injection de formule.
- LEARNED-59 [security] (mineure) Pour une dépendance serveur signalée par npm audit, ne classer en majeure que si le paquet est réellement importé et que la fonction ou l'option vulnérable est appelée avec une donnée externe (ex. verify jamais appelé, format de log fixe, outil de dev, paquet jamais importé) ; sinon mineure en citant l'absence d'usage.
- LEARNED-60 [green] (mineure) Dans un handler, signaler toute requête SQL `LIKE` dont le motif commence par un joker ('%...'), construite à partir d'une entrée utilisateur : elle empêche l'usage d'un index et parcourt toute la table à chaque recherche ; préférer une recherche par préfixe ou un index plein texte, avec un LIMIT.
- LEARNED-61 [green] (mineure) Dans un fichier qui importe une bibliothèque utilitaire générique (lodash, underscore, ramda), compter les appels réels : si le seul usage est un tri ou un filtre sur le résultat d'une requête SQL, le signaler et le remplacer par ORDER BY/WHERE en base plus une méthode native.

**Faux positifs signalés :**
- F037 : Dans salles.js:14, err2 ignoré revient à `resas || []` : le compteur est quand même décrémenté et la réponse part. Rien ne lève d'exception, donc pas de rejet non géré et aucun impact de sécurité. C'est au plus un problème de robustesse.
- F050 : Le jeton de réinitialisation vient de crypto.randomBytes(32), il est donc imprévisible. Comme il n'est jamais stocké, la réinitialisation ne fonctionne pas du tout (bug fonctionnel), mais aucun attaquant ne peut l'exploiter.
- F025 : `request` est déclaré dans package.json mais aucun fichier de src/ ne l'importe (Grep sans résultat). Ses avis (form-data, qs) ne sont pas atteignables. C'est une dépendance inutile à retirer (LEARNED-12, mineure), pas une vulnérabilité majeure.
- F018 : Le code n'appelle jamais jwt.verify : on trouve seulement jwt.sign (auth.js:38) et jwt.decode (authentification.js:8). Les avis cités portent sur la vérification des clés et des algorithmes, donc ils ne s'appliquent pas. Le vrai problème est l'usage de decode, déjà couvert par F010.
- F019 : La seule fonction lodash utilisée est _.sortBy (salles.js:17), sur des données venant de la base. Aucun appel à merge, set, zipObjectDeep ou template. D'après LEARNED-53, c'est au plus mineur.
- F021 : morgan est utilisé avec le format fixe "dev" (server.js:22). L'injection de code GHSA-gwg9 demande une chaîne de format contrôlée par l'attaquant, et le format dev ne journalise pas :remote-user. Rien n'est atteignable.
- F024 : Les avis de nodemon viennent de cross-spawn, qui ne concerne que l'injection de batch sous Windows, et de got, avec une redirection vers une socket UNIX pour la vérification de mise à jour. Aucun n'est atteignable par un client de l'API dans un conteneur Linux. Le vrai sujet, nodemon en production, est déjà couvert par F044.
- F065 : Aucune requête du dépôt ne filtre ni ne joint `reservations` sur `utilisateur_id` (pas de route « mes réservations »). Rappels lit toute la table et la jointure passe par utilisateurs.id, qui est déjà la clé primaire. L'impact annoncé (lister les réservations d'un utilisateur) n'existe pas dans le code.

