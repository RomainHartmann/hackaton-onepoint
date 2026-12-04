# Journal d'auto-amélioration : `audit-00-echauffement`

Boucle jusqu'à épuisement : 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 5 | 2 | 0 | 2 | Accessibilité 8/10, Sécurité 7/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 0 | 1 | 0 | 0 | Accessibilité 9/10, Sécurité 9/10, Green IT 8/10 |
| 3 | Accessibilité | 0 | 0 | 0 | 0 | Accessibilité 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-143 [a11y] (mineure) Ne signaler l'absence de lien d'évitement que si un bloc de navigation répété (&lt;nav>, liste de liens de menu) précède le contenu principal. Si la page contient déjà un &lt;main> et aucun bloc de liens avant lui, WCAG 2.4.1 est satisfait : ne pas faire de constat.
- LEARNED-144 [green] (mineure) Dans une page qui charge des polices tierces, croiser les graisses demandées dans l'URL avec les font-weight réellement utilisés dans le CSS (titres en gras = 700 par défaut) et signaler chaque graisse demandée mais jamais utilisée.

**Faux positifs retirés :**
- `index.html:12` : La page possède déjà un &lt;main> (index.html:18). Elle ne contient aucune navigation répétée (&lt;nav> ou menu) avant le contenu : seuls un logo, un h1 et un slogan précèdent &lt;main>. A11Y-19 exige l'absence de &lt;main> ET de lien d'évitement, sur un gabarit avec navigation répétée. Aucun critère WCAG 2.4.1 n'est en échec ici.
- `script.js:1` : Le constat existe mais la sévérité critique sous SEC-01 est injustifiée : `MAPS_API_KEY` (script.js:1) sert uniquement à construire l'URL `maps.googleapis.com/maps/api/js?key=…` chargée par le navigateur (script.js:41). C'est une clé Google Maps `AIza…` côté client, publique par conception ; aucun code serveur ni API facturée côté serveur ne l'utilise dans ce dépôt. Selon LEARNED-48 et LEARNED-69, elle doit être classée mineure, avec la recommandation de la restreindre par référent HTTP et par API, jamais critique.

**Oublis ajoutés (extrait vérifié) :**
- `script.js:59` [a11y] Toutes les secondes, rafraichirStatut() fait un fetch puis réécrit le texte visible de #statut-ouverture. La page n'offre aucun contrôle pour mettre en pause ou arrêter cette mise à jour automatique. Elle tourne indéfiniment (WCAG 2.2.2 Pause, arrêt, masquage ; RGAA 13.8).
- `index.html:49` [a11y] Le champ de newsletter collecte l'e-mail de l'utilisateur, mais n'a pas d'attribut autocomplete. Le navigateur et les aides techniques ne peuvent donc pas identifier ni préremplir cette donnée (WCAG 1.3.5).
- `README.md:10` [security] La commande de lancement documentée sert la racine du dépôt en statique, et `http.server` écoute par défaut sur toutes les interfaces (0.0.0.0). Toute machine du même réseau peut télécharger `/.git/` (historique complet, `.git/config` avec l'URL du remote), `README.md` et `.gitattributes`, et le listage des répertoires est actif pour tout dossier sans `index.html` (ex. `/img/`). Impact limité ici (aucun secret serveur dans le dépôt, la clé Maps étant déjà publique dans `script.js`), d'où mineure.
- `index.html:7` [green] L'URL Google Fonts demande toute la plage 100..900 de Playfair Display et 6 graisses de Roboto (100, 300, 400, 500, 700, 900), en plus de Lobster. Or style.css n'utilise que Roboto en 400 (body) et les titres h2/h4 en gras par défaut (700). Les fichiers de police téléchargés sont donc plusieurs fois plus nombreux que nécessaire. F026 et F029 signalent la police tierce et le nombre de familles, mais pas cet excès de graisses.
- `index.html:13` [green] Le logo est un PNG matriciel d'environ 800 Ko, affiché à 120 px. Pour un logo, le format adapté est le SVG, ou à défaut un WebP de quelques Ko. La balise n'a pas non plus de width/height, ce qui provoque un décalage de mise en page. F025 et F030 parlent du poids et du surdimensionnement, mais pas du format.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- `index.html:24` : index.html:24 : le `<h4>Bienvenue</h4>` est bien le titre de sa section et n'est pas une sous-section placée au-dessus de sa section. Il s'agit seulement d'un saut de niveau (h1 → h4), puis les sections sœurs suivantes passent en h2. D'après la règle A11Y-06 et le glossaire RGAA « Titre », un saut de niveau n'invalide pas le critère 9.1, et aucun critère WCAG A/AA n'est en échec (1.3.1 est satisfait, car le titre est balisé comme titre).

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

