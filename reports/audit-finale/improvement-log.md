# Journal d'auto-amélioration : `audit-finale`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 69 | 1 | 14 | 5 | Accessibilité 7/10, Sécurité 7/10, Green IT 8/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-87 [a11y] (mineure) Si le <title> est un texte littéral (sans variable de gabarit) dans un partiel d'en-tête inclus par plusieurs pages, signaler un titre de page non distinctif (WCAG 2.4.2).
- LEARNED-88 [security] (majeure) Dans un handler de connexion, vérifier que l'identifiant de session est régénéré (session.regenerate, session_regenerate_id, cycle_key) avant d'y enregistrer l'utilisateur, et que seule une identité minimale (id, rôle) est stockée, jamais la ligne complète avec le hash du mot de passe ou des jetons.
- LEARNED-89 [security] (mineure) Ne signaler un CSRF que si la route visée tire l'identité ou les droits de la victime d'un cookie ou d'une session ; un formulaire anonyme sans contrôle de session n'est pas un constat CSRF, puisque l'attaquant peut envoyer la requête lui-même.
- LEARNED-90 [green] (majeure) Dans un handler qui enrichit chaque élément d'une liste par un appel coûteux (HTTP externe, calcul, sous-requête) avant de rendre une vue ou du JSON, vérifier que le champ ajouté est bien lu par le template ou le client. S'il n'est jamais référencé, signaler tout l'appel comme du travail inutile, avant même la question du cache.
- LEARNED-91 [green] (mineure) Dans une configuration de session côté serveur, signaler `resave: true` ou `saveUninitialized: true` : la session est réécrite à chaque requête, et une session est créée puis stockée pour chaque visiteur anonyme.

**Faux positifs signalés :**
- F014 : Ce n'est pas un constat : l'auditeur écrit lui-même « non retenu ». En effet, une ville de départ n'est pas une donnée personnelle visée par WCAG 1.3.5.
- F016 : Le lien « Voir » se trouve dans le même <li> que le <h3> « départ → arrivée ». Ce contexte suffit pour WCAG 2.4.4 (niveau A), donc aucun critère A/AA n'est en échec.
- F017 : #carte-fond porte la classe .carte-fond, qui a display:none dans style.css:22. Le conteneur Leaflet est masqué et n'a aucun impact a11y.
- F027 : Les valeurs du select (`trajet.prix <= 3`) ne sont pas insérées dans une requête SQL. routes/trajets.js:23 les passe à eval() dans un filter JS. Ce constat attribue la faille au mauvais mécanisme et fait doublon avec F025, qui décrit correctement l'exécution de code via eval.
- F039 : POST /trajet/:id/commentaire ne lit ni la session ni aucune identité : l'auteur est un champ libre et il n'y a pas de contrôle d'authentification. Un CSRF n'apporte rien à l'attaquant, qui peut poster lui-même directement. Le vrai problème, la XSS stockée, est déjà couvert par F028, et la règle SEC-29 citée n'existe pas.

