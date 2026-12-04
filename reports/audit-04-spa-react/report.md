# Rapport d'audit : `audit-04-spa-react`

> **Note globale : E** (21/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 3/100 | 2 | 12 | 7 | 21 |
| Sécurité | 31/100 | 2 | 5 | 14 | 21 |
| Green IT | 29/100 | 1 | 9 | 11 | 21 |
| **Total** | **21/100** | 5 | 26 | 32 | **63** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `src/App.jsx:28` | Les onglets de navigation (App.jsx:28), le bouton d'ouverture du filtre (FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19-21) sont des <div> avec onClick, sans rôle, focus ni gestion clavier. Ils sont inutilisables au clavier et au lecteur d'écran. |
| 2 | F002 | Accessibilité | critique | `src/styles/app.css:15` | Le sélecteur `*:focus` supprime l'outline et le box-shadow avec `!important` sur tous les éléments, et aucun style `:focus-visible` de remplacement n'existe dans la feuille, donc le focus clavier est invisible sur les liens et boutons. |
| 3 | F022 | Sécurité | critique | `.github/workflows/deploy.yml:4` | Le déclencheur `pull_request_target` donne accès aux secrets FTP, et le checkout de `github.event.pull_request.head.sha` (ligne 15) puis `npm install`/`npm run build` exécutent le code de la PR externe : un attaquant peut exfiltrer `FTP_USER`/`FTP_PASSWORD` ou publier du contenu arbitraire sur l'hébergement. |
| 4 | F023 | Sécurité | critique | `src/config.js:4` | Le JWT d'administration `ADMIN_TOKEN` est écrit en dur dans src/config.js:4. Il est injecté dans l'en-tête Authorization de `adminApi` (src/api.js:19), donc embarqué dans le bundle public. On le retrouve aussi dans le bundle et la sourcemap commités (dist/assets/index-B_TXm7Th.js:234 et .js.map:1). Tout visiteur peut l'extraire et appeler les routes /admin. |
| 5 | F043 | Green IT | critique | `src/components/ListeEvenements.jsx:11` | Le useEffect sans tableau de dépendances s'exécute à chaque rendu, et le setEvenements déclenche un nouveau rendu : boucle infinie de requêtes GET /evenements. |
| 6 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 7 | F004 | Accessibilité | majeure | `src/App.jsx:26` | Plusieurs images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les images du bandeau (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29). |
| 8 | F005 | Accessibilité | majeure | `src/components/Administration.jsx:12` | Après la suppression d'une inscription (Administration.jsx:12) et après une connexion ou déconnexion (Connexion.jsx:23), l'élément activé disparaît du DOM sans que le focus soit replacé ni qu'un message soit annoncé. |
| 9 | F006 | Accessibilité | majeure | `src/components/Bandeau.jsx:13` | Le bandeau change automatiquement d'image toutes les 3 secondes via `setInterval` sans aucun contrôle pause/arrêt (WCAG 2.2.2). |
| 10 | F007 | Accessibilité | majeure | `src/components/BoutonIcone.jsx:3` | Le composant BoutonIcone (BoutonIcone.jsx:3) ne rend qu'une icône sans texte ni aria-label. Le bouton favori de ListeEvenements.jsx:35 n'a donc ni nom accessible ni état. |

_21 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07
- **Problème** : Les onglets de navigation (App.jsx:28), le bouton d'ouverture du filtre (FiltreCategorie.jsx:14) et les options du filtre (FiltreCategorie.jsx:19-21) sont des <div> avec onClick, sans rôle, focus ni gestion clavier. Ils sont inutilisables au clavier et au lecteur d'écran.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Autres emplacements** : `src/components/FiltreCategorie.jsx:14`, `src/components/FiltreCategorie.jsx:19`
- **Correction** : Remplacer ces div par des <button type="button">. Ajouter `aria-current` ou `aria-selected` pour l'onglet actif, `aria-expanded`/`aria-controls` pour le filtre, ou utiliser un <select> natif pour les catégories.

### F002 · critique · `src/styles/app.css:15`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `*:focus` supprime l'outline et le box-shadow avec `!important` sur tous les éléments, et aucun style `:focus-visible` de remplacement n'existe dans la feuille, donc le focus clavier est invisible sur les liens et boutons.
- **Extrait** : `outline: none !important;`
- **Correction** : Supprimer cette règle, ou la remplacer par `*:focus-visible { outline: 3px solid var(--bleu); outline-offset: 2px; }` sans `!important`.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `src/App.jsx:26`

- **Règle** : A11Y-01
- **Problème** : Plusieurs images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les images du bandeau (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29).
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Autres emplacements** : `src/components/Bandeau.jsx:20`, `src/components/ListeEvenements.jsx:29`
- **Correction** : Ajouter un `alt` descriptif : nom de l'association pour le logo, titre de l'événement pour les affiches et le bandeau. Utiliser `alt=""` si l'information est déjà donnée en texte à côté.

### F005 · majeure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-62
- **Problème** : Après la suppression d'une inscription (Administration.jsx:12) et après une connexion ou déconnexion (Connexion.jsx:23), l'élément activé disparaît du DOM sans que le focus soit replacé ni qu'un message soit annoncé.
- **Extrait** : `setInscrits(inscrits.filter((i) => i.id !== id))`
- **Autres emplacements** : `src/components/Connexion.jsx:23`
- **Correction** : Après le changement d'état, déplacer le focus avec une ref vers un élément pertinent (ligne suivante, titre, bouton de connexion) et annoncer le résultat dans une région `aria-live`.

### F006 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : LEARNED-22
- **Problème** : Le bandeau change automatiquement d'image toutes les 3 secondes via `setInterval` sans aucun contrôle pause/arrêt (WCAG 2.2.2).
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Ajouter un `<button>` natif pause/lecture qui bascule un état `enPause` et empêche le `setInterval` de faire avancer `courant`.

### F007 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10
- **Problème** : Le composant BoutonIcone (BoutonIcone.jsx:3) ne rend qu'une icône sans texte ni aria-label. Le bouton favori de ListeEvenements.jsx:35 n'a donc ni nom accessible ni état.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:35`
- **Correction** : Ajouter une prop `libelle` rendue en `aria-label` (ou en texte visuellement masqué), mettre `aria-hidden="true"` sur l'icône, et ajouter `aria-pressed` au bouton favori.

### F008 · majeure · `src/components/Connexion.jsx:17`

- **Règle** : LEARNED-51
- **Problème** : En cas d'échec de connexion, `setErreur(true)` ne fait que changer la classe CSS des champs (`champ invalide`), sans texte d'erreur, sans `aria-invalid` et sans déplacement du focus, donc l'erreur n'est pas identifiée.
- **Extrait** : `setErreur(true);`
- **Correction** : Afficher un message textuel dans un élément `role="alert"` quand `erreur` est vrai, ajouter `aria-invalid={erreur}` aux champs et replacer le focus sur le premier champ.

### F009 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03
- **Problème** : Les champs e-mail et mot de passe n'ont que `placeholder` comme label, sans `<label>`, `aria-label` ni `aria-labelledby`, donc le nom disparaît à la saisie et n'est pas fiable au lecteur d'écran.
- **Extrait** : `placeholder="E-mail"`
- **Correction** : Ajouter un `<label htmlFor="email">` (et un autre pour le mot de passe) avec des `id` correspondants sur les `<input>`, ou à défaut un `aria-label`.

### F010 · majeure · `src/components/Graphique.jsx:16`

- **Règle** : LEARNED-70
- **Problème** : Le `setInterval` recharge les statistiques et réécrit le graphique en continu sans aucun contrôle pour mettre en pause ou arrêter la mise à jour (WCAG 2.2.2).
- **Extrait** : `const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);`
- **Correction** : Ajouter un `<button>` natif « Suspendre/Reprendre l'actualisation » qui conditionne la création du `setInterval` dans le `useEffect`.

### F011 · majeure · `src/components/Graphique.jsx:26`

- **Règle** : OTHER
- **Problème** : Les couleurs des barres sont des bleus très clairs dont le contraste contre le fond blanc est bien inférieur à 3:1 (environ 1,1 à 1,8:1), ce qui rend les barres quasi invisibles (WCAG 1.4.11).
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : Utiliser des couleurs plus foncées dans `backgroundColor` (contraste ≥ 3:1 avec le fond) ou ajouter une bordure `borderColor` foncée au dataset.

### F012 · majeure · `src/components/Graphique.jsx:41`

- **Règle** : LEARNED-03
- **Problème** : Le graphique `<Bar>` est rendu dans un `<canvas>` sans nom accessible (`aria-label`/`role="img"`) ni alternative textuelle (tableau ou résumé des participants par catégorie), donc les données sont inaccessibles aux lecteurs d'écran.
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : Passer `role="img"` et `aria-label` au `<Bar>` et ajouter à côté un tableau ou une liste texte générée depuis `stats` (catégorie / participants).

### F013 · majeure · `src/styles/app.css:115`

- **Règle** : OTHER
- **Problème** : `.bouton-icone` (app.css:115) a une animation `pulsation` infinie qui démarre automatiquement, sans pause possible ni prise en compte de `prefers-reduced-motion`. Elle provoque aussi des recompositions permanentes.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Supprimer l'animation infinie, ou la limiter à quelques itérations et la désactiver sous `@media (prefers-reduced-motion: reduce)`.

### F014 · majeure · `src/styles/app.css:130`

- **Règle** : A11Y-12
- **Problème** : Plusieurs textes ont un contraste inférieur à 4,5:1 : `.pied` en #b0b8c1 sur #f4f6f8 (1,85:1, app.css:130), `.date`/`.lieu` en #9aa5b1 sur #fff (environ 2,5:1, app.css:90), et le lien du pied de page en #0d6efd sur #f4f6f8 (environ 4,15:1, app.css:129).
- **Extrait** : `color: #b0b8c1;`
- **Autres emplacements** : `src/styles/app.css:90`, `src/styles/app.css:129`
- **Correction** : Assombrir ces couleurs, par exemple #5f6b7a pour .pied, .date et .lieu, et définir pour les liens du pied une couleur comme #0a58ca qui atteint au moins 4,5:1.

