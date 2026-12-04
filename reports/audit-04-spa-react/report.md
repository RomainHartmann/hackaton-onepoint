# Rapport d'audit : `audit-04-spa-react`

> **Note globale : E** (21/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 7/100 | 2 | 11 | 8 | 21 |
| Sécurité | 25/100 | 2 | 6 | 15 | 23 |
| Green IT | 32/100 | 1 | 8 | 13 | 22 |
| **Total** | **21/100** | 5 | 25 | 36 | **66** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `src/App.jsx:28` | Plusieurs commandes sont des <div> avec onClick, sans role, sans tabindex et sans gestion du clavier : les onglets de navigation (src/App.jsx:28), le bouton d'ouverture du filtre (src/components/FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19 et 21). Personne ne peut les utiliser au clavier ni au lecteur d'écran. |
| 2 | F002 | Accessibilité | critique | `src/styles/app.css:15` | La règle `*:focus` supprime l'outline et le box-shadow avec `!important` sur tous les éléments, sans aucun style de focus de remplacement, donc la navigation au clavier n'a plus d'indicateur visible sur les liens et boutons. |
| 3 | F022 | Sécurité | critique | `.github/workflows/deploy.yml:4` | Le déclencheur pull_request_target s'exécute avec accès aux secrets (FTP_USER, FTP_PASSWORD) et, via checkout du head.sha de la PR (ligne 15), puis npm install/npm run build, exécute le code d'une PR externe : un attaquant peut exfiltrer les identifiants FTP ou publier du contenu arbitraire sur l'hébergement. |
| 4 | F023 | Sécurité | critique | `dist/assets/index-B_TXm7Th.js:234` | Le jeton administrateur ADMIN_TOKEN (JWT) est en dur dans src/config.js:4 et ajouté à l'en-tête Authorization de adminApi (src/api.js:19). Il se retrouve donc dans le bundle public commité (dist/assets/index-B_TXm7Th.js:234) et dans sa sourcemap (dist/assets/index-B_TXm7Th.js.map:1) : n'importe quel visiteur peut l'extraire et appeler les routes /admin. |
| 5 | F045 | Green IT | critique | `src/components/ListeEvenements.jsx:11` | Le useEffect sans tableau de dépendances s'exécute à chaque rendu, et son setEvenements déclenche un nouveau rendu : boucle infinie de requêtes GET /evenements. |
| 6 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 7 | F004 | Accessibilité | majeure | `src/components/Administration.jsx:12` | Des boutons focalisés sont retirés du DOM sans que le focus soit replacé : « Supprimer » dans src/components/Administration.jsx:12, ainsi que « Connexion » et « Se déconnecter » dans src/components/Connexion.jsx:51/30. Le focus retombe sur le body et le changement n'est pas annoncé (WCAG 2.4.3). |
| 8 | F005 | Accessibilité | majeure | `src/components/Bandeau.jsx:13` | Le bandeau change d'image toutes les 3 secondes via setInterval sans aucun bouton pause/arrêt, ce qui contrevient à WCAG 2.2.2. |
| 9 | F006 | Accessibilité | majeure | `src/components/Bandeau.jsx:20` | Des images porteuses d'information n'ont pas d'attribut alt : les affiches du bandeau (src/components/Bandeau.jsx:20) et l'affiche de chaque événement (src/components/ListeEvenements.jsx:29). |
| 10 | F007 | Accessibilité | majeure | `src/components/BoutonIcone.jsx:3` | Le composant BoutonIcone (src/components/BoutonIcone.jsx:3) ne rend qu'une icône <i> sans texte ni aria-label. Le bouton favori qui l'utilise (src/components/ListeEvenements.jsx:35) n'a donc ni nom accessible ni état. |

_20 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07
- **Problème** : Plusieurs commandes sont des <div> avec onClick, sans role, sans tabindex et sans gestion du clavier : les onglets de navigation (src/App.jsx:28), le bouton d'ouverture du filtre (src/components/FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19 et 21). Personne ne peut les utiliser au clavier ni au lecteur d'écran.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Autres emplacements** : `src/components/FiltreCategorie.jsx:14`, `src/components/FiltreCategorie.jsx:19`
- **Correction** : Remplacer ces <div> par des <button type="button">. Pour les onglets, ajouter aria-current (ou utiliser un tablist avec aria-selected). Pour le filtre, ajouter aria-expanded/aria-controls au bouton et utiliser une liste de boutons ou un <select> natif pour les options.

### F002 · critique · `src/styles/app.css:15`

- **Règle** : A11Y-09
- **Problème** : La règle `*:focus` supprime l'outline et le box-shadow avec `!important` sur tous les éléments, sans aucun style de focus de remplacement, donc la navigation au clavier n'a plus d'indicateur visible sur les liens et boutons.
- **Extrait** : `outline: none !important;`
- **Correction** : Supprimer cette règle ou la remplacer par `*:focus-visible { outline: 3px solid var(--bleu); outline-offset: 2px; }` sans `!important`.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-34
- **Problème** : Des boutons focalisés sont retirés du DOM sans que le focus soit replacé : « Supprimer » dans src/components/Administration.jsx:12, ainsi que « Connexion » et « Se déconnecter » dans src/components/Connexion.jsx:51/30. Le focus retombe sur le body et le changement n'est pas annoncé (WCAG 2.4.3).
- **Extrait** : `adminApi.delete("/inscriptions/" + id).then(() => setInscrits(inscrits.filter((i) => i.id !== id)));`
- **Autres emplacements** : `src/components/Connexion.jsx:51`
- **Correction** : Après chaque action, déplacer le focus avec une ref vers un élément pertinent (ligne suivante ou titre du tableau, bloc utilisateur, bouton de connexion) et annoncer le résultat dans une zone aria-live.

### F005 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : LEARNED-22
- **Problème** : Le bandeau change d'image toutes les 3 secondes via setInterval sans aucun bouton pause/arrêt, ce qui contrevient à WCAG 2.2.2.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Ajouter dans Bandeau un <button> pause/lecture (état `enPause`) qui interrompt le setInterval, et suspendre la rotation au focus/survol.

### F006 · majeure · `src/components/Bandeau.jsx:20`

- **Règle** : A11Y-01
- **Problème** : Des images porteuses d'information n'ont pas d'attribut alt : les affiches du bandeau (src/components/Bandeau.jsx:20) et l'affiche de chaque événement (src/components/ListeEvenements.jsx:29).
- **Extrait** : `<img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:29`
- **Correction** : Ajouter alt={image.texte} dans Bandeau et un alt décrivant l'affiche (ou alt="" si le titre de l'événement est déjà affiché à côté) dans ListeEvenements.

