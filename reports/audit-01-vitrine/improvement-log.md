# Journal d'auto-amélioration : `audit-01-vitrine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 99 | 0 | 10 | 8 | Accessibilité 7/10, Sécurité 7/10, Green IT 7/10 | 6 |

## Round 1

**Règles apprises :**
- LEARNED-51 [a11y] (majeure) Dans un script de validation de formulaire, si la branche d'erreur se limite à changer un style (couleur, bordure, classe CSS) puis à faire return, sans écrire de texte d'erreur, sans aria-invalid et sans déplacer le focus, signaler une erreur non identifiée (WCAG 3.3.1).
- LEARNED-52 [a11y] (majeure) Dans une feuille CSS, si une media query applique display:none à la navigation principale (nav, #menu, .menu), signaler qu'il faut vérifier que chaque page fournit un <button> natif de bascule. Sinon, au zoom 200 % ou sur mobile, la navigation disparaît (WCAG 1.4.10).
- LEARNED-53 [security] (majeure) Pour une dépendance front avec des avis connus, ne classer en majeure que si le fichier appelle réellement la fonction vulnérable avec une donnée externe (ex. _.template, _.merge ou _.set sur un objet reçu, .html() ou .append() avec une chaîne non maîtrisée, moment(chaîne) sans format). Sinon, mineure au plus, en citant l'absence d'appel.
- LEARNED-54 [security] (mineure) Dans une config de serveur web, signaler `Access-Control-Allow-Origin *` appliqué globalement (location /) : vérifier quels fichiers servis deviennent alors lisibles par n'importe quelle origine (config JS, listings, exports).
- LEARNED-55 [green] (mineure) Avant de signaler un timer, un préchargement ou une requête défini dans une fonction ou un module, vérifier qu'il est réellement appelé au chargement ou depuis un handler. S'il ne l'est jamais, signaler seulement le fichier mort chargé, pas un gaspillage à l'exécution.
- LEARNED-56 [green] (mineure) Dans une page HTML, un <form> de recherche ou de filtre sans action et sans gestionnaire submit appelant preventDefault, dont le résultat est calculé en JS à partir des paramètres d'URL, est à signaler : chaque soumission recharge toute la page (assets et appels API) pour filtrer des données déjà en mémoire.

**Faux positifs signalés :**
- F026 : Chaque lien « En savoir plus » est dans une .section-carte, juste après le <h5> de la section et son paragraphe. Ce contexte programmatique suffit à WCAG 2.4.4, et le rapport reconnaît lui-même que le contexte de la carte aide. Il n'y a donc pas d'échec A/AA, seulement une bonne pratique (2.4.9 AAA).
- F043 : Le code n'utilise que les fonctions lodash _.filter, _.flatten et _.sortBy (js/main.js:24,41,51). Les fonctions visées par les avis (_.template, zipObjectDeep, set, merge) ne sont jamais appelées. De plus, lodash est chargé depuis le CDN dans le navigateur, pas depuis npm. Aucun déclencheur atteignable, donc pas une majeure (et F038 fait déjà doublon).
- F044 : Le path traversal de moment.locale ne concerne que Node.js avec une locale contrôlée par l'utilisateur. Ici, moment tourne dans le navigateur avec moment.locale("fr") en constante (main.js:3). La ReDoS ne vise que l'analyse RFC2822 sans format, et ne bloquerait que le navigateur du visiteur lui-même. Aucun impact réel.
- F055 : inscription.js:31 appelle moment(..., "DD/MM/YYYY") avec un format explicite, donc l'analyse RFC2822 vulnérable (CVE-2022-31129) n'est jamais essayée. Une ReDoS côté client ne bloquerait de toute façon que le propre onglet de l'utilisateur.
- F053 : inscription.js n'utilise que .text(), .css() et .on() de jQuery, jamais .html() ni .append() avec du HTML. Le constat reconnaît lui-même dépendre de « si inscription.js injecte des données non maîtrisées », ce que le code ne fait pas.
- F040 : Ce console.log s'exécute dans le navigateur du visiteur et n'affiche que les données qu'il vient lui-même de saisir. Rien n'est transmis à un tiers ni écrit dans un journal serveur : aucun impact de sécurité, au mieux de l'hygiène de code.
- F093 : CarrouselEquipes.demarrer() n'est appelé nulle part dans le dépôt (vérifié par grep). precharger() ne s'exécute donc jamais et aucune image n'est préchargée. Le seul problème réel est le chargement du fichier mort, déjà signalé par F090.
- F094 : Le setInterval de demarrer() n'est jamais lancé, car CarrouselEquipes.demarrer n'est jamais invoqué. Il n'y a donc ni consommation CPU ni reconstruction du DOM, que l'onglet soit masqué ou non.

