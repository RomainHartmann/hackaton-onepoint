# Journal d'auto-amélioration : `audit-04-spa-react`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 99 | 0 | 12 | 9 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 | 6 |

## Round 1

**Règles apprises :**
- LEARNED-62 [a11y] (majeure) Dans un composant React ou Vue, si un gestionnaire (connexion, déconnexion, suppression, validation) change un état qui fait disparaître par rendu conditionnel l'élément qui vient d'être activé, vérifier qu'une ref.focus() replace le focus sur un élément équivalent ou sur un message ; sinon le focus est perdu (WCAG 2.4.3).
- LEARNED-63 [a11y] (majeure) Si une feuille CSS définit un fond non blanc pour un conteneur sans définir la couleur des <a> qu'il contient, calculer le contraste de la couleur de lien par défaut du framework importé (ex. #0d6efd pour Bootstrap 5) contre ce fond ; en dessous de 4.5:1, le signaler.
- LEARNED-64 [security] (majeure) Dans un Dockerfile ou un script de lancement, signaler un serveur de développement (vite, webpack-dev-server, `npm run dev`, flask run) démarré sur 0.0.0.0. Vérifier dans le manifeste si la version de l'outil a des avis connus de lecture de fichiers arbitraires : l'exposition réseau les rend exploitables.
- LEARNED-65 [security] (mineure) Dans un .gitignore d'un projet front qui produit un build, vérifier que le dossier de sortie (dist/, build/) est exclu : sinon les bundles et sourcemaps commités publient le code et les secrets qui y sont embarqués.
- LEARNED-66 [green] (majeure) Dans un composant racine ou un routeur de SPA, signaler tout import statique d'une vue rendue seulement sous condition (onglet, rôle, route) qui embarque une bibliothèque lourde (graphiques, cartes, éditeur) : la charger à la demande avec import() dynamique / React.lazy.
- LEARNED-67 [green] (mineure) Dans une URL Google Fonts (ou une règle @import de police), compter les graisses demandées par famille : plus de 2 à 3 graisses, ou une plage complète 100..900, est à signaler, car chaque graisse est un fichier téléchargé en plus.

**Faux positifs signalés :**
- F021 : Le texte du bandeau est le contenu d'un carrousel automatique, pas un message de statut au sens de WCAG 4.1.3. Ajouter aria-live ferait annoncer un message toutes les 3 s. Le vrai problème est l'absence de pause, déjà couvert par F007.
- F023 : Le contrôle a déjà un texte visible (« Toutes les catégories » ou la catégorie choisie). L'icône <i> Font Awesome sans aria-hidden est une bonne pratique manquante, mais aucun critère WCAG A/AA n'est en échec. Le vrai problème de ce contrôle est couvert par F002.
- F035 : Sévérité surévaluée (règle LEARNED-53). axios ne tourne que dans le navigateur, avec un baseURL fixe et des chemins relatifs constants ; aucune URL absolue contrôlée par un attaquant n'est passée. L'avis SSRF/fuite d'identifiants et le ReDoS ne sont donc pas atteignables. Mineure au plus.
- F036 : Sévérité surévaluée (règle LEARNED-53). Le code n'appelle que _.orderBy, _.filter et _.xor (ListeEvenements.jsx:15-22). _.template, qui porte l'injection de commande/code, n'est jamais utilisé, et aucun _.set/_.merge n'est appliqué sur un objet reçu. Mineure au plus.
- F082 : La police Font Awesome existe aussi en woff2 dans dist/assets, et all.css déclare le woff2 en premier : les navigateurs ne téléchargent jamais le .ttf de secours. De plus, ce n'est pas une police tierce (GREEN-08). Le vrai problème, l'import de all.css, est déjà couvert par F095, et les fichiers commités le sont par F057.
- F083 : Même cas que F082 : ce .ttf de secours n'est pas téléchargé, puisque le woff2 est présent et prioritaire dans la règle @font-face.
- F084 : Même cas que F082 : le .ttf n'est pas servi aux navigateurs modernes, qui prennent fa-solid-900-*.woff2.
- F088 : Le bandeau est en haut de page (height 360px, juste sous l'en-tête), et le carrousel affiche chaque image dans les 6 s via setInterval à 3000 ms. loading="lazy" ne servirait à rien au-dessus de la ligne de flottaison, et une image à opacity:0 placée dans le viewport serait chargée de toute façon. Le vrai gaspillage, le poids de 3 à 4 Mo par image, est déjà couvert par F067-F069.
- F099 : chunkSizeWarningLimit ne change que l'affichage d'un avertissement au build. Ce réglage ne transfère ni ne calcule rien de plus : le poids réel du bundle est déjà signalé par les constats GREEN-05.

