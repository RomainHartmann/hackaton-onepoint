# Journal d'auto-amélioration : `audit-04-spa-react`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 107 | 0 | 7 | 7 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 | 5 |

## Round 1

**Règles apprises :**
- LEARNED-102 [a11y] (mineure) Avant de signaler un formatage de date sans locale (moment, dayjs), chercher dans le fichier un réglage global (moment.locale('xx'), dayjs.locale('xx'), import 'moment/locale/xx' ou 'moment/min/locales'). S'il est présent, il s'applique à tous les appels et le constat WCAG 3.1.2 est faux.
- LEARNED-103 [a11y] (mineure) Ne pas réclamer aria-live sur le texte d'un carrousel ou bandeau à rotation automatique : ce n'est pas un message d'état (WCAG 4.1.3). Signaler uniquement l'absence de contrôle pause/arrêt (WCAG 2.2.2).
- LEARNED-104 [security] (mineure) Pour un fichier de dépendances front, quand un avis cible une fonction précise (ex. template, locale, parse d'une chaîne), chercher l'appel correspondant dans les sources avant de classer l'agrégat en majeure ; si aucun appel ne reçoit de donnée externe, classer en mineure et nommer chaque fonction non utilisée.
- LEARNED-105 [green] (mineure) Dans un composant ou un script, tout setInterval qui modifie l'état ou l'affichage (carrousel, animation, horloge), même sans requête réseau, doit être mis en pause quand l'onglet est masqué (visibilitychange) ou quand l'élément sort de l'écran. Sinon, le signaler comme un travail CPU/GPU permanent.
- LEARNED-106 [green] (mineure) Dans un workflow CI qui déploie (FTP, rsync, cloud), vérifier les déclencheurs. Un déploiement complet lancé sur les évènements de pull request en plus du push sur la branche principale est à signaler comme un build et un transfert redondants.

**Faux positifs signalés :**
- `src/components/ListeEvenements.jsx:32` : Le code règle déjà la locale : main.jsx:6 importe `moment/min/locales` et App.jsx:12 appelle `moment.locale("fr")` de façon globale. L'appel `moment(...).format(...)` de ListeEvenements produit donc bien une date en français, et WCAG 3.1.2 n'est pas en échec.
- `src/components/Bandeau.jsx:22` : Le texte du bandeau tourne automatiquement toutes les 3 s. Une région aria-live ferait annoncer en boucle un contenu de carrousel, ce que les bonnes pratiques déconseillent. Ce texte n'est pas un message d'état au sens de WCAG 4.1.3. Le vrai défaut est l'absence de pause (WCAG 2.2.2), déjà signalé par `src/components/Bandeau.jsx:13`.
- `dist/assets/index-B_TXm7Th.js.map:1` : Il s'agit du même JWT ADMIN_TOKEN que `dist/assets/index-B_TXm7Th.js:234` et `src/config.js:4` (défini à src/config.js:4). Selon LEARNED-95, c'est un doublon : il faut citer la sourcemap dans la description du constat principal, pas créer un second constat critique.
- `dist/assets/index-B_TXm7Th.js.map` : Même cause racine que `vite.config.js:11` (build.sourcemap: true, sourcemap commitée et publiée). C'est un doublon, et la règle SEC-21 citée n'existe pas dans le référentiel.
- `dist/assets/fa-brands-400-DtZKBM2a.ttf` : dist/assets/fa-brands-400-*.ttf est une police de secours Font Awesome locale, pas une police tierce (GREEN-08). Les navigateurs modernes téléchargent la version woff2 déclarée en premier dans @font-face, et jamais le .ttf. Le seul impact est le poids du dépôt, déjà couvert par `dist/`.
- `dist/assets/fa-regular-400-BMFokQJ2.ttf` : Même cas que `dist/assets/fa-brands-400-DtZKBM2a.ttf` : le .ttf de secours n'est pas téléchargé quand le woff2 est disponible. Le poids versionné est déjà compté dans `dist/`.
- `dist/assets/fa-solid-900-DM0teJdg.ttf` : Même cas que `dist/assets/fa-brands-400-DtZKBM2a.ttf` : le .ttf de secours n'est pas téléchargé quand le woff2 est disponible. Le poids versionné est déjà compté dans `dist/`.

