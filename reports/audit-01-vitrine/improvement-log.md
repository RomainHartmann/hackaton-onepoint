# Journal d'auto-amélioration : `audit-01-vitrine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 97 | 0 | 10 | 3 | 8/10 | 3 |
| 2 | 98 | 0 | 6 | 5 | 8/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-05 [security] (majeure) Dans une config de serveur web (nginx/apache), vérifier qu'une règle refuse l'accès aux fichiers cachés (/.git, /.env) et aux fichiers de projet quand la racine web est le dossier du dépôt, surtout si le listage des répertoires est activé.
- LEARNED-06 [security] (mineure) Dans une config de serveur web, signaler l'absence d'en-têtes de sécurité de base : X-Frame-Options ou frame-ancestors, X-Content-Type-Options nosniff, Referrer-Policy, et Strict-Transport-Security si TLS est en place.
- LEARNED-07 [green] (mineure) Dans une page HTML, pour chaque script local inclus, vérifier qu'au moins un symbole qu'il définit est utilisé par la page ou par un autre script inclus ; sinon c'est du code mort chargé inutilement.

**Faux positifs signalés :**
- F071 : analyticsId est seulement défini dans config.js. Aucun script Google Analytics / gtag n'est chargé dans le dépôt (grep négatif), donc il n'y a pas de tracker tiers effectif.
- F041 : Le site est statique et public, et il n'y a pas de credentials. CORS * ne donne rien de plus que ce qu'un simple GET permet déjà. admin.html est un fichier public, pas une API privée. Ce n'est pas une faille majeure au sens de SEC-11.
- F047 : Des attributs required/maxlength côté client n'apportent aucune sécurité. Le formulaire poste vers une API externe dont le code est absent du dépôt, donc SEC-08 ne peut pas être démontré ici.

## Round 2

**Règles apprises :**
- LEARNED-08 [a11y] (majeure) Dans une feuille CSS, vérifier aussi le contraste des blocs secondaires (pied de page, mentions, liens du footer) : comparer chaque `color` au `background` du conteneur parent sombre, pas seulement au fond blanc de la page.
- LEARNED-09 [green] (mineure) Dans un manifeste de dépendances, si les mêmes bibliothèques sont chargées depuis un CDN dans les pages et qu'aucun bundler ou import ne les lit depuis node_modules, signaler les dépendances déclarées comme inutilisées.
- LEARNED-10 [security] (mineure) Tout lien `target="_blank"` vers un domaine externe doit porter `rel="noopener"` (et idéalement `noreferrer`).

**Faux positifs signalés :**
- F096 : precharger() n'est appelée que par demarrer(), et CarrouselEquipes.demarrer n'est jamais appelé dans le dépôt. Aucune image n'est donc téléchargée. Le vrai problème est le code mort, déjà signalé en F092.
- F044 : admin.html ne charge que des scripts locaux et n'utilise pas innerHTML. LEARNED-04 ne s'applique pas (l'absence de CSP ne relève que de l'en-tête serveur, déjà signalée en F056).
- F045 : contact.html ne charge aucun script et n'utilise pas innerHTML. Une police et une iframe ne remplissent pas la condition de LEARNED-04.
- F040 : nginx ne sert que des fichiers statiques publics, sans cookie ni credentials. `Access-Control-Allow-Origin *` n'expose rien qui ne soit déjà lisible : il n'y a pas d'API privée derrière ce serveur. La sévérité majeure n'est pas justifiée.
- F085 : L'URL Google Fonts contient déjà `display=swap`. Dire « sans font-display » est faux, même si le nombre de familles reste un vrai problème (déjà couvert par F089/F093).