### F015 · mineure · `index.html:6`

- **Règle** : OTHER
- **Problème** : Dans cette SPA, le titre du document reste « Agenda des assos » pour les vues Agenda, Statistiques et Administration, car setVue ne met jamais à jour document.title. Le titre ne décrit donc pas la vue affichée (WCAG 2.4.2).
- **Extrait** : `<title>Agenda des assos</title>`
- **Correction** : Dans App, ajouter un useEffect sur `vue` qui écrit document.title, par exemple « Statistiques – Agenda des associations ».

### F016 · mineure · `src/App.jsx:28`

- **Règle** : OTHER
- **Problème** : L'onglet actif n'est signalé que par la classe CSS `actif`, c'est-à-dire une bordure jaune. Aucun `aria-current` ni `aria-selected` n'indique la vue courante, donc un lecteur d'écran ne sait pas quel onglet est sélectionné (WCAG 1.3.1 / 4.1.2).
- **Extrait** : `vue === "agenda" ? "onglet actif" : "onglet"`
- **Correction** : Utiliser des <button> avec `aria-current="page"` sur la vue active, ou appliquer le motif tablist/tab avec `aria-selected`.

### F017 · mineure · `src/App.jsx:47`

- **Règle** : A11Y-06
- **Problème** : Le <h1> n'est rendu que dans la vue agenda : les vues stats et admin n'ont donc aucun titre de niveau 1 dans App.
- **Extrait** : `{vue === "stats" && <Graphique />}`
- **Correction** : Placer un <h1> dans chaque vue (ou un h1 unique dans App dépendant de vue).

