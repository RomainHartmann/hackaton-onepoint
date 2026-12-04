# Journal d'auto-amélioration : `audit-05-piscine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 8 | 0 | 4 | 1 | 7/10 | 2 |
| 2 | 9 | 0 | 5 | 1 | 7/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-23 [security] (mineure) Dans un fichier de routes, une route authentifiée qui consomme une ressource limitée (réservation, inscription, achat de stock) doit empêcher un même utilisateur de la répéter sans limite (contrainte d'unicité, quota ou rate limiting) ; sinon signaler l'épuisement possible par un seul compte.
- LEARNED-24 [security] (mineure) Dans un code qui signe des JWT, signaler une durée d'expiration supérieure à 24 h quand il n'existe aucun mécanisme de révocation ou de jeton de rafraîchissement.

**Faux positifs signalés :**
- F002 : .env.example ne contient qu'une valeur d'exemple explicite (« remplacer-par-une-valeur-aleatoire… »), pas un secret. Le serveur refuse de démarrer sans JWT_SECRET. Ce n'est pas un secret en dur.

## Round 2

**Règles apprises :**
- LEARNED-25 [a11y] (mineure) Dans une feuille CSS, calculer le contraste de la couleur de l'outline/box-shadow de :focus/:focus-visible contre le fond de page : en dessous de 3:1, signaler un indicateur de focus insuffisant (WCAG 1.4.11).
- LEARNED-26 [green] (mineure) Dans un handler d'API, un en-tête Cache-Control public/max-age sur une réponse contenant un compteur ou un stock modifié par une autre route (places, quantités) est à signaler : données périmées et requêtes refaites ; préférer ETag + no-cache.
- LEARNED-27 [security] (mineure) Dans un .gitignore, une entrée `.env` seule (sans motif `.env*` ni exclusion des *.pem/*.key) est insuffisante : signaler chaque motif de secret courant non couvert.

**Faux positifs signalés :**
- F002 : .env.example ne contient qu'une valeur d'exemple explicite (`remplacer-par-une-valeur-aleatoire-de-32-octets`), pas un secret. Le serveur exige JWT_SECRET via l'environnement et .env est bien ignoré par git.

