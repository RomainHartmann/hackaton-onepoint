# Rapport d'audit : `audit-04-spa-react`

> **Note globale : E** (23/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 1/100 | 2 | 13 | 4 | 19 |
| Sécurité | 29/100 | 2 | 5 | 16 | 23 |
| Green IT | 39/100 | 1 | 6 | 16 | 23 |
| **Total** | **23/100** | 5 | 24 | 36 | **65** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `src/App.jsx:28` | Plusieurs commandes sont des <div> cliquables sans rôle, sans tabIndex et sans gestion du clavier : les onglets de navigation (App.jsx:28), le déclencheur du filtre (FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19 et 21). On ne peut donc pas les utiliser au clavier. |
| 2 | F002 | Accessibilité | critique | `src/styles/app.css:15` | La règle `*:focus` supprime l'outline et le box-shadow de tous les éléments avec `!important`, sans style de remplacement, donc le focus clavier est invisible sur les liens, boutons et champs. |
| 3 | F020 | Sécurité | critique | `.github/workflows/deploy.yml:4` | Dans .github/workflows/deploy.yml:4, le déclencheur `pull_request_target` lance l'installation et le build du code de la PR (head.sha) avec les secrets FTP. Une PR externe peut ainsi exécuter du code, exfiltrer les identifiants ou publier du contenu. Le même déclencheur provoque aussi un build et un déploiement complets à chaque mise à jour de PR. |
| 4 | F021 | Sécurité | critique | `dist/assets/index-B_TXm7Th.js:234` | Le JWT administrateur ADMIN_TOKEN est écrit en dur dans src/config.js:4. src/api.js:19 l'injecte dans l'en-tête Authorization de adminApi, si bien qu'il se retrouve dans le bundle publié et commité (dist/assets/index-B_TXm7Th.js:234). Tout visiteur peut le lire et accéder aux routes /admin. |
| 5 | F043 | Green IT | critique | `src/components/ListeEvenements.jsx:11` | Le useEffect n'a pas de tableau de dépendances et appelle setEvenements à chaque réponse, ce qui provoque un nouveau rendu puis un nouvel appel api.get("/evenements") en boucle infinie. |
| 6 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 7 | F004 | Accessibilité | majeure | `src/App.jsx:26` | Des images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les images d'annonce du bandeau (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29). |
| 8 | F005 | Accessibilité | majeure | `src/components/Administration.jsx:12` | Après la suppression d'un inscrit (Administration.jsx:12), après la connexion et après la déconnexion (Connexion.jsx:15), l'élément qui avait le focus disparaît du DOM sans que le focus soit replacé ni le résultat annoncé. |
| 9 | F006 | Accessibilité | majeure | `src/components/Bandeau.jsx:13` | Le bandeau change automatiquement d'image toutes les 3 secondes via `setInterval` sans aucun bouton pause/arrêt (WCAG 2.2.2). |
| 10 | F007 | Accessibilité | majeure | `src/components/BoutonIcone.jsx:3` | Le composant BoutonIcone (BoutonIcone.jsx:3) n'affiche qu'une icône, sans nom accessible. Le bouton favori de ListeEvenements.jsx:35, qui l'utilise, n'a donc ni libellé ni état annoncé. |

_19 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07
- **Problème** : Plusieurs commandes sont des <div> cliquables sans rôle, sans tabIndex et sans gestion du clavier : les onglets de navigation (App.jsx:28), le déclencheur du filtre (FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19 et 21). On ne peut donc pas les utiliser au clavier.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Autres emplacements** : `src/components/FiltreCategorie.jsx:14`, `src/components/FiltreCategorie.jsx:19`
- **Correction** : Remplacer ces <div> par des <button type="button">. Ajouter aria-expanded et aria-controls sur le déclencheur du filtre, et aria-current ou aria-selected sur l'onglet actif.

### F002 · critique · `src/styles/app.css:15`

- **Règle** : A11Y-09
- **Problème** : La règle `*:focus` supprime l'outline et le box-shadow de tous les éléments avec `!important`, sans style de remplacement, donc le focus clavier est invisible sur les liens, boutons et champs.
- **Extrait** : `outline: none !important;`
- **Correction** : Retirer `*:focus { outline: none !important; box-shadow: none !important; }` ou ajouter un `:focus-visible` avec un outline d'au moins 3:1 (ex. `outline: 3px solid var(--bleu); outline-offset: 2px`).

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `src/App.jsx:26`

- **Règle** : A11Y-01
- **Problème** : Des images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les images d'annonce du bandeau (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29).
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Autres emplacements** : `src/components/Bandeau.jsx:20`, `src/components/ListeEvenements.jsx:29`
- **Correction** : Ajouter un alt descriptif : le nom de l'association pour le logo, image.texte pour le bandeau et le titre de l'événement pour l'affiche. Utiliser alt="" si l'information est déjà présente en texte à côté.

### F005 · majeure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-62
- **Problème** : Après la suppression d'un inscrit (Administration.jsx:12), après la connexion et après la déconnexion (Connexion.jsx:15), l'élément qui avait le focus disparaît du DOM sans que le focus soit replacé ni le résultat annoncé.
- **Extrait** : `setInscrits(inscrits.filter((i) => i.id !== id))`
- **Autres emplacements** : `src/components/Connexion.jsx:15`
- **Correction** : Déplacer explicitement le focus avec ref.focus() vers un élément pertinent (ligne suivante, titre ou bloc utilisateur, bouton de connexion) et annoncer le résultat dans une région aria-live.

### F006 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : LEARNED-22
- **Problème** : Le bandeau change automatiquement d'image toutes les 3 secondes via `setInterval` sans aucun bouton pause/arrêt (WCAG 2.2.2).
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Ajouter un `<button>` pause/lecture qui démarre ou arrête le minuteur dans le `useEffect` (état `enPause`), idéalement arrêté aussi si `prefers-reduced-motion`.

### F007 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10
- **Problème** : Le composant BoutonIcone (BoutonIcone.jsx:3) n'affiche qu'une icône, sans nom accessible. Le bouton favori de ListeEvenements.jsx:35, qui l'utilise, n'a donc ni libellé ni état annoncé.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:35`
- **Correction** : Ajouter une prop label rendue en aria-label (ou en texte visually-hidden), passer aria-hidden="true" sur l'icône et ajouter aria-pressed sur le bouton favori.

### F008 · majeure · `src/components/Connexion.jsx:17`

- **Règle** : LEARNED-51
- **Problème** : En cas d'échec dans envoyer(), seul l'état erreur change la classe « champ invalide » : aucun texte d'erreur, aucun aria-invalid, aucun déplacement du focus, l'erreur n'est pas identifiée.
- **Extrait** : `setErreur(true);`
- **Correction** : Afficher un message textuel dans un élément role="alert", ajouter aria-invalid={erreur} sur les inputs et replacer le focus sur le premier champ ou le message.

### F009 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03
- **Problème** : Les champs e-mail et mot de passe de Connexion n'ont que le placeholder comme libellé, sans <label>, aria-label ni aria-labelledby, donc pas de nom accessible fiable.
- **Extrait** : `placeholder="E-mail"`
- **Correction** : Ajouter un <label htmlFor> (ou aria-label) avec id sur chacun des deux <input> du formulaire de Connexion.

### F010 · majeure · `src/components/Graphique.jsx:16`

- **Règle** : LEARNED-70
- **Problème** : Le setInterval relance `charger` (appel API) et réécrit les données du graphique toutes les RAFRAICHISSEMENT_MS sans aucun contrôle pour mettre en pause ou arrêter la mise à jour (WCAG 2.2.2).
- **Extrait** : `const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);`
- **Correction** : Ajouter un <button> natif « Mettre en pause l'actualisation » qui bascule un état et fait clearInterval dans l'effet lorsque l'actualisation est suspendue.

### F011 · majeure · `src/components/Graphique.jsx:26`

- **Règle** : OTHER
- **Problème** : Les barres du graphique utilisent des bleus très clairs dont le contraste contre le fond blanc est très inférieur à 3:1, et les teintes sont presque indiscernables entre elles (WCAG 1.4.11).
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : Utiliser des couleurs plus foncées (contraste ≥ 3:1 avec le fond, par ex. #1f5fa8) et ajouter une bordure (borderColor/borderWidth) ou des étiquettes de valeur sur les barres.

### F012 · majeure · `src/components/Graphique.jsx:41`

- **Règle** : OTHER
- **Problème** : Le graphique est rendu dans un <canvas> sans role="img", sans aria-label ni contenu de repli, et aucune alternative textuelle (tableau ou liste des participants par catégorie) n'est fournie, donc les données sont inaccessibles aux lecteurs d'écran (WCAG 1.1.1).
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : Ajouter role="img" et aria-label à <Bar> (via ses props) et afficher à côté un tableau ou une liste des valeurs de `stats` (catégorie / participants).

### F013 · majeure · `src/styles/app.css:68`

- **Règle** : LEARNED-93
- **Problème** : Le texte `.bandeau-texte` est positionné en `absolute` en blanc par-dessus les images du `.bandeau` sans voile ni fond semi-opaque, donc son contraste n'est pas garanti selon l'image affichée.
- **Extrait** : `color: #fff;`
- **Correction** : Ajouter à `.bandeau-texte` un fond semi-opaque (ex. `background: rgba(0,0,0,0.6); padding: 0.25rem 0.75rem`) ou un dégradé sombre sur le conteneur.

