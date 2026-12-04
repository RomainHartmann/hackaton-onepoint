# Checklist Green IT

Une règle = une vérification courte, faisable sur un fichier ou par une mesure. Références : RGESN, 115 bonnes pratiques CNUMR, EcoIndex.

| ID | Vérification | Sévérité par défaut | Correction |
|---|---|---|---|
| GREEN-01 | Image > 200 Ko (> 1 Mo = majeure) | mineure | Compresser, redimensionner |
| GREEN-02 | Image en PNG/JPG/BMP/GIF là où WebP/AVIF/SVG conviendrait | mineure | Convertir en WebP/AVIF |
| GREEN-03 | `<img>` sans `width`/`height` ni `loading="lazy"` sous la ligne de flottaison | mineure | Dimensions + lazy loading |
| GREEN-04 | Vidéo / GIF animé lourd, `autoplay` | majeure | Supprimer l'autoplay, `preload="none"` |
| GREEN-05 | Dépendance obèse pour peu d'usages (`lodash`, `moment`, `jquery`, `rxjs`, frameworks entiers) : compter les imports réels | majeure | Fonction native, import ciblé, lib légère (`date-fns`, `dayjs`) |
| GREEN-06 | Dépendance déclarée mais jamais importée | mineure | La retirer du manifeste |
| GREEN-07 | `devDependencies` dans `dependencies` (embarquées en prod) | mineure | Déplacer |
| GREEN-08 | Polices tierces (Google Fonts, etc.) : plusieurs familles/graisses, pas de `font-display`, pas de sous-ensemble | mineure | Police système ou WOFF2 locale, une famille |
| GREEN-09 | Scripts tiers : analytics, trackers, widgets sociaux, plusieurs CDN | majeure | Supprimer ou différer (`defer`/`async`) |
| GREEN-10 | CSS/JS non minifiés servis en prod, fichiers dupliqués, code mort volumineux | mineure | Bundler + minify + tree-shaking |
| GREEN-11 | Requêtes réseau dans une boucle, ou le même appel répété (pas de cache, pas de batch) | majeure | Batch, cache, mémoïsation |
| GREEN-12 | Polling (`setInterval` + fetch) court là où un évènement suffirait | majeure | Websocket/SSE ou intervalle long |
| GREEN-13 | Requête N+1 (requête DB dans une boucle) ; `SELECT *` | majeure | Jointure / `IN`, colonnes ciblées |
| GREEN-14 | Boucle coûteuse : boucles imbriquées sur gros volumes, tri/regex recompilés dans une boucle, travail recalculé à chaque rendu | mineure | Sortir de la boucle, index, mémoïsation |
| GREEN-15 | Pas de pagination sur une liste ou une API qui renvoie tout | majeure | Pagination / limite |
| GREEN-16 | Pas de cache HTTP (`Cache-Control`), pas de compression (gzip/brotli) dans la config serveur | mineure | Configurer |
| GREEN-17 | Fichiers lourds inutiles commités (`node_modules`, builds, dumps, vidéos) | mineure | `.gitignore`, stockage externe |
| GREEN-18 | Page avec trop de requêtes / poids DOM élevé (> 1000 éléments) | mineure | Simplifier (indicateur EcoIndex) |

Notes :
- GREEN-01/02/17 : taille mesurée en code (`os.stat`), pas par le LLM.
- GREEN-05/06 : croiser le manifeste avec un `grep` des imports, puis demander au LLM si l'usage justifie la dépendance.

## Barème de sévérité

Source unique pour l'auditeur, le critique et la consolidation (barème de Guillaume, recalibré).
- critique : gaspillage massif et permanent seulement : boucle de requêtes sans fin (effet sans dépendances qui recharge), plusieurs Mo téléchargés à chaque page sans usage.
- majeure : image ou vidéo > 1 Mo affichée, polling < 10 s, requête N+1 (réseau ou SQL) sur une route fréquente, bibliothèque lourde envoyée au navigateur pour un usage trivial, widget ou carte chargé sur toutes les pages sans être affiché, dossier de build commité.
- mineure : image de 200 Ko à 1 Mo, polling de 10 à 60 s ou qui continue onglet masqué, dépendance lourde côté serveur, compression ou cache HTTP absents, `SELECT *` sur peu de colonnes, lazy-loading absent hors écran, polices tierces, `console.log`.
- Les middlewares statiques envoient ETag/Last-Modified par défaut (pas de « retéléchargé à chaque visite »). Pas de lazy-loading au-dessus de la ligne de flottaison. Mettre en cache est un gain, pas un problème.
