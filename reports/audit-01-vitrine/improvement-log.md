# Journal d'auto-amélioration : `audit-01-vitrine`

Boucle jusqu'à épuisement : 4 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 7 | 3 | 0 | 5 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 2 | 1 | 0 | 1 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 |
| 3 | Accessibilité, Green IT | 1 | 2 | 0 | 1 | Accessibilité 8/10, Green IT 8/10 |
| 4 | Accessibilité | 0 | 0 | 0 | 0 | Accessibilité 8/10 |

## Round 1

**Règles apprises :**
- LEARNED-110 [a11y] (mineure) Dans un script qui formate une date avec moment/dayjs en noms de mois ou de jours, si ce fichier ne fixe pas lui-même la locale (moment.locale('xx') ou .locale('xx') sur l'appel), le signaler (WCAG 3.1.2). Un réglage fait dans un autre script ne compte pas, car toutes les pages ne le chargent pas.
- LEARNED-111 [security] (mineure) Dans un fichier JS côté client, signaler tout `moment(valeur)` sans format strict dont la valeur vient d'une réponse d'API, de l'URL ou d'un champ de formulaire : si la version chargée est antérieure à 2.29.4, une chaîne longue fige l'onglet (ReDoS) ; classer mineure car l'impact reste dans le navigateur.
- LEARNED-112 [security] (mineure) Dans une page HTML, signaler les gestionnaires d'événements en ligne (onclick=, onload=, href="javascript:") et les blocs <script> en ligne : ils imposent `unsafe-inline` et empêchent de déployer une Content-Security-Policy efficace.
- LEARNED-113 [green] (mineure) Dans un script client, signaler tout fetch d'une liste (actualités, articles, produits) sans paramètre limit/page/offset quand tous les éléments reçus sont ensuite insérés dans le DOM : le volume transféré et le poids de la page grossissent avec les données.
- LEARNED-114 [green] (mineure) Dans une page HTML, avant d'affirmer qu'une bibliothèque incluse (jQuery, moment, lodash) n'est pas utilisée, chercher ses symboles globaux ($, moment, _) dans les scripts locaux inclus par la même page. S'ils sont appelés, signaler un usage trivial (GREEN-05) et non une inclusion inutile.

**Faux positifs retirés :**
- `contact.html:33` : Doublon de `js/config.js:4` : c'est la même clé `AIza…` que `googleMapsKey` dans js/config.js. De plus, elle est placée dans l'URL d'un iframe Google Maps Embed (contact.html:33), donc publique par conception. Elle relève d'une mineure (restriction par référent HTTP et par API), pas d'une critique SEC-01. `js/config.js:4` devrait lui aussi être ramené à mineure et citer cette occurrence.
- `js/ancien-carrousel.js:27` : CarrouselEquipes.demarrer() n'est appelé nulle part dans le dépôt (seule occurrence : sa définition dans js/ancien-carrousel.js). Le setInterval ne tourne donc jamais. Le vrai problème, un fichier mort chargé pour rien, est déjà couvert par `index.html:97` (cf. LEARNED-55).
- `inscription.html:11` : Le constat affirme que moment n'est pas utilisé, mais js/inscription.js:31 l'appelle bien (moment(donnees.get("naissance"), "DD/MM/YYYY")). Le vrai problème, une bibliothèque lourde pour un seul formatage, est déjà relevé par `js/inscription.js:31` : c'est un doublon avec une justification fausse.

**Oublis ajoutés (extrait vérifié) :**
- `js/inscription.js:19` [a11y] En cas de champ obligatoire vide, la branche d'erreur applique seulement une bordure #d0021b, identique à celle que la classe .obligatoire impose déjà au chargement (css/style.css:189), puis fait return. Rien ne change visuellement, aucun texte d'erreur n'est écrit, aria-invalid n'est pas posé et le focus ne bouge pas : l'utilisateur ne sait pas pourquoi l'envoi échoue (WCAG 3.3.1, 4.1.3).
- `css/style.css:156` [a11y] Les cartes .section-carte ont un fond #f4f4f4, mais aucune couleur n'est définie pour leurs liens « En savoir plus ». Ils prennent donc la couleur par défaut de Bootstrap 3 (#337ab7), chargé sur index.html. Le contraste #337ab7 sur #f4f4f4 vaut environ 4,1:1, sous le seuil de 4,5:1 (WCAG 1.4.3).
- `index.html:19` [a11y] Le burger affiche ou masque #menu (classList.toggle("ouvert") dans js/main.js:9), sans aria-expanded ni aria-controls. L'état ouvert/fermé du menu n'est pas exposé aux lecteurs d'écran (WCAG 4.1.2). Ce constat s'ajoute à F002, qui traite seulement l'élément non natif et l'accès clavier.
- `js/inscription.js:34` [a11y] inscription.html charge moment-with-locales, mais ni la page ni js/inscription.js n'appellent moment.locale("fr"). L'appel moment.locale("fr") de js/main.js n'est pas chargé sur cette page. Le mois de naissance apparaît donc en anglais (« March ») au milieu d'un message en français, sans changement de langue indiqué (WCAG 3.1.2).
- `js/main.js:56` [security] `moment(a.date)` analyse sans format une chaîne renvoyée par l'API des actualités, avec moment 2.29.1 chargé par index.html (ReDoS de l'analyse RFC 2822 corrigé en 2.29.4). L'API est appelée en HTTP clair (`CONFIG.apiUrl`), donc une actualité altérée en transit ou côté API avec une date très longue fige l'onglet de chaque visiteur de l'accueil. Le rapport (F052) affirme qu'aucun appel vulnérable n'existe, alors que celui-ci l'est. L'impact reste limité au navigateur, d'où mineure.
- `index.html:19` [security] La page utilise des gestionnaires d'événements en ligne (l. 19, 50 et 52). Une Content-Security-Policy efficace (sans `unsafe-inline`) est donc impossible à déployer telle quelle, alors que cette page contient les deux sinks XSS de main.js (`innerHTML` l. 27, `.html()` l. 67). Le rapport signale l'absence de CSP (F048, F063) mais pas cet obstacle à sa mise en place.
- `js/main.js:34` [green] L'endpoint /actualites est appelé sans paramètre de pagination ni de limite : toute l'histoire des actualités du club est rapatriée (5 fois, cf. F085), puis afficherActualites() crée un <article> pour chacune dans le DOM. La quantité de données et le poids du DOM grossissent à chaque saison alors que l'accueil n'a besoin que des dernières actualités.