### F014 · majeure · `src/styles/app.css:115`

- **Règle** : OTHER
- **Problème** : `.bouton-icone` pulse indéfiniment via `animation: pulsation 1.5s infinite` (app.css:115). L'animation n'a pas de pause, ne respecte pas prefers-reduced-motion et force des recalculs de rendu permanents.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Limiter l'animation à quelques itérations (ou la déclencher au survol ou à l'action) et la désactiver dans @media (prefers-reduced-motion: reduce).

### F015 · majeure · `src/styles/app.css:130`

- **Règle** : A11Y-12
- **Problème** : Plusieurs textes ont un contraste inférieur à 4,5:1 : le texte du pied de page `.pied` (#b0b8c1 sur #f4f6f8, 1,85:1, app.css:130), `.date` et `.lieu` (#9aa5b1 sur #fff, 2,5:1, app.css:90), et les liens du pied hérités de Bootstrap (#0d6efd sur #f4f6f8, environ 4,15:1, app.css:129).
- **Extrait** : `color: #b0b8c1;`
- **Autres emplacements** : `src/styles/app.css:90`, `src/styles/app.css:129`
- **Correction** : Assombrir ces couleurs pour atteindre au moins 4,5:1, par exemple #5a6672 pour le texte gris, et définir pour les liens de `.pied` une couleur plus foncée comme #0a58ca.

### F016 · mineure · `src/App.jsx:17`

- **Règle** : LEARNED-78
- **Problème** : Le changement de vue via setVue (agenda, stats, admin) ne met pas à jour document.title, le titre de page reste identique pour toutes les vues.
- **Extrait** : `const [vue, setVue] = useState("agenda");`
- **Correction** : Ajouter un useEffect sur vue qui assigne document.title selon la vue affichée.

### F017 · mineure · `src/App.jsx:28`

- **Règle** : LEARNED-79
- **Problème** : L'onglet actif n'est distingué que par la classe CSS `actif` (une bordure jaune). Il n'a ni aria-current ni aria-selected, donc l'état « vue courante » n'est pas exposé aux technologies d'assistance (WCAG 1.3.1 / 4.1.2).
- **Extrait** : `vue === "agenda" ? "onglet actif" : "onglet"`
- **Correction** : Une fois les onglets passés en <button>, ajouter `aria-current={vue === "agenda" ? "page" : undefined}` (ou le motif tablist/tab avec aria-selected).

### F018 · mineure · `src/App.jsx:42`

- **Règle** : A11Y-06
- **Problème** : La hiérarchie des titres est incohérente : le <h1> n'existe que dans la vue agenda (App.jsx:42) et les cartes utilisent des <h3> sans <h2> parent (ListeEvenements.jsx:31).
- **Extrait** : `<h1>Agenda des associations</h1>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:31`
- **Correction** : Rendre un <h1> propre à chaque vue et faire passer les titres de cartes en <h2>, ou ajouter un <h2> de section.

### F019 · mineure · `src/components/Connexion.jsx:38`

- **Règle** : LEARNED-46
- **Problème** : L'input e-mail collecte une donnée personnelle sans attribut autocomplete (WCAG 1.3.5), de même que le mot de passe.
- **Extrait** : `type="email"`
- **Correction** : Ajouter autoComplete="email" sur l'input e-mail et autoComplete="current-password" sur l'input mot de passe.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:12` (no-main-landmark) : Le fichier ne contient qu'un conteneur vide #root rempli par React ; la présence de <main> dépend des composants JSX, non visibles ici. Les landmarks sont de toute façon mineurs et rien de concret n'est constatable dans ce fichier.
- `src/components/Connexion.jsx:37` (form-field-no-label) : Piste confirmée : signalée sous A11Y-03 (placeholder seul comme label), un seul constat pour les deux champs.
- `src/components/Connexion.jsx:44` (form-field-no-label) : Même problème que l.37, regroupé dans le constat A11Y-03.

</details>

## Sécurité

### F020 · critique · `.github/workflows/deploy.yml:4`

- **Règle** : LEARNED-18
- **Problème** : Dans .github/workflows/deploy.yml:4, le déclencheur `pull_request_target` lance l'installation et le build du code de la PR (head.sha) avec les secrets FTP. Une PR externe peut ainsi exécuter du code, exfiltrer les identifiants ou publier du contenu. Le même déclencheur provoque aussi un build et un déploiement complets à chaque mise à jour de PR.
- **Extrait** : `pull_request_target:`
- **Correction** : Utiliser `pull_request` (sans secrets) pour builder les PR, et réserver le job de déploiement aux `push` sur main. Ne jamais faire de checkout du head de la PR dans un contexte qui a accès aux secrets.

### F021 · critique · `dist/assets/index-B_TXm7Th.js:234`

- **Règle** : SEC-01
- **Problème** : Le JWT administrateur ADMIN_TOKEN est écrit en dur dans src/config.js:4. src/api.js:19 l'injecte dans l'en-tête Authorization de adminApi, si bien qu'il se retrouve dans le bundle publié et commité (dist/assets/index-B_TXm7Th.js:234). Tout visiteur peut le lire et accéder aux routes /admin.
- **Extrait** : `http://api.maison-assos.example/v1",BB="eyJh***",UB=["Sport","Culture","Solidarité","Je`
- **Autres emplacements** : `src/config.js:4`, `src/api.js:19`
- **Correction** : Révoquer immédiatement le jeton (changer le secret de signature côté API) et retirer ADMIN_TOKEN du code. L'authentification admin doit passer par une session ou un jeton obtenu après connexion, avec un contrôle côté serveur. Purger ensuite le jeton de l'historique git et des artefacts dist/ publiés.

### F022 · majeure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18
- **Problème** : Le workflow n'a aucun bloc `permissions:` restrictif, donc le `GITHUB_TOKEN` hérite des droits par défaut du dépôt, potentiellement en écriture, dans un job qui exécute du code de PR.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter `permissions: contents: read` au niveau du workflow ou du job `build-deploy`.

### F023 · majeure · `.github/workflows/deploy.yml:26`

- **Règle** : SEC-01
- **Problème** : L'étape affiche l'identifiant et le mot de passe FTP dans les logs du job ; le masquage GitHub est contournable (transformation de la valeur) et les logs sont lisibles par quiconque a accès au dépôt.
- **Extrait** : `echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"`
- **Correction** : Supprimer cet `echo` et passer les identifiants via `env:` sans jamais les afficher.

### F024 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15
- **Problème** : Le déploiement envoie les fichiers et les identifiants FTP en clair via `ftp://` : le mot de passe et le contenu publié peuvent être interceptés ou modifiés sur le réseau.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}"`
- **Correction** : Utiliser `ftps://` (ou `sftp://`) avec `--ssl-reqd` dans la commande `curl`.

