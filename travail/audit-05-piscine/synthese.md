Site et API Express/SQLite de la piscine municipale des Tilleuls (horaires, affluence, réservation de créneaux) : les bases sont saines (requêtes paramétrées, helmet, bcrypt, HTML sémantique), mais la réservation est inutilisable depuis l'interface et la logique métier n'a aucun garde-fou. Actions les plus urgentes, dans l'ordre :
1. Rétablir le parcours de réservation : créer la page connexion.html (formulaire accessible branché sur POST /api/auth/connexion, qui stocke le jeton), aujourd'hui absente, ce qui renvoie chaque clic sur « Réserver » vers une erreur 404.
2. Monter compression en 1.8.2 et express en 4.22.3, puis commiter un package-lock.json : plusieurs dénis de service sont déclenchables à distance sans compte.
3. Encadrer la réservation (contrainte UNIQUE(creneau_id, nageur_id), quota par nageur, refus des créneaux passés, limiteur) et supprimer le compte de démonstration dont le mot de passe est écrit dans le dépôt.

**Quick wins (moins d'une heure chacun)**
- Refuser au démarrage un JWT_SECRET absent, de moins de 32 octets ou égal à la valeur d'exemple (src/server.js), et vider cette valeur dans .env.example.
- Suspendre le polling d'affluence quand l'onglet est masqué (visibilitychange) et ne réécrire #texte-affluence que si la valeur change : moins de requêtes et plus d'annonce répétée au lecteur d'écran.
- Ajouter un alt descriptif au plan d'accès (index.html l. 68) et un contour de focus contrasté (#1c1c1c, au moins 3:1) à la place de l'ambre #f2a900 (2,01:1).
