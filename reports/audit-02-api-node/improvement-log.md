# Journal d'auto-amélioration : `audit-02-api-node`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 71 | 1 | 9 | 5 | Accessibilité 9/10, Sécurité 8/10, Green IT 8/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-75 [security] (majeure) Dans un handler, quand une date reçue du client (req.body/req.query) est passée à moment() sans format strict, vérifier la version de moment dans le manifeste : avant 2.29.4, signaler le ReDoS qui bloque tout le processus.
- LEARNED-76 [security] (mineure) Dans une route de réinitialisation de mot de passe, vérifier que le jeton généré est enregistré (haché, avec une expiration) et vérifié par une autre route, et que l'e-mail n'est envoyé qu'à un compte existant ; sinon signaler l'envoi de mails à des adresses arbitraires et un flux de réinitialisation qui ne protège rien.
- LEARNED-77 [green] (mineure) Dans un handler qui génère un fichier (export, archive, rapport) à chaque requête, vérifier qu'il n'y a ni réutilisation du résultat ni suppression des fichiers produits. Si le fichier est recalculé à chaque appel ou laissé sur le disque, le signaler et préférer une génération en flux dans la réponse.

**Faux positifs signalés :**
- F040 : Ignorer err2 donne seulement un message 401 trompeur. Le callback ne lève aucune exception et n'a aucun impact de sécurité. C'est une erreur avalée hors périmètre sécurité.
- F022 : `request` est déclaré dans package.json mais aucun fichier ne l'importe (aucun require("request")). Il n'y a pas d'impact concret : c'est une dépendance inutile à retirer (mineure au plus), pas un risque majeur.
- F056 : package.json ne déclare aucune `devDependencies` : `npm install` n'installe donc rien de plus que `dependencies`. Le vrai problème (nodemon placé dans dependencies) est déjà signalé par F058. Ce constat fait doublon et n'a pas de fondement.
- F063 : V8 traite `csv = csv + ...` avec des chaînes « rope » : la concaténation n'est pas quadratique. Le coût mémoire de garder tout l'export en RAM est déjà couvert par F051. Ce constat ne montre aucun impact distinct.
- F070 : Une ligne de log par inscription a un impact Green négligeable. Le vrai problème est que l'objet journalisé contient `motDePasse` en clair (auth.js:21), ce qui relève de la sécurité.