### F025 · majeure · `Dockerfile:8`

- **Règle** : LEARNED-64
- **Problème** : L'image Docker lance le serveur de développement Vite exposé sur 0.0.0.0 (Dockerfile:8, server.host: true dans vite.config.js:7) avec Vite 5.4.11, une version touchée par des avis de lecture de fichiers arbitraires. Ce serveur de dev consomme aussi des ressources en continu, au lieu de servir le build statique.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Autres emplacements** : `package.json:25`, `vite.config.js:7`
- **Correction** : Faire un build multi-étapes (npm run build, puis servir dist/ avec nginx ou un serveur statique), retirer server.host: true et mettre à jour Vite vers 5.4.18 ou plus.

### F026 · majeure · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06
- **Problème** : Le champ `evenement.description` reçu de l'API est injecté tel quel en HTML sans assainissement dans `ListeEvenements`, ce qui permet un XSS stocké exécuté chez chaque visiteur si une description contient du script (par exemple `<img onerror=…>`).
- **Extrait** : `dangerouslySetInnerHTML={{ __html: evenement.description }}`
- **Correction** : Afficher `evenement.description` comme texte ({evenement.description}) ou l'assainir avec DOMPurify avant de le passer à `dangerouslySetInnerHTML`, et ajouter une Content-Security-Policy.

