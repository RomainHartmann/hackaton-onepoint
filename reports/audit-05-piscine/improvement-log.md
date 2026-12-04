# Journal d'auto-amélioration : `audit-05-piscine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 15 | 0 | 7 | 2 | Accessibilité 7/10, Sécurité 7/10, Green IT 7/10 | 6 |

## Round 1

**Règles apprises :**
- LEARNED-34 [a11y] (majeure) Si un gestionnaire d'événement déclenché depuis un élément d'une liste ou d'un conteneur rappelle une fonction qui vide ce conteneur (innerHTML = "", replaceChildren, re-rendu complet) puis le reconstruit, vérifier que le focus est replacé explicitement (focus() sur l'élément équivalent ou sur un message). Sinon le focus est perdu (WCAG 2.4.3).
- LEARNED-35 [a11y] (mineure) Pour chaque fetch côté client, vérifier qu'un échec (exception ou réponse non ok) produit un message textuel visible et annoncé, distinct selon la cause (401/409/5xx). Vérifier aussi que ce message n'est pas écrit dans une zone qu'un setInterval réécrit.
- LEARNED-36 [security] (majeure) Dans un serveur Express qui utilise un rate limiter basé sur l'IP et écoute sur 127.0.0.1 ou derrière un proxy, vérifier que `trust proxy` est configuré ; sinon tous les clients partagent la même IP et quelques requêtes suffisent à bloquer la route pour tout le monde.
- LEARNED-37 [security] (mineure) Dans une route de connexion, vérifier que la comparaison de hash (bcrypt/argon2) est faite aussi quand l'utilisateur n'existe pas ; un court-circuit `user && compare(...)` permet d'énumérer les comptes par le temps de réponse.
- LEARNED-38 [green] (mineure) Dans un script de schéma SQL (CREATE TABLE), vérifier que chaque colonne utilisée en clé étrangère (suffixe _id) ou comme filtre/tri temporel (date, début, created_at) a un CREATE INDEX ; sinon, signaler un parcours complet de la table à chaque requête.
- LEARNED-39 [green] (mineure) Dans un handler de route, signaler tout `prepare(...)` (ou compilation de requête/regex) avec une chaîne SQL constante exécuté à chaque appel : le préparer une seule fois au niveau du module.

**Faux positifs signalés :**
- F008 : server.js:17 applique `app.use(helmet())`. Helmet 8 envoie par défaut un en-tête Content-Security-Policy (default-src 'self', script-src 'self', object-src 'none'…) sur toutes les réponses, y compris les fichiers statiques de public/ servis après. Le seul innerHTML (app.js:23) affecte une chaîne vide.
- F012 : public/img/plan.svg est un SVG d'une seule ligne d'environ 600 octets, avec width/height déjà présents. Ajouter loading="lazy" ne ferait gagner aucun octet mesurable, donc ce constat n'a pas d'impact réel.

