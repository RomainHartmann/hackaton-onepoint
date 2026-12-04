# Rapport d'audit : `audit-04-spa-react`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 3 | 12 | 8 | 23 |
| Sécurité | 5 | 9 | 14 | 28 |
| Green IT | 0 | 22 | 17 | 39 |
| **Total** | 8 | 43 | 39 | **90** |

### À corriger en priorité

- **F001** Accessibilité · `src/App.jsx:28` : Les onglets de navigation (Agenda, Statistiques, Administration) sont des <div> cliquables sans role, sans tabIndex et sans gestion clavier, donc inaccessibles au clavier et aux lecteurs d'écran.
- **F002** Accessibilité · `src/components/FiltreCategorie.jsx:14` : Le bouton d'ouverture du filtre est un <div> cliquable sans role, sans tabIndex et sans gestion clavier, donc inaccessible au clavier et aux lecteurs d'écran.
- **F003** Accessibilité · `src/components/FiltreCategorie.jsx:19` : Les options de filtre (ligne 19 et ligne 21 dans le map sur CATEGORIES) sont des <div> cliquables sans role, sans focus clavier ni gestion des touches, donc impossibles à choisir sans souris.
- **F024** Sécurité · `.github/workflows/deploy.yml:4` : Le déclencheur `pull_request_target` s'exécute avec accès aux secrets et le job checkout le SHA de la PR (`github.event.pull_request.head.sha`) puis lance `npm install`/`npm run build` : une PR externe peut exécuter du code arbitraire et voler `FTP_USER`/`FTP_PASSWORD` ou déployer du contenu malveillant.
- **F025** Sécurité · `dist/assets/index-B_TXm7Th.js:234` : Le jeton d'administration (JWT du compte de service) est présent en clair dans le bundle de production commité (et dans sa source map). Il est donc déjà publié : il doit être révoqué, pas seulement retiré du source.
- **F026** Sécurité · `src/api.js:19` : Le jeton d'administration ADMIN_TOKEN est importé depuis la config et injecté dans les en-têtes de adminApi, donc embarqué dans le bundle JS client et accessible à tout visiteur.
- **F027** Sécurité · `src/components/ListeEvenements.jsx:34` : Le champ `evenement.description` issu de l'API est injecté tel quel en HTML dans le composant ListeEvenements, ce qui permet une XSS stockée si une description contient du script.
- **F028** Sécurité · `src/config.js:4` : JWT en dur dans le code.

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07
- **Problème** : Les onglets de navigation (Agenda, Statistiques, Administration) sont des <div> cliquables sans role, sans tabIndex et sans gestion clavier, donc inaccessibles au clavier et aux lecteurs d'écran.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Correction** : Remplacer ces <div> par des <button type="button"> (avec aria-current ou aria-pressed pour l'onglet actif) dans le <nav>.

### F002 · critique · `src/components/FiltreCategorie.jsx:14`

- **Règle** : A11Y-07
- **Problème** : Le bouton d'ouverture du filtre est un <div> cliquable sans role, sans tabIndex et sans gestion clavier, donc inaccessible au clavier et aux lecteurs d'écran.
- **Extrait** : `<div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>`
- **Correction** : Remplacer ce <div> par un <button type="button"> avec aria-expanded={ouvert} et aria-controls pointant vers l'id de la liste.

### F003 · critique · `src/components/FiltreCategorie.jsx:19`

- **Règle** : A11Y-07
- **Problème** : Les options de filtre (ligne 19 et ligne 21 dans le map sur CATEGORIES) sont des <div> cliquables sans role, sans focus clavier ni gestion des touches, donc impossibles à choisir sans souris.
- **Extrait** : `<div className="filtre-option" onClick={() => choisir(null)}>Toutes les catégories</div>`
- **Correction** : Rendre chaque option avec un <button type="button"> (ou <li role="option" tabIndex={0}> avec onKeyDown Entrée/Espace) appelant choisir(c).

### F004 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F005 · majeure · `src/App.jsx:26`

- **Règle** : A11Y-01
- **Problème** : L'image du logo n'a pas d'attribut alt.
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Correction** : Ajouter alt="Maison des associations" (ou alt="" si purement décorative).

### F006 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : OTHER
- **Problème** : Le carrousel défile automatiquement toutes les 3 s sans aucun bouton pause/arrêt (WCAG 2.2.2), le texte change trop vite pour être lu par certains utilisateurs.
- **Extrait** : `setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000)`
- **Correction** : Ajouter un bouton pause/lecture, arrêter le défilement au survol/focus et respecter prefers-reduced-motion.

### F007 · majeure · `src/components/Bandeau.jsx:20`

- **Règle** : A11Y-01
- **Problème** : Les `<img>` du carrousel générées dans `IMAGES.map` n'ont aucun attribut `alt`, alors que `image.texte` contient déjà le texte de chaque bandeau.
- **Extrait** : `<img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />`
- **Correction** : Ajouter `alt={image.texte}` (ou `alt=""` si le `<p className="bandeau-texte">` suffit) sur l'`<img>` dans `IMAGES.map`.