### F027 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : SEC-16
- **Problème** : Les actions `actions/checkout@v3` et `actions/setup-node@v3` sont référencées par tag mobile, sur une ancienne version, et `node-version: 18` est en fin de vie.
- **Extrait** : `- uses: actions/checkout@v3`
- **Correction** : Passer à des versions récentes des actions épinglées par SHA de commit et utiliser une version LTS de Node supportée.

### F028 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F029 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : L'image de base `node:latest` (Dockerfile:1) n'est pas épinglée : les builds ne sont pas reproductibles, et c'est en plus la variante la plus lourde.
- **Extrait** : `FROM node:latest`
- **Correction** : Épingler une version LTS slim ou alpine, par exemple node:22-alpine, idéalement par digest.

### F030 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : `COPY . .` (Dockerfile:4) copie tout le contexte (.git, dist/, PNG, .map, éventuels .env) parce qu'il n'existe pas de .dockerignore.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un .dockerignore qui exclut .git, node_modules, dist, .env* et *.map, et ne copier que les fichiers nécessaires au build.

### F031 · mineure · `dist/assets/index-B_TXm7Th.js.map`

- **Règle** : SEC-21
- **Problème** : `build.sourcemap: true` (vite.config.js:11) produit dist/assets/index-B_TXm7Th.js.map (4 Mo), qui est commité et publié avec le site. Il expose le code source et alourdit le déploiement.
- **Autres emplacements** : `vite.config.js:11`
- **Correction** : Passer build.sourcemap à false (ou à 'hidden' en ne publiant pas les .map) et supprimer le fichier .map du dépôt et de l'hébergement.

### F032 · mineure · `index.html:4`

- **Règle** : LEARNED-04
- **Problème** : La page charge des scripts tiers (gtag, Hotjar, fbevents) sans Content-Security-Policy, donc rien ne limite l'impact d'une compromission d'un de ces domaines ou d'une XSS.
- **Extrait** : `<meta charset="UTF-8" />`
- **Correction** : Ajouter une balise <meta http-equiv="Content-Security-Policy"> (ou un en-tête serveur) limitant script-src et connect-src aux domaines nécessaires.

### F033 · mineure · `index.html:7`

- **Règle** : LEARNED-47
- **Problème** : Google Fonts est chargé automatiquement au chargement de la page, sans consentement : l'IP de chaque visiteur part chez Google. F038 ne cite que gtag, Hotjar et Facebook.
- **Extrait** : `https://fonts.googleapis.com/css2?family=Poppins`
- **Correction** : Auto-héberger les polices (fichiers woff2 dans public/) au lieu d'appeler fonts.googleapis.com.

