# Journal d'auto-amélioration : `audit-01-vitrine`

Boucle jusqu'à épuisement : 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 11 | 7 | 0 | 6 | Accessibilité 7/10, Sécurité 7/10, Green IT 7/10 |
| 2 | Accessibilité, Sécurité, Green IT | 1 | 0 | 0 | 2 | Accessibilité 8/10, Sécurité 8/10, Green IT 9/10 |
| 3 | Accessibilité, Sécurité | 0 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 8/10 |

## Round 1

**Règles apprises :**
- LEARNED-145 [a11y] (majeure) Dans un gabarit HTML qui contient un &lt;nav> de menu principal mais aucun &lt;button> de bascule du menu, vérifier dans la feuille CSS liée si une media query étroite applique display:none à ce &lt;nav> ; si oui, signaler sur le gabarit que la navigation disparaît sur mobile et au zoom (WCAG 1.4.10), sans attendre de vérification manuelle.
- LEARNED-146 [a11y] (mineure) Si un même message d'erreur est rendu par alert()/confirm() dans un gestionnaire de soumission, le signaler comme erreur non reliée au champ (WCAG 3.3.1), même si la page n'a qu'un seul champ.
- LEARNED-147 [security] (mineure) Dans une page HTML, ne pas émettre de constat de dépendance vulnérable formulé au conditionnel (« si un autre fichier appelle… ») : émettre au plus un constat agrégé de versions obsolètes par page, et réserver le constat ciblé (ReDoS, XSS de bibliothèque) au fichier JS où l'appel vulnérable est réellement visible avec une donnée externe.
- LEARNED-148 [security] (mineure) Dans un fichier de configuration JS servi au navigateur, classer chaque clé selon le service visé : une clé d'un service serveur (envoi d'e-mails ou de SMS, paiement, stockage) est critique et à révoquer, tandis qu'une clé de carte ou d'identifiant d'analytics est publique par conception et reste mineure ; ne pas appliquer la même sévérité à toutes les clés du fichier.
- LEARNED-149 [green] (mineure) Dans un script de module (IIFE ou objet global exposant des fonctions), si aucune fonction exposée n'est appelée dans le fichier lui-même, ne pas signaler ses timers ou préchargements comme exécutés : vérifier d'abord qu'il existe un appel, sinon signaler seulement le fichier comme code mort.
- LEARNED-150 [green] (mineure) Pour un fetch dont tous les éléments reçus sont triés (sortBy/sort) puis insérés dans le DOM sans slice ni limite, signaler l'absence de tri et de limite côté serveur (paramètres limit/order dans l'URL).

**Faux positifs retirés :**
- `index.html:57` : Dans index.html, le h1 « Actualités du club » est suivi de h3, puis de h5 pour les cartes. Ce sont de simples sauts de niveau : chaque sous-section a un niveau inférieur à sa section. Selon A11Y-06 et le glossaire RGAA « Titre », un saut de niveau n'invalide pas le critère 9.1. Aucune hiérarchie incohérente.
- `index.html:76` : Chaque lien « En savoir plus » (index.html:76, 81, 86) est dans une div .section-carte avec son titre h5 (Basket, Handball, Volley-ball) et un paragraphe. Ce contexte de titre associé suffit pour WCAG 2.4.4 (test RGAA 6.1.1). Le constat le reconnaît lui-même (« le titre h5 voisin donne un contexte »).
- `contact.html:33` : Doublon de `js/config.js:4` : c'est la même clé `AIza…` que `js/config.js:4`. Elle est placée dans l'URL d'un iframe Google Maps Embed (`maps/embed/v1/place?key=`), donc publique par conception (LEARNED-48/69). À fusionner avec `js/config.js:4` et classer en mineure avec restriction par référent, pas en critique SEC-01.
- `js/config.js:4` : Constat réel mais sévérité fausse : `googleMapsKey` est une clé navigateur Maps Embed, utilisée telle quelle dans `contact.html:33`. LEARNED-48/69 imposent mineure (restreindre par référent HTTP et par API), jamais critique. Le seul secret critique du fichier est la clé Brevo `xkey***…` (`js/config.js:5`).
- `inscription.html:11` : Hypothèse démentie par le code : `js/inscription.js:31` appelle `moment(donnees.get("naissance"), "DD/MM/YYYY")` avec un format explicite, donc le parseur RFC 2822 vulnérable (CVE-2022-31129) n'est pas atteint. De plus la valeur est saisie par l'utilisateur lui-même dans son propre onglet. Le seul appel sans format est `moment(a.date)` dans `main.js:56`, déjà couvert par `js/main.js:56`.
- `js/ancien-carrousel.js:27` : CarrouselEquipes.demarrer n'est jamais appelé (main.js ne l'utilise pas, et aucun autre script non plus). Le setInterval et le préchargement ne s'exécutent donc jamais. Le vrai problème est le fichier mort chargé par index.html:97 (LEARNED-55).
- `contact.html:32` : La carte n'est chargée que sur contact.html, la page qui s'en sert : ce n'est pas un widget du layout commun (GREEN-24). L'iframe de 400 px suit directement le h1 et trois courts paragraphes, donc elle est en grande partie au-dessus de la ligne de flottaison. Au plus, ajouter loading="lazy" serait une remarque mineure, pas un constat majeur.

