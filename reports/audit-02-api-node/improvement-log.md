# Journal d'auto-amélioration : `audit-02-api-node`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 80 | 0 | 11 | 5 | 8/10 | 3 |
| 2 | 79 | 0 | 8 | 8 | 7/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-11 [security] (majeure) Dans un fichier de routes, pour chaque route GET qui renvoie des données liées à des utilisateurs (réservations, commandes, profils), vérifier qu'un middleware d'authentification est appliqué au routeur ou à la route ; sinon signaler une fuite de données publique.
- LEARNED-12 [security] (mineure) Dans un fichier source, chaque module chargé par require/import (hors modules natifs et chemins relatifs) doit être déclaré dans le manifeste de dépendances ; inversement, signaler les dépendances du manifeste qui ne sont importées par aucun fichier.
- LEARNED-13 [security] (majeure) Signaler tout console.log/logger qui sérialise un objet entier (JSON.stringify(user), req.body) : vérifier s'il peut contenir un mot de passe, un jeton ou des données personnelles.

**Faux positifs signalés :**
- F011 : .env.example:3 contient la valeur factice « a-remplacer », pas un secret réel ; SEC-01 critique est injustifié (F045 en mineure suffit).
- F044 : idReservation vient de this.lastID (entier auto-incrémenté SQLite), jamais d'une entrée utilisateur : pas d'injection HTML possible.
- F009 : Doublon de F007 (même fichier .env, même règle SEC-02).
- F070 : GREEN-06 (dépendance jamais importée) est faux : body-parser est importé et utilisé dans server.js ; au mieux une redondance.
- F043 : Partiellement faux : l'objet journalisé contient le mot de passe EN CLAIR, pas un hash ; la gravité est sous-estimée.

## Round 2

**Règles apprises :**
- LEARNED-14 [security] (majeure) Dans un fichier de routes, chaque route de connexion, d'inscription ou de réinitialisation de mot de passe doit être protégée par une limitation de débit (middleware de rate limiting ou verrouillage après N échecs) ; sinon signaler le risque de brute force et de spam d'e-mails.
- LEARNED-15 [security] (mineure) Dans un .gitignore ou un .dockerignore, vérifier que `.env*` (hors exemple), les clés (*.pem, *.key) et les dossiers de données générées (exports, uploads, dumps) sont exclus ; signaler chaque entrée manquante.
- LEARNED-16 [a11y] (mineure) Dans un gabarit HTML d'e-mail, chaque <table> de mise en page doit porter role="presentation", et le titre principal doit être un <h1>-<h6> plutôt qu'un <p>/<span> stylé en gras grande taille.

**Faux positifs signalés :**
- F011 : Dans .env.example, JWT_SECRET vaut « a-remplacer » : c'est un placeholder documenté, pas un secret réel.
- F007 : Doublon exact de F008 (même fichier .env, même règle SEC-02).
- F046 : idReservation vient de this.lastID (entier auto-incrémenté par SQLite), jamais de l'utilisateur : aucune injection HTML possible.
- F051 : lodash est bien déclaré dans package.json (ligne 17) : la vérification était possible et le constat est faux. L'usage unique de sortBy relève déjà de F077.
- F052 : salle.id est un INTEGER PRIMARY KEY lu en base, pas une entrée utilisateur : SEC-04 ne s'applique pas (au mieux, une remarque de style).
- F060 : package.json ne contient aucune devDependencies : `npm install` n'en installe donc pas. Le vrai problème (nodemon dans dependencies) est déjà couvert par F070/F031.
- F031 : Doublon de F070 (nodemon dans dependencies), classé à tort en sécurité/majeure avec la règle OTHER.
- F067 : Doublon de F062 : même constat de dépendance moment obèse, compté deux fois.