### F008 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10
- **Problème** : Le bouton de BoutonIcone ne contient qu'une icône Font Awesome `<i>` sans texte ni `aria-label`, donc il n'a aucun nom accessible pour les lecteurs d'écran.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Correction** : Ajouter une prop `label` à BoutonIcone, la passer en `aria-label={label}` sur le `<button>` et ajouter `aria-hidden="true"` sur l'`<i>`.

### F009 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03
- **Problème** : Les champs e-mail et mot de passe n'ont que `placeholder` comme libellé, sans `<label>`, `aria-label` ni `aria-labelledby`, donc pas de nom accessible fiable (le placeholder disparaît à la saisie).
- **Extrait** : `placeholder="E-mail"`
- **Correction** : Ajouter un `<label htmlFor>` (ou `aria-label`) lié à chaque `<input>` avec un `id`, par exemple pour les champs e-mail et mot de passe du formulaire de `Connexion`.

### F010 · majeure · `src/components/Graphique.jsx:26`

- **Règle** : A11Y-12
- **Problème** : Les barres de `backgroundColor` sont des bleus très pâles dont le contraste avec le fond blanc est très inférieur à 3:1, ce qui les rend quasi invisibles pour les personnes malvoyantes.
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : Utiliser des couleurs plus foncées (par ex. `#1f5fa8`) ou ajouter un `borderColor`/`borderWidth` pour atteindre un contraste d'au moins 3:1 avec le fond.

### F011 · majeure · `src/components/ListeEvenements.jsx:29`

- **Règle** : A11Y-01
- **Problème** : L'image d'affiche dans ListeEvenements n'a pas d'attribut alt, donc les lecteurs d'écran annoncent le nom du fichier.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter alt={`Affiche de ${evenement.titre}`} (ou alt="" si l'affiche est purement décorative) sur l'<img>.

### F012 · majeure · `src/components/ListeEvenements.jsx:35`

- **Règle** : A11Y-10
- **Problème** : Le bouton favori est rendu avec une icône seule (prop icone) et sans libellé accessible ni état aria-pressed, donc il est muet pour les lecteurs d'écran.
- **Extrait** : `<BoutonIcone`
- **Correction** : Passer un aria-label explicite (ex. `Ajouter ${evenement.titre} aux favoris`) et aria-pressed={favoris.includes(evenement.id)} à BoutonIcone, qui doit les transmettre au <button>.

### F013 · majeure · `src/styles/app.css:15`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `*:focus` supprime l'outline et le box-shadow de tous les éléments avec `!important`, sans style de focus de remplacement, ce qui rend le focus clavier invisible.
- **Extrait** : `outline: none !important;`
- **Correction** : Supprimer cette règle ou la remplacer par un style `:focus-visible` visible (ex. `outline: 3px solid var(--jaune); outline-offset: 2px;`).

### F014 · majeure · `src/styles/app.css:90`