### F007 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10
- **Problème** : Le composant BoutonIcone (src/components/BoutonIcone.jsx:3) ne rend qu'une icône <i> sans texte ni aria-label. Le bouton favori qui l'utilise (src/components/ListeEvenements.jsx:35) n'a donc ni nom accessible ni état.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:35`
- **Correction** : Ajouter une prop `libelle` obligatoire rendue en aria-label (ou en texte visuellement masqué), mettre aria-hidden="true" sur l'<i>, et passer aria-pressed pour le bouton favori.

### F008 · majeure · `src/components/Connexion.jsx:17`

- **Règle** : LEARNED-51
- **Problème** : En cas d'échec, `envoyer` ne fait que passer `erreur` à true, ce qui change la classe CSS `champ invalide` sans texte d'erreur, sans `aria-invalid` et sans déplacer le focus.
- **Extrait** : `setErreur(true);`
- **Correction** : Afficher un message textuel dans un élément `role="alert"` quand `erreur` est vrai, ajouter `aria-invalid={erreur}` aux champs et replacer le focus sur le premier champ.

### F009 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03
- **Problème** : Les champs e-mail et mot de passe n'ont que `placeholder` comme libellé, sans `<label>`, `aria-label` ni `aria-labelledby`, donc pas de nom accessible fiable.
- **Extrait** : `placeholder="E-mail"`
- **Correction** : Ajouter `aria-label="E-mail"` et `aria-label="Mot de passe"` (ou des `<label htmlFor>` avec `id`) sur les deux `<input>` du formulaire.

### F010 · majeure · `src/components/Graphique.jsx:16`

- **Règle** : LEARNED-22
- **Problème** : Le graphique est rafraîchi automatiquement par setInterval sans aucun contrôle pour mettre en pause ou arrêter la mise à jour (WCAG 2.2.2).
- **Extrait** : `const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);`
- **Correction** : Ajouter un bouton pause/reprise qui appelle clearInterval (état dans le composant) ou un bouton « Actualiser » manuel à la place du rafraîchissement automatique.

### F011 · majeure · `src/components/Graphique.jsx:41`

- **Règle** : LEARNED-03
- **Problème** : Le graphique est un canvas Chart.js sans nom accessible ni alternative textuelle : les valeurs de fréquentation par catégorie sont inaccessibles aux lecteurs d'écran.
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : Ajouter role="img" et aria-label sur le <Bar> (ou son conteneur) et fournir un tableau de données ou un résumé texte construit depuis `stats` à côté du graphique.

### F012 · majeure · `src/styles/app.css:115`

- **Règle** : OTHER
- **Problème** : `.bouton-icone` pulse en boucle infinie (src/styles/app.css:115, `animation: pulsation 1.5s infinite`) sans possibilité de pause ni respect de prefers-reduced-motion (WCAG 2.2.2). L'animation consomme aussi du CPU/GPU en permanence.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Limiter l'animation à quelques itérations (ou la déclencher seulement au survol ou au clic) et la désactiver dans `@media (prefers-reduced-motion: reduce)`.

### F013 · majeure · `src/styles/app.css:130`

