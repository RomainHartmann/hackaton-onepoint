# Règles apprises

Ajoutées automatiquement par `agent/improve.py` (agent critique). Injectées dans les prompts de l'auditeur.

- LEARNED-01 [a11y] (mineure) Un élément dont le contenu texte est modifié par JS après le chargement (statut, message, résultat de formulaire) doit avoir role="status"/"alert" ou aria-live ; sinon le changement n'est pas annoncé.
- LEARNED-02 [a11y] (mineure) Un contrôle qui affiche/masque un autre bloc (retrait de hidden, toggle de display) doit être un <button> avec aria-expanded mis à jour et aria-controls pointant vers le bloc.
- LEARNED-03 [a11y] (mineure) Un conteneur vide qu'un script tiers remplit (carte, widget, lecteur intégré) doit avoir un nom accessible (aria-label ou title) et une alternative textuelle à côté (adresse, lien direct).
- LEARNED-04 [security] (mineure) Une page HTML qui charge des scripts tiers ou utilise innerHTML sans Content-Security-Policy (meta http-equiv ou en-tête serveur) est à signaler : rien ne limite l'impact d'une XSS.
- LEARNED-05 [security] (majeure) Dans une config de serveur web (nginx/apache), vérifier qu'une règle refuse l'accès aux fichiers cachés (/.git, /.env) et aux fichiers de projet quand la racine web est le dossier du dépôt, surtout si le listage des répertoires est activé.
- LEARNED-06 [security] (mineure) Dans une config de serveur web, signaler l'absence d'en-têtes de sécurité de base : X-Frame-Options ou frame-ancestors, X-Content-Type-Options nosniff, Referrer-Policy, et Strict-Transport-Security si TLS est en place.
- LEARNED-07 [green] (mineure) Dans une page HTML, pour chaque script local inclus, vérifier qu'au moins un symbole qu'il définit est utilisé par la page ou par un autre script inclus ; sinon c'est du code mort chargé inutilement.
- LEARNED-08 [a11y] (majeure) Dans une feuille CSS, vérifier aussi le contraste des blocs secondaires (pied de page, mentions, liens du footer) : comparer chaque `color` au `background` du conteneur parent sombre, pas seulement au fond blanc de la page.
- LEARNED-09 [green] (mineure) Dans un manifeste de dépendances, si les mêmes bibliothèques sont chargées depuis un CDN dans les pages et qu'aucun bundler ou import ne les lit depuis node_modules, signaler les dépendances déclarées comme inutilisées.
- LEARNED-10 [security] (mineure) Tout lien `target="_blank"` vers un domaine externe doit porter `rel="noopener"` (et idéalement `noreferrer`).
- LEARNED-11 [security] (majeure) Dans un fichier de routes, pour chaque route GET qui renvoie des données liées à des utilisateurs (réservations, commandes, profils), vérifier qu'un middleware d'authentification est appliqué au routeur ou à la route ; sinon signaler une fuite de données publique.
- LEARNED-12 [security] (mineure) Dans un fichier source, chaque module chargé par require/import (hors modules natifs et chemins relatifs) doit être déclaré dans le manifeste de dépendances ; inversement, signaler les dépendances du manifeste qui ne sont importées par aucun fichier.
- LEARNED-13 [security] (majeure) Signaler tout console.log/logger qui sérialise un objet entier (JSON.stringify(user), req.body) : vérifier s'il peut contenir un mot de passe, un jeton ou des données personnelles.
- LEARNED-14 [security] (majeure) Dans un fichier de routes, chaque route de connexion, d'inscription ou de réinitialisation de mot de passe doit être protégée par une limitation de débit (middleware de rate limiting ou verrouillage après N échecs) ; sinon signaler le risque de brute force et de spam d'e-mails.
- LEARNED-15 [security] (mineure) Dans un .gitignore ou un .dockerignore, vérifier que `.env*` (hors exemple), les clés (*.pem, *.key) et les dossiers de données générées (exports, uploads, dumps) sont exclus ; signaler chaque entrée manquante.
- LEARNED-16 [a11y] (mineure) Dans un gabarit HTML d'e-mail, chaque <table> de mise en page doit porter role="presentation", et le titre principal doit être un <h1>-<h6> plutôt qu'un <p>/<span> stylé en gras grande taille.