- **Règle** : A11Y-12
- **Problème** : Les classes `.date` et `.lieu` utilisent #9aa5b1 sur le fond blanc de `.carte-evenement`, soit un contraste d'environ 2,5:1, inférieur à 4,5:1.
- **Extrait** : `color: #9aa5b1;`
- **Correction** : Assombrir la couleur (ex. #5f6b7a ou plus foncé) pour atteindre au moins 4,5:1 sur blanc.

### F015 · majeure · `src/styles/app.css:130`

- **Règle** : LEARNED-08
- **Problème** : Le texte de `.pied` (#b0b8c1) sur le fond #f4f6f8 offre un contraste d'environ 1,9:1, très inférieur à 4,5:1.
- **Extrait** : `color: #b0b8c1;`
- **Correction** : Utiliser une couleur de texte foncée (ex. #4a5561) sur le fond de `.pied`.

### F016 · mineure · `src/components/Administration.jsx:36`

- **Règle** : OTHER
- **Problème** : Chaque ligne affiche un bouton au nom accessible identique « Supprimer », donc un lecteur d'écran ne peut pas savoir quelle inscription (i.nom) sera supprimée.
- **Extrait** : `<button type="button" className="btn btn-sm btn-danger" onClick={() => supprimer(i.id)}>`
- **Correction** : Ajouter `aria-label={`Supprimer l'inscription de ${i.nom}`}` sur le bouton dans le `map` des inscrits.

### F017 · mineure · `src/components/Bandeau.jsx:22`

- **Règle** : LEARNED-01
- **Problème** : Le texte du paragraphe `bandeau-texte` change toutes les 3 secondes via `setCourant` sans `aria-live` ni `role`, donc le changement n'est pas annoncé (et aucun contrôle de pause n'est prévu pour ce défilement automatique).
- **Extrait** : `<p className="bandeau-texte">{IMAGES[courant].texte}</p>`
- **Correction** : Ajouter `role="status"` (ou `aria-live="polite"`) sur le `<p className="bandeau-texte">` et prévoir un bouton pause pour l'intervalle de `useEffect`.

### F018 · mineure · `src/components/Connexion.jsx:42`

- **Règle** : LEARNED-01
- **Problème** : L'état d'erreur (`erreur`) n'est signalé que par une classe CSS (couleur) : aucun message texte, `aria-invalid` ni `role="alert"` n'est rendu, donc l'échec de connexion n'est ni annoncé ni perceptible sans la couleur.
- **Extrait** : `className={erreur ? "champ invalide" : "champ"}`
- **Correction** : Afficher un message `<p role="alert">` quand `erreur` est vrai et ajouter `aria-invalid={erreur}` sur les deux champs.

### F019 · mineure · `src/components/FiltreCategorie.jsx:15`

- **Règle** : A11Y-10
- **Problème** : L'icône chevron Font Awesome est décorative mais n'est pas masquée aux technologies d'assistance.
- **Extrait** : `<i className="fa-solid fa-chevron-down"></i>`
- **Correction** : Ajouter aria-hidden="true" sur l'<i> du chevron dans le bouton du filtre.

### F020 · mineure · `src/components/Graphique.jsx:41`

- **Règle** : LEARNED-03
- **Problème** : Le graphique `<Bar>` est rendu dans un `<canvas>` sans nom accessible ni alternative textuelle (tableau ou résumé des participants par catégorie), donc son contenu est invisible aux lecteurs d'écran.
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : Passer `aria-label` et `role="img"` à `<Bar>` et ajouter à côté un tableau ou une liste visuellement masquée construite à partir de `stats` (catégorie, participants).

### F021 · mineure · `src/components/ListeEvenements.jsx:31`

- **Règle** : A11Y-06
- **Problème** : Le titre de chaque carte est un <h3> alors que le composant ne rend aucun h1/h2 au-dessus, ce qui provoque un saut de niveau de titre.
- **Extrait** : `<h3>{evenement.titre}</h3>`
- **Correction** : Utiliser un <h2> pour evenement.titre (ou garantir un h2 parent dans la page).

### F022 · mineure · `src/styles/app.css:115`

- **Règle** : OTHER
- **Problème** : `.bouton-icone` pulse indéfiniment sans respecter `prefers-reduced-motion`, ce qui gêne les utilisateurs sensibles au mouvement.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Envelopper l'animation dans `@media (prefers-reduced-motion: no-preference)` ou la désactiver avec `@media (prefers-reduced-motion: reduce) { .bouton-icone { animation: none; } }`.

### F023 · mineure · `src/styles/app.css:124`

- **Règle** : A11Y-13
- **Problème** : L'état `.champ.invalide` n'est signalé que par un changement de couleur de bordure, sans icône ni texte dans ce style.
- **Extrait** : `border-color: #e63946;`
- **Correction** : Ajouter un indicateur non coloré (message d'erreur lié via aria-describedby, icône ou bordure plus épaisse/différente) pour `.champ.invalide`.


## Sécurité

### F024 · critique · `.github/workflows/deploy.yml:4`

- **Règle** : LEARNED-18
- **Problème** : Le déclencheur `pull_request_target` s'exécute avec accès aux secrets et le job checkout le SHA de la PR (`github.event.pull_request.head.sha`) puis lance `npm install`/`npm run build` : une PR externe peut exécuter du code arbitraire et voler `FTP_USER`/`FTP_PASSWORD` ou déployer du contenu malveillant.
- **Extrait** : `pull_request_target:`
- **Correction** : Supprimer `pull_request_target` (utiliser `pull_request` sans secrets pour le build) et ne déployer que sur `push` vers main, sans checkout du code de la PR.

### F025 · critique · `dist/assets/index-B_TXm7Th.js:234`

- **Règle** : LEARNED-17
- **Problème** : Le jeton d'administration (JWT du compte de service) est présent en clair dans le bundle de production commité (et dans sa source map). Il est donc déjà publié : il doit être révoqué, pas seulement retiré du source.
- **Extrait** : `eyJhbGciOiJIUzI1NiIs`
- **Correction** : Révoquer et régénérer le jeton côté API, purger dist/ de l'historique git, ne plus jamais placer de secret dans le code client (passer par un backend authentifié).

### F026 · critique · `src/api.js:19`

- **Règle** : SEC-01
- **Problème** : Le jeton d'administration ADMIN_TOKEN est importé depuis la config et injecté dans les en-têtes de adminApi, donc embarqué dans le bundle JS client et accessible à tout visiteur.
- **Extrait** : `headers: { Authorization: "Bearer " + ADMIN_TOKEN },`
- **Correction** : Supprimer ADMIN_TOKEN du code front et authentifier l'administrateur par une session/jeton obtenu à la connexion (comme `jeton` dans l'intercepteur), avec contrôle d'autorisation côté serveur, puis révoquer le jeton exposé.

### F027 · critique · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06
- **Problème** : Le champ `evenement.description` issu de l'API est injecté tel quel en HTML dans le composant ListeEvenements, ce qui permet une XSS stockée si une description contient du script.
- **Extrait** : `dangerouslySetInnerHTML={{ __html: evenement.description }}`
- **Correction** : Afficher `evenement.description` comme texte React, ou l'assainir avec DOMPurify avant de le passer à `dangerouslySetInnerHTML`.

### F028 · critique · `src/config.js:4`

- **Règle** : SEC-01
- **Problème** : JWT en dur dans le code.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F029 · majeure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18
- **Problème** : Le workflow ne définit aucun bloc `permissions:` restrictif, donc le `GITHUB_TOKEN` hérite des droits par défaut du dépôt pour le job `build-deploy`.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter `permissions: contents: read` au niveau du workflow ou du job `build-deploy`.

### F030 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15
- **Problème** : Le déploiement utilise FTP en clair via `curl`, donc identifiants et fichiers déployés transitent non chiffrés et peuvent être interceptés ou modifiés.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user`
- **Correction** : Utiliser `ftps://` avec `--ssl-reqd` (ou SFTP/`scp`) pour l'envoi des fichiers.

### F031 · majeure · `index.html:8`

- **Règle** : LEARNED-19
- **Problème** : Les scripts Google Tag Manager, Hotjar (session replay) et Facebook Pixel (lignes 8 à 10) sont chargés directement dans le <head> sans aucun mécanisme de consentement préalable (RGPD/ePrivacy).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Correction** : Retirer ces trois balises du <head> et les injecter dynamiquement uniquement après acceptation via un bandeau de consentement (CMP).

### F032 · majeure · `package.json:13`

- **Règle** : SEC-16
- **Problème** : axios 0.21.1 est figé sur une version ancienne affectée par des vulnérabilités connues (SSRF/fuite de credentials via redirections, ReDoS).
- **Extrait** : `"axios": "0.21.1"`
- **Correction** : Mettre à jour axios vers une version 1.x à jour (par ex. `npm install axios@latest`) et vérifier avec `npm audit`.

### F033 · majeure · `package.json:17`

- **Règle** : SEC-16
- **Problème** : lodash 4.17.20 est affecté par des vulnérabilités connues (injection de commande via `template`, ReDoS) corrigées dans 4.17.21.
- **Extrait** : `"lodash": "4.17.20"`
- **Correction** : Passer lodash à 4.17.21 ou plus récent.

### F034 · majeure · `src/api.js:13`

- **Règle** : LEARNED-13
- **Problème** : L'intercepteur de réponse journalise reponse.data pour toutes les requêtes, ce qui peut exposer dans la console des jetons de connexion ou des données personnelles.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer ce console.log ou le limiter à l'URL et au statut en mode développement uniquement.

### F035 · majeure · `src/components/Connexion.jsx:13`

- **Règle** : SEC-13
- **Problème** : Dans envoyer(), le jeton d'authentification est stocké dans localStorage, lisible par n'importe quel script JS, donc volable par la moindre XSS (contrairement à un cookie HttpOnly).
- **Extrait** : `localStorage.setItem("jeton", data.jeton);`
- **Correction** : Faire poser le jeton par l'API dans un cookie HttpOnly, Secure et SameSite, et ne plus appeler localStorage.setItem pour le jeton.

### F036 · majeure · `src/config.js:1`

- **Règle** : SEC-15
- **Problème** : `API_URL` utilise HTTP en clair, ce qui expose les requêtes et le jeton admin à l'interception et à la modification en transit.
- **Extrait** : `export const API_URL = "http://api.maison-assos.example/v1";`
- **Correction** : Passer `API_URL` en `https://` et activer TLS sur l'API.

### F037 · majeure · `vite.config.js:11`

- **Règle** : OTHER
- **Problème** : L'option build.sourcemap à true génère des source maps (dist/assets/index-B_TXm7Th.js.map) qui exposent en production le code source complet de l'application, y compris la logique d'administration.
- **Extrait** : `sourcemap: true,`
- **Correction** : Passer build.sourcemap à false (ou « hidden ») pour le build de production et ne pas publier les fichiers .map.

### F038 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : SEC-17
- **Problème** : Les actions `actions/checkout@v3` et `actions/setup-node@v3` sont référencées par tag mutable et en versions anciennes, et `npm install` (ligne 21) ignore le lockfile, rendant le build non reproductible.
- **Extrait** : `- uses: actions/checkout@v3`
- **Correction** : Épingler les actions sur un SHA de commit récent et remplacer `npm install` par `npm ci`.

### F039 · mineure · `.gitignore:1`

- **Règle** : LEARNED-15
- **Problème** : Le .gitignore n'exclut que node_modules et .DS_Store : ni `.env*`, ni les clés (*.pem, *.key), ni le dossier de build `dist/` (qui est d'ailleurs commité avec le secret et la source map).
- **Extrait** : `node_modules/`
- **Correction** : Ajouter `dist/`, `.env*` (sauf `.env.example`), `*.pem`, `*.key`, `*.map` au .gitignore et créer un .dockerignore équivalent.

### F040 · mineure · `Dockerfile:1`

- **Règle** : SEC-19
- **Problème** : L'image de base `node:latest` n'est pas figée, ce qui rend le build non reproductible et peut embarquer une version vulnérable ou incompatible.
- **Extrait** : `FROM node:latest`
- **Correction** : Épingler une version précise et légère, par exemple `FROM node:22-alpine` (idéalement avec son digest).

### F041 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15
- **Problème** : `COPY . .` copie tout le contexte (dont `.env`, `.git`, clés éventuelles) dans l'image, et aucun `.dockerignore` n'apparaît dans l'arborescence du dépôt.
- **Extrait** : `COPY . .`
- **Correction** : Créer un `.dockerignore` excluant `.env*`, `*.pem`, `*.key`, `.git` et `node_modules`, ou copier uniquement les fichiers nécessaires.

### F042 · mineure · `Dockerfile:8`

- **Règle** : SEC-19
- **Problème** : Le conteneur exécute le serveur de développement Vite en `root` (aucune instruction `USER`) et l'expose sur toutes les interfaces avec `--host 0.0.0.0`.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Correction** : Ajouter `USER node` avant le `CMD`, et servir le build `dist` via nginx ou `vite preview` plutôt que le serveur de dev.

### F043 · mineure · `dist/assets/index-B_TXm7Th.js.map`

- **Règle** : SEC-21
- **Problème** : Sourcemap publiée (4.0 Mo) : expose le code source et alourdit le dépôt.
- **Correction** : Ne pas générer/servir les sourcemaps en production.

### F044 · mineure · `index.html:8`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F045 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://static.hotjar.example/c/hotjar-3812044.js?sv=6">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F046 · mineure · `index.html:9`

- **Règle** : LEARNED-04
- **Problème** : La page charge plusieurs scripts tiers (GTM, Hotjar, Facebook) sans Content-Security-Policy, donc rien ne limite l'impact d'un de ces scripts compromis ou d'une XSS.
- **Extrait** : `<script src="https://static.hotjar.example/c/hotjar-3812044.js?sv=6"></script>`
- **Correction** : Ajouter une balise <meta http-equiv="Content-Security-Policy"> (ou un en-tête serveur) avec une liste blanche script-src limitée aux domaines nécessaires.

### F047 · mineure · `index.html:10`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://connect.facebook.net/fr_FR/fbevents.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F048 · mineure · `package.json:11`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json) n'est commité : `npm install` en CI et dans le Dockerfile résout les versions au moment du build, ce qui empêche les builds reproductibles et facilite une attaque de la chaîne d'approvisionnement.
- **Extrait** : `"dependencies": {`
- **Correction** : Commiter package-lock.json et utiliser `npm ci` en CI et dans le Dockerfile.

### F049 · mineure · `package.json:18`

- **Règle** : SEC-16
- **Problème** : moment 2.29.1 est affecté par des ReDoS et un path traversal corrigés dans 2.29.4, et la bibliothèque est en mode maintenance.
- **Extrait** : `"moment": "2.29.1"`
- **Correction** : Mettre à jour moment vers 2.30.x ou migrer vers date-fns/dayjs.

### F050 · mineure · `src/App.jsx:16`

- **Règle** : SEC-10
- **Problème** : Le rôle `utilisateur.role` qui affiche l'onglet et le composant `Administration` est lu depuis `localStorage`, modifiable par n'importe quel visiteur, donc ce contrôle d'accès côté client ne protège rien sans vérification serveur.
- **Extrait** : `const [utilisateur, setUtilisateur] = useState(JSON.parse(localStorage.getItem("utilisateur") || "null"));`
- **Correction** : Ne pas se fier au rôle stocké dans `localStorage` : faire vérifier le rôle admin par l'API sur chaque appel d'administration et récupérer le rôle depuis une session serveur validée.

### F051 · mineure · `vite.config.js:7`

- **Règle** : OTHER
- **Problème** : server.host à true fait écouter le serveur de développement Vite sur toutes les interfaces réseau, l'exposant à tout le réseau local avec ses sources.
- **Extrait** : `host: true,`
- **Correction** : Retirer host: true (ou utiliser 'localhost') sauf besoin explicite, par exemple dans un conteneur Docker.


## Green IT

### F052 · majeure · `Dockerfile:4`

- **Règle** : GREEN-17
- **Problème** : Le `COPY . .` sans fichier `.dockerignore` visible embarque dans l'image `dist/` (dont ~12 Mo de PNG et une source map de 4 Mo), `public/` et `.git`, ce qui alourdit inutilement l'image et son transfert.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un `.dockerignore` excluant `dist`, `.git`, `node_modules` et `*.map`, ou utiliser un build multi-étapes qui ne copie que le nécessaire.

### F053 · majeure · `Dockerfile:8`

- **Règle** : OTHER
- **Problème** : L'image lance le serveur de développement Vite (`npm run dev`) au lieu de servir le build statique, ce qui consomme plus de CPU/mémoire (HMR, watchers, transformations à la volée) et sert du JS non minifié.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Correction** : Utiliser un build multi-étapes : `RUN npm run build` dans une étape node, puis servir `dist/` avec une image légère (`nginx:alpine`) avec compression et `Cache-Control` activés.

### F054 · majeure · `dist/`

- **Règle** : GREEN-17
- **Problème** : Dossier de build `dist/` commité (17.6 Mo) : artefacts générés versionnés et dupliqués.
- **Correction** : Ajouter `dist/` au .gitignore, le générer en CI.

### F055 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Image de 3.3 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F056 · majeure · `dist/img/bandeau-2.png`

- **Règle** : GREEN-01
- **Problème** : Image de 4.0 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F057 · majeure · `dist/img/bandeau-3.png`

- **Règle** : GREEN-01
- **Problème** : Image de 4.0 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F058 · majeure · `index.html:8`

- **Règle** : GREEN-09
- **Problème** : Trois scripts tiers de tracking (Google Tag Manager, Hotjar, Facebook Pixel) sont chargés de manière bloquante depuis trois domaines différents, ce qui ajoute des requêtes, du poids et du JS exécuté inutilement.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Correction** : Supprimer les scripts gtag, hotjar et fbevents (lignes 8-10) ou n'en conserver qu'un seul, chargé en `async`/`defer` et uniquement après consentement.

### F059 · majeure · `package.json:16`

- **Règle** : GREEN-05
- **Problème** : jQuery est embarqué alors que Bootstrap 5.3.2 n'en a plus besoin et que l'application React (src/ ne fait que quelques Ko) manipule le DOM via React, donc très peu voire aucun usage réel.
- **Extrait** : `"jquery": "3.6.0"`
- **Correction** : Vérifier les imports de 'jquery' dans src/ et retirer la dépendance (remplacer les rares usages par du JS natif ou des composants React).

### F060 · majeure · `package.json:18`

- **Règle** : GREEN-05
- **Problème** : moment embarque toutes ses locales et alourdit le bundle pour un usage de formatage de dates probablement limité dans src/ (ListeEvenements, Graphique).
- **Extrait** : `"moment": "2.29.1"`
- **Correction** : Remplacer moment par Intl.DateTimeFormat / Date natifs (ou date-fns/dayjs) et retirer la dépendance.

### F061 · majeure · `public/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Image de 3.3 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F062 · majeure · `public/img/bandeau-2.png`

- **Règle** : GREEN-01
- **Problème** : Image de 4.0 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F063 · majeure · `public/img/bandeau-3.png`

- **Règle** : GREEN-01
- **Problème** : Image de 4.0 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F064 · majeure · `src/App.jsx:2`

- **Règle** : GREEN-05
- **Problème** : jQuery entier est embarqué dans le bundle pour un seul usage (`$("html, body").animate` dans `remonter`), alors que React est déjà présent.
- **Extrait** : `import $ from "jquery";`
- **Correction** : Supprimer l'import de jquery et remplacer `remonter` par `window.scrollTo({ top: 0, behavior: "smooth" })`.

### F065 · majeure · `src/App.jsx:3`

- **Règle** : GREEN-05
- **Problème** : moment (avec ses locales) est importé uniquement pour `moment.locale("fr")` et n'est pas utilisé ailleurs dans ce fichier, ce qui alourdit le bundle.
- **Extrait** : `import moment from "moment";`
- **Correction** : Retirer l'import et l'appel `moment.locale("fr")` d'App.jsx, puis utiliser `Intl.DateTimeFormat("fr")` ou date-fns/dayjs là où des dates sont formatées.

### F066 · majeure · `src/components/Administration.jsx:8`

- **Règle** : GREEN-15
- **Problème** : Le composant Administration charge toutes les inscriptions en un seul appel `/inscriptions` et les affiche toutes dans le tableau, sans pagination ni limite, ce qui alourdit le transfert, la mémoire et le DOM quand la liste grossit.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Correction** : Paginer l'appel (par exemple `/inscriptions?page=…&limit=…`) et n'afficher que la page courante dans `inscrits.map`, avec des contrôles de pagination.

### F067 · majeure · `src/components/Bandeau.jsx:20`

- **Règle** : GREEN-03
- **Problème** : Les trois images du bandeau sont toutes rendues dans `IMAGES.map` sans `width`/`height` ni `loading="lazy"`, donc les images masquées (classe `cachee`) sont téléchargées immédiatement.
- **Extrait** : `<img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />`
- **Correction** : Ajouter `width`/`height` et `loading={i === 0 ? "eager" : "lazy"}` sur l'`<img>` du `map` pour ne charger que l'image visible au départ.

### F068 · majeure · `src/components/Graphique.jsx:16`

- **Règle** : GREEN-12
- **Problème** : Le composant Graphique relance en boucle l'appel `/stats/frequentation` via `setInterval` (polling) alors que des statistiques de fréquentation par période changent rarement et ne nécessitent pas de rafraîchissement périodique.
- **Extrait** : `const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);`
- **Correction** : Supprimer le polling de `charger` (ou allonger fortement RAFRAICHISSEMENT_MS, ou passer à un rafraîchissement sur évènement/SSE) et ne recharger que lors du changement de `periode`.

### F069 · majeure · `src/components/ListeEvenements.jsx:2`

- **Règle** : GREEN-05
- **Problème** : Tout lodash est importé pour seulement trois usages (orderBy, filter, xor) facilement remplaçables par `Array.prototype.filter`, `sort` et un toggle natif.
- **Extrait** : `import _ from "lodash";`
- **Correction** : Supprimer lodash et utiliser `evenements.filter(...).sort(...)` et `favoris.includes(id) ? favoris.filter(f => f !== id) : [...favoris, id]`.

### F070 · majeure · `src/components/ListeEvenements.jsx:3`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque moment (lourde, avec toutes ses locales) n'est utilisée que pour un seul formatage de date dans le rendu (ligne 32).
- **Extrait** : `import moment from "moment";`
- **Correction** : Remplacer moment par `Intl.DateTimeFormat('fr-FR', {...})` natif ou par date-fns/dayjs avec import ciblé.

### F071 · majeure · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11
- **Problème** : Le useEffect sans tableau de dépendances s'exécute à chaque rendu, et comme setEvenements déclenche un nouveau rendu, api.get("/evenements") boucle indéfiniment en requêtes réseau.
- **Extrait** : `useEffect(() => {`
- **Correction** : Ajouter un tableau de dépendances vide `[]` au useEffect pour ne charger les événements qu'une seule fois au montage.

### F072 · majeure · `src/components/ListeEvenements.jsx:12`

- **Règle** : GREEN-15
- **Problème** : Tous les événements sont récupérés et rendus d'un coup, sans pagination ni limite, dans `ListeEvenements`.
- **Extrait** : `api.get("/evenements").then((reponse) => setEvenements(reponse.data));`
- **Correction** : Paginer l'appel (`/evenements?page=&limit=`) et afficher la liste par pages ou avec un chargement progressif.

### F073 · majeure · `src/main.jsx:6`

- **Règle** : GREEN-05
- **Problème** : L'import de `moment/min/locales` embarque toutes les locales de moment (et la bibliothèque obèse moment elle-même) dans le bundle principal alors que main.jsx ne s'en sert pas directement.
- **Extrait** : `import "moment/min/locales";`
- **Correction** : Supprimer cet import et remplacer moment par `Intl.DateTimeFormat` ou `date-fns`/`dayjs`, ou n'importer que la locale `fr` nécessaire (`moment/locale/fr`).

### F074 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER
- **Problème** : `npm install` re-télécharge toutes les dépendances à chaque exécution car `actions/setup-node` n'active pas `cache: npm`, ce qui gaspille bande passante et CPU du runner.
- **Extrait** : `run: npm install`
- **Correction** : Ajouter `cache: npm` dans le `with:` de `actions/setup-node` et remplacer `npm install` par `npm ci`.

### F075 · mineure · `.github/workflows/deploy.yml:28`

- **Règle** : GREEN-11
- **Problème** : La boucle `for f in $(find dist -type f)` lance un `curl` par fichier, ouvrant une nouvelle connexion FTP et ré-authentifiant à chaque envoi, et retransmet tout `dist` même inchangé.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}"`
- **Correction** : Remplacer la boucle par un seul transfert synchronisé (par ex. `lftp mirror -R --only-newer` ou une action FTP de synchronisation différentielle) qui réutilise une connexion et n'envoie que les fichiers modifiés.