### F018 · mineure · `src/components/Administration.jsx:8`

- **Règle** : LEARNED-35
- **Problème** : Les appels `adminApi.get`/`delete` (Administration.jsx:8/12) et `charger` (Graphique.jsx:14) n'ont pas de `catch`. En cas d'échec, aucun message textuel n'est affiché ni annoncé.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Autres emplacements** : `src/components/Graphique.jsx:14`
- **Correction** : Ajouter un `.catch` qui affiche un message d'erreur textuel dans une région `role="alert"`.

### F019 · mineure · `src/components/Connexion.jsx:38`

- **Règle** : LEARNED-46
- **Problème** : Le champ e-mail collecte une donnée personnelle mais n'a pas d'attribut `autocomplete`.
- **Extrait** : `type="email"`
- **Correction** : Ajouter `autoComplete="email"` à l'`<input type="email">` (et `autoComplete="current-password"` au mot de passe).

### F020 · mineure · `src/components/FiltreCategorie.jsx:15`

- **Règle** : OTHER
- **Problème** : L'icône chevron, purement décorative, n'a pas `aria-hidden="true"` (contrairement à l'icône de Administration.jsx). Le caractère de la police d'icônes peut être lu dans le nom du contrôle (WCAG 1.1.1).
- **Extrait** : `<i className="fa-solid fa-chevron-down"></i>`
- **Correction** : Ajouter aria-hidden="true" sur l'icône.

### F021 · mineure · `src/components/ListeEvenements.jsx:31`

- **Règle** : A11Y-06
- **Problème** : Dans la vue Agenda, le <h1> « Agenda des associations » est directement suivi des titres d'événements en <h3>, sans aucun <h2>. Ce saut de niveau casse la structure des titres (WCAG 1.3.1).
- **Extrait** : `<h3>{evenement.titre}</h3>`
- **Correction** : Mettre les titres d'événements en <h2>, ou ajouter un <h2> « Événements à venir » avant la liste.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:12` (no-main-landmark) : Le fichier ne contient qu'un <div id="root"> rempli par React ; le <main> relève des composants (src/App.jsx), pas visible ici. Landmark absent = au mieux mineure, sans critère WCAG A/AA en échec dans ce fichier.
- `src/components/BoutonIcone.jsx:3` (control-no-accessible-name) : Piste retenue comme vrai problème : constat A11Y-10 ci-dessus (bouton icône seule sans nom accessible).
- `src/components/Connexion.jsx:37` (form-field-no-label) : Vrai problème, retenu comme constat A11Y-03 (placeholder seul comme label).
- `src/components/Connexion.jsx:44` (form-field-no-label) : Même problème que l.37 (champ mot de passe), fusionné dans un seul constat pour éviter le doublon.
- `src/styles/app.css:123` (LEARNED-71) : Le fichier ne définit aucun style de base pour `.champ`, et le script de validation n'est pas visible : on ne peut pas dire si l'erreur est imperceptible.
- `src/styles/app.css:130` (A11Y-12) : Déjà signalé par le scanner déterministe (#b0b8c1 sur #f4f6f8).

</details>

## Sécurité

### F022 · critique · `.github/workflows/deploy.yml:4`

- **Règle** : LEARNED-18
- **Problème** : Le déclencheur `pull_request_target` donne accès aux secrets FTP, et le checkout de `github.event.pull_request.head.sha` (ligne 15) puis `npm install`/`npm run build` exécutent le code de la PR externe : un attaquant peut exfiltrer `FTP_USER`/`FTP_PASSWORD` ou publier du contenu arbitraire sur l'hébergement.
- **Extrait** : `pull_request_target:`
- **Correction** : Remplacer `pull_request_target` par `pull_request` (sans secrets) et ne déployer que sur `push` vers main, sans jamais checkout/exécuter le code de la PR dans un contexte avec secrets.

### F023 · critique · `src/config.js:4`

- **Règle** : SEC-01
- **Problème** : Le JWT d'administration `ADMIN_TOKEN` est écrit en dur dans src/config.js:4. Il est injecté dans l'en-tête Authorization de `adminApi` (src/api.js:19), donc embarqué dans le bundle public. On le retrouve aussi dans le bundle et la sourcemap commités (dist/assets/index-B_TXm7Th.js:234 et .js.map:1). Tout visiteur peut l'extraire et appeler les routes /admin.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***";`
- **Autres emplacements** : `src/api.js:19`, `dist/assets/index-B_TXm7Th.js:234`, `dist/assets/index-B_TXm7Th.js.map:1`
- **Correction** : Révoquer immédiatement ce jeton côté API en changeant le secret de signature. Supprimer ADMIN_TOKEN du front et de dist/, puis purger l'historique git. Les appels admin doivent utiliser le jeton de session de l'utilisateur connecté, et l'API doit vérifier son rôle côté serveur.

### F024 · majeure · `.github/workflows/deploy.yml:26`

- **Règle** : OTHER
- **Problème** : L'étape affiche l'identifiant et le mot de passe FTP dans les logs via `echo` (le masquage GitHub est contournable par transformation de la valeur, et le secret est interpolé directement dans le script shell).
- **Extrait** : `echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"`
- **Correction** : Supprimer cette ligne `echo` et passer les secrets via `env:` (variables d'environnement) au lieu de les interpoler dans le script.

### F025 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15
- **Problème** : Le déploiement utilise FTP en clair : les identifiants et les fichiers transitent sans chiffrement et peuvent être interceptés ou modifiés en route.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Utiliser `sftp://` ou `ftps://` (ex. `--ssl-reqd` avec `ftps://`) pour l'envoi curl.

### F026 · majeure · `Dockerfile:8`

- **Règle** : LEARNED-64
- **Problème** : Le conteneur lance le serveur de développement Vite (Dockerfile:8, `--host 0.0.0.0`, EXPOSE 5173) et vite.config.js:7 fixe `server.host: true`. Le serveur de dev est donc accessible depuis le réseau, exposé aux failles connues de lecture de fichiers de Vite, avec tout le dépôt copié (.git compris). En plus, il sert des bundles non minifiés et sans compression.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Autres emplacements** : `vite.config.js:7`
- **Correction** : Utiliser un Dockerfile multi-étapes : `npm ci && npm run build`, puis servir `dist/` avec un serveur statique (nginx) qui active la compression et le cache. Retirer `server.host: true`.

### F027 · majeure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : package.json:13 déclare axios 0.21.1, lodash et moment 2.29.1, qui ont des avis de sécurité élevés. moment est bien utilisé sur une entrée externe : `moment(evenement.date)` dans ListeEvenements.jsx:32 parse sans format une date venue de l'API, ce qui expose au ReDoS CVE-2022-31129.
- **Extrait** : `"axios": "0.21.1",`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:32`
- **Correction** : Mettre axios et lodash à jour vers leurs dernières versions corrigées, et supprimer moment (ou au minimum passer à ≥ 2.29.4 et parser avec un format explicite).

### F028 · majeure · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06
- **Problème** : Le champ `evenement.description` renvoyé par l'API `/evenements` est injecté tel quel en HTML sans assainissement, donc toute description contenant un `<img onerror=…>` ou `<script>` saisie par un compte pouvant créer des événements s'exécute chez chaque visiteur de l'agenda (XSS stockée).
- **Extrait** : `<div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />`
- **Correction** : Assainir la valeur avec DOMPurify (`__html: DOMPurify.sanitize(evenement.description)`) ou afficher `{evenement.description}` en texte simple, et assainir aussi côté serveur à l'enregistrement.

### F029 · mineure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18
- **Problème** : Le workflow n'a aucun bloc `permissions:` restrictif : le `GITHUB_TOKEN` garde les droits par défaut du dépôt alors qu'il est exposé à du code de PR externe.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter `permissions: contents: read` au niveau du workflow ou du job `build-deploy`.

### F030 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : SEC-16
- **Problème** : Les actions `actions/checkout@v3` et `actions/setup-node@v3` sont des versions anciennes (Node 16, dépréciées) référencées par tag mutable et non par SHA.
- **Extrait** : `- uses: actions/checkout@v3`
- **Correction** : Passer à `actions/checkout@v4` et `actions/setup-node@v4` (ou plus récent), idéalement épinglées par SHA de commit.

### F031 · mineure · `Dockerfile`

- **Règle** : SEC-19
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F032 · mineure · `Dockerfile:1`

- **Règle** : SEC-17
- **Problème** : L'image de base `node:latest` (Dockerfile:1) n'est pas figée et elle est lourde. Les builds ne sont pas reproductibles et chaque pull télécharge plusieurs centaines de Mo.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image versionnée et légère, par exemple `node:20-alpine`, idéalement épinglée par digest, pour l'étape de build uniquement.

### F033 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : Sans .dockerignore, `COPY . .` (Dockerfile:4) embarque .git, d'éventuels .env, node_modules, dist/ et les PNG de plusieurs Mo dans l'image. Cette copie invalide aussi le cache de la couche `npm install`.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un .dockerignore (.git, .env*, node_modules, dist, *.map). Copier package*.json et lancer `npm ci` avant `COPY . .`.

### F034 · mineure · `dist/assets/index-B_TXm7Th.js.map`

- **Règle** : SEC-21
- **Problème** : `build.sourcemap: true` dans vite.config.js:11 génère une sourcemap de 4 Mo (dist/assets/index-B_TXm7Th.js.map). Elle est commitée et publiée par la CI, ce qui expose tout le code source et alourdit les livrables.
- **Autres emplacements** : `vite.config.js:11`
- **Correction** : Passer `build.sourcemap` à `false`, ou à `'hidden'` avec envoi des .map vers l'outil de suivi d'erreurs uniquement. Ne pas déployer les fichiers .map.

### F035 · mineure · `index.html:4`

- **Règle** : LEARNED-04
- **Problème** : La page charge des scripts tiers (googletagmanager, hotjar, facebook) sans Content-Security-Policy, donc rien ne limite l'impact d'un de ces scripts compromis ou d'une XSS.
- **Extrait** : `<meta charset="UTF-8" />`
- **Correction** : Ajouter une balise <meta http-equiv="Content-Security-Policy"> (ou un en-tête serveur) avec une liste blanche script-src limitée aux domaines réellement nécessaires.

### F036 · mineure · `index.html:8`

- **Règle** : SEC-18
- **Problème** : Les trois scripts tiers de index.html (lignes 8 à 10 : gtag, Hotjar, Facebook Pixel) sont chargés sans attribut `integrity` (SRI).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Supprimer les scripts non indispensables. Pour ceux qui restent, ajouter `integrity` et `crossorigin="anonymous"` quand la ressource est versionnée, ou les auto-héberger.

### F037 · mineure · `index.html:8`

- **Règle** : LEARNED-19
- **Problème** : Les scripts Google Tag Manager, Hotjar (session replay) et Facebook Pixel (lignes 8 à 10) sont chargés directement dans le <head> sans aucun mécanisme de consentement préalable, ce qui transmet les données des visiteurs aux tiers dès l'arrivée (RGPD/ePrivacy).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Correction** : Retirer ces trois balises <script> du <head> et les injecter dynamiquement depuis src/main.jsx uniquement après acceptation via un bandeau de consentement.

### F038 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Le dépôt n'a pas de lockfile, et le Dockerfile (ligne 5) comme le workflow de déploiement (ligne 21) lancent `npm install`. Les dépendances transitives ne sont donc pas figées, y compris dans le job qui détient les secrets.
- **Autres emplacements** : `.github/workflows/deploy.yml:21`, `Dockerfile:5`
- **Correction** : Commiter un package-lock.json et remplacer `npm install` par `npm ci` dans le Dockerfile et le workflow.

### F039 · mineure · `src/App.jsx:30`

- **Règle** : SEC-10
- **Problème** : L'onglet Administration est affiché d'après `utilisateur.role` lu dans localStorage (ligne 16), modifiable par le visiteur : ce contrôle n'est qu'un masquage d'interface et ne protège rien si l'API ne vérifie pas le rôle côté serveur (non visible dans ce fichier).
- **Extrait** : `utilisateur && utilisateur.role === "admin"`
- **Correction** : Considérer ce test comme purement cosmétique et exiger l'autorisation admin côté serveur sur chaque appel utilisé par le composant `Administration` (jeton vérifié, rôle issu du serveur).

### F040 · mineure · `src/components/Connexion.jsx:13`

- **Règle** : OTHER
- **Problème** : Le jeton d'authentification renvoyé par /auth/connexion est stocké dans localStorage par envoyer(), donc lisible par tout script exécuté sur la page en cas de XSS ailleurs dans l'application (aucun sink XSS n'est visible dans ce fichier).
- **Extrait** : `localStorage.setItem("jeton", data.jeton);`
- **Correction** : Faire poser le jeton par le serveur dans un cookie HttpOnly; Secure; SameSite=Lax au lieu de le stocker dans localStorage depuis envoyer().

### F041 · mineure · `src/config.js:1`

- **Règle** : SEC-15
- **Problème** : API_URL utilise HTTP en clair, donc les appels de l'application (dont ceux portant ADMIN_TOKEN) peuvent être interceptés ou modifiés sur le réseau.
- **Extrait** : `export const API_URL = "http://api.maison-assos.example/v1";`
- **Correction** : Remplacer API_URL par une URL en https:// et forcer HTTPS côté serveur d'API.

### F042 · mineure · `src/config.js:4`

- **Règle** : LEARNED-24
- **Problème** : Le JWT du compte de service admin n'a pas de claim `exp` (seulement sub, role, iat) : il reste valide indéfiniment. Comme il est publié dans le bundle et la sourcemap, la seule révocation possible est de changer le secret de signature côté API, ce qui invalide toutes les sessions.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***`
- **Correction** : Retirer le jeton du front, faire passer l'administration par une session utilisateur avec rôle vérifié côté serveur, faire tourner le secret de signature et émettre des jetons à durée courte.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `Dockerfile:1` (docker-image-not-pinned) : Retenu comme constat mineur SEC-17 (image non figée) plutôt que comme piste regex brute.
- `src/components/Administration.jsx:12` (SEC-04) : Faux positif : ce n'est pas du SQL, c'est une URL d'API côté client. L'id vient des données renvoyées par le serveur (i.id), pas d'une saisie de l'attaquant. L'autorisation de la suppression relève du serveur, pas de ce fichier.

</details>

## Green IT

### F043 · critique · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11
- **Problème** : Le useEffect sans tableau de dépendances s'exécute à chaque rendu, et le setEvenements déclenche un nouveau rendu : boucle infinie de requêtes GET /evenements.
- **Extrait** : `useEffect(() => {`
- **Correction** : Ajouter un tableau de dépendances vide `[]` au useEffect qui appelle api.get("/evenements") pour ne charger qu'une fois.

### F044 · majeure · `dist/`

- **Règle** : GREEN-17
- **Problème** : Le dossier de build `dist/` (17,6 Mo) est versionné parce que le .gitignore n'exclut que node_modules/ et .DS_Store. Les artefacts sont dupliqués, y compris le bundle et la sourcemap qui contiennent le JWT. Les .env et les clés ne sont pas exclus non plus.
- **Autres emplacements** : `.gitignore:1`
- **Correction** : Ajouter `dist/`, `.env*`, `*.pem` et `*.key` au .gitignore, puis `git rm -r --cached dist`. Le build doit être produit uniquement en CI.

### F045 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Les trois images du bandeau (bandeau-1/2/3.png) pèsent 3,3 à 4,0 Mo chacune en PNG. Elles sont présentes dans public/img/ et copiées dans dist/img/.
- **Autres emplacements** : `dist/img/bandeau-2.png`, `dist/img/bandeau-3.png`, `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`
- **Correction** : Convertir les images en WebP ou AVIF redimensionnées à la largeur affichée (moins de 200 Ko chacune), avec `srcset`. Supprimer la copie de dist/.

### F046 · majeure · `index.html:8`

- **Règle** : GREEN-09
- **Problème** : Trois trackers tiers (Google Tag Manager, enregistrement de session Hotjar, Facebook Pixel) sont chargés de façon synchrone dans le <head> de l'unique page (index.html:8-10, repris dans dist/index.html). Ils ajoutent des requêtes et du traitement continu sans rapport avec la fonction de l'agenda.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Retirer Hotjar et le pixel Facebook. S'il faut une mesure d'audience, utiliser un outil léger auto-hébergé, chargé en `defer` après consentement.

### F047 · majeure · `src/App.jsx:2`

- **Règle** : GREEN-05
- **Problème** : jQuery entier est embarqué dans le bundle uniquement pour l'animation de défilement dans `remonter()`.
- **Extrait** : `import $ from "jquery";`
- **Correction** : Supprimer jquery et utiliser `window.scrollTo({ top: 0, behavior: "smooth" })` dans `remonter()`.

### F048 · majeure · `src/App.jsx:3`

- **Règle** : GREEN-05
- **Problème** : moment, avec toutes ses locales (`moment/min/locales` dans main.jsx:6), est envoyé au navigateur pour un `moment.locale("fr")` (App.jsx:3) et un seul formatage de date (ListeEvenements.jsx:3/32).
- **Extrait** : `import moment from "moment";`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:3`, `src/main.jsx:6`
- **Correction** : Supprimer moment et formater avec `Intl.DateTimeFormat('fr-FR', …)` ou `toLocaleDateString`.

### F049 · majeure · `src/App.jsx:7`

- **Règle** : LEARNED-66
- **Problème** : Le composant Graphique (bibliothèque de graphiques) est importé statiquement alors qu'il n'est rendu que si `vue === "stats"`, ce qui alourdit le bundle initial.
- **Extrait** : `import Graphique from "./components/Graphique";`
- **Correction** : Le charger avec `const Graphique = React.lazy(() => import("./components/Graphique"))` et l'entourer d'un `<Suspense>`.

### F050 · majeure · `src/components/ListeEvenements.jsx:2`

- **Règle** : GREEN-05
- **Problème** : Lodash complet est importé dans le navigateur pour seulement orderBy, filter et xor, facilement remplaçables par sort, filter et une bascule native.
- **Extrait** : `import _ from "lodash";`
- **Correction** : Supprimer l'import lodash et utiliser Array.prototype.sort/filter et un toggle natif dans visibles et basculerFavori.

### F051 · majeure · `src/config.js:8`

- **Règle** : GREEN-12
- **Problème** : `RAFRAICHISSEMENT_MS = 5000` (config.js:8) fait recharger les statistiques par Graphique.jsx:16 toutes les 5 s via `setInterval`, y compris quand l'onglet est masqué.
- **Extrait** : `export const RAFRAICHISSEMENT_MS = 5000;`
- **Autres emplacements** : `src/components/Graphique.jsx:16`
- **Correction** : Passer à un rafraîchissement d'au moins 60 s ou manuel, et suspendre le polling quand `document.visibilityState === 'hidden'`.

### F052 · majeure · `src/main.jsx:3`

- **Règle** : GREEN-05
- **Problème** : La feuille complète de Bootstrap est envoyée au navigateur sur toutes les pages, ce qui est lourd pour l'usage qu'en fait l'application.
- **Extrait** : `import "bootstrap/dist/css/bootstrap.css";`
- **Correction** : Importer uniquement les partiels Sass nécessaires de Bootstrap ou purger le CSS inutilisé (PurgeCSS), ou remplacer par du CSS ciblé dans `app.css`.

### F053 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER
- **Problème** : `actions/setup-node` est utilisé sans `cache: npm` et l'étape lance `npm install`, donc toutes les dépendances sont retéléchargées à chaque exécution du workflow (push et pull request).
- **Extrait** : `- run: npm install`
- **Correction** : Ajouter `cache: npm` dans le `with:` de `actions/setup-node` et remplacer `npm install` par `npm ci`.

### F054 · mineure · `.github/workflows/deploy.yml:28`

- **Règle** : GREEN-11
- **Problème** : La boucle `for f in $(find dist -type f)` lance un `curl` par fichier, donc une connexion FTP par fichier, et renvoie tout `dist` à chaque déploiement même si rien n'a changé.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Remplacer la boucle par un transfert différentiel en une seule session, par exemple `lftp mirror --only-newer` ou `rsync`, pour n'envoyer que les fichiers modifiés.

### F055 · mineure · `dist/assets/fa-brands-400-DtZKBM2a.ttf`

- **Règle** : GREEN-08
- **Problème** : L'import de `@fortawesome/fontawesome-free/css/all.css` (main.jsx:5) embarque toutes les familles d'icônes et leurs polices TTF : brands 208 Ko, regular 68 Ko, solid 420 Ko dans dist/assets, alors que seules quelques icônes servent.
- **Autres emplacements** : `dist/assets/fa-regular-400-BMFokQJ2.ttf`, `dist/assets/fa-solid-900-DM0teJdg.ttf`, `src/main.jsx:5`
- **Correction** : N'importer que la feuille `solid` en WOFF2, ou passer à des SVG individuels (@fortawesome/react-fontawesome avec imports ciblés).

### F056 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : index.html:7 (et dist/index.html) charge depuis Google Fonts 9 graisses de Poppins, 4 de Merriweather et Caveat (environ 14 fichiers), alors que peu sont utilisées. L'IP de chaque visiteur est transmise à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&`
- **Correction** : Auto-héberger en WOFF2 uniquement les graisses utilisées (400 et 700 de Poppins), ou utiliser une pile de polices système.

### F057 · mineure · `src/api.js:13`

- **Règle** : OTHER
- **Problème** : L'intercepteur de réponse de `api` journalise chaque réponse complète (`reponse.data`) dans la console à chaque appel, ce qui coûte du CPU et de la mémoire pour rien en production.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer le `console.log` de l'intercepteur de réponse (ou le conditionner à `import.meta.env.DEV`).

### F058 · mineure · `src/components/Administration.jsx:8`

- **Règle** : GREEN-15
- **Problème** : Les inscriptions (Administration.jsx:8) et les événements (ListeEvenements.jsx:12) sont chargés et rendus en totalité, sans pagination ni limite. Le filtrage par catégorie se fait côté client.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:12`
- **Correction** : Ajouter une pagination côté API (`?page=&limite=`) et filtrer par catégorie côté serveur.

### F059 · mineure · `src/components/Graphique.jsx:7`

- **Règle** : LEARNED-21
- **Problème** : `registerables` enregistre tous les types de graphiques, échelles et plugins de chart.js alors que seul un histogramme `Bar` est affiché.
- **Extrait** : `Chart.register(...registerables);`
- **Correction** : Importer et enregistrer uniquement `BarElement`, `CategoryScale`, `LinearScale`, `Tooltip` et `Legend` pour permettre le tree-shaking.

### F060 · mineure · `src/components/ListeEvenements.jsx:15`

- **Règle** : GREEN-14
- **Problème** : Le filtrage et le tri de toute la liste sont recalculés à chaque rendu, et donc à chaque boucle de requêtes.
- **Extrait** : `const visibles = _.orderBy(`
- **Correction** : Mémoïser `visibles` avec useMemo sur [evenements, categorie].

### F061 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03
- **Problème** : Les affiches de la liste n'ont ni loading="lazy" ni width/height, alors que la plupart sont hors écran.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter loading="lazy", width et height à l'<img> de evenement.affiche.

### F062 · mineure · `src/main.jsx:4`

- **Règle** : LEARNED-21
- **Problème** : L'import global par effet de bord de `bootstrap` embarque tout le JS de la bibliothèque (et son Popper) alors qu'aucun symbole n'en est utilisé dans ce point d'entrée.
- **Extrait** : `import "bootstrap";`
- **Correction** : Supprimer `import "bootstrap"` ou importer uniquement les plugins nécessaires (ex. `import Collapse from "bootstrap/js/dist/collapse"`).

### F063 · mineure · `vite.config.js:12`

- **Règle** : OTHER
- **Problème** : Relever `chunkSizeWarningLimit` à 5000 Ko masque l'avertissement de Vite sur les gros bundles, ce qui laisse passer un bundle JS d'environ 1 Mo sans correction.
- **Extrait** : `chunkSizeWarningLimit: 5000,`
- **Correction** : Retirer `chunkSizeWarningLimit` (ou revenir à la valeur par défaut de 500) et découper le bundle avec `build.rollupOptions.output.manualChunks` ou des `import()` dynamiques.

<details><summary>14 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:12` (GREEN-05) : Impossible de compter les imports réels de @fortawesome/fontawesome-free depuis package.json seul : aucun usage inutile n'est démontré.
- `package.json:13` (GREEN-05) : axios n'est pas une dépendance obèse en soi, et son usage réel (src/api.js) n'est pas visible dans ce fichier.
- `package.json:14` (GREEN-05) : L'usage de bootstrap (balisage, classes) n'est pas vérifiable dans package.json : pas de preuve d'un usage trivial.
- `package.json:16` (GREEN-05) : Le nombre d'imports de jquery n'est pas observable ici ; le déclarer ne prouve pas un gaspillage, et GREEN-06 exigerait de lire le code source.
- `package.json:17` (GREEN-05) : Les appels réels à lodash ne sont pas visibles dans ce fichier ; ce serait une supposition.
- `package.json:18` (GREEN-05) : L'usage réel de moment n'est pas visible dans package.json ; pas de constat sans comptage d'imports.
- `package.json:24` (GREEN-07) : @vitejs/plugin-react et vite sont correctement placés dans devDependencies.
- `src/App.jsx:3` (full-lib-import) : Retenu comme constat GREEN-05 (moment importé pour un usage trivial), pas un faux positif.
- `src/App.jsx:26` (img-no-lazy) : Le logo SVG est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading nécessaire, et le SVG est léger.
- `src/components/Bandeau.jsx:13` (GREEN-12) : Le setInterval de 3 s ne fait que changer l'état local du carrousel (aucun fetch), ce n'est pas du polling réseau ; le nettoyage clearInterval est présent.
- `src/components/Bandeau.jsx:4` (GREEN-02) : Le format PNG et le poids des images relèvent du scanner de poids de fichiers, à ne pas dupliquer ici.
- `src/components/ListeEvenements.jsx:2` (full-lib-import) : Signalé comme constat GREEN-05 (vrai problème), pas écarté.
- `src/components/ListeEvenements.jsx:3` (full-lib-import) : Signalé comme constat GREEN-05 (vrai problème), pas écarté.
- `src/components/ListeEvenements.jsx:29` (img-no-lazy) : Retenu comme GREEN-03 (mineure) : les cartes sont dans une liste longue, hors écran.

</details>

## Méthode

- Inventaire : 40 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 45 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 22 pistes soumises aux appels LLM, qui les confirment ou les écartent (22 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 23 regroupements par cause racine, 2 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 2.80 $, durée : 197 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 5 faux positifs retirés, 0 constats changés d'axe, 12 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>5 constats retirés par la relecture</summary>

- `src/components/ListeEvenements.jsx:32` (LEARNED-41) `moment` est appelé sans locale explicite dans ce fichier, donc le jour et le mois s'affichent en anglais au milieu d'une phrase française (WCAG 3.1.2). — **raison** : App.jsx:12 appelle `moment.locale("fr")`, qui fixe la locale globale de l'instance moment partagée, et main.jsx:6 importe "moment/min/locales". Les dates de ListeEvenements s'affichent donc bien en français.
- `src/App.jsx:28` (LEARNED-62) Le changement de vue via setVue démonte par rendu conditionnel le contenu de <main> (ex. le bouton Administration disparaît ou le contenu est remplacé) sans replacer le focus avec une ref.focus(). — **raison** : Cliquer sur un onglet ne fait que changer le contenu de <main> : l'onglet activé reste dans le DOM et ne disparaît pas. Aucun focus n'est perdu, et le seul cas où l'onglet Administration disparaît (déconnexion) est déjà traité par F013.
- `src/components/Bandeau.jsx:22` (LEARNED-01) Le texte du bandeau change automatiquement avec `courant` sans `aria-live` ni `role`, donc le changement n'est pas annoncé. — **raison** : Le texte d'un carrousel à rotation automatique n'est pas un message d'état au sens de WCAG 4.1.3. L'ajout d'aria-live est même déconseillé ici, car il ferait annoncer le texte toutes les 3 s. Le vrai problème, l'absence de pause, est déjà couvert par F009.
- `src/api.js:13` (LEARNED-13) L'intercepteur de réponse journalise le corps complet de chaque réponse API, y compris la réponse de connexion (jeton) et les données de l'administration (données d'autres utilisateurs), dans la console du navigateur. — **raison** : L'intercepteur de journalisation est posé uniquement sur l'instance `api` (src/api.js:12), pas sur `adminApi` (instance axios distincte créée ligne 17) : les données d'administration ne sont donc jamais journalisées. Ce qui est journalisé (réponse de connexion de l'utilisateur lui-même, événements et stats publics) reste dans la console de l'utilisateur concerné, et aucun service de collecte ne la reçoit. Selon LEARNED-73, ce n'est pas un constat de sécurité.
- `src/components/Bandeau.jsx:20` (GREEN-03) Les trois images du carrousel sont toutes chargées dès l'affichage, y compris celles masquées par la classe "cachee", faute de `loading="lazy"` et de `width`/`height`. — **raison** : Le Bandeau est un carrousel en haut de page (height 360px, juste sous l'en-tête) qui change d'image toutes les 3 s. Les images masquées le sont par opacity 0 et s'affichent quelques secondes plus tard, donc loading="lazy" au-dessus de la ligne de flottaison ne s'applique pas. Le vrai problème est le poids des PNG (3 à 4 Mo), déjà couvert par F065 à F067.

</details>
