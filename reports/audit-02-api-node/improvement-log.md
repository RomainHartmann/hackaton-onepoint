# Journal d'auto-amélioration : `audit-02-api-node`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 75 | 1 | 5 | 8 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 | 4 |

## Round 1

**Règles apprises :**
- LEARNED-98 [a11y] (mineure) Dans un gabarit HTML d'e-mail, vérifier que <head> contient un <title> non vide qui décrit le message. Un e-mail sans <title> n'est pas exempté (WCAG 2.4.2).
- LEARNED-99 [security] (mineure) Avant de signaler un CORS permissif en majeure, vérifier comment l'API authentifie : si l'identité passe par un en-tête Authorization (Bearer) et non par un cookie, ou si l'origine renvoyée est le littéral `*` (que les navigateurs refusent avec credentials), classer en mineure.
- LEARNED-100 [security] (mineure) Quand un fichier de middleware d'authentification permet de forger une identité (signature non vérifiée, secret par défaut), le noter dans la description comme prérequis levé : toute faille d'une route protégée par ce middleware (injection de commande, path traversal) doit alors être classée comme exploitable sans prérequis (critique), et non « réservée aux admins ».
- LEARNED-101 [green] (mineure) Dans un manifeste de dépendances côté serveur, pour chaque paquet déclaré, chercher un require/import correspondant ; signaler aussi tout paquet dont le framework importé fournit déjà l'équivalent intégré (ex. parseur de corps déjà inclus dans le framework HTTP dans cette version).

**Faux positifs signalés :**
- `src/routes/salles.js:14` : Dans salles.js:14-17, le callback n'utilise que `resas || []`, un décrément et res.json. Aucune instruction ne peut lever d'exception, donc pas de crash du processus. err2 est ignoré, mais il s'agit d'une erreur avalée sans impact de sécurité (au pire une liste incomplète). Par ailleurs salle.id est un entier autoincrémenté, donc pas d'injection. Ce n'est pas un constat sécurité, et certainement pas majeur.
- `src/routes/auth.js:33` : auth.js:33 : ignorer err2 ne change que le texte du message 401, sans contournement ni fuite supplémentaire. C'est une erreur avalée sans impact de sécurité (la vraie faille, l'énumération, est déjà couverte par `src/routes/auth.js:34`).
- `src/utils/mail.js:27` : mail.js:27 : idReservation vient exclusivement de `this.lastID` (reservations.js:30), un entier généré par SQLite. Aucune donnée contrôlée par l'attaquant n'atteint le gabarit, donc aucune injection HTML possible.
- `package.json:23` : `request` est déclaré dans package.json mais n'est importé par aucun fichier (Grep : aucun require("request")). Il n'y a donc aucun impact exploitable. Il s'agit au plus d'une dépendance inutile de niveau mineur (LEARNED-59/LEARNED-12), pas d'une majeure.
- `src/server.js:21` : Avec origin "*", le paquet cors renvoie littéralement `Access-Control-Allow-Origin: *`, que les navigateurs refusent pour les requêtes avec credentials. De plus, l'authentification passe par un en-tête Bearer qu'une origine tierce ne peut pas obtenir, et le seul cookie (prefs) ne porte aucune identité. Aucune lecture inter-origines de données authentifiées n'est possible : c'est un durcissement mineur, pas une majeure.
- `src/server.js:23` : La limite de 50 Mo sur le corps des requêtes ne gaspille rien en usage normal : les clients envoient de petits JSON. Le risque est un client malveillant qui envoie d'énormes payloads pour saturer la mémoire (déni de service), donc un sujet de sécurité.
- `src/utils/mail.js:20` : mail.js:20 écrit une seule ligne de log à chaque inscription, un évènement rare, donc l'impact Green IT est négligeable. Le vrai problème est que l'objet journalisé contient `motDePasse` en clair (auth.js:21), une fuite de secret dans les logs.
- `src/server.js:28` : express.static envoie ETag/Last-Modified par défaut, donc « sans maxAge » n'entraîne pas de retéléchargement. serveIndex n'est appelé que si quelqu'un parcourt /exports, ce qui est rare. Le vrai problème est l'exposition publique, sans authentification, du listing et des exports de réservations.