### F076 · mineure · `Dockerfile:1`

- **Règle** : OTHER
- **Problème** : L'image de base `node:latest` est volumineuse (Debian complète) et non épinglée, ce qui augmente le poids téléchargé et stocké et rend les builds non reproductibles.
- **Extrait** : `FROM node:latest`
- **Correction** : Épingler une version LTS en variante légère, par exemple `FROM node:22-alpine`, ou utiliser nginx:alpine pour l'étape finale.

### F077 · mineure · `Dockerfile:5`

- **Règle** : OTHER
- **Problème** : Le `npm install` est exécuté après `COPY . .`, donc le cache de couches est invalidé à chaque modification de code et réinstalle toutes les dépendances (dev incluses) à chaque build.
- **Extrait** : `RUN npm install`
- **Correction** : Copier d'abord `package*.json`, lancer `npm ci`, puis `COPY . .` ; en production, utiliser `npm ci --omit=dev` dans l'image finale.

### F078 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F079 · mineure · `src/App.jsx:26`

- **Règle** : GREEN-03
- **Problème** : L'image du logo dans l'en-tête n'a ni `width`/`height` explicites, ce qui provoque un décalage de mise en page au chargement.
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Correction** : Ajouter `width` et `height` à l'`<img>` du logo (ainsi qu'un `alt`).

