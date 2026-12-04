# Axe : GREEN IT / écoconception (RGESN, 115 bonnes pratiques GreenIT.fr)

Points à vérifier :
- images et assets trop lourds (taille en Ko, format non optimisé, pas de WebP/AVIF, pas de `srcset`, pas de `loading="lazy"`), vidéos en autoplay
- dépendances obèses utilisées pour 2-3 fonctions (vérifie l'usage réel avec Grep : ex. lodash importé pour un seul `_.debounce`, moment pour formater une date)
- requêtes réseau inutiles ou répétées : polling (setInterval + fetch), fetch dans des boucles (N+1), absence de cache, mêmes données rechargées, requêtes SQL N+1 côté back
- boucles et traitements coûteux : complexité quadratique évitable, re-rendus inutiles, calculs dans des boucles, listeners non retirés, fuites mémoire
- polices (nombre de familles/graisses, formats ttf/otf), scripts tiers (analytics, trackers, widgets), CSS/JS non minifiés ou non utilisés, sourcemaps en prod
- logs verbeux, fichiers lourds versionnés (dumps, binaires)
Quand c'est possible, quantifie le gain (Ko économisés, nombre de requêtes évitées).