## Round 2

**Règles apprises :**
- LEARNED-115 [a11y] (mineure) Un <input type="password"> doit porter autocomplete="current-password" (connexion) ou autocomplete="new-password" (création) ; sinon le signaler (WCAG 1.3.5).

**Faux positifs retirés :**
- `inscription.html:10` : Le constat affirme que la page n'utilise pas jQuery et que jQuery « ne servirait qu'à Bootstrap ». C'est faux : js/inscription.js, inclus par la page, appelle $ aux lignes 10, 15, 19, 32 et 38 ($('#form-inscription').on, .each, .css, .text). De plus, inscription.html ne charge pas bootstrap.js. Il s'agit au mieux d'un usage trivial (GREEN-05), pas d'une inclusion inutile. Le blocage du rendu par jQuery et moment est déjà relevé par `inscription.html:10`.

**Oublis ajoutés (extrait vérifié) :**
- `galerie.html:13` [a11y] galerie.html, contact.html et inscription.html incluent la même nav #menu et la même feuille CSS. Sous 700px, la règle `#menu { display: none; }` la masque, mais ces pages n'ont aucun contrôle de bascule (pas de .burger, pas de basculerMenu). Sur mobile ou avec un zoom fort, la navigation entre pages disparaît complètement, quel que soit le mode de saisie. F004 se contente de demander une vérification et ne cite que index.html (WCAG 1.4.10 Redistribution, 2.4.5 Accès multiples).
- `admin.html:15` [a11y] Le champ de mot de passe de l'espace bénévoles n'a pas d'attribut autocomplete="current-password". Le navigateur et les gestionnaires de mots de passe ne peuvent pas identifier sa fonction, alors que « current-password » fait partie des finalités listées par WCAG 1.3.5.

## Round 3

**Règles apprises :**
- LEARNED-116 [a11y] (mineure) Dans une media query étroite (max-width ≤ 768px), si une liste de navigation reste en display:flex en ligne sans flex-wrap ni flex-direction:column, additionner la largeur minimale des libellés et des gaps. Au-delà de 320px, signaler un défilement horizontal (WCAG 1.4.10).

**Faux positifs retirés :**
- `index.html:32` : Doublon de `css/style.css:90`. C'est le même défaut (`.hero-texte` en absolu sur la vidéo, sans voile, css/style.css:89-95), compté une fois dans le CSS et une fois dans index.html:32. Il faut garder un seul constat.
- `css/style.css:71` : Sur index.html, un contrôle de bascule existe bien (div.burger + basculerMenu dans js/main.js:8-10) et marche à la souris et au toucher. Son défaut clavier/rôle est déjà `index.html:19`, son état non exposé `index.html:19`, et l'absence réelle de bascule sur les autres pages est `galerie.html:13`. `css/style.css:71` ne fait que demander une vérification, sans défaut supplémentaire.

**Oublis ajoutés (extrait vérifié) :**
- `css/style.css:57` [a11y] Sur index.html, sous 700px, le menu ouvert (#menu.ouvert { display:block }) garde une liste `#menu ul` en flex en ligne, sans flex-wrap, avec un gap de 1.5rem. Le header `.entete` est lui aussi en flex sans retour à la ligne. La largeur minimale des 4 liens en gras (Accueil, Inscriptions, Galerie, Contact) plus les 3 gaps fait environ 360px, à quoi s'ajoutent 48px de padding, le logo et le burger. À 320px de large (zoom 400 %), la navigation déborde et force un défilement horizontal (WCAG 1.4.10 Redistribution).

## Round 4

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

