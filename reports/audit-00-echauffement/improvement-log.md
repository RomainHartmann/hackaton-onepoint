# Journal d'auto-amélioration : `audit-00-echauffement`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 27 | 0 | 4 | 2 | Accessibilité 9/10, Sécurité 7/10, Green IT 9/10 | 2 |

## Round 1

**Règles apprises :**
- LEARNED-68 [security] (mineure) Quand une commande de lancement (README, script, Dockerfile) sert un dossier en statique (`python -m http.server`, `npx serve`, `php -S`), vérifier si ce dossier est la racine du dépôt ; si oui, signaler que .git/ et les fichiers de projet sont téléchargeables.
- LEARNED-69 [security] (mineure) Calibrer la sévérité d'une clé d'API selon où elle est utilisée : une clé injectée dans une URL de script chargée par le navigateur (maps.googleapis.com/...?key=) est publique par conception. La classer mineure avec la recommandation de la restreindre par référent, jamais critique sous SEC-01.

**Faux positifs signalés :**
- F016 : Le polling toutes les secondes de horaires.json est déclenché par le navigateur du visiteur lui-même. Aucun déclencheur n'est contrôlé par un attaquant au-delà d'une simple requête HTTP, qu'il pourrait envoyer directement. C'est un problème de sobriété (requêtes réseau inutiles, batterie), pas de sécurité.
- F019 : C'est un doublon de F020, compté une seconde fois. Il affirme aussi que la page n'a « aucun usage jQuery visible », ce qui est inexact : script.js, inclus en index.html:64, utilise $ aux lignes 31, 36 et 52. Le seul élément nouveau (version non minifiée, chargée de façon bloquante dans le <head>) aurait dû être ajouté à F020 plutôt que de créer un second constat majeur.

