# Journal d'auto-amélioration : `audit-00-echauffement`

Boucle jusqu'à épuisement : 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 5 | 1 | 0 | 2 | Accessibilité 8/10, Sécurité 6/10, Green IT 9/10 |
| 2 | Accessibilité, Sécurité | 0 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-108 [a11y] (majeure) Dans un script, repérer chaque appel setInterval/setTimeout récursif, même placé en fin de fichier, et remonter jusqu'à la fonction appelée. Si cette fonction réécrit le texte d'un élément visible, signaler l'absence de contrôle pause/arrêt (WCAG 2.2.2), en plus de l'éventuel constat aria-live.
- LEARNED-109 [a11y] (mineure) Quand un <div>/<span> cliquable affiche ou masque un autre bloc, faire deux constats séparés : élément non natif (clavier/rôle) et état replié/déplié non exposé (aria-expanded absent, WCAG 4.1.2). Un seul constat ne couvre pas les deux critères.

**Faux positifs retirés :**
- `script.js:1` : Le constat est réel mais la sévérité critique est injustifiée : il faut le reclasser en mineure plutôt que le supprimer. La clé `AIza…` de script.js:1 n'est utilisée qu'à la ligne 41, dans l'URL du script `maps.googleapis.com/maps/api/js?key=` chargé par le navigateur. Elle est donc publique par conception (LEARNED-48, LEARNED-69 : jamais critique sous SEC-01). Aucun usage côté serveur ni API facturée appelée dans le dépôt. Recommandation attendue : restreindre la clé par référent HTTP et par API dans la console Google.

**Oublis ajoutés (extrait vérifié) :**
- `script.js:59` [a11y] rafraichirStatut() fait un fetch de horaires.json toutes les secondes et réécrit le texte visible de #statut-ouverture. Aucun contrôle ne permet de mettre en pause ou d'arrêter cette mise à jour automatique, qui démarre seule et ne s'arrête jamais. WCAG 2.2.2 (Pause, arrêt, masquage) est en échec. Si on ajoute aria-live comme le demande F009 sans corriger ce point, le statut serait réannoncé chaque seconde.
- `index.html:40` [a11y] Le contrôle « Commander » affiche le bloc #panneau-commande (ouvrirCommande() retire l'attribut hidden). Il n'expose ni aria-expanded ni aria-controls, donc le lecteur d'écran n'annonce pas que du contenu vient d'apparaître. WCAG 4.1.2 (Nom, rôle, valeur) est en échec. C'est un problème distinct de F001, qui porte sur le div non focusable.
- `index.html:49` [a11y] Le champ e-mail de la newsletter collecte une donnée personnelle sans attribut autocomplete="email". La finalité du champ n'est donc pas identifiable par programme. WCAG 1.3.5 (Identifier la finalité de la saisie) est en échec.
- `index.html:64` [security] La page charge script.js, qui contient un sink XSS alimenté par l'URL (innerHTML avec le paramètre `prenom`), ainsi que des scripts tiers (jQuery depuis un CDN, Google Maps injecté dynamiquement). Elle ne déclare aucune Content-Security-Policy, ni en balise meta ni en en-tête (aucune config serveur dans le dépôt). Rien ne limite donc l'impact de la XSS réfléchie F012 : script inline, exfiltration vers n'importe quel domaine.
- `README.md:10` [security] La commande de lancement documentée sert la racine du dépôt en statique. Tout le dossier `.git/` (config, packed-refs, pack d'objets) et les fichiers de projet deviennent téléchargeables : l'historique complet peut être reconstruit par quiconque atteint le port. `http.server` écoute par défaut sur toutes les interfaces (0.0.0.0), donc aussi depuis le réseau local, et il active le listage des répertoires.

## Round 2

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