### F034 · mineure · `index.html:8`

- **Règle** : SEC-18
- **Problème** : Les scripts tiers gtag, Hotjar et Facebook (index.html:8 à 10) sont chargés sans attribut integrity.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Retirer les trackers non indispensables. Pour ceux qu'on garde, les charger après consentement ; ces scripts étant dynamiques, encadrer leurs domaines par une CSP stricte plutôt que par SRI.

### F035 · mineure · `index.html:8`

- **Règle** : LEARNED-19
- **Problème** : Les scripts de mesure d'audience Google Tag Manager, Hotjar (session replay) et le pixel Facebook (lignes 9 et 10) sont chargés directement dans le <head> sans aucun mécanisme de consentement préalable (RGPD/ePrivacy).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Correction** : Charger ces trois scripts dynamiquement uniquement après acceptation de l'utilisateur via un bandeau de consentement (CMP).

### F036 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Le dépôt n'a aucun lockfile, et `npm install` est utilisé dans la CI (deploy.yml:21) et dans le Dockerfile (ligne 5). Les dépendances transitives ne sont pas figées.
- **Autres emplacements** : `.github/workflows/deploy.yml:21`, `Dockerfile:5`
- **Correction** : Commiter package-lock.json et remplacer npm install par npm ci dans la CI et dans le Dockerfile.

### F037 · mineure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : 3 dépendances avec des avis de sécurité connus (npm audit, versions résolues depuis package.json) : `axios` (23 avis, dont axios Inefficient Regular Expression Complexity vulnerability, GHSA-cph5-m8f7-6c5x, high); `lodash` (4 avis, dont Command Injection in lodash, GHSA-35jh-r3h4-6jhm, high); `moment` (2 avis, dont Path Traversal: 'dir/../../filename' in moment.locale, GHSA-8hfj-j24r-96c4, high). Vérifier pour chacune que le composant vulnérable est utilisé.
- **Extrait** : `"axios": "0.21.1",`
- **Autres emplacements** : `package.json:17`, `package.json:18`
- **Correction** : Mettre à jour : axios@0.21.4, lodash@4.18.1, moment@2.31.0.

### F038 · mineure · `src/App.jsx:30`

- **Règle** : SEC-10
- **Problème** : L'onglet Administration (et le rendu de <Administration />) dépend uniquement de `utilisateur.role` relu depuis localStorage à la ligne 16, valeur qu'un visiteur peut modifier pour afficher l'interface admin ; le contrôle réel doit donc exister côté serveur, ce que ce fichier ne garantit pas.
- **Extrait** : `{utilisateur && utilisateur.role === "admin" && (`
- **Correction** : Ne considérer ce test que comme un confort d'affichage et vérifier le rôle côté serveur sur chaque appel d'administration (jeton validé), en rechargeant l'identité depuis une route /me plutôt que depuis localStorage.

### F039 · mineure · `src/api.js:13`

- **Règle** : LEARNED-13
- **Problème** : L'intercepteur de réponse de src/api.js:13 journalise l'URL et le corps complet de chaque réponse API (profils, inscriptions, jetons) dans la console du navigateur, y compris en production.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer ce console.log ou le conditionner à import.meta.env.DEV.

### F040 · mineure · `src/components/Connexion.jsx:13`

