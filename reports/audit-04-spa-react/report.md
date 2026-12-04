# Rapport d'audit : `audit-04-spa-react`

> **Note globale : E** (14/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 2/100 | 2 | 12 | 8 | 22 |
| Sécurité | 15/100 | 3 | 5 | 15 | 23 |
| Green IT | 25/100 | 1 | 10 | 10 | 21 |
| **Total** | **14/100** | 6 | 27 | 33 | **66** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : CSS, HTML, JavaScript, React JSX · React, Vite
- **Protections déjà en place** : aucune détectée
- **Conventions déclarées** : `.github/workflows/deploy.yml`, `.gitignore`, `Dockerfile`
- **Langue du site** : non déclarée ; README : pédagogique / démo, ne pas déployer
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Nodejs Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [OWASP Cheat Sheet NPM Security](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `src/App.jsx:28` | Les onglets de navigation (App.jsx:28) ainsi que le déclencheur et les options du filtre de catégorie (FiltreCategorie.jsx:14, 19, 21) sont des <div> cliquables sans role, sans tabIndex et sans gestion clavier. On ne peut ni naviguer entre les vues ni filtrer au clavier ou au lecteur d'écran. |
| 2 | F002 | Accessibilité | critique | `src/styles/app.css:15` | La règle `*:focus` supprime l'outline et le box-shadow de tous les éléments avec `!important`, sans style de remplacement, donc le focus clavier est invisible sur les liens, boutons et champs. |
| 3 | F023 | Sécurité | critique | `.github/workflows/deploy.yml:15` | Le workflow deploy.yml se déclenche sur `pull_request_target` (ligne 4) et extrait le code de la PR (ligne 15) avant de lancer npm install/build avec les secrets FTP. Un fork peut exfiltrer les identifiants et publier son build. Ce déclencheur génère aussi des builds et déploiements redondants. |
| 4 | F024 | Sécurité | critique | `dist/assets/index-B_TXm7Th.js:234` | Le jeton d'administration statique `ADMIN_TOKEN` est en dur dans src/config.js, utilisé par `adminApi` (src/api.js:19) et donc embarqué dans le bundle publié (dist/assets/index-B_TXm7Th.js:234). Tout visiteur peut l'extraire et appeler l'API /admin. |
| 5 | F025 | Sécurité | critique | `src/components/ListeEvenements.jsx:34` | Le champ `evenement.description` renvoyé par `api.get("/evenements")` est injecté tel quel en HTML : toute personne pouvant créer ou modifier un événement y place un script (ex. `<img onerror=…>`) exécuté chez chaque visiteur de l'agenda, administrateurs compris (XSS stockée). |
| 6 | F046 | Green IT | critique | `src/components/ListeEvenements.jsx:11` | Le useEffect sans tableau de dépendances relance api.get("/evenements") après chaque rendu, et le setEvenements déclenche un nouveau rendu : boucle infinie de requêtes réseau. |
| 7 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 8 | F004 | Accessibilité | majeure | `src/App.jsx:54` | Plusieurs textes ont un contraste inférieur à 4.5:1 : `.date`/`.lieu` en #9aa5b1 sur blanc (app.css:90, environ 2.5:1), texte du `.pied` en #b0b8c1 sur #f4f6f8 (app.css:130, 1.85:1), et lien « Annuaire des associations » en bleu Bootstrap #0d6efd sur le même fond (App.jsx:54, environ 4.2:1). |
| 9 | F005 | Accessibilité | majeure | `src/components/Administration.jsx:12` | La suppression d'un inscrit (Administration.jsx:12) et la déconnexion ou la connexion (Connexion.jsx:23) retirent du rendu le bouton qui vient d'être activé, sans replacer le focus. Le focus retourne au début du document et le changement n'est pas annoncé. |
| 10 | F006 | Accessibilité | majeure | `src/components/Bandeau.jsx:13` | Le setInterval du carrousel (Bandeau.jsx:13) change l'image et le texte toutes les 3 s sans contrôle pause/arrêt, et continue même onglet masqué ou bandeau hors écran. |

_23 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07 · **Référence** : WCAG 2.1.1 / RGAA 7.1
- **Problème** : Les onglets de navigation (App.jsx:28) ainsi que le déclencheur et les options du filtre de catégorie (FiltreCategorie.jsx:14, 19, 21) sont des <div> cliquables sans role, sans tabIndex et sans gestion clavier. On ne peut ni naviguer entre les vues ni filtrer au clavier ou au lecteur d'écran.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Autres emplacements** : `src/components/FiltreCategorie.jsx:14`, `src/components/FiltreCategorie.jsx:19`
- **Correction** : Remplacer ces <div> par des <button type="button">. Pour les onglets, utiliser un vrai motif tablist/tab avec aria-selected, ou des boutons avec aria-current. Pour le filtre, mettre un <button aria-expanded> et une liste d'options en boutons, ou un <select> natif.

### F002 · critique · `src/styles/app.css:15`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : La règle `*:focus` supprime l'outline et le box-shadow de tous les éléments avec `!important`, sans style de remplacement, donc le focus clavier est invisible sur les liens, boutons et champs.
- **Extrait** : `outline: none !important;`
- **Correction** : Supprimer cette règle, ou la remplacer par un `:focus-visible { outline: 3px solid var(--bleu); outline-offset: 2px; }` visible sur tous les fonds.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `src/App.jsx:54`

- **Règle** : LEARNED-63 · **Référence** : WCAG 2.2 – 1.4.3 Contraste (minimum) ; RGAA 4.1 critère 3.2
- **Problème** : Plusieurs textes ont un contraste inférieur à 4.5:1 : `.date`/`.lieu` en #9aa5b1 sur blanc (app.css:90, environ 2.5:1), texte du `.pied` en #b0b8c1 sur #f4f6f8 (app.css:130, 1.85:1), et lien « Annuaire des associations » en bleu Bootstrap #0d6efd sur le même fond (App.jsx:54, environ 4.2:1).
- **Extrait** : `href="https://www.villebrune.example/associations"`
- **Autres emplacements** : `src/styles/app.css:90`, `src/styles/app.css:130`
- **Correction** : Foncer ces couleurs pour atteindre au moins 4.5:1, par exemple #5f6b7a pour `.date`/`.lieu` et `.pied`. Donner au lien du pied de page une couleur explicite assez contrastée sur #f4f6f8, par exemple #0a58ca ou plus foncé.

### F005 · majeure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-62 · **Référence** : WCAG 2.4.3 (Ordre de focus) / RGAA 12.8
- **Problème** : La suppression d'un inscrit (Administration.jsx:12) et la déconnexion ou la connexion (Connexion.jsx:23) retirent du rendu le bouton qui vient d'être activé, sans replacer le focus. Le focus retourne au début du document et le changement n'est pas annoncé.
- **Extrait** : `setInscrits(inscrits.filter((i) => i.id !== id))`
- **Autres emplacements** : `src/components/Connexion.jsx:23`
- **Correction** : Après le changement d'état, déplacer le focus avec une ref vers un élément stable : ligne suivante, titre du tableau, champ e-mail ou bouton de déconnexion selon le cas. Annoncer le résultat dans une région aria-live="polite".

### F006 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : LEARNED-22
- **Problème** : Le setInterval du carrousel (Bandeau.jsx:13) change l'image et le texte toutes les 3 s sans contrôle pause/arrêt, et continue même onglet masqué ou bandeau hors écran.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : Ajouter un bouton pause/lecture accessible, ne pas lancer le défilement si `prefers-reduced-motion: reduce`, et suspendre l'intervalle sur `visibilitychange` (document.hidden) et hors écran (IntersectionObserver).

### F007 · majeure · `src/components/Bandeau.jsx:20`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Les images porteuses de sens n'ont pas d'attribut alt : visuels du bandeau (Bandeau.jsx:20) et affiches des événements (ListeEvenements.jsx:29).
- **Extrait** : `<img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:29`
- **Correction** : Ajouter un alt descriptif : texte de l'image du bandeau (`image.texte`) et `alt={"Affiche : " + evenement.titre}` pour les affiches. Si le texte adjacent répète déjà l'information, mettre alt="".

### F008 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10 · **Référence** : WCAG 4.1.2 / 2.4.4 / RGAA 11.9
- **Problème** : Le composant BoutonIcone (BoutonIcone.jsx:3) n'affiche qu'une icône sans nom accessible. Son usage pour le bouton favori (ListeEvenements.jsx:35) n'annonce donc ni l'action ni l'état favori.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:35`
- **Correction** : Ajouter une prop `libelle` obligatoire rendue en aria-label (ou en texte visuellement masqué), mettre aria-hidden="true" sur l'<i>, et passer `aria-pressed={estFavori}` pour le bouton favori.

### F009 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03 · **Référence** : WCAG 2.2 – 3.3.2 Étiquettes ou instructions ; RGAA 4.1 critère 11.1
- **Problème** : Les champs e-mail (Connexion.jsx:39) et mot de passe (Connexion.jsx:46) du formulaire de connexion n'ont aucun label : seul le placeholder les identifie.
- **Extrait** : `placeholder="E-mail"`
- **Autres emplacements** : `src/components/Connexion.jsx:46`
- **Correction** : Ajouter un <label htmlFor> visible pour chaque champ, associé à un id sur l'<input>. Le placeholder ne doit servir qu'à un exemple.

### F010 · majeure · `src/components/Connexion.jsx:42`

- **Règle** : LEARNED-51 · **Référence** : WCAG 2.2 3.3.1 / RGAA 11.10
- **Problème** : En cas d'échec de connexion, `envoyer` fait seulement `setErreur(true)` qui change une classe CSS : aucun texte d'erreur, aucun `aria-invalid`, aucun déplacement du focus, l'erreur n'est donc pas identifiée ni annoncée.
- **Extrait** : `className={erreur ? "champ invalide" : "champ"}`
- **Correction** : Rendre un message `<p role="alert">` (ex. « E-mail ou mot de passe incorrect ») quand `erreur` est vrai, ajouter `aria-invalid={erreur}` aux champs et replacer le focus sur le premier champ.

### F011 · majeure · `src/components/Graphique.jsx:26`

- **Règle** : OTHER · **Référence** : WCAG 1.4.11 / RGAA 3.3
- **Problème** : Les barres utilisent des bleus très clairs (ex. #e8f1fb sur fond blanc, environ 1,1:1) dont le contraste avec le fond reste très inférieur à 3:1 et qui se distinguent à peine entre eux.
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : Remplacer le tableau backgroundColor par des teintes foncées (contraste ≥ 3:1 avec le fond) et ajouter bordure ou motif pour distinguer les barres.

### F012 · majeure · `src/components/Graphique.jsx:41`

- **Règle** : OTHER · **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Problème** : Le graphique Chart.js est rendu dans un <canvas> sans nom accessible ni alternative textuelle (ni aria-label/role="img", ni tableau ou résumé des valeurs), donc les statistiques de fréquentation sont invisibles pour un lecteur d'écran.
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : Ajouter à <Bar> un aria-label et role="img" décrivant le graphique, et fournir à côté un tableau ou une liste texte des valeurs (stats.map) comme alternative.

### F013 · majeure · `src/styles/app.css:68`

- **Règle** : LEARNED-93 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le texte `.bandeau-texte` est positionné en `position:absolute` en blanc par-dessus les images du `.bandeau`, sans fond semi-opaque ni voile, donc le contraste n'est pas garanti.
- **Extrait** : `color: #fff;`
- **Correction** : Ajouter à `.bandeau-texte` un `background: rgba(0,0,0,0.6)` (ou un dégradé sombre sur le conteneur) pour assurer un contraste d'au moins 4.5:1.

### F014 · majeure · `src/styles/app.css:115`

- **Règle** : A11Y-15 · **Référence** : WCAG 2.2.2 / RGAA 13.8
- **Problème** : L'animation `pulsation` de `.bouton-icone` (app.css:115) tourne en boucle infinie sans pause possible ni prise en compte de `prefers-reduced-motion`. Elle distrait les utilisateurs et sollicite le GPU/CPU en permanence.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : Limiter l'animation à quelques itérations ou la déclencher seulement au survol ou à une action, et la désactiver dans `@media (prefers-reduced-motion: reduce) { .bouton-icone { animation: none; } }`.

### F015 · mineure · `src/App.jsx:17`

- **Règle** : LEARNED-78 · **Référence** : WCAG 2.4.2 / RGAA 8.6
- **Problème** : Le changement de vue via setVue ne met jamais à jour document.title, donc le titre de page reste identique pour l'agenda, les statistiques et l'administration.
- **Extrait** : `const [vue, setVue] = useState("agenda");`
- **Correction** : Ajouter un useEffect sur vue qui affecte document.title selon la vue affichée.

### F016 · mineure · `src/App.jsx:26`

- **Règle** : A11Y-01 · **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Problème** : L'image du logo n'a pas d'attribut alt.
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Correction** : Ajouter alt="Maison des associations de Villebrune" (ou alt="" si purement décorative).

### F017 · mineure · `src/App.jsx:29`

- **Règle** : LEARNED-79 · **Référence** : WCAG 4.1.2 / RGAA 7.1
- **Problème** : L'onglet actif n'est distingué que par la classe CSS "actif", sans aria-current ni aria-selected exposant l'état.
- **Extrait** : `<div className={vue === "stats" ? "onglet actif" : "onglet"} onClick={() => setVue("stats")}>Statistiques</div>`
- **Correction** : Ajouter aria-current={vue === "stats" ? "page" : undefined} (idem pour les onglets agenda et admin) sur les boutons d'onglet.

### F018 · mineure · `src/components/Administration.jsx:12`

- **Règle** : OTHER · **Référence** : WCAG 2.2 – 3.3.4 Prévention des erreurs (juridiques, financières, de données)
- **Problème** : Un clic sur « Supprimer » efface définitivement l'inscription d'une personne, sans confirmation et sans possibilité d'annuler. Un appui accidentel au clavier ou une mauvaise ligne ne peut pas être rattrapé. WCAG 3.3.4 en échec : suppression de données dans un système de stockage.
- **Extrait** : `adminApi.delete("/inscriptions/" + id)`
- **Correction** : Demander une confirmation (dialogue accessible précisant le nom de l'inscrit) ou proposer une annulation avant la suppression définitive

### F019 · mineure · `src/components/Connexion.jsx:38`

- **Règle** : LEARNED-46 · **Référence** : WCAG 2.2 1.3.5 / RGAA 11.13
- **Problème** : Le champ e-mail collecte une donnée personnelle sans attribut `autocomplete`.
- **Extrait** : `type="email"`
- **Correction** : Ajouter `autoComplete="email"` (ou `username`) sur l'input e-mail.

### F020 · mineure · `src/components/FiltreCategorie.jsx:14`

- **Règle** : LEARNED-109 · **Référence** : WCAG 2.2 4.1.2 / RGAA 7.1
- **Problème** : L'état replié/déplié de la liste (variable `ouvert`) n'est pas exposé : aucun aria-expanded ni aria-controls sur le déclencheur.
- **Extrait** : `<div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>`
- **Correction** : Ajouter aria-expanded={ouvert} et aria-controls pointant vers l'id de la div `filtre-liste` sur le bouton.

### F021 · mineure · `src/components/FiltreCategorie.jsx:15`

- **Règle** : A11Y-10 · **Référence** : WCAG 2.2 1.1.1 / RGAA 1.2
- **Problème** : L'icône Font Awesome décorative n'est pas masquée aux technologies d'assistance et peut être lue ou polluer le nom du contrôle.
- **Extrait** : `<i className="fa-solid fa-chevron-down"></i>`
- **Correction** : Ajouter aria-hidden="true" sur l'<i> du chevron.

### F022 · mineure · `src/components/Graphique.jsx:33`

- **Règle** : A11Y-06 · **Référence** : RGAA 4.1 critère 9.1 ; WCAG 2.2 – 1.3.1
- **Problème** : La hiérarchie de titres est incohérente : les vues Statistiques (Graphique.jsx:33) et Administration commencent par un <h2> sans <h1>, et les cartes d'événement passent de <h1> à <h3> sans <h2> (ListeEvenements.jsx:31).
- **Extrait** : `<h2>Fréquentation par catégorie</h2>`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:31`
- **Correction** : Rendre un <h1> propre à chaque vue (ou un <h1> global avec des <h2> par vue) et utiliser <h2> pour les titres de cartes sous « Agenda des associations », ou ajouter un <h2> intermédiaire.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:12` (no-main-landmark) : index.html ne contient que le conteneur #root rempli par React ; l'absence de <main> ici n'est pas un échec WCAG A/AA vérifiable dans ce fichier (landmark = mineure, et le contenu est rendu dans les composants).

</details>

## Sécurité

### F023 · critique · `.github/workflows/deploy.yml:15`

- **Règle** : LEARNED-18 · **Référence** : OWASP A08:2025 Software or Data Integrity Failures
- **Problème** : Le workflow deploy.yml se déclenche sur `pull_request_target` (ligne 4) et extrait le code de la PR (ligne 15) avant de lancer npm install/build avec les secrets FTP. Un fork peut exfiltrer les identifiants et publier son build. Ce déclencheur génère aussi des builds et déploiements redondants.
- **Extrait** : `ref: ${{ github.event.pull_request.head.sha }}`
- **Autres emplacements** : `.github/workflows/deploy.yml:4`
- **Correction** : Supprimer `pull_request_target` et limiter le déploiement à `push` sur main. Si une CI de PR est nécessaire, créer un workflow séparé en `pull_request`, sans secrets et sans étape de déploiement.

### F024 · critique · `dist/assets/index-B_TXm7Th.js:234`

- **Règle** : SEC-01 · **Référence** : OWASP A04:2025, OWASP A02:2025
- **Problème** : Le jeton d'administration statique `ADMIN_TOKEN` est en dur dans src/config.js, utilisé par `adminApi` (src/api.js:19) et donc embarqué dans le bundle publié (dist/assets/index-B_TXm7Th.js:234). Tout visiteur peut l'extraire et appeler l'API /admin.
- **Extrait** : `http://api.maison-assos.example/v1",BB="eyJh***",UB=["Sport","Culture","Solidarité","Je`
- **Autres emplacements** : `src/api.js:19`
- **Correction** : Révoquer immédiatement ce JWT et changer le secret de signature. Supprimer ADMIN_TOKEN du code client. Faire passer les appels admin par le jeton de session de l'utilisateur authentifié, avec un contrôle du rôle côté API. Purger le jeton de l'historique git.

### F025 · critique · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (HTML sanitization, dangerouslySetInnerHTML)
- **Problème** : Le champ `evenement.description` renvoyé par `api.get("/evenements")` est injecté tel quel en HTML : toute personne pouvant créer ou modifier un événement y place un script (ex. `<img onerror=…>`) exécuté chez chaque visiteur de l'agenda, administrateurs compris (XSS stockée).
- **Extrait** : `dangerouslySetInnerHTML={{ __html: evenement.description }}`
- **Correction** : Rendre la description en texte (`<div className="description">{evenement.description}</div>`) ou, si du HTML riche est nécessaire, la passer par `DOMPurify.sanitize()` avant de l'affecter à `__html`.

### F026 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : Le déploiement utilise FTP en clair : `FTP_USER`, `FTP_PASSWORD` et les fichiers de `dist/` transitent sans chiffrement, donc un attaquant placé sur le chemin réseau peut capturer les identifiants ou modifier les fichiers publiés.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}"`
- **Correction** : Passer en FTPS ou SFTP (`curl --ssl-reqd` avec `ftps://`, ou `sftp://` avec clé de déploiement) et vérifier le certificat ou la clé d'hôte du serveur.

### F027 · majeure · `Dockerfile:8`

- **Règle** : LEARNED-64 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Docker Security
- **Problème** : Le conteneur lance le serveur de développement Vite (`npm run dev --host 0.0.0.0`, Dockerfile:8), et vite.config.js:7 (`server.host: true`) le fait écouter sur toutes les interfaces. Les sources et fichiers du projet sont ainsi exposés au réseau, avec les failles de lecture de fichiers du dev server. Ce serveur consomme aussi du CPU et de la mémoire en continu pour un site statique.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Autres emplacements** : `vite.config.js:7`
- **Correction** : Construire avec un Dockerfile multi-étapes (`npm ci && npm run build`) et servir `dist/` avec un serveur statique (nginx, caddy) dans l'image finale. Retirer `server.host: true` de vite.config.js.

### F028 · majeure · `package.json:13`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : package.json fige des versions avec des avis connus : axios 0.21.1, lodash 4.17.20 et moment 2.29.1. moment est réellement atteint par `moment(evenement.date)` sur une donnée de l'API (ListeEvenements.jsx:32), exposée au ReDoS corrigé en 2.29.4.
- **Extrait** : `"axios": "0.21.1",`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:32`
- **Correction** : Mettre à jour axios (1.x récent), lodash (≥ 4.17.21) et moment (≥ 2.29.4), ou mieux, remplacer lodash et moment par du natif. Parser les dates avec un format strict ou `new Date()`, et lancer `npm audit` dans la CI.

### F029 · majeure · `src/App.jsx:30`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : L'accès à la vue `Administration` repose uniquement sur `utilisateur.role` relu depuis `localStorage` (ligne 16, `JSON.parse(localStorage.getItem("utilisateur"))`) : n'importe quel visiteur peut écrire `{"role":"admin"}` dans son stockage local pour afficher l'onglet et monter le composant, la gravité réelle dépendant des contrôles côté API, non visibles dans ce fichier.
- **Extrait** : `{utilisateur && utilisateur.role === "admin" && (`
- **Correction** : Ne plus déduire le rôle d'un objet `utilisateur` modifiable dans `localStorage` : le récupérer auprès de l'API à partir d'une session ou d'un jeton vérifié côté serveur, et faire contrôler le rôle admin par chaque appel d'API utilisé par `Administration`.

### F030 · majeure · `src/config.js:1`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : `API_URL` pointe vers l'API en HTTP clair, donc un attaquant placé sur le réseau peut lire ou modifier les échanges, y compris le jeton `ADMIN_TOKEN` défini dans ce même fichier s'il est envoyé à cette API.
- **Extrait** : `export const API_URL = "http://api.maison-assos.example/v1";`
- **Correction** : Passer `API_URL` en `https://` (idéalement via une variable d'environnement Vite) et faire refuser le HTTP par l'API (redirection + HSTS).

### F031 · mineure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Ni le workflow ni le job `build-deploy` ne déclarent de bloc `permissions:` : le `GITHUB_TOKEN` garde les droits par défaut du dépôt (potentiellement en écriture sous `pull_request_target`) alors que le job n'a besoin que de lire le code.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter `permissions: { contents: read }` au niveau du workflow.

### F032 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : OTHER · **Référence** : OWASP A03:2025 Software Supply Chain Failures
- **Problème** : Les actions `actions/checkout@v3` et `actions/setup-node@v3` (ligne 17) sont référencées par une étiquette mutable et obsolète plutôt que par un SHA de commit, dans un job qui manipule les identifiants de déploiement.
- **Extrait** : `uses: actions/checkout@v3`
- **Correction** : Épingler chaque action sur le SHA complet d'une version maintenue (`actions/checkout@<sha>` de la dernière version majeure) et les faire suivre par Dependabot.

### F033 · mineure · `.github/workflows/deploy.yml:26`

- **Règle** : OTHER · **Référence** : OWASP Cheat Sheet Secrets Management
- **Problème** : Les secrets FTP sont écrits volontairement dans le journal du job et interpolés directement dans le script shell : seul le masquage automatique de GitHub les protège (contournable par toute transformation de la valeur), et un mot de passe contenant `"` ou `$(` serait interprété par le shell.
- **Extrait** : `echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"`
- **Correction** : Supprimer cet `echo` et passer les secrets par un bloc `env:` (`FTP_USER`, `FTP_PASSWORD`) référencé en `"$FTP_USER:$FTP_PASSWORD"` dans le script.

### F034 · mineure · `Dockerfile`

- **Règle** : SEC-19 · **Référence** : OWASP A02:2025
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.

### F035 · mineure · `Dockerfile:1`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet Docker Security
- **Problème** : L'image de base `node:latest` (Dockerfile:1) n'est pas épinglée et est complète et volumineuse : builds non reproductibles et images lourdes.
- **Extrait** : `FROM node:latest`
- **Correction** : Utiliser une image épinglée et légère, par exemple `node:22-alpine@sha256:…` pour l'étape de build et `nginx:alpine` pour servir dist/.

### F036 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15 · **Référence** : OWASP Cheat Sheet Docker Security / OWASP Cheat Sheet Secrets Management
- **Problème** : `COPY . .` (Dockerfile:4) sans .dockerignore embarque tout le contexte (.git, .github, dist avec sourcemap, éventuel .env). Placé avant `npm install`, il invalide aussi le cache de couches à chaque modification.
- **Extrait** : `COPY . .`
- **Correction** : Ajouter un .dockerignore (`.git`, `.github`, `dist`, `node_modules`, `.env*`). Copier d'abord `package*.json`, lancer `npm ci`, puis copier `src/` et les fichiers nécessaires.

### F037 · mineure · `index.html:4`

- **Règle** : LEARNED-04 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : Le <head> ne déclare aucune Content-Security-Policy alors que la page charge trois scripts tiers (googletagmanager.com, static.hotjar.example, connect.facebook.net) : rien ne limite les origines de scripts ni l'exfiltration en cas de XSS ou de compromission d'un de ces tiers.
- **Extrait** : `<meta charset="UTF-8" />`
- **Correction** : Ajouter une balise <meta http-equiv="Content-Security-Policy"> (ou l'en-tête équivalent côté hébergement) avec default-src 'self' et une liste blanche explicite pour script-src, style-src, font-src et connect-src.

### F038 · mineure · `index.html:8`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025
- **Problème** : Les trois scripts tiers d'index.html (lignes 8, 9, 10) sont chargés sans attribut `integrity` (SRI).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Supprimer les scripts inutiles. Pour ceux conservés, les héberger localement ou ajouter `integrity` et `crossorigin="anonymous"` quand la ressource est versionnée, et restreindre les origines par CSP.

### F039 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F040 · mineure · `package.json:25`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet NPM Security
- **Problème** : La version figée `vite` 5.4.11 est touchée par plusieurs avis sur le serveur de développement (requêtes inter-origines vers le dev server corrigées en 5.4.12, contournements de `server.fs.deny` permettant la lecture de fichiers arbitraires corrigés de 5.4.15 à 5.4.19), exploitables seulement si `npm run dev` ou `vite preview` est exposé sur le réseau, ce que ce fichier seul ne permet pas d'établir (à vérifier dans `Dockerfile` et `vite.config.js`).
- **Extrait** : `"vite": "5.4.11"`
- **Correction** : Monter `vite` à la dernière version corrective de la branche 5.4 (≥ 5.4.19) et ne jamais lancer le script `dev` avec `--host`/0.0.0.0 hors poste local.

### F041 · mineure · `src/api.js:7`

- **Règle** : OTHER · **Référence** : OWASP A07:2025 – Authentication Failures / OWASP Cheat Sheet Cross Site Scripting Prevention
- **Problème** : Le jeton de session est lu dans `localStorage`, où n'importe quel script exécuté sur la page (XSS, dépendance compromise) peut le lire et l'exfiltrer.
- **Extrait** : `const jeton = localStorage.getItem("jeton");`
- **Correction** : Stocker la session dans un cookie `HttpOnly; Secure; SameSite=Strict` posé par le serveur au lieu de `localStorage.getItem("jeton")`.

### F042 · mineure · `src/api.js:13`

- **Règle** : LEARNED-13 · **Référence** : OWASP A09:2025 – Security Logging and Alerting Failures
- **Problème** : L'intercepteur de réponse de `api` (src/api.js:13) journalise sans condition l'URL et tout le corps des réponses, y compris le jeton de connexion et les données personnelles. Cela coûte aussi du CPU et de la mémoire en production.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : Supprimer ce console.log, ou le conditionner à `import.meta.env.DEV` sans jamais journaliser `reponse.data`.

### F043 · mineure · `src/components/Connexion.jsx:22`

- **Règle** : SEC-13 · **Référence** : OWASP Top 10:2025 A07 Authentication Failures
- **Problème** : La déconnexion se limite à vider le stockage local : aucun appel à l'API n'invalide le jeton de session. Un jeton déjà capté (lecture de localStorage par la XSS stockée de ListeEvenements, trafic HTTP en clair vers l'API, console journalisée par src/api.js:13) reste donc utilisable après que la victime s'est déconnectée.
- **Extrait** : `localStorage.clear();`
- **Correction** : Appeler une route de déconnexion côté API qui révoque le jeton (liste de révocation ou session serveur) avant de vider le stockage, et utiliser des jetons à durée courte.

### F044 · mineure · `src/config.js:4`

- **Règle** : LEARNED-80 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : En complément du JWT en dur déjà signalé, le payload décodé de `ADMIN_TOKEN` (sub `service-admin`, role `admin`, `iat`) ne contient aucun claim `exp` : le jeton reste valable indéfiniment et ne peut être révoqué qu'en changeant le secret de signature.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***`
- **Correction** : Changer le secret de signature pour invalider ce jeton, puis n'émettre côté serveur que des jetons admin de courte durée avec `exp`, obtenus après connexion.

### F045 · mineure · `vite.config.js:11`

- **Règle** : OTHER · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : `build.sourcemap: true` (vite.config.js:11) génère dist/assets/index-B_TXm7Th.js.map (4 Mo). Ce fichier est commité et renvoyé par FTP à chaque déploiement : il expose le code source non minifié et alourdit stockage et transferts.
- **Extrait** : `sourcemap: true,`
- **Autres emplacements** : `dist/assets/index-B_TXm7Th.js.map`
- **Correction** : Passer `sourcemap` à false (ou à 'hidden' sans les publier), supprimer le .map du dépôt et du serveur, et exclure `*.map` de l'envoi.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/components/Administration.jsx:12` (SEC-04) : Ce n'est pas une requête SQL mais un chemin d'URL HTTP construit côté client ; `id` vient de `i.id` renvoyé par l'API (pas d'une saisie ni de l'URL), et l'appelant pourrait de toute façon envoyer lui-même n'importe quelle requête, donc aucune injection exploitable dans ce fichier.

</details>

## Green IT

### F046 · critique · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11 · **Référence** : RGESN 6.1 / CNUMR : limiter les requêtes réseau
- **Problème** : Le useEffect sans tableau de dépendances relance api.get("/evenements") après chaque rendu, et le setEvenements déclenche un nouveau rendu : boucle infinie de requêtes réseau.
- **Extrait** : `useEffect(() => {`
- **Correction** : Ajouter un tableau de dépendances vide `[]` au useEffect pour ne charger les événements qu'une seule fois au montage.

### F047 · majeure · `.gitignore:1`

- **Règle** : LEARNED-65 · **Référence** : OWASP Cheat Sheet Secrets Management
- **Problème** : Le .gitignore n'exclut ni `dist/` ni `.env*` : le dossier de build (17.6 Mo, avec bundle, sourcemap et images dupliquées) est versionné, et un futur .env serait commité.
- **Extrait** : `node_modules/`
- **Autres emplacements** : `dist/`
- **Correction** : Ajouter `dist/`, `.env*`, `*.pem`, `*.key` au .gitignore, faire `git rm -r --cached dist`, et laisser la CI produire le build.

### F048 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01
- **Problème** : Les trois visuels du bandeau (public/img/bandeau-1/2/3.png, référencés dans Bandeau.jsx:4) sont des PNG de 3.3 à 4 Mo, dupliqués dans dist/img/.
- **Autres emplacements** : `dist/img/bandeau-2.png`, `dist/img/bandeau-3.png`, `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`, `src/components/Bandeau.jsx:4`
- **Correction** : Convertir en WebP/AVIF redimensionnés à la taille d'affichage (environ 1600×360, cible < 150 Ko), avec des variantes `srcset`, et supprimer les copies de dist/ du dépôt.

### F049 · majeure · `index.html:8`

- **Règle** : LEARNED-19 · **Référence** : OWASP A08:2025
- **Problème** : Trois scripts de suivi (Google Tag Manager, Hotjar session replay, pixel Facebook, index.html:8-10) sont chargés de façon bloquante dans le <head>, sur toutes les pages et sans consentement. Ils ajoutent des requêtes tierces permanentes et exécutent du code tiers capable de lire les saisies.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : Supprimer Hotjar et le pixel Facebook, inutiles pour un agenda associatif. Si une mesure d'audience est nécessaire, utiliser une solution légère et respectueuse de la vie privée, chargée en `defer` après consentement.

### F050 · majeure · `package.json:16`

- **Règle** : GREEN-05
- **Problème** : jQuery est déclaré dans package.json:16 et importé entier dans App.jsx:2 pour une seule animation de remontée en haut de page.
- **Extrait** : `"jquery": "3.6.0"`
- **Autres emplacements** : `src/App.jsx:2`
- **Correction** : Remplacer par `window.scrollTo({ top: 0, behavior: "smooth" })` et retirer jquery des dépendances.

### F051 · majeure · `package.json:17`

- **Règle** : GREEN-05
- **Problème** : lodash complet est déclaré dans package.json:17 et importé en entier dans ListeEvenements.jsx:2 pour trois appels (orderBy, filter, xor).
- **Extrait** : `"lodash": "4.17.20"`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:2`
- **Correction** : Remplacer par `Array.prototype.filter`, `toSorted`/`sort` et une bascule de favoris native, puis retirer lodash.

### F052 · majeure · `package.json:18`

- **Règle** : GREEN-05
- **Problème** : moment est déclaré dans package.json:18, importé dans App.jsx:3 (seulement pour `moment.locale("fr")`) et dans ListeEvenements.jsx:3 pour un seul formatage, et toutes ses locales sont embarquées par `import "moment/min/locales"` (main.jsx:6).
- **Extrait** : `"moment": "2.29.1"`
- **Autres emplacements** : `src/App.jsx:3`, `src/components/ListeEvenements.jsx:3`, `src/main.jsx:6`
- **Correction** : Formater la date avec `new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })`, supprimer les trois imports et retirer moment.

### F053 · majeure · `src/App.jsx:7`

- **Règle** : LEARNED-66
- **Problème** : Le composant Graphique (bibliothèque de graphiques) et Administration sont importés statiquement alors qu'ils ne sont rendus que dans les onglets « stats » et « admin », donc chargés pour tous les visiteurs.
- **Extrait** : `import Graphique from "./components/Graphique";`
- **Correction** : Charger Graphique et Administration à la demande avec React.lazy(() => import("./components/Graphique")) et un <Suspense> autour du rendu conditionnel.

### F054 · majeure · `src/components/Bandeau.jsx:20`

- **Règle** : LEARNED-49 · **Référence** : RGESN; 115 bonnes pratiques CNUMR
- **Problème** : Les trois PNG de 3,3 à 4 Mo sont rendus en même temps dès le premier affichage, soit environ 11 Mo téléchargés sur chaque visite, y compris sur mobile. Le bandeau ne fait que 360 px de haut (app.css:48), et deux images sur trois sont invisibles (opacity 0). Il n'y a ni srcset ni sizes : l'image n'est pas adaptée à sa taille d'affichage. Ce constat s'ajoute au simple poids de fichier (F068-F079).
- **Extrait** : `<img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />`
- **Correction** : Redimensionner les images à la taille d'affichage (environ 1600×360), les convertir en WebP/AVIF avec srcset/sizes, et ne monter que l'image courante et la suivante.

### F055 · majeure · `src/components/Graphique.jsx:16`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2.2 / RGAA 13.8
- **Problème** : RAFRAICHISSEMENT_MS = 5000 (config.js:8) fait appeler `/stats/frequentation` toutes les 5 s par le setInterval de Graphique.jsx:16. Ce polling inférieur à 10 s continue onglet masqué et réécrit le graphique sans contrôle de pause.
- **Extrait** : `const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS);`
- **Autres emplacements** : `src/config.js:8`
- **Correction** : Passer l'intervalle à 60 s ou plus (ou rafraîchir à la demande avec un bouton « Actualiser »), suspendre le polling sur `visibilitychange`, et proposer un contrôle pause/arrêt de la mise à jour automatique.

### F056 · majeure · `src/main.jsx:3`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.1
- **Problème** : Bootstrap est importé entier dans main.jsx, la feuille CSS complète (ligne 3) comme le JS avec Popper (ligne 4), alors que l'application a sa propre feuille app.css et n'utilise aucun composant JS Bootstrap.
- **Extrait** : `import "bootstrap/dist/css/bootstrap.css";`
- **Autres emplacements** : `src/main.jsx:4`
- **Correction** : Supprimer `import "bootstrap"` et la feuille complète. Si quelques styles sont nécessaires, importer seulement les modules SCSS utilisés, ou les réécrire dans app.css.

### F057 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER · **Référence** : RGESN 7.1
- **Problème** : Le job installe les dépendances sans cache npm et avec `npm install` au lieu de `npm ci`, ce qui retélécharge tous les paquets à chaque exécution.
- **Extrait** : `- run: npm install`
- **Correction** : Ajouter `cache: npm` dans l'étape `actions/setup-node` et remplacer `npm install` par `npm ci`.

### F058 · mineure · `.github/workflows/deploy.yml:27`

- **Règle** : OTHER · **Référence** : RGESN 7.1
- **Problème** : Chaque fichier de dist/ est envoyé par une connexion curl FTP distincte, sans transfert différentiel, donc tout le build est retransféré à chaque déploiement.
- **Extrait** : `for f in $(find dist -type f); do`
- **Correction** : Utiliser un envoi différentiel (rsync ou lftp mirror --only-newer) en une seule connexion au lieu de la boucle curl sur chaque fichier.

### F059 · mineure · `dist/assets/fa-brands-400-DtZKBM2a.ttf`

- **Règle** : GREEN-08
- **Problème** : `@fortawesome/fontawesome-free/css/all.css` (main.jsx:5) embarque toutes les familles d'icônes. Les polices TTF brands, regular et solid (environ 700 Ko) se retrouvent dans dist/assets/ alors que quelques icônes seulement sont utilisées.
- **Autres emplacements** : `dist/assets/fa-regular-400-BMFokQJ2.ttf`, `dist/assets/fa-solid-900-DM0teJdg.ttf`, `src/main.jsx:5`
- **Correction** : Importer uniquement les icônes utilisées (paquets SVG @fortawesome/free-solid-svg-icons avec react-fontawesome, ou SVG inline) et retirer all.css.

### F060 · mineure · `index.html:7`

- **Règle** : LEARNED-47 · **Référence** : OWASP A08:2025
- **Problème** : La police est chargée depuis Google Fonts (index.html:7) : requêtes tierces à chaque visite et transmission de l'IP des visiteurs à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat&display=swap" />`
- **Correction** : Auto-héberger la police en WOFF2 (sous-ensemble latin) dans le projet et retirer le <link> vers fonts.googleapis.com.

### F061 · mineure · `index.html:7`

- **Règle** : LEARNED-67 · **Référence** : RGESN 3.2 / CNUMR (limiter le nombre de polices et graisses)
- **Problème** : L'URL Google Fonts demande 9 graisses de Poppins, 4 de Merriweather et Caveat, soit 3 familles et une quinzaine de fichiers de police téléchargés.
- **Extrait** : `family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&family=Caveat`
- **Correction** : Réduire à une seule famille avec 2 graisses (par ex. Poppins 400 et 700) ou utiliser une pile de polices système.

### F062 · mineure · `src/components/Graphique.jsx:7`

- **Règle** : LEARNED-21 · **Référence** : RGESN 4.1
- **Problème** : Le composant enregistre tous les `registerables` de Chart.js alors que seul un graphique en barres (`Bar`) est utilisé, ce qui embarque tous les types de graphiques, échelles et plugins inutiles dans le bundle.
- **Extrait** : `Chart.register(...registerables);`
- **Correction** : Importer et enregistrer uniquement `BarController`, `BarElement`, `CategoryScale`, `LinearScale`, `Tooltip` et `Legend` à la place de `registerables`.

### F063 · mineure · `src/components/ListeEvenements.jsx:12`

- **Règle** : GREEN-15 · **Référence** : RGESN 6.2 / CNUMR : paginer les listes
- **Problème** : `/evenements` (ListeEvenements.jsx:12) et `/inscriptions` (Administration.jsx:8) sont récupérés sans limite ni pagination, et tous les éléments sont insérés dans le DOM.
- **Extrait** : `api.get("/evenements").then((reponse) => setEvenements(reponse.data));`
- **Autres emplacements** : `src/components/Administration.jsx:8`
- **Correction** : Ajouter des paramètres `limit`/`page` (ou un curseur) côté API et client, avec un bouton « Charger plus » ou une pagination.

### F064 · mineure · `src/components/ListeEvenements.jsx:15`

- **Règle** : GREEN-14 · **Référence** : CNUMR : éviter les calculs inutiles à chaque rendu
- **Problème** : Le filtrage et le tri de la liste sont recalculés à chaque rendu, alors que seuls evenements et categorie les modifient.
- **Extrait** : `const visibles = _.orderBy(`
- **Correction** : Envelopper le calcul de `visibles` dans useMemo avec [evenements, categorie] comme dépendances.

### F065 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03 · **Référence** : CNUMR : charger les images en différé / EcoIndex
- **Problème** : Les affiches de la liste, qui peut être longue, n'ont ni loading="lazy" ni width/height, donc toutes sont chargées d'emblée.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : Ajouter loading="lazy", decoding="async" et des attributs width/height à l'<img> des affiches.

### F066 · mineure · `vite.config.js:12`

- **Règle** : OTHER · **Référence** : RGESN 4.1
- **Problème** : Le seuil d'alerte de Vite est relevé à 5000 Ko, ce qui masque l'avertissement sur le bundle JS monolithique (aucun découpage configuré dans `build`) au lieu de le traiter.
- **Extrait** : `chunkSizeWarningLimit: 5000,`
- **Correction** : Remettre la valeur par défaut de `chunkSizeWarningLimit` et ajouter `build.rollupOptions.output.manualChunks` ou des `React.lazy` pour découper le bundle.

<details><summary>9 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:12` (heavy-dependency) : Font Awesome est probablement utilisé pour les icônes (BoutonIcone) ; l'usage réel n'est pas vérifiable dans ce seul fichier.
- `package.json:13` (heavy-dependency) : axios 0.21.1 est léger et sert vraisemblablement à src/api.js ; le gain d'un remplacement par fetch est négligeable.
- `package.json:14` (heavy-dependency) : Usage de Bootstrap (classes dans le balisage) non vérifiable dans package.json seul.
- `src/App.jsx:3` (full-lib-import) : Piste retenue comme constat GREEN-05 (moment importé pour la seule locale, sans formatage dans ce fichier).
- `src/App.jsx:26` (img-no-lazy) : Le logo est un SVG de 271 octets dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.
- `src/components/Bandeau.jsx:20` (img-no-lazy) : Le bandeau est en haut de page (au-dessus de la ligne de flottaison) : pas de loading="lazy" à exiger (LEARNED-83) ; le poids est déjà couvert par le scanner.
- `src/components/ListeEvenements.jsx:2` (full-lib-import) : Pas écarté : retenu comme constat GREEN-05 (usage trivial de lodash).
- `src/components/ListeEvenements.jsx:3` (full-lib-import) : Pas écarté : retenu comme constat GREEN-05 (usage unique de moment).
- `src/components/ListeEvenements.jsx:29` (img-no-lazy) : Retenu comme constat GREEN-03 : images dans une liste, potentiellement sous la ligne de flottaison.

</details>

## Méthode

- Inventaire : 40 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 45 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 22 pistes soumises aux appels LLM, qui les confirment ou les écartent (11 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 29 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 1 constats écartés car exclus par le barème.
- Coût LLM : 8.61 $, durée : 312 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 8 faux positifs retirés, 1 constats changés d'axe, 10 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>8 constats retirés par la relecture</summary>

- `src/App.jsx:24` (A11Y-04) La langue du site n'est pas déclarée (moment.locale("fr") ne définit que le formatage) et aucun lang n'est visible pour ce contenu en français. — **raison** : Doublon de `index.html:2`. L'attribut lang se déclare sur <html> dans index.html, déjà signalé. Le <div className="app"> de App.jsx:24 n'est pas l'endroit où le corriger, et moment.locale ne relève pas de ce critère.
- `src/App.jsx:30` (LEARNED-62) Lorsque l'utilisateur se déconnecte via onConnexion, l'onglet Administration actif disparaît par rendu conditionnel et la vue "admin" reste affichée sans que le focus soit replacé. — **raison** : Le contrôle activé lors de la déconnexion est le bouton « Se déconnecter » de Connexion.jsx, pas l'onglet Administration (un div non focalisable, déjà couvert par `src/App.jsx:28`). La perte de focus est déjà signalée en `src/components/Connexion.jsx:23`. Que la vue admin reste affichée après la déconnexion est un défaut fonctionnel ou de sécurité, pas un problème d'accessibilité.
- `src/components/ListeEvenements.jsx:32` (LEARNED-110) Ce fichier ne fixe pas la locale de moment (ni `moment.locale('fr')` ni `.locale('fr')` sur l'appel), donc le jour et le mois s'affichent en anglais au milieu d'une phrase française. — **raison** : main.jsx importe "moment/min/locales" et App.jsx:12 appelle moment.locale("fr") de façon globale. Dans cette SPA, tout est dans un seul bundle chargé sur toutes les vues : les dates de ListeEvenements s'affichent donc en français (LEARNED-102).
- `dist/assets/index-B_TXm7Th.js.map:1` (SEC-01) JWT présent dans un fichier généré/minifié commité : la valeur est déjà publiée. — **raison** : Doublon : même JWT (`ADMIN_TOKEN` de src/config.js:4) déjà signalé en `src/config.js:4` (source) et `dist/assets/index-B_TXm7Th.js:234` (bundle). La sourcemap ne fait que recopier le source ; une seule cause racine, une seule révocation. L'exposition par la sourcemap est par ailleurs déjà couverte par `vite.config.js:11`.
- `src/components/Connexion.jsx:13` (SEC-13) La fonction `envoyer` stocke le jeton de session `data.jeton` (et l'objet `utilisateur` ligne 14) dans `localStorage`, lisible par tout script exécuté sur l'origine : la moindre XSS ou dépendance compromise peut exfiltrer le jeton, sans protection équivalente à `HttpOnly`. — **raison** : Doublon de `src/api.js:7` : même cause racine (jeton de session conservé dans localStorage), signalée une fois à l'écriture (Connexion.jsx:13) et une fois à la lecture (api.js:7). Un seul constat suffit.
- `.github/workflows/deploy.yml:21` (SEC-17) Le build de production utilise `npm install` sans lockfile (aucun `package-lock.json` dans le dépôt) : les versions résolues changent d'un déploiement à l'autre, et les scripts d'installation des dépendances s'exécutent dans le job qui détient les secrets FTP. — **raison** : Doublon de `package.json` (absence de lockfile), déjà répété en `Dockerfile:5` : trois constats pour la même cause racine. Le risque d'exécution de scripts d'installation avec les secrets FTP est déjà porté par `.github/workflows/deploy.yml:15`.
- `Dockerfile:5` (LEARNED-20) `RUN npm install` est exécuté sans lockfile dans le dépôt (aucun `package-lock.json`) : les dépendances transitives sont résolues à chaque build et leurs scripts d'installation s'exécutent en root dans l'image. — **raison** : Doublon de `package.json` (absence de lockfile) : même cause racine vue depuis le Dockerfile, sans impact distinct.
- `src/config.js:4` (SEC-01) JWT en dur dans le code. — **raison** : Doublon de `src/api.js:19` (LEARNED-95) : même cause racine, le JWT `ADMIN_TOKEN` défini dans src/config.js:4 et utilisé dans src/api.js:19. `src/config.js:4` n'ajoute ni déclencheur ni impact (« JWT en dur dans le code ») alors que `src/api.js:19` décrit déjà l'extraction depuis le bundle et l'accès à l'API d'administration. Fusionner en un seul constat, en citant la ligne de définition.

</details>

<details><summary>1 constats écartés par la consolidation (exclus par le barème)</summary>

- `src/components/Connexion.jsx:45` (LEARNED-115) Le champ mot de passe de connexion n'a pas d'attribut `autocomplete`. — **raison** : WCAG 1.3.5 ne couvre que les données qui concernent l'utilisateur dans la liste des finalités, et le mot de passe n'y figure pas. L'absence d'`autocomplete` sur ce champ est une bonne pratique sans critère WCAG A/AA en échec.

</details>