### F080 · mineure · `src/api.js:13`

- **Règle** : OTHER
- **Problème** : L'intercepteur de réponse journalise le corps complet de chaque réponse API dans la console en production, ce qui consomme du CPU et de la mémoire (les objets restent référencés par la console) pour chaque appel.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer ce `console.log` de l'intercepteur de `api`, ou le conditionner à `import.meta.env.DEV`.

### F081 · mineure · `src/components/Bandeau.jsx:13`

- **Règle** : GREEN-14
- **Problème** : Le `setInterval` de 3 s force un nouveau rendu du composant `Bandeau` en continu, même onglet masqué ou avec `prefers-reduced-motion`, ce qui consomme du CPU inutilement.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Suspendre le minuteur quand `document.hidden` est vrai ou si `prefers-reduced-motion` est actif, ou passer à une animation CSS.

### F082 · mineure · `src/components/Graphique.jsx:2`

- **Règle** : GREEN-05
- **Problème** : `Chart.register(...registerables)` embarque tous les types de graphiques, échelles et plugins de chart.js alors que seul le composant `Bar` est utilisé.
- **Extrait** : `import { Chart, registerables } from "chart.js";`
- **Correction** : Enregistrer uniquement les éléments nécessaires (`BarController`, `BarElement`, `CategoryScale`, `LinearScale`, `Tooltip`, `Legend`) au lieu de `registerables` pour permettre le tree-shaking.