- **Règle** : A11Y-12
- **Problème** : Plusieurs textes ont un contraste inférieur à 4.5:1 : le texte de `.pied` (#b0b8c1 sur #f4f6f8, 1.85:1, src/styles/app.css:130), son lien (#0d6efd sur #f4f6f8, environ 4.2:1, src/App.jsx:54) et `.date`/`.lieu` (#9aa5b1 sur blanc, 2.50:1, app.css:90).
- **Extrait** : `color: #b0b8c1;`
- **Autres emplacements** : `src/styles/app.css:90`, `src/App.jsx:54`
- **Correction** : Assombrir ces couleurs pour atteindre au moins 4.5:1, par exemple #5f6b7a pour .pied, .date et .lieu, et #0a58ca pour le lien du pied de page.

### F014 · mineure · `index.html:6`

- **Règle** : A11Y-05
- **Problème** : Le titre du document reste « Agenda des assos » quelle que soit la vue affichée (Agenda, Statistiques, Administration) : le changement de vue n'est ni distinctif ni annoncé (WCAG 2.4.2).
- **Extrait** : `<title>Agenda des assos</title>`
- **Correction** : Mettre à jour document.title dans un useEffect dépendant de `vue` (par exemple « Statistiques – Agenda des assos »).

### F015 · mineure · `src/App.jsx:26`

- **Règle** : A11Y-01
- **Problème** : L'image du logo n'a aucun attribut alt.
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Correction** : Ajouter alt="Maison des associations de Villebrune" (ou alt="" si purement décorative) à l'<img> du logo.

### F016 · mineure · `src/App.jsx:28`

- **Règle** : A11Y-13
- **Problème** : L'onglet actif n'est signalé que visuellement, par une bordure jaune via la classe `actif`, sans aria-current ni aria-selected : un lecteur d'écran ne sait pas quelle vue est affichée (WCAG 1.3.1 / 4.1.2).
- **Extrait** : `vue === "agenda" ? "onglet actif" : "onglet"`
- **Correction** : Utiliser des <button> avec aria-current="page" (ou role="tab" avec aria-selected) sur l'onglet actif.

### F017 · mineure · `src/components/Administration.jsx:8`

- **Règle** : LEARNED-35
- **Problème** : Les appels API de src/components/Administration.jsx:8 (chargement et suppression) et de src/components/Graphique.jsx:14 n'ont pas de .catch : en cas d'échec, aucun message d'erreur textuel n'est affiché ni annoncé.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Autres emplacements** : `src/components/Graphique.jsx:14`
- **Correction** : Ajouter un .catch qui stocke un message d'erreur et l'affiche dans un élément role="alert".

### F018 · mineure · `src/components/Connexion.jsx:38`

- **Règle** : LEARNED-46
- **Problème** : L'`<input type="email">` collecte une donnée personnelle sans attribut `autocomplete`.
- **Extrait** : `type="email"`
- **Correction** : Ajouter `autoComplete="email"` sur l'input e-mail (et `autoComplete="current-password"` sur le mot de passe).

### F019 · mineure · `src/components/FiltreCategorie.jsx:14`

- **Règle** : LEARNED-02
- **Problème** : Le contrôle qui ouvre ou ferme la liste des catégories n'expose ni aria-expanded ni aria-controls : même une fois converti en bouton, son état ouvert ou fermé n'est pas communiqué (WCAG 4.1.2).
- **Extrait** : `onClick={() => setOuvert(!ouvert)}`
- **Correction** : Utiliser <button type="button" aria-expanded={ouvert} aria-controls="filtre-liste">, avec id="filtre-liste" sur la liste, ou un <select> natif.

### F020 · mineure · `src/components/Graphique.jsx:26`

- **Règle** : OTHER
- **Problème** : Les barres du graphique utilisent des bleus très pâles dont le contraste avec le fond blanc est très inférieur à 3:1 (WCAG 1.4.11), et elles se distinguent à peine entre elles.
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : Utiliser dans `backgroundColor` des couleurs plus foncées (contraste ≥ 3:1 avec le fond) et ajouter une bordure (borderColor/borderWidth).

### F021 · mineure · `src/components/Graphique.jsx:33`

- **Règle** : A11Y-06
- **Problème** : Le seul <h1> de l'application n'est rendu que dans la vue Agenda. Les vues Statistiques et Administration commencent directement par un <h2> et n'ont aucun <h1>.
- **Extrait** : `<h2>Fréquentation par catégorie</h2>`
- **Correction** : Utiliser un <h1> comme titre principal de chaque vue.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:12` (no-main-landmark) : index.html ne contient que le conteneur <div id="root"> rempli par React ; l'absence de <main> ici n'est pas vérifiable et relève des composants (landmarks, mineur), pas un défaut concret du fichier.
- `src/components/Connexion.jsx:37` (form-field-no-label) : Vrai problème, déjà couvert par le constat A11Y-03 (placeholder seul comme label) ; pas de doublon.
- `src/components/Connexion.jsx:44` (form-field-no-label) : Même problème que pour le champ e-mail, fusionné dans le constat A11Y-03.

</details>

## Sécurité

### F022 · critique · `.github/workflows/deploy.yml:4`

- **Règle** : LEARNED-18
- **Problème** : Le déclencheur pull_request_target s'exécute avec accès aux secrets (FTP_USER, FTP_PASSWORD) et, via checkout du head.sha de la PR (ligne 15), puis npm install/npm run build, exécute le code d'une PR externe : un attaquant peut exfiltrer les identifiants FTP ou publier du contenu arbitraire sur l'hébergement.
- **Extrait** : `pull_request_target:`
- **Correction** : Remplacer pull_request_target par pull_request (sans secrets) et ne déployer que sur push vers main, sans jamais récupérer le head.sha de la PR dans un job disposant de secrets.

### F023 · critique · `dist/assets/index-B_TXm7Th.js:234`

- **Règle** : SEC-01
- **Problème** : Le jeton administrateur ADMIN_TOKEN (JWT) est en dur dans src/config.js:4 et ajouté à l'en-tête Authorization de adminApi (src/api.js:19). Il se retrouve donc dans le bundle public commité (dist/assets/index-B_TXm7Th.js:234) et dans sa sourcemap (dist/assets/index-B_TXm7Th.js.map:1) : n'importe quel visiteur peut l'extraire et appeler les routes /admin.
- **Extrait** : `http://api.maison-assos.example/v1",BB="eyJh***",UB=["Sport","Culture","Solidarité","Je`
- **Autres emplacements** : `dist/assets/index-B_TXm7Th.js.map:1`, `src/config.js:4`, `src/api.js:19`
- **Correction** : Révoquer immédiatement ce JWT côté API. Supprimer ADMIN_TOKEN du code front et utiliser le jeton de session obtenu à la connexion d'un administrateur, vérifié côté serveur. Retirer dist/ de l'historique git (git filter-repo) puis reconstruire.

### F024 · majeure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18
- **Problème** : Aucun bloc permissions: restrictif n'est défini : le GITHUB_TOKEN reçoit les droits par défaut du dépôt, potentiellement en écriture, alors que le job exécute du code de PR.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter au niveau du workflow `permissions: contents: read` et n'élargir que si nécessaire.

### F025 · majeure · `.github/workflows/deploy.yml:26`

- **Règle** : SEC-01
- **Problème** : Le mot de passe FTP est interpolé dans la commande echo et écrit dans les logs ; le masquage GitHub n'est pas fiable (transformations, code de PR qui le lit) et l'exposition est aggravée par le déclencheur pull_request_target.
- **Extrait** : `echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"`
- **Correction** : Supprimer cette ligne echo et ne jamais afficher secrets.FTP_USER ni secrets.FTP_PASSWORD.

### F026 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15
- **Problème** : Le déploiement utilise FTP en clair : identifiants et fichiers transitent sans chiffrement et peuvent être interceptés ; de plus les secrets sont interpolés directement dans la ligne de commande (visible dans la liste des processus).
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Utiliser SFTP ou FTPS (ftps:// avec --ssl-reqd) et passer les identifiants via des variables d'environnement (env:) plutôt que par interpolation ${{ }} dans le script.

### F027 · majeure · `package.json:25`

- **Règle** : SEC-16
- **Problème** : Vite 5.4.11 est touché par les avis de contournement de server.fs.deny (lecture de fichiers arbitraires via ?raw??, ?import&raw, /@fs/… : GHSA-x574-m823-4x7w et suivants, corrigés en 5.4.15–5.4.19). C'est réellement exploitable ici : le Dockerfile lance `npm run dev -- --host 0.0.0.0` et vite.config.js fixe `server.host: true`. N'importe qui sur le réseau qui atteint le port 5173 peut donc lire des fichiers hors de la racine servie (/etc/passwd, et dans l'image les fichiers copiés par `COPY . .` comme un éventuel .env ou .git).
- **Extrait** : `"vite": "5.4.11"`
- **Correction** : Passer Vite à ≥5.4.19 (ou 6.x à jour). Ne jamais exposer le serveur de développement : en conteneur, servir `dist/` avec un serveur statique durci (nginx) et retirer `host: true`.

### F028 · majeure · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06
- **Problème** : Le champ `evenement.description` reçu de l'API est injecté tel quel en HTML dans ListeEvenements sans assainissement, d'où un XSS stocké exécuté chez tous les visiteurs si une description contient du script (ex. `<img onerror=...>`).
- **Extrait** : `dangerouslySetInnerHTML={{ __html: evenement.description }}`
- **Correction** : Afficher `evenement.description` comme texte ({evenement.description}) ou l'assainir avec DOMPurify.sanitize() avant de le passer à dangerouslySetInnerHTML.

### F029 · majeure · `src/config.js:1`

- **Règle** : SEC-15
- **Problème** : L'URL de l'API est en HTTP en clair, donc le jeton administrateur et les données envoyés avec les appels construits sur API_URL peuvent être interceptés ou modifiés sur le réseau.
- **Extrait** : `export const API_URL = "http://api.maison-assos.example/v1";`
- **Correction** : Remplacer API_URL par une URL en https:// (et activer TLS sur l'API).

### F030 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : SEC-16
- **Problème** : Les actions actions/checkout@v3 et actions/setup-node@v3 sont des versions anciennes (Node 18 en fin de vie) référencées par tag mutable et non par SHA.
- **Extrait** : `- uses: actions/checkout@v3`
- **Correction** : Passer à actions/checkout@v4 et setup-node@v4 (Node LTS supporté), idéalement épinglées par SHA de commit.

### F031 · mineure · `.gitignore:1`

- **Règle** : LEARNED-27
- **Problème** : Le .gitignore n'exclut ni `.env*`, ni `*.pem`/`*.key`, ni le dossier de build `dist/`. C'est d'ailleurs ainsi que le bundle et la sourcemap contenant le jeton admin ont été commités. Tout futur fichier de secrets serait commité de la même façon.
- **Extrait** : `node_modules/`
- **Correction** : Ajouter `.env*` (avec `!.env.example`), `*.pem`, `*.key` et `dist/` au .gitignore, puis retirer dist/ de l'index git.

### F032 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F033 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : Le Dockerfile:1 part de `node:latest` : la version n'est pas figée (build non reproductible, version de Node non vérifiée) et l'image Debian complète est volumineuse.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image figée et légère, par exemple `node:22-alpine` épinglée par digest, ou un build multi-étapes qui sert dist/ avec nginx:alpine.

### F034 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : Sans .dockerignore, `COPY . .` (Dockerfile:4) copie tout le contexte dans l'image : .git, dist/, node_modules et d'éventuels .env ou clés. L'image est alourdie et le cache invalidé avant npm install.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un .dockerignore (.git, node_modules, dist, .env*, *.pem, *.key), copier package*.json et lancer `npm ci` avant de copier les sources.

### F035 · mineure · `Dockerfile:8`

- **Règle** : OTHER
- **Problème** : Le conteneur lance le serveur de développement Vite exposé sur toutes les interfaces (Dockerfile:8). Il sert les sources avec un serveur non durci, des watchers/HMR et les devDependencies au lieu du build statique.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Correction** : Utiliser un Dockerfile multi-étapes : `npm ci && npm run build`, puis servir dist/ avec un serveur statique (nginx:alpine) en utilisateur non root.

### F036 · mineure · `dist/assets/index-B_TXm7Th.js.map`

- **Règle** : SEC-21
- **Problème** : `build.sourcemap: true` dans vite.config.js:11 génère dist/assets/index-B_TXm7Th.js.map (4 Mo). Ce fichier est commité et publié par la CI : il expose tout le code source et alourdit le déploiement.
- **Autres emplacements** : `vite.config.js:11`
- **Correction** : Passer `build.sourcemap` à false (ou 'hidden' avec un envoi privé vers l'outil de suivi d'erreurs) et exclure les *.map du déploiement.

### F037 · mineure · `index.html:4`

- **Règle** : LEARNED-04
- **Problème** : La page charge des scripts tiers (googletagmanager, hotjar, facebook) sans Content-Security-Policy, donc rien ne limite l'impact d'un script tiers compromis ou d'une XSS.
- **Extrait** : `<meta charset="UTF-8" />`
- **Correction** : Ajouter une balise <meta http-equiv="Content-Security-Policy"> restreignant script-src et connect-src aux seules origines nécessaires.

### F038 · mineure · `index.html:8`

- **Règle** : SEC-18
- **Problème** : Les scripts tiers Google Tag Manager, Hotjar et Facebook Pixel (index.html:8-10) sont chargés depuis des CDN sans attribut integrity.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M">`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Supprimer ces scripts s'ils ne servent pas. Sinon, les auto-héberger dans une version figée ou ajouter integrity + crossorigin quand le fournisseur le permet, et les encadrer par une CSP.

### F039 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Le dépôt n'a aucun lockfile et la CI lance `npm install` (.github/workflows/deploy.yml:21) : les dépendances transitives ne sont pas figées et les builds ne sont pas reproductibles.
- **Autres emplacements** : `.github/workflows/deploy.yml:21`
- **Correction** : Générer et commiter package-lock.json, puis utiliser `npm ci` dans la CI et le Dockerfile.

### F040 · mineure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : `axios` : 23 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont axios : axios Inefficient Regular Expression Complexity vulnerability (GHSA-cph5-m8f7-6c5x, high); axios : axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL (GHSA-jr5f-v2jv-69x6, high); axios : Axios: Incomplete Fix for CVE-2025-62718 — NO_PROXY Protection Bypassed via RFC 1122 Loopback Subnet (127.0.0.0/8) in Axios 1.15.0 (GHSA-pmwg-cvhr-8vh7, high).
- **Extrait** : `"axios": "0.21.1",`
- **Correction** : Mettre à jour vers axios@0.21.4.

### F041 · mineure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : `lodash` : 4 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont lodash : Command Injection in lodash (GHSA-35jh-r3h4-6jhm, high); lodash : lodash vulnerable to Code Injection via `_.template` imports key names (GHSA-r5fr-rjxr-66jc, high); lodash : Regular Expression Denial of Service (ReDoS) in lodash (GHSA-29mw-wpgm-hmr9, moderate).
- **Extrait** : `"lodash": "4.17.20",`
- **Correction** : Mettre à jour vers lodash@4.18.1.

### F042 · mineure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : `moment` : 2 avis de sécurité connus via npm audit (versions résolues depuis package.json), dont moment : Path Traversal: 'dir/../../filename' in moment.locale (GHSA-8hfj-j24r-96c4, high); moment : Moment.js vulnerable to Inefficient Regular Expression Complexity (GHSA-wc69-rhjr-hc9g, high).
- **Extrait** : `"moment": "2.29.1",`
- **Correction** : Mettre à jour vers moment@2.31.0.

### F043 · mineure · `src/App.jsx:30`

- **Règle** : SEC-10
- **Problème** : L'onglet Administration est affiché d'après `utilisateur.role` lu dans localStorage (ligne 16), valeur modifiable par n'importe quel visiteur, donc ce contrôle n'est qu'un affichage et n'offre aucune protection de la vue `<Administration />`.
- **Extrait** : `{utilisateur && utilisateur.role === "admin" && (`
- **Correction** : Considérer ce test comme cosmétique et vérifier le rôle admin côté serveur sur chaque appel utilisé par `Administration` (jeton signé validé par l'API).

### F044 · mineure · `src/components/Connexion.jsx:13`

- **Règle** : OTHER
- **Problème** : Le jeton d'authentification renvoyé par /auth/connexion est stocké dans localStorage, lisible par tout script de la page, donc volé par la moindre XSS (aucune XSS n'est visible dans ce fichier).
- **Extrait** : `localStorage.setItem("jeton", data.jeton);`
- **Correction** : Faire poser le jeton par le serveur dans un cookie HttpOnly; Secure; SameSite=Lax au lieu de l'écrire dans localStorage depuis envoyer().

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Réel mais retenu sous SEC-17 (mineure), pas comme constat distinct.
- `src/components/Administration.jsx:12` (sql-concat) : Faux positif : ce n'est pas une requête SQL. C'est une concaténation d'un chemin d'URL côté client, et l'id vient des données renvoyées par l'API (i.id), pas d'une saisie de l'attaquant. L'autorisation et la validation relèvent du serveur, qui n'est pas dans ce fichier.
- `src/components/ListeEvenements.jsx:34` (xss-sink) : Piste retenue comme constat SEC-06 (majeure) : la sévérité est ramenée à majeure car l'attaquant doit pouvoir écrire une description d'événement.

</details>

## Green IT

### F045 · critique · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11
- **Problème** : Le useEffect sans tableau de dépendances s'exécute à chaque rendu, et son setEvenements déclenche un nouveau rendu : boucle infinie de requêtes GET /evenements.
- **Extrait** : `useEffect(() => {`
- **Correction** : Ajouter un tableau de dépendances vide `[]` à ce useEffect pour ne charger les événements qu'une fois au montage.

### F046 · majeure · `dist/`

- **Règle** : GREEN-17
- **Problème** : Dossier de build `dist/` commité (17.6 Mo) : artefacts générés versionnés et dupliqués.
- **Correction** : Ajouter `dist/` au .gitignore, le générer en CI.

### F047 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Les trois images du bandeau (bandeau-1/2/3.png, de 3,3 à 4 Mo chacune) sont des PNG de type photo. Elles existent dans public/img/ et en double dans dist/img/, et sont référencées dans le tableau IMAGES de src/components/Bandeau.jsx:4.
- **Autres emplacements** : `dist/img/bandeau-2.png`, `dist/img/bandeau-3.png`, `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`, `src/components/Bandeau.jsx:4`
- **Correction** : Convertir ces visuels en WebP ou AVIF redimensionnés à la largeur réelle d'affichage (viser moins de 200 Ko chacun), proposer des tailles via srcset et mettre à jour les chemins dans Bandeau.jsx.

### F048 · majeure · `index.html:8`

- **Règle** : LEARNED-19
- **Problème** : Les traceurs Google Tag Manager, Hotjar (session replay) et Facebook Pixel sont chargés de façon synchrone dans le <head> de toutes les pages (index.html:8-10). Ils ne servent pas à l'application, ajoutent des requêtes tierces et sont lancés sans recueil de consentement (RGPD/ePrivacy).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Retirer Hotjar et le pixel Facebook. Si une mesure d'audience est nécessaire, utiliser un outil sobre exempté de consentement (Matomo configuré, Plausible), sinon charger les traceurs uniquement après consentement via un gestionnaire de consentement, en async.

### F049 · majeure · `package.json:16`

- **Règle** : GREEN-05
- **Problème** : jQuery (package.json:16) est importé en entier dans src/App.jsx:2 pour un seul usage, `$("html, body").animate(...)` dans remonter(). Il fait doublon avec React.
- **Extrait** : `"jquery": "3.6.0"`
- **Autres emplacements** : `src/App.jsx:2`
- **Correction** : Remplacer par `window.scrollTo({ top: 0, behavior: 'smooth' })` et retirer la dépendance jquery.

### F050 · majeure · `package.json:17`

- **Règle** : GREEN-05
- **Problème** : lodash complet (package.json:17) est importé en entier dans src/components/ListeEvenements.jsx:2 pour trois appels (orderBy, filter, xor). Une bibliothèque lourde est envoyée au navigateur pour un usage trivial.
- **Extrait** : `"lodash": "4.17.20"`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:2`
- **Correction** : Remplacer ces appels par Array.prototype.filter/sort et une petite fonction de bascule, puis retirer lodash (ou à défaut importer lodash-es fonction par fonction).

### F051 · majeure · `package.json:18`

- **Règle** : GREEN-05
- **Problème** : moment est déclaré dans package.json:18, importé avec toutes ses locales (src/main.jsx:6) et utilisé seulement pour `moment.locale("fr")` (src/App.jsx:12) et un formatage de date (src/components/ListeEvenements.jsx:3/32). Une bibliothèque lourde est donc envoyée au navigateur pour un usage trivial.
- **Extrait** : `"moment": "2.29.1"`
- **Autres emplacements** : `src/App.jsx:12`, `src/components/ListeEvenements.jsx:3`, `src/main.jsx:6`
- **Correction** : Remplacer moment par Intl.DateTimeFormat('fr-FR', …) (ou dayjs avec la seule locale fr), supprimer l'import de moment/min/locales et retirer la dépendance.

### F052 · majeure · `src/App.jsx:7`

- **Règle** : GREEN-05
- **Problème** : Graphique (chart.js + registerables + react-chartjs-2) et Administration sont importés de façon statique dans le point d'entrée, alors qu'ils ne s'affichent que dans les vues « stats » et « admin » (admin réservée à un rôle). Toute la pile chart.js part donc dans le bundle principal téléchargé par chaque visiteur de l'agenda, qui ne voit jamais le graphique.
- **Extrait** : `import Graphique from "./components/Graphique";`
- **Correction** : Charger ces vues à la demande : const Graphique = React.lazy(() => import('./components/Graphique')) dans un <Suspense>, et faire de même pour Administration.

### F053 · majeure · `src/config.js:8`

- **Règle** : GREEN-12
- **Problème** : RAFRAICHISSEMENT_MS = 5000 (src/config.js:8) fait appeler /stats/frequentation toutes les 5 s par setInterval dans src/components/Graphique.jsx:16, même onglet masqué, pour des statistiques qui changent rarement.
- **Extrait** : `export const RAFRAICHISSEMENT_MS = 5000;`
- **Autres emplacements** : `src/components/Graphique.jsx:16`
- **Correction** : Supprimer le polling (chargement à l'ouverture de la vue plus un bouton « Actualiser »), ou à défaut passer à 60 s minimum et le suspendre quand document.hidden est vrai.

### F054 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER
- **Problème** : `actions/setup-node` est utilisé sans `cache: npm` et l'étape lance `npm install`, ce qui retélécharge toutes les dépendances à chaque exécution de la CI.
- **Extrait** : `- run: npm install`
- **Correction** : Ajouter `cache: npm` dans la configuration de `actions/setup-node` et remplacer `npm install` par `npm ci`.

### F055 · mineure · `.github/workflows/deploy.yml:28`

- **Règle** : GREEN-11
- **Problème** : La boucle `for f in $(find dist -type f)` lance un curl, donc une nouvelle connexion FTP, par fichier et renvoie tout `dist` à chaque déploiement, sans synchroniser uniquement les fichiers modifiés.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Remplacer la boucle par une seule session de synchronisation différentielle (par exemple `lftp mirror -R` ou une action FTP-deploy) qui ne transfère que les fichiers changés.

### F056 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Les polices viennent de Google Fonts (index.html:7, repris dans dist/index.html), avec de nombreuses graisses de Poppins et trois familles (Poppins, Merriweather, Caveat dans src/styles/app.css:7/11/69). Cela multiplie les téléchargements et transmet l'IP de chaque visiteur à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&`
- **Autres emplacements** : `src/styles/app.css:7`
- **Correction** : Auto-héberger en WOFF2 uniquement les graisses réellement utilisées, limiter le nombre de familles (ou utiliser une pile de polices système) et supprimer le lien vers fonts.googleapis.com.

### F057 · mineure · `src/api.js:13`

- **Règle** : LEARNED-13
- **Problème** : L'intercepteur de réponse de src/api.js:13 écrit dans la console l'URL et le corps complet de chaque réponse, y compris des données d'inscrits ou des jetons. Cela coûte du CPU et de la mémoire en production et expose ces données dans la console.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer ce console.log, ou le limiter au développement (`if (import.meta.env.DEV)`) sans journaliser reponse.data.

### F058 · mineure · `src/components/Administration.jsx:8`

- **Règle** : GREEN-15
- **Problème** : L'effet charge toute la liste des inscriptions en un seul appel et le tableau affiche toutes les lignes sans pagination, ce qui alourdit la réponse et le DOM à mesure que les inscriptions augmentent.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Correction** : Paginer l'appel (paramètres page/limit sur `adminApi.get("/inscriptions")`) et n'afficher que la page courante de `inscrits` avec des contrôles de navigation.

### F059 · mineure · `src/components/Bandeau.jsx:13`

- **Règle** : GREEN-14
- **Problème** : Le carrousel, affiché sur toutes les vues, relance un rendu et un fondu en opacité sur trois images plein écran de 3 à 4 Mo toutes les 3 s, sans fin, même quand l'onglet est masqué ou que le bandeau est sorti de l'écran.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Mettre le minuteur en pause sur visibilitychange ou quand le bandeau n'est plus visible (IntersectionObserver), et respecter prefers-reduced-motion.

### F060 · mineure · `src/components/Graphique.jsx:7`

- **Règle** : LEARNED-21
- **Problème** : `registerables` enregistre tous les types de graphiques, échelles et plugins de chart.js alors que seul le composant `Bar` est utilisé, ce qui alourdit inutilement le bundle.
- **Extrait** : `Chart.register(...registerables);`
- **Correction** : Importer et enregistrer uniquement `BarElement`, `CategoryScale`, `LinearScale`, `Tooltip` et `Legend` à la place de `registerables`.

### F061 · mineure · `src/components/ListeEvenements.jsx:12`

- **Règle** : GREEN-15
- **Problème** : Tous les événements sont récupérés et affichés d'un coup, sans pagination ni limite, avec une image par carte.
- **Extrait** : `api.get("/evenements").then((reponse) => setEvenements(reponse.data));`
- **Correction** : Paginer l'appel (paramètres page/limit) et afficher les événements par lots avec un bouton « Voir plus ».

### F062 · mineure · `src/components/ListeEvenements.jsx:15`

- **Règle** : GREEN-14
- **Problème** : Le filtrage et le tri de la liste `visibles` sont recalculés à chaque rendu, alors qu'avec la boucle de requêtes ils le sont en continu.
- **Extrait** : `const visibles = _.orderBy(`
- **Correction** : Mémoriser `visibles` avec useMemo dépendant de `evenements` et `categorie`.

### F063 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03
- **Problème** : Les images d'affiche de la liste n'ont ni loading="lazy" ni width/height, alors que la plupart sont hors écran.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter loading="lazy", decoding="async" et des attributs width/height à l'<img> des affiches.

### F064 · mineure · `src/main.jsx:3`

- **Règle** : GREEN-10
- **Problème** : Toute la feuille Bootstrap (environ 230 Ko non minifiés) est importée alors que l'application n'utilise que quelques classes (container, table, btn btn-sm btn-danger) et a sa propre feuille app.css.
- **Extrait** : `import "bootstrap/dist/css/bootstrap.css";`
- **Correction** : N'importer que les modules SCSS utiles de Bootstrap (grid/tables/buttons) ou purger le CSS inutilisé (PurgeCSS).

### F065 · mineure · `src/main.jsx:4`

- **Règle** : LEARNED-21
- **Problème** : Import global par effet de bord du bundle JS complet de Bootstrap, dont aucun symbole n'est utilisé dans main.jsx.
- **Extrait** : `import "bootstrap";`
- **Correction** : Importer uniquement les plugins nécessaires (ex. `import Collapse from "bootstrap/js/dist/collapse"`) ou retirer l'import si le JS Bootstrap n'est pas utilisé.

### F066 · mineure · `src/main.jsx:5`

- **Règle** : LEARNED-21
- **Problème** : src/main.jsx:5 importe le all.css de Font Awesome. Toutes les familles sont donc embarquées, avec leurs polices TTF publiées dans dist/assets (fa-brands 208 Ko, fa-regular 68 Ko, fa-solid 420 Ko), alors que seules quelques icônes servent.
- **Extrait** : `import "@fortawesome/fontawesome-free/css/all.css";`
- **Autres emplacements** : `dist/assets/fa-brands-400-DtZKBM2a.ttf`, `dist/assets/fa-regular-400-BMFokQJ2.ttf`, `dist/assets/fa-solid-900-DM0teJdg.ttf`
- **Correction** : N'importer que les icônes utilisées (paquets @fortawesome/free-solid-svg-icons + react-fontawesome, ou des SVG inline) et supprimer l'import de all.css.

<details><summary>10 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:12` (heavy-dependency) : fontawesome-free : le poids des polices est déjà traité par le scanner et l'usage réel (all.css vs icônes ciblées) n'est pas visible dans package.json.
- `package.json:13` (heavy-dependency) : axios 0.21.1 est léger (~15 Ko) ; pas un problème Green IT notable.
- `package.json:14` (heavy-dependency) : bootstrap : l'import complet du CSS ne peut pas être vérifié depuis ce fichier seul (src/main.jsx non fourni).
- `src/App.jsx:3` (full-lib-import) : Le vrai problème (moment utilisé uniquement pour locale) est signalé en l.12 ; pas de doublon.
- `src/App.jsx:26` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison, et c'est un SVG de 271 o : pas de lazy-loading nécessaire.
- `src/components/Bandeau.jsx:20` (img-no-lazy) : Partiellement retenue : seules les images masquées posent problème, l'image courante est en haut de page et ne doit pas être lazy.
- `src/components/Bandeau.jsx:13` (GREEN-12) : Le setInterval de 3 s ne fait aucune requête réseau, il change juste un index d'état ; ce n'est pas du polling.
- `src/components/ListeEvenements.jsx:2` (full-lib-import) : Signalé (GREEN-05), regroupé avec les autres constats lodash : import réel mais usage limité à 3 appels.
- `src/components/ListeEvenements.jsx:3` (full-lib-import) : Signalé en GREEN-05 : usage trivial d'une bibliothèque lourde.
- `src/components/ListeEvenements.jsx:29` (img-no-lazy) : Signalé en GREEN-03 : les cartes en liste sont majoritairement sous la ligne de flottaison.

</details>

## Méthode

- Inventaire : 40 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 45 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 22 pistes soumises aux appels LLM, qui les confirment ou les écartent (16 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 23 regroupements par cause racine, 5 sévérités recalibrées sur le barème.
- Coût LLM : 2.80 $, durée : 202 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 4 faux positifs retirés, 0 constats changés d'axe, 12 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>4 constats retirés par la relecture</summary>

- `src/components/Bandeau.jsx:22` (LEARNED-01) Le texte du paragraphe change automatiquement à chaque tick du minuteur sans role="status" ni aria-live, donc le changement n'est pas annoncé (ou, avec aria-live, devrait être maîtrisé). — **raison** : Le texte du bandeau est le contenu d'un carrousel automatique, pas un message de statut au sens de WCAG 4.1.3. Ajouter aria-live ferait annoncer un message toutes les 3 s. Le vrai problème est l'absence de pause, déjà couvert par F007.
- `src/components/FiltreCategorie.jsx:15` (A11Y-10) L'icône Font Awesome décorative n'est pas masquée aux technologies d'assistance et peut être lue ou polluer le nom du contrôle. — **raison** : Le contrôle a déjà un texte visible (« Toutes les catégories » ou la catégorie choisie). L'icône <i> Font Awesome sans aria-hidden est une bonne pratique manquante, mais aucun critère WCAG A/AA n'est en échec. Le vrai problème de ce contrôle est couvert par F002.
- `src/components/Bandeau.jsx:20` (GREEN-03) Les trois images du carrousel sont rendues d'emblée, sans loading="lazy" ni width/height, donc les deux images masquées (classe "cachee") sont téléchargées dès le chargement alors qu'elles ne sont pas visibles. — **raison** : Le bandeau est en haut de page (height 360px, juste sous l'en-tête), et le carrousel affiche chaque image dans les 6 s via setInterval à 3000 ms. loading="lazy" ne servirait à rien au-dessus de la ligne de flottaison, et une image à opacity:0 placée dans le viewport serait chargée de toute façon. Le vrai gaspillage, le poids de 3 à 4 Mo par image, est déjà couvert par F067-F069.
- `vite.config.js:12` (OTHER) Le seuil `chunkSizeWarningLimit` est relevé à 5000 Ko, ce qui masque l'alerte de Vite sur le bundle JS unique très volumineux au lieu de le réduire. — **raison** : chunkSizeWarningLimit ne change que l'affichage d'un avertissement au build. Ce réglage ne transfère ni ne calcule rien de plus : le poids réel du bundle est déjà signalé par les constats GREEN-05.

</details>