**Oublis ajoutés (extrait vérifié) :**
- `js/main.js:105` [a11y] Les scores en direct (#scores-direct) sont réécrits toutes les 2 s (CONFIG.rafraichissementScores = 2000) sans fin et sans aucun contrôle pour mettre en pause ou arrêter la mise à jour. WCAG 2.2.2 (Pause, arrêt, masquage) en échec. F028 ne traite que l'absence d'aria-live, pas l'absence de pause.
- `js/inscription.js:19` [a11y] En cas de champ manquant, la seule réaction est de fixer la bordure à #d0021b, la couleur que la classe .obligatoire applique déjà au chargement (style.css:189), puis return. Rien ne change à l'écran : pas de texte d'erreur, pas d'aria-invalid, pas de déplacement du focus. L'utilisateur ne sait pas pourquoi l'envoi échoue. WCAG 3.3.1 (Identification des erreurs) en échec.
- `css/style.css:156` [a11y] Les cartes .section-carte ont un fond #f4f4f4 mais aucune couleur n'est définie pour leurs liens « En savoir plus ». Ces liens prennent donc la couleur par défaut de Bootstrap 3.3.7 (#337ab7), chargé par index.html, soit environ 4,14:1 sur #f4f4f4, sous le seuil de 4,5:1. WCAG 1.4.3 en échec.
- `inscription.html:16` [a11y] Sous 700px, la règle `#menu { display: none; }` (style.css:71) s'applique aussi à inscription.html, contact.html et galerie.html. Or ces pages n'ont aucun bouton burger. Sur mobile ou avec un zoom à 200-400 %, la navigation principale disparaît complètement et rien ne permet de la réafficher. WCAG 1.4.10 (Redistribution) en échec, et 2.4.5 car plus aucun moyen de navigation. F004 ne fait que demander une vérification dans le CSS.
- `js/admin.js:10` [a11y] L'erreur de connexion est signalée par un alert() modal, sans lien avec le champ mot de passe. Il n'y a ni aria-invalid ni message persistant près du champ, et le focus n'est pas replacé sur le champ. WCAG 3.3.1 en échec au sens du test RGAA 11.10.
- `js/inscription.js:34` [a11y] moment est appelé avec des noms de mois (MMMM) sans locale fixée dans ce fichier. La page inscription ne charge pas main.js, où se trouve moment.locale("fr"). Le message de confirmation affiche donc « 12 March 2010 » en anglais au milieu d'un texte français. WCAG 3.1.2 en échec.
- `index.html:4` [security] La page d'accueil ne déclare aucune Content-Security-Policy alors qu'elle charge `js/main.js`, qui contient deux sinks XSS (`innerHTML` alimenté par `?q=` ligne 27, `.html()` alimenté par l'API ligne 67), et quatre scripts cdnjs. Le rapport ne signale l'absence de CSP que sur `inscription.html` (F055) et de façon générique dans nginx (F064). Sur cette page, rien n'empêche le script injecté par `index.html?q=<img src=x onerror=...>` de s'exécuter ni d'exfiltrer vers un domaine tiers.
- `README.md:20` [security] Le dépôt n'a aucun `.gitignore` alors que le README demande `npm install` puis de « copier le dossier sur le serveur ». `node_modules/`, un éventuel `.env` ou des clés `*.pem`/`*.key` peuvent donc être commités par un simple `git add .`, puis copiés dans la racine web où `autoindex on` les rend listables. C'est d'autant plus probable que la correction de F036 consiste à sortir la clé Brevo du code vers un fichier d'environnement.
- `index.html:42` [green] Le formulaire de recherche n'a ni action ni gestionnaire submit (aucun addEventListener sur #recherche dans main.js) : chaque recherche recharge toute la page d'accueil (vidéo 4K, Bootstrap, jQuery, lodash, moment, polices, 5 appels /actualites) pour que afficherRecherche() filtre en JS des actualités déjà présentes en mémoire, à partir de location.search.
- `index.html:97` [green] ancien-carrousel.js (carrousel de la saison 2022) est inclus sur l'accueil mais CarrouselEquipes n'est appelé nulle part (grep : seule sa définition existe). C'est une requête et du JS à analyser pour rien à chaque visite.
- `js/main.js:51` [green] Toutes les actualités renvoyées par /actualites (aucun paramètre limit/page) sont triées côté client puis toutes insérées dans le DOM de l'accueil. Le poids de la réponse et le DOM grossissent avec l'historique du club, en plus d'être téléchargés 5 fois (F083).

## Round 2

**Règles apprises :**
- LEARNED-151 [a11y] (majeure) Dans une feuille CSS, si un conteneur de texte a une hauteur fixe (height en px/vh/rem, pas min-height) et overflow:hidden, ou contient du texte en position:absolute, signaler un risque de texte rogné au zoom 200 % / 400 % (WCAG 1.4.4 / 1.4.10). Correction : min-height et texte dans le flux.
- LEARNED-152 [security] (mineure) Dans une page HTML, signaler toute `<iframe>` vers un domaine tiers (carte, vidéo, widget) chargée sans clic ni consentement et sans attributs `sandbox` / `referrerpolicy` : l'IP et le référent du visiteur sont transmis au tiers dès l'ouverture de la page.

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- `css/style.css:80` [a11y] Le bandeau `.hero` a une hauteur fixe en viewport (`height: 70vh`, l.79) et `overflow: hidden`. Le texte `.hero-texte` y est en `position:absolute; bottom:2rem` et grandit vers le haut. À 200 % de zoom texte, ou à 400 % de zoom (viewport de 320×256 px CSS, bandeau de ~180 px), le h1, le paragraphe et le bouton « Je m'inscris » ne tiennent plus dans le bandeau. Le haut du texte est rogné et invisible, sans défilement possible. WCAG 1.4.4 (Redimensionnement du texte) et 1.4.10 (Redistribution) en échec, RGAA 10.4 / 10.11.

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