### F083 · mineure · `src/components/ListeEvenements.jsx:15`

- **Règle** : GREEN-14
- **Problème** : Le filtrage et le tri de `evenements` sont recalculés à chaque rendu (renders répétés, y compris à chaque bascule de favori) sans mémoïsation.
- **Extrait** : `const visibles = _.orderBy(`
- **Correction** : Envelopper le calcul de `visibles` dans `useMemo` avec les dépendances `[evenements, categorie]`.

### F084 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03
- **Problème** : L'image `affiche` de chaque carte n'a ni `width`/`height` ni `loading="lazy"`, donc toutes les affiches de la liste sont chargées immédiatement.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter `loading="lazy"`, `decoding="async"` et des attributs `width`/`height` à l'`<img>`.

### F085 · mineure · `src/main.jsx:4`

- **Règle** : GREEN-10
- **Problème** : Tout le JavaScript de Bootstrap (et Popper) est importé alors qu'aucun composant JS de Bootstrap (modal, dropdown, collapse…) n'est utilisé dans l'application React : du code mort embarqué dans le bundle.
- **Extrait** : `import "bootstrap";`
- **Correction** : Supprimer l'import du JS Bootstrap et ne garder que la CSS, idéalement réduite aux modules utilisés.

### F086 · mineure · `src/main.jsx:5`

