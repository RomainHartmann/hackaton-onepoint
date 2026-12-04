# Journal d'auto-amélioration : `audit-00-echauffement`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 27 | 0 | 1 | 1 | Accessibilité 9/10, Sécurité 7/10, Green IT 9/10 | 1 |

## Round 1

**Règles apprises :**
- LEARNED-92 [green] (mineure) Dans un script qui interroge à répétition une ressource locale statique (fichier .json servi tel quel) pour en déduire un état, vérifier si cet état pourrait être calculé côté client à partir de données déjà présentes dans le script (constantes, horloge). Si c'est le cas, signaler la requête comme inutile et pas seulement sa fréquence.

**Faux positifs signalés :**
- `script.js:1` : La clé AIza… est une clé Google Maps JavaScript destinée au navigateur : script.js:41 l'injecte dans l'URL du script maps.googleapis.com chargé côté client. Elle est publique par conception, la classer critique sous SEC-01 n'est pas justifié. Selon LEARNED-48/69, il faut la classer mineure et recommander de la restreindre par référent HTTP et par API.

