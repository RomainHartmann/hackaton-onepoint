# Journal d'auto-amélioration : `audit-04-spa-react`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 97 | 0 | 12 | 9 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 | 6 |

## Round 1

**Règles apprises :**
- LEARNED-78 [a11y] (mineure) Dans un composant React/Vue de type SPA, si un état change la vue principale (onglets, routes internes), vérifier que document.title est mis à jour pour chaque vue ; sinon signaler un titre de page non distinctif (WCAG 2.4.2).
- LEARNED-79 [a11y] (mineure) Dans un menu d'onglets ou de navigation, si l'élément actif n'est distingué que par une classe CSS (actif/active), vérifier la présence d'aria-current ou aria-selected ; sinon l'état n'est pas exposé (WCAG 1.3.1 / 4.1.2).
- LEARNED-80 [security] (mineure) Pour un JWT ou un jeton en dur, décoder le payload (base64) et signaler l'absence de claim `exp` : un jeton publié sans expiration reste utilisable indéfiniment, et le seul moyen de le révoquer est de changer le secret de signature.
- LEARNED-81 [security] (mineure) Avant d'affirmer qu'un intercepteur ou un middleware de journalisation touche une donnée, vérifier sur quelle instance il est enregistré : un client HTTP créé séparément (second axios.create, autre routeur) n'en hérite pas.
- LEARNED-82 [green] (majeure) Dans une page HTML, chaque balise <script> pointant vers un domaine tiers d'analytics, de tracking ou de session recording (gtag, pixel, hotjar, etc.) est un constat GREEN-09 distinct. Lister tous les domaines, pas seulement le premier, et signaler l'absence d'async/defer.
- LEARNED-83 [green] (mineure) Ne pas exiger loading="lazy" sur les images d'un carrousel ou d'un bandeau situé en haut de page, même masquées par opacity ou une classe. Signaler plutôt leur poids et leur format face à la hauteur d'affichage CSS du conteneur.

**Faux positifs signalés :**
- F028 : App.jsx:12 appelle `moment.locale("fr")`, qui fixe la locale globale de l'instance moment partagée, et main.jsx:6 importe "moment/min/locales". Les dates de ListeEvenements s'affichent donc bien en français.
- F007 : Cliquer sur un onglet ne fait que changer le contenu de <main> : l'onglet activé reste dans le DOM et ne disparaît pas. Aucun focus n'est perdu, et le seul cas où l'onglet Administration disparaît (déconnexion) est déjà traité par F013.
- F025 : Le texte d'un carrousel à rotation automatique n'est pas un message d'état au sens de WCAG 4.1.3. L'ajout d'aria-live est même déconseillé ici, car il ferait annoncer le texte toutes les 3 s. Le vrai problème, l'absence de pause, est déjà couvert par F009.
- F054 : L'intercepteur de journalisation est posé uniquement sur l'instance `api` (src/api.js:12), pas sur `adminApi` (instance axios distincte créée ligne 17) : les données d'administration ne sont donc jamais journalisées. Ce qui est journalisé (réponse de connexion de l'utilisateur lui-même, événements et stats publics) reste dans la console de l'utilisateur concerné, et aucun service de collecte ne la reçoit. Selon LEARNED-73, ce n'est pas un constat de sécurité.
- F039 : Sévérité surévaluée (LEARNED-53) : lodash n'est utilisé que via orderBy/filter/xor (pas de _.template, donc la Command Injection n'est pas atteignable). moment.locale est appelé avec la constante "fr" (le path traversal concerne un usage côté serveur avec une locale contrôlée). Les avis SSRF d'axios concernent Node, et les URL appelées sont fixes. Au mieux mineure, sauf le ReDoS de moment, signalé à part.
- F083 : Les .ttf de Font Awesome sont des sources de repli déclarées après les .woff2 dans all.css. Les navigateurs modernes ne téléchargent que le woff2, donc ce ttf n'est jamais transféré. Il ne s'agit pas non plus d'une police tierce (GREEN-08). Le poids commité est déjà couvert par F060, et la feuille complète par F094.
- F084 : Même cas que F083 : ttf de repli jamais téléchargé quand le woff2 existe. Doublon de F060 et F094.
- F085 : Même cas que F083 : ttf de repli jamais téléchargé quand le woff2 existe. Doublon de F060 et F094.
- F088 : Le Bandeau est un carrousel en haut de page (height 360px, juste sous l'en-tête) qui change d'image toutes les 3 s. Les images masquées le sont par opacity 0 et s'affichent quelques secondes plus tard, donc loading="lazy" au-dessus de la ligne de flottaison ne s'applique pas. Le vrai problème est le poids des PNG (3 à 4 Mo), déjà couvert par F065 à F067.

