# Journal d'auto-amélioration : `audit-05-piscine`

Boucle jusqu'à épuisement : 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 5 | 0 | 0 | 2 | Accessibilité 4/10, Sécurité 9/10, Green IT 8/10 |
| 2 | Accessibilité, Green IT | 0 | 0 | 0 | 0 | Accessibilité 8/10, Green IT 8/10 |

## Round 1

**Règles apprises :**
- LEARNED-135 [a11y] (mineure) Dans une feuille CSS, une liste de navigation en display:flex sans flex-wrap, et qu'aucune media query ne passe en colonne ou en wrap, doit être vérifiée : si la somme des libellés et des gaps dépasse 320px, signaler un défilement horizontal (WCAG 1.4.10), même sans media query étroite.
- LEARNED-136 [a11y] (mineure) Dans un script, si une même zone de texte reçoit à la fois un message de résultat d'action et une mise à jour périodique (setInterval), signaler que le message est écrasé et sorti de son contexte (WCAG 4.1.3 / 3.3.1).

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- `public/js/app.js:23` [a11y] Le bouton « Réserver » est créé dans #liste-creneaux. Son gestionnaire `reserver()` rappelle `chargerCreneaux()`, qui vide la liste (`innerHTML = ""`) puis la reconstruit. Le bouton qui avait le focus est détruit et aucun `focus()` ne replace le focus : il retombe sur `<body>` et l'utilisateur au clavier ou au lecteur d'écran doit repartir du haut de la page. Le tri via le `<select>` reconstruit la liste de la même façon. Critère en échec : WCAG 2.4.3 (Parcours du focus), RGAA 12.8.
- `public/js/app.js:58` [a11y] Toutes les 60 s, `chargerAffluence` réécrit le texte de #texte-affluence (zone en aria-live) et la jauge `<progress>`, sans fin et sans aucun contrôle pour mettre en pause ou arrêter la mise à jour. Le lecteur d'écran annonce donc l'affluence chaque minute, même pendant une réservation. Critère en échec : WCAG 2.2.2 (Mettre en pause, arrêter, masquer), RGAA 13.8.
- `public/js/app.js:50` [a11y] Le résultat de la réservation (« Créneau réservé. » ou « Ce créneau n'est plus disponible. ») est écrit dans le paragraphe d'affluence d'une autre section, loin du bouton déclencheur. En plus, `chargerAffluence` écrase ce texte à la mise à jour suivante. Le message d'erreur n'est pas présenté comme une alerte et perd son contexte. Critères en échec : WCAG 4.1.3 (Messages d'état) et 3.3.1, RGAA 7.5.
- `public/css/style.css:62` [a11y] La liste de navigation de l'en-tête reste en `display:flex` sur une seule ligne, sans `flex-wrap` et sans aucune media query. Ses quatre libellés (« Horaires », « Affluence », « Réserver un créneau », « Accès ») plus les trois gaps de 1rem dépassent largement 288 px (320 px moins le padding). À 320 px de large, ou au zoom 400 %, la navigation déborde et oblige à défiler horizontalement. Critère en échec : WCAG 1.4.10 (Redistribution), RGAA 10.11.
- `src/routes/creneaux.js:13` [green] La route GET /api/creneaux sélectionne et sérialise la colonne `fin` pour chaque créneau, mais le seul client (public/js/app.js, chargerCreneaux) ne lit que c.id, c.debut, c.bassin et c.places_restantes. `fin` est lue en base puis envoyée sur le réseau à chaque chargement et à chaque changement de tri pour rien.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