- **Règle** : GREEN-05
- **Problème** : La CSS complète de Font Awesome est importée avec ses 4 familles de polices (solid, regular, brands, v4compat) alors que seulement 4 icônes sont utilisées : les fichiers brands et v4compatibility sont générés pour rien.
- **Extrait** : `import "@fortawesome/fontawesome-free/css/all.css";`
- **Correction** : Utiliser les icônes SVG à l'unité (@fortawesome/react-fontawesome avec import nommé) ou ne charger que solid.css/regular.css.

### F087 · mineure · `src/styles/app.css:7`

- **Règle** : GREEN-08
- **Problème** : Le fichier utilise trois familles de polices web distinctes (Poppins sur body, Merriweather sur h1-h3, Caveat sur .bandeau-texte) sans aucun @font-face ni font-display, ce qui multiplie les téléchargements de polices.
- **Extrait** : `font-family: "Poppins", sans-serif;`
- **Correction** : Réduire à une seule famille (ou une police système) et, si une police web est conservée, la servir en woff2 sous-ensemble avec font-display: swap.

### F088 · mineure · `src/styles/app.css:115`

- **Règle** : OTHER
- **Problème** : L'animation `pulsation` de `.bouton-icone` tourne en boucle infinie en permanence, ce qui sollicite inutilement le CPU/GPU et la batterie, sans garde `prefers-reduced-motion`.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Limiter l'animation au survol/focus (ou à quelques itérations) et la désactiver via @media (prefers-reduced-motion: reduce).

### F089 · mineure · `vite.config.js:11`

- **Règle** : OTHER
- **Problème** : `build.sourcemap: true` génère un fichier .js.map de ~4 Mo dans dist/ qui est déployé avec l'application, gaspillant stockage et bande passante en production.
- **Extrait** : `sourcemap: true,`
- **Correction** : Désactiver `build.sourcemap` (ou le passer à `'hidden'` et ne pas publier les .map) pour le build de production.

### F090 · mineure · `vite.config.js:12`

- **Règle** : OTHER
- **Problème** : `chunkSizeWarningLimit: 5000` masque l'avertissement de Vite alors que le bundle JS fait environ 970 Ko, sans aucun découpage (`manualChunks`) ni lazy-loading.
- **Extrait** : `chunkSizeWarningLimit: 5000,`
- **Correction** : Remettre la limite par défaut (500) et découper le bundle via `build.rollupOptions.output.manualChunks` ou des imports dynamiques.


## Méthode

- Inventaire : 40 fichiers. Scanners déterministes (tailles, secrets, HTML) + 44 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 7 faux positifs retirés, 7 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
