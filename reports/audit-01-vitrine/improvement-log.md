# Journal d'auto-amélioration : `audit-01-vitrine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 105 | 1 | 8 | 10 | Accessibilité 7/10, Sécurité 7/10, Green IT 7/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-93 [a11y] (majeure) Si un bloc de texte est positionné (position:absolute) par-dessus une <video> ou une image de fond sans fond semi-opaque ni voile sur le conteneur du texte, signaler que le contraste du texte n'est pas garanti (WCAG 1.4.3).
- LEARNED-94 [a11y] (mineure) Avant de signaler un défilement automatique (setInterval dans une fonction de démarrage d'un module), vérifier que cette fonction est réellement appelée dans le fichier ou par un script chargé. Une fonction définie mais jamais invoquée n'a pas d'impact a11y.
- LEARNED-95 [security] (mineure) Avant d'émettre un constat, vérifier qu'aucun autre constat du même fichier ne vise déjà la même cause racine (même valeur en dur, même contournement) ; un secret ou une faille doit être signalé une seule fois, à la ligne où il est défini, et les autres occurrences citées dans la description.
- LEARNED-96 [security] (mineure) Dans un manifeste de dépendances front, si aucun fichier source n'importe le paquet (bibliothèques chargées par <script src> CDN), ne pas classer ses avis npm audit en majeure : renvoyer l'analyse à la version réellement chargée dans le HTML et à l'usage effectif des fonctions vulnérables.
- LEARNED-97 [green] (majeure) Dans une page HTML qui inclut le JS d'un framework UI (bootstrap.js, foundation.js…), chercher dans le balisage et les scripts de la page les attributs data-toggle/data-* ou les appels à ses plugins (modal, collapse, tooltip, carousel) ; s'il n'y en a aucun, signaler le script (et sa dépendance jQuery) comme chargé pour rien.

**Faux positifs signalés :**
- `index.html:51` : js/ancien-carrousel.js ne fait que définir CarrouselEquipes. Sa fonction demarrer() n'est appelée nulle part (vérifié par grep). Le carrousel de index.html est piloté uniquement par les flèches (carrouselPrecedent/carrouselSuivant dans main.js) et ne défile pas tout seul. WCAG 2.2.2 n'est donc pas en échec.
- `index.html:44` : Ce n'est pas un constat : le rapport reconnaît lui-même que le champ de recherche a un label lié (<label for="champ-recherche">) et qu'aucune action n'est requise.
- `index.html:76` : Chaque lien « En savoir plus » est précédé, dans la même carte, d'un titre <h5> (Basket, Handball, Volley-ball). Le contexte de lien déterminé par le programme via le titre précédent (technique H80) satisfait WCAG 2.4.4. Aucun critère A/AA n'est en échec.
- `js/config.js:4` : La clé AIza… sert à l'iframe Google Maps Embed (contact.html:33) : elle est publique par conception et donc visible de toute façon. La gravité doit être mineure (la restreindre par référent HTTP et par API), pas critique.
- `contact.html:33` : Même clé Google Maps Embed que `js/config.js:4`, publique par conception dans l'URL de l'iframe. C'est un doublon, et sa sévérité est surévaluée : mineure au plus.
- `package.json:11` : Les dépendances npm ne sont importées nulle part : les bibliothèques sont chargées par CDN dans les pages HTML, ce que `index.html:11` et `inscription.html:11` couvrent déjà. Aucune fonction vulnérable n'est appelée avec une donnée externe. _.template n'est pas utilisé. moment.locale est appelé avec la constante "fr" et l'avis concerne Node. Aucun composant Bootstrap à data-attributes n'est utilisé. Le .html() de main.js:67 est une injection directe déjà traitée par `js/main.js:68`. La sévérité doit donc être mineure, pas majeure.
- `admin.html:15` : Doublon de `js/admin.js:6` : même cause racine (mot de passe unique comparé côté client dans admin.js:6). De plus, il reste au conditionnel (« vraisemblablement ») alors que admin.js le confirme.
- `js/ancien-carrousel.js:11` : La fonction precharger n'est appelée que depuis CarrouselEquipes.demarrer, qui n'est jamais invoquée dans le dépôt (seule occurrence de CarrouselEquipes : sa définition). Aucune image n'est donc téléchargée à l'exécution. Le vrai problème est le fichier mort chargé par index.html (règle LEARNED-55).
- `js/ancien-carrousel.js:27` : Le setInterval de demarrer() ne tourne jamais, car demarrer n'est appelé nulle part. Il n'y a donc pas de manipulation du DOM toutes les 4 s, seulement un fichier mort chargé (règle LEARNED-55).
- `index.html:7` : index.html:7 est un simple <link rel="preconnect">, qui ne charge aucune police. Le chargement Google Fonts est à la ligne 8, déjà signalé par `index.html:8` : c'est un doublon.