- **Règle** : SEC-13
- **Problème** : Dans envoyer(), le jeton d'authentification est stocké dans localStorage, lisible par tout script de la page, donc volable par n'importe quelle XSS future (aucun sink XSS n'est présent dans ce fichier).
- **Extrait** : `localStorage.setItem("jeton", data.jeton);`
- **Correction** : Faire poser le jeton par le serveur dans un cookie HttpOnly; Secure; SameSite=Lax plutôt que de l'écrire dans localStorage depuis envoyer().

### F041 · mineure · `src/config.js:1`

- **Règle** : SEC-15
- **Problème** : API_URL utilise HTTP en clair, donc le jeton administrateur ADMIN_TOKEN et les données transitent sans chiffrement et peuvent être interceptés ou modifiés sur le réseau.
- **Extrait** : `http://api.maison-assos.example/v1`
- **Correction** : Remplacer API_URL par une URL en https:// et activer HSTS côté API.

### F042 · mineure · `src/config.js:4`

- **Règle** : LEARNED-80
- **Problème** : Le payload du JWT admin décodé ({sub:'service-admin', role:'admin', iat:1704067200}) n'a aucun claim exp : le jeton publié dans le bundle reste valable indéfiniment, et la seule révocation possible est de changer le secret de signature côté API.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***`
- **Correction** : Révoquer en changeant le secret de signature HS256 de l'API ; émettre des jetons avec exp courte, délivrés après authentification et jamais embarqués côté client.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Retenu comme constat mineur SEC-17 (image latest non figée), pas écarté.
- `src/components/Administration.jsx:12` (SEC-04) : Faux positif : il n'y a aucune requête SQL ici. C'est une URL d'appel HTTP côté client. L'id vient des données renvoyées par l'API (i.id), pas d'une saisie de l'attaquant. Le contrôle d'accès à DELETE /inscriptions/:id relève du serveur, qui n'est pas dans ce fichier.

</details>

## Green IT

### F043 · critique · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11
- **Problème** : Le useEffect n'a pas de tableau de dépendances et appelle setEvenements à chaque réponse, ce qui provoque un nouveau rendu puis un nouvel appel api.get("/evenements") en boucle infinie.
- **Extrait** : `useEffect(() => {`
- **Correction** : Ajouter un tableau de dépendances vide `[]` au useEffect pour ne charger les événements qu'une seule fois.

### F044 · majeure · `dist/`

- **Règle** : GREEN-17
- **Problème** : Le dossier de build dist/ (17,6 Mo) est commité parce que le .gitignore n'exclut que node_modules/ et .DS_Store.
- **Autres emplacements** : `.gitignore:1`
- **Correction** : Ajouter dist/ (ainsi que .env* et *.pem/*.key) au .gitignore, puis supprimer dist/ du dépôt avec git rm -r --cached dist.

### F045 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Les trois visuels du bandeau sont des PNG de 3,3 à 4 Mo. Ils sont référencés dans Bandeau.jsx:4 et présents à la fois dans public/img/ et dans dist/img/.
- **Autres emplacements** : `dist/img/bandeau-2.png`, `dist/img/bandeau-3.png`, `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`, `src/components/Bandeau.jsx:4`
- **Correction** : Convertir ces images en WebP ou AVIF, redimensionnées à la taille d'affichage (cible : moins de 200 Ko chacune), avec srcset si besoin.

### F046 · majeure · `package.json:16`

- **Règle** : GREEN-05
- **Problème** : jQuery est déclaré dans package.json:16 et importé dans App.jsx:2 pour une seule animation de défilement dans remonter(), dans une application React.
- **Extrait** : `"jquery": "3.6.0"`
- **Autres emplacements** : `src/App.jsx:2`
- **Correction** : Remplacer cet usage par window.scrollTo({ top: 0, behavior: "smooth" }), puis retirer jquery des dépendances.

### F047 · majeure · `package.json:18`

- **Règle** : GREEN-05
- **Problème** : Moment.js est déclaré dans package.json:18 et embarqué avec toutes ses locales (main.jsx:6, App.jsx:3, ListeEvenements.jsx:3) pour un simple formatage de date en français.
- **Extrait** : `"moment": "2.29.1"`
- **Autres emplacements** : `src/App.jsx:3`, `src/components/ListeEvenements.jsx:3`, `src/main.jsx:6`
- **Correction** : Remplacer moment par Intl.DateTimeFormat('fr-FR') (ou date-fns pour une fonction ponctuelle), supprimer l'import de moment/min/locales et retirer moment des dépendances.

### F048 · majeure · `src/components/ListeEvenements.jsx:2`

- **Règle** : GREEN-05
- **Problème** : Lodash est déclaré dans package.json:17 et importé en entier dans ListeEvenements.jsx:2 (CommonJS, sans tree-shaking) pour seulement orderBy, filter et xor.
- **Extrait** : `import _ from "lodash";`
- **Autres emplacements** : `package.json:17`
- **Correction** : Utiliser les méthodes natives (Array.prototype.filter, toSorted/sort, Set) et retirer lodash des dépendances.

### F049 · majeure · `src/config.js:8`

- **Règle** : GREEN-12
- **Problème** : RAFRAICHISSEMENT_MS = 5000 (config.js:8) déclenche, via le setInterval de Graphique.jsx:16, un appel à /stats/frequentation toutes les 5 s, y compris quand l'onglet est masqué.
- **Extrait** : `export const RAFRAICHISSEMENT_MS = 5000;`
- **Autres emplacements** : `src/components/Graphique.jsx:16`
- **Correction** : Supprimer le polling ou porter l'intervalle à 60 s ou plus, le suspendre quand document.hidden est vrai et proposer un bouton « Actualiser ».

### F050 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER
- **Problème** : `actions/setup-node` est utilisé sans `cache: npm` et l'étape lance `npm install`, ce qui retélécharge toutes les dépendances à chaque exécution du workflow.
- **Extrait** : `- run: npm install`
- **Correction** : Ajouter `cache: npm` dans le `with` de `actions/setup-node` et remplacer `npm install` par `npm ci`.

### F051 · mineure · `.github/workflows/deploy.yml:28`

- **Règle** : GREEN-11
- **Problème** : La boucle `for f in $(find dist -type f)` ouvre une connexion FTP distincte par fichier et renvoie tous les fichiers de dist à chaque déploiement, même ceux inchangés.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Remplacer la boucle par une synchronisation différentielle en une seule session (par exemple `lftp mirror -R --only-newer` ou une action FTP de type sync) pour ne transférer que les fichiers modifiés.

### F052 · mineure · `Dockerfile:5`

- **Règle** : OTHER
- **Problème** : `npm install` installe aussi les devDependencies et ne s'appuie pas sur le lockfile de façon reproductible, ce qui alourdit l'image et le temps de build.
- **Extrait** : `RUN npm install`
- **Correction** : Utiliser `npm ci` après avoir copié uniquement `package.json` et `package-lock.json`, dans une couche séparée du code source.

### F053 · mineure · `dist/assets/fa-brands-400-DtZKBM2a.ttf`

- **Règle** : GREEN-08
- **Problème** : L'import global de `@fortawesome/fontawesome-free/css/all.css` (main.jsx:5) embarque toutes les polices d'icônes brands, regular et solid (TTF de 68 à 420 Ko dans dist/assets) pour quelques icônes.
- **Autres emplacements** : `dist/assets/fa-regular-400-BMFokQJ2.ttf`, `dist/assets/fa-solid-900-DM0teJdg.ttf`, `src/main.jsx:5`
- **Correction** : Importer uniquement les icônes utilisées (paquets SVG @fortawesome/react-fontawesome ou SVG inline) et ne plus charger all.css.

### F054 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Trois familles de polices sont chargées depuis Google Fonts (index.html:7) : 9 graisses de Poppins, 4 de Merriweather, plus Caveat, utilisée seulement pour `.bandeau-texte` (app.css:69).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&`
- **Autres emplacements** : `src/styles/app.css:69`
- **Correction** : Héberger localement en WOFF2 uniquement les graisses réellement utilisées (2 ou 3), supprimer Caveat et Merriweather si ce n'est pas indispensable, et utiliser font-display: swap.

### F055 · mineure · `index.html:8`

- **Règle** : LEARNED-82
- **Problème** : Le script d'analytics Google Tag Manager (googletagmanager.com) est chargé depuis un domaine tiers sans attribut async/defer, ce qui bloque le rendu et ajoute des requêtes inutiles.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Correction** : Supprimer le script gtag ou, s'il est indispensable, le charger avec l'attribut async après consentement.

### F056 · mineure · `index.html:9`

- **Règle** : LEARNED-82
- **Problème** : Le script de session recording Hotjar (static.hotjar.example) est chargé de façon synchrone depuis un domaine tiers sans async/defer, pour un simple agenda associatif.
- **Extrait** : `<script src="https://static.hotjar.example/c/hotjar-3812044.js?sv=6"></script>`
- **Correction** : Retirer le script Hotjar ou le charger en async/defer uniquement après consentement de l'utilisateur.

### F057 · mineure · `index.html:10`

- **Règle** : LEARNED-82
- **Problème** : Le pixel Facebook (connect.facebook.net/fbevents.js) est chargé de façon synchrone depuis un domaine tiers sans async/defer, ajoutant un tracker et des requêtes réseau inutiles.
- **Extrait** : `<script src="https://connect.facebook.net/fr_FR/fbevents.js"></script>`
- **Correction** : Supprimer le pixel Facebook ou le charger en async après consentement.

### F058 · mineure · `src/App.jsx:7`

- **Règle** : LEARNED-66
- **Problème** : Graphique (avec chart.js) et Administration sont importés statiquement dans App.jsx (lignes 7 et 9) alors qu'ils ne sont rendus que pour les vues stats et admin.
- **Extrait** : `import Graphique from "./components/Graphique";`
- **Autres emplacements** : `src/App.jsx:9`
- **Correction** : Les charger avec React.lazy(() => import(...)) dans un <Suspense>.

### F059 · mineure · `src/components/Administration.jsx:8`

- **Règle** : GREEN-15
- **Problème** : Les inscriptions (Administration.jsx:8) et les événements (ListeEvenements.jsx:12) sont chargés et rendus en totalité, sans pagination ni limite.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:12`
- **Correction** : Ajouter une pagination côté API (paramètres limit/offset ou curseur) et afficher les résultats par pages ou en chargement progressif.

### F060 · mineure · `src/components/Bandeau.jsx:13`

- **Règle** : GREEN-12
- **Problème** : Le carrousel du bandeau, affiché sur toutes les vues (agenda, stats, admin), relance un rendu React et une transition d'opacité d'1 s sur trois images plein écran de 3 à 4 Mo toutes les 3 s, sans fin et même onglet masqué. Le CPU et le GPU travaillent en continu pour un contenu décoratif.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Mettre en pause le minuteur avec document.visibilityState ou un IntersectionObserver, allonger l'intervalle, respecter prefers-reduced-motion, ou afficher une seule image fixe.

### F061 · mineure · `src/components/Graphique.jsx:2`

- **Règle** : LEARNED-21
- **Problème** : `Chart.register(...registerables)` enregistre tous les types de graphiques, échelles et plugins de chart.js alors que seul le composant `Bar` est utilisé, ce qui empêche le tree-shaking.
- **Extrait** : `import { Chart, registerables } from "chart.js";`
- **Correction** : Importer et enregistrer uniquement `BarController`, `BarElement`, `CategoryScale`, `LinearScale`, `Tooltip` et `Legend` à la place de `registerables`.

### F062 · mineure · `src/components/ListeEvenements.jsx:15`

- **Règle** : GREEN-14
- **Problème** : Le filtrage et le tri de la liste `visibles` sont recalculés à chaque rendu, et avec la boucle de rendu infinie cela se répète sans cesse.
- **Extrait** : `const visibles = _.orderBy(`
- **Correction** : Mémoïser `visibles` avec useMemo sur [evenements, categorie].

### F063 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03
- **Problème** : Les affiches de la liste n'ont ni loading="lazy" ni width/height, alors que la plupart sont hors écran.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter loading="lazy" et des attributs width/height à l'<img> des affiches.

### F064 · mineure · `src/main.jsx:3`

- **Règle** : LEARNED-74
- **Problème** : Bootstrap est importé en entier dans main.jsx : tout le CSS (ligne 3) et tout le JS (ligne 4), alors qu'aucun plugin JS n'est utilisé.
- **Extrait** : `import "bootstrap/dist/css/bootstrap.css";`
- **Autres emplacements** : `src/main.jsx:4`
- **Correction** : Supprimer import "bootstrap" et ne garder que les modules SCSS de Bootstrap utilisés, ou purger le CSS inutilisé.

### F065 · mineure · `vite.config.js:12`

- **Règle** : OTHER
- **Problème** : Relever chunkSizeWarningLimit à 5000 Ko masque l'avertissement de Vite sur le bundle unique trop gros, au lieu de le découper.
- **Extrait** : `chunkSizeWarningLimit: 5000,`
- **Correction** : Retirer chunkSizeWarningLimit et configurer build.rollupOptions.output.manualChunks ou des import() dynamiques pour découper le bundle.

<details><summary>10 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:12` (GREEN-05) : Font Awesome : l'usage réel n'est pas vérifiable dans package.json seul, et le poids des polices est déjà couvert par un scanner.
- `package.json:13` (GREEN-05) : axios est léger et probablement utilisé dans src/api.js ; aucun problème Green IT prouvé dans ce fichier.
- `package.json:14` (GREEN-05) : Bootstrap : l'usage réel des classes n'est pas visible dans package.json ; pas de constat sans supposition.
- `src/App.jsx:3` (full-lib-import) : Piste retenue comme constat GREEN-05 (moment utilisé uniquement pour locale).
- `src/App.jsx:26` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger ; c'est un SVG de 271 o.
- `src/components/Bandeau.jsx:20` (img-no-lazy) : Le bandeau est en haut de page (au-dessus de la ligne de flottaison) : le lazy-loading n'est pas à exiger (LEARNED-83). L'absence de width/height relève du CLS, pas du Green IT.
- `src/components/Bandeau.jsx:13` (setInterval) : Le minuteur de 3 s ne fait qu'un setState local, sans requête réseau, et est nettoyé au démontage : pas de gaspillage significatif.
- `src/components/ListeEvenements.jsx:2` (full-lib-import) : Signalé comme GREEN-05 (même problème que lodash), pas de doublon.
- `src/components/ListeEvenements.jsx:3` (full-lib-import) : Signalé comme GREEN-05, pas de doublon.
- `src/components/ListeEvenements.jsx:29` (img-no-lazy) : Signalé comme GREEN-03 (affiches dans une liste, hors écran pour la plupart).

</details>

## Méthode

- Inventaire : 40 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 45 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 22 pistes soumises aux appels LLM, qui les confirment ou les écartent (15 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 27 regroupements par cause racine, 5 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 3.06 $, durée : 205 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 3 faux positifs retirés, 0 constats changés d'axe, 7 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `src/components/ListeEvenements.jsx:32` (LEARNED-41) moment est appelé sans locale explicite, la date est donc rendue en anglais (Monday, December…) au milieu d'un texte français. — **raison** : Le code règle déjà la locale : main.jsx:6 importe `moment/min/locales` et App.jsx:12 appelle `moment.locale("fr")` de façon globale. L'appel `moment(...).format(...)` de ListeEvenements produit donc bien une date en français, et WCAG 3.1.2 n'est pas en échec.
- `src/components/Bandeau.jsx:22` (LEARNED-01) Le texte du paragraphe change automatiquement selon `courant` sans région `aria-live`, donc le changement n'est pas annoncé. — **raison** : Le texte du bandeau tourne automatiquement toutes les 3 s. Une région aria-live ferait annoncer en boucle un contenu de carrousel, ce que les bonnes pratiques déconseillent. Ce texte n'est pas un message d'état au sens de WCAG 4.1.3. Le vrai défaut est l'absence de pause (WCAG 2.2.2), déjà signalé par `src/components/Bandeau.jsx:13`.
- `dist/assets/index-B_TXm7Th.js.map:1` (SEC-01) JWT présent dans un fichier généré/minifié commité : la valeur est déjà publiée. — **raison** : Il s'agit du même JWT ADMIN_TOKEN que `dist/assets/index-B_TXm7Th.js:234` et `src/config.js:4` (défini à src/config.js:4). Selon LEARNED-95, c'est un doublon : il faut citer la sourcemap dans la description du constat principal, pas créer un second constat critique.

</details>
