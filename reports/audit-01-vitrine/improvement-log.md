# Journal d'auto-amélioration : `audit-01-vitrine`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 97 | 1 | 11 | 5 | Accessibilité 7/10, Sécurité 7/10, Green IT 8/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-70 [a11y] (majeure) Dans un script, un setInterval qui récupère des données (fetch/ajax) puis réécrit le texte d'une zone visible de la page (scores, cours, compteurs, fil d'actualité) doit s'accompagner d'un contrôle natif pour mettre en pause ou arrêter la mise à jour. S'il n'y en a pas, signaler WCAG 2.2.2, comme pour un carrousel.
- LEARNED-71 [a11y] (majeure) Dans un gestionnaire de validation, si le style appliqué en cas d'erreur (couleur ou bordure) est identique à celui que la classe CSS du champ impose déjà au chargement, l'erreur ne produit aucun changement perceptible : signaler WCAG 3.3.1 même si un style est techniquement appliqué.
- LEARNED-72 [security] (mineure) Dans une page HTML qui contient elle-même ou charge un script contenant un sink XSS (innerHTML, .html(), document.write) alimenté par l'URL ou une API, signaler l'absence de Content-Security-Policy sur CETTE page en particulier, et pas seulement sur les pages de formulaire.
- LEARNED-73 [security] (mineure) Un console.log côté navigateur des données que l'utilisateur vient lui-même de saisir n'est pas un constat sécurité. Ne le signaler que si le log contient des secrets applicatifs ou des données d'autres utilisateurs, ou s'il est transmis à un service de collecte.
- LEARNED-74 [green] (majeure) Dans une page HTML qui inclut la feuille complète d'un framework CSS (Bootstrap, Foundation, Bulma…), compter les classes du framework réellement présentes dans le balisage et les scripts de la page. S'il y en a moins de 3, signaler la feuille entière comme dépendance lourde pour un usage trivial.

**Faux positifs signalés :**
- F027 : Chaque lien « En savoir plus » (index.html:76, 81, 86) se trouve dans une .section-carte, juste après un titre <h5> qui nomme la section (Basket, Handball, Volley-ball). Le contexte de lien déterminable par programme (titre qui précède, technique H80) satisfait WCAG 2.4.4. Le constat reconnaît d'ailleurs lui-même que le contexte suffit : aucun critère A/AA n'est en échec.
- F055 : console.log (js/inscription.js:23) s'exécute dans le navigateur de la personne qui saisit le formulaire. Il n'affiche que ses propres données, dans sa propre console, et n'envoie rien ailleurs. Aucun attaquant ne peut déclencher ce log ni le lire : ce n'est pas une fuite exploitable (au mieux une remarque de qualité de code).
- F030 : Sévérité surévaluée. La clé AIza… est placée dans l'URL d'une iframe Maps Embed, donc publique par conception (LEARNED-48/69). Le classement correct est mineure, avec une restriction par référent HTTP. Elle ne doit jamais être classée critique sous SEC-01.
- F033 : Même clé navigateur Google Maps que dans F030, en doublon. Elle est publique par conception : mineure avec restriction par référent, pas critique. Le vrai secret critique de config.js est la clé Brevo (ligne 5), déjà couverte par F034.
- F085 : index.html:7 est un simple `<link rel="preconnect">`, il ne charge aucune police. Le vrai chargement Google Fonts est à la ligne 8, déjà signalé par F086 : c'est un doublon.

