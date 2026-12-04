# Journal d'auto-amélioration : `audit-05-piscine`

Boucle jusqu'à épuisement : 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 4 | 2 | 0 | 2 | Accessibilité 5/10, Sécurité 9/10, Green IT 6/10 |
| 2 | Accessibilité, Green IT | 0 | 0 | 0 | 0 | Accessibilité 9/10, Green IT 8/10 |

## Round 1

**Règles apprises :**
- LEARNED-126 [green] (mineure) Avant de signaler une liste non paginée côté client, lire le handler serveur correspondant : si la requête porte déjà un LIMIT ou une taille de page constante, ne pas signaler l'absence de paramètre limit/page dans le fetch.
- LEARNED-127 [green] (mineure) Ne signaler l'absence de loading="lazy" (GREEN-03) que pour une image matricielle de plus de 50 Ko environ. Une petite image vectorielle (SVG de quelques Ko) hors écran n'a pas d'impact mesurable.

**Faux positifs retirés :**
- `public/js/app.js:21` : La route GET / pagine déjà côté serveur : LIMIT ? OFFSET ? avec PAR_PAGE = 20 (src/routes/creneaux.js:7 et 14-15). Le client reçoit au plus 20 créneaux, donc le volume transféré et le poids du DOM ne croissent pas avec les données.
- `public/index.html:68` : public/img/plan.svg est un SVG d'une seule ligne, d'environ 500 octets, avec width et height déjà renseignés. Ajouter loading="lazy" n'aurait pas d'impact mesurable. L'absence d'alt relève de l'accessibilité, pas du Green IT.

**Oublis ajoutés (extrait vérifié) :**
- `public/js/app.js:52` [a11y] Le clic sur un bouton « Réserver » appelle reserver(), qui relance chargerCreneaux(). Cette fonction vide la liste (liste.innerHTML = "") puis la reconstruit, ce qui supprime le bouton focalisé. Aucun focus() ne replace le focus ensuite. L'utilisateur clavier ou lecteur d'écran se retrouve en haut du document et perd sa position à chaque réservation (WCAG 2.4.3 Parcours du focus).
- `public/js/app.js:58` [a11y] Toutes les minutes, chargerAffluence() réécrit le texte visible #texte-affluence et la jauge. Cette mise à jour automatique démarre seule, dure indéfiniment et s'affiche en parallèle du reste de la page. Aucun contrôle ne permet de la mettre en pause ou de l'arrêter. Comme la zone est en aria-live, l'annonce se répète chaque minute. Elle écrase aussi le message de réservation qui y a été écrit (WCAG 2.2.2 Pause, Stop, Hide).
- `public/js/app.js:50` [a11y] Le résultat de la réservation (« Créneau réservé. » ou « Ce créneau n'est plus disponible. ») est écrit dans le paragraphe d'affluence d'une autre section, pas près du contrôle déclencheur. Le message est donc hors contexte visuellement. Il remplace l'information d'affluence et sera écrasé par le prochain rafraîchissement automatique. L'utilisateur qui réserve depuis la liste ne voit pas le retour de son action (WCAG 4.1.3 / 3.3.1).
- `src/routes/creneaux.js:13` [green] La colonne fin est sélectionnée et envoyée en JSON pour chaque créneau, mais public/js/app.js, le seul client de cette API, ne lit que c.id, c.debut, c.bassin et c.places_restantes. Cette donnée est lue en base et transférée sans être utilisée.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

