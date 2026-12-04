# Rapport d'audit : `audit-04-spa-react`

> **Note globale : E** (12/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 0/100 | 2 | 14 | 11 | 27 |
| Sécurité | 11/100 | 3 | 6 | 14 | 23 |
| Green IT | 26/100 | 1 | 9 | 14 | 24 |
| **Total** | **12/100** | 6 | 29 | 39 | **74** |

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
| 1 | F001 | Accessibilité | critique | `src/App.jsx:28` | Plusieurs contrôles interactifs sont des &lt;div> avec onClick, sans focus ni gestion du clavier : les onglets de vue (App.jsx:28-31), le déclencheur du filtre (FiltreCategorie.jsx:14) et ses options (FiltreCategorie.jsx:19, 21). Au clavier, on ne peut ni changer de vue ni filtrer. |
| 2 | F002 | Accessibilité | critique | `src/styles/app.css:15` | Le sélecteur `*:focus` supprime l'outline et le box-shadow avec `!important` pour tous les éléments, sans style de remplacement : les utilisateurs au clavier ne voient plus où est le focus sur aucun lien ni bouton. |
| 3 | F028 | Sécurité | critique | `.github/workflows/deploy.yml:15` | Le workflow se déclenche sur `pull_request_target` (deploy.yml:4) et construit le code de la PR (deploy.yml:15) avec les secrets FTP. Un fork peut voler ces secrets et publier un site piégé, et chaque PR provoque un déploiement redondant. |
| 4 | F029 | Sécurité | critique | `src/components/ListeEvenements.jsx:34` | Dans `ListeEvenements`, le champ `evenement.description` reçu de `api.get("/evenements")` est injecté en HTML brut sans assainissement : une description d'événement contenant `<img src=x onerror=…>` s'exécute dans le navigateur de chaque visiteur de l'agenda (XSS stockée, vol de session ou de jeton, actions au nom d'un administrateur connecté). |
| 5 | F030 | Sécurité | critique | `src/config.js:4` | JWT en dur dans le code. |
| 6 | F051 | Green IT | critique | `src/components/ListeEvenements.jsx:11` | Le useEffect de ListeEvenements n'a pas de tableau de dépendances : chaque rendu relance api.get("/evenements"), dont la réponse fait setEvenements et déclenche un nouveau rendu, d'où une boucle infinie de requêtes réseau tant que le composant est monté. |
| 7 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 8 | F004 | Accessibilité | majeure | `src/App.jsx:26` | Des images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les visuels du bandeau qui annoncent un événement (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29). |
| 9 | F005 | Accessibilité | majeure | `src/App.jsx:54` | Le lien « Annuaire des associations » du pied de page prend la couleur de lien par défaut de Bootstrap 5 (#0d6efd), car `.pied` ne définit que la couleur du texte. Sur le fond #f4f6f8 de `.pied`, le contraste est d'environ 4,2:1, sous le seuil de 4,5:1 (WCAG 1.4.3). Ce problème est distinct de F022, qui ne porte que sur le texte des paragraphes. |
| 10 | F006 | Accessibilité | majeure | `src/components/Administration.jsx:12` | Quand l'élément qui a le focus disparaît par rendu conditionnel, le focus n'est pas replacé et l'utilisateur perd sa position. C'est le cas du bouton Supprimer (Administration.jsx:12), du formulaire de connexion et du bouton de déconnexion (Connexion.jsx:15, 22), et de la liste du filtre après un choix (FiltreCategorie.jsx:9). |

_25 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `src/App.jsx:28`

- **Règle** : A11Y-07 · **Référence** : WCAG 2.1.1, 4.1.2 / RGAA 7.1, 7.3
- **Problème** : Plusieurs contrôles interactifs sont des &lt;div> avec onClick, sans focus ni gestion du clavier : les onglets de vue (App.jsx:28-31), le déclencheur du filtre (FiltreCategorie.jsx:14) et ses options (FiltreCategorie.jsx:19, 21). Au clavier, on ne peut ni changer de vue ni filtrer.
- **Extrait** : `<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>`
- **Autres emplacements** : `src/components/FiltreCategorie.jsx:14`, `src/components/FiltreCategorie.jsx:19`
- **Correction** : &lt;div className="onglet" onClick={() => setVue("agenda")}> → &lt;button type="button" className="onglet" onClick={() => setVue("agenda")}> ; &lt;div className="filtre-bouton" onClick=…> → &lt;button type="button" className="filtre-bouton" aria-expanded={ouvert} onClick=…> ; &lt;div className="filtre-option" onClick=…> → &lt;button type="button" className="filtre-option" onClick=…>

### F002 · critique · `src/styles/app.css:15`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : Le sélecteur `*:focus` supprime l'outline et le box-shadow avec `!important` pour tous les éléments, sans style de remplacement : les utilisateurs au clavier ne voient plus où est le focus sur aucun lien ni bouton.
- **Extrait** : `outline: none !important;`
- **Correction** : `*:focus { outline: none !important; box-shadow: none !important; }` → supprimer ce bloc et ajouter `:focus-visible { outline: 3px solid #1d4e89; outline-offset: 2px }` ; vérifier en parcourant la page à Tab (indicateur visible, contraste ≥ 3:1).

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, 8.4, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`. Méthode de référence : `<html>` → `<html lang="fr">` ; dans un framework, le poser dans le gabarit racine (`index.html`, `_document`, `app.html`). Code valide et pertinent (pas `lang="en"` sur un site français). Passage dans une autre langue : `<span lang="en">`. Vérifier : tests RGAA 8.3.1, 8.4.1

### F004 · majeure · `src/App.jsx:26`

- **Règle** : A11Y-01 · **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Problème** : Des images porteuses de sens n'ont pas d'attribut alt : le logo (App.jsx:26), les visuels du bandeau qui annoncent un événement (Bandeau.jsx:20) et les affiches d'événements (ListeEvenements.jsx:29).
- **Extrait** : `<img src="/img/logo.svg" className="logo" />`
- **Autres emplacements** : `src/components/Bandeau.jsx:20`, `src/components/ListeEvenements.jsx:29`
- **Correction** : &lt;img src="/img/logo.svg" className="logo" /> → &lt;img src="/img/logo.svg" className="logo" alt="Maison des associations" /> ; &lt;img src={image.src} …/> → &lt;img src={image.src} alt={image.texte} …/> ; &lt;img src={evenement.affiche} …/> → &lt;img src={evenement.affiche} alt={"Affiche : " + evenement.titre} …/>

### F005 · majeure · `src/App.jsx:54`

- **Règle** : LEARNED-63 · **Référence** : RGAA 3.2 ; WCAG 1.4.3
- **Problème** : Le lien « Annuaire des associations » du pied de page prend la couleur de lien par défaut de Bootstrap 5 (#0d6efd), car `.pied` ne définit que la couleur du texte. Sur le fond #f4f6f8 de `.pied`, le contraste est d'environ 4,2:1, sous le seuil de 4,5:1 (WCAG 1.4.3). Ce problème est distinct de F022, qui ne porte que sur le texte des paragraphes.
- **Extrait** : `<a href="https://www.villebrune.example/associations"`
- **Correction** : Ajouter dans app.css `.pied a { color: #0a58ca; }` (au moins 5,5:1 sur #f4f6f8), ou une couleur plus foncée. Vérifier : test RGAA 3.2.1 au Colour Contrast Analyser.

### F006 · majeure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-62 · **Référence** : WCAG 2.4.3 / RGAA 12.8
- **Problème** : Quand l'élément qui a le focus disparaît par rendu conditionnel, le focus n'est pas replacé et l'utilisateur perd sa position. C'est le cas du bouton Supprimer (Administration.jsx:12), du formulaire de connexion et du bouton de déconnexion (Connexion.jsx:15, 22), et de la liste du filtre après un choix (FiltreCategorie.jsx:9).
- **Extrait** : `setInscrits(inscrits.filter((i) => i.id !== id))`
- **Autres emplacements** : `src/components/Connexion.jsx:15`, `src/components/FiltreCategorie.jsx:9`
- **Correction** : setInscrits(inscrits.filter(…)) → setInscrits(…); titreRef.current.focus() ; onConnexion(data.utilisateur) → onConnexion(data.utilisateur); boutonDeconnexionRef.current?.focus() ; setOuvert(false) → setOuvert(false); boutonFiltreRef.current.focus()

### F007 · majeure · `src/components/Bandeau.jsx:13`

- **Règle** : LEARNED-22 · **Référence** : WCAG 2.2.2 / RGAA 13.8
- **Problème** : Le carrousel du bandeau tourne toutes les 3 s avec setInterval (Bandeau.jsx:13). Il n'a pas de bouton pause et continue même onglet masqué, d'où un problème d'accessibilité et des re-rendus permanents.
- **Extrait** : `const minuteur = setInterval(() => setCourant((c) => (c + 1) % IMAGES.length), 3000);`
- **Correction** : setInterval(() => setCourant(…), 3000) → if (!pause && !document.hidden) setInterval(() => setCourant(…), 7000) + &lt;button onClick={() => setPause(!pause)}>{pause ? "Lecture" : "Pause"}&lt;/button>

### F008 · majeure · `src/components/BoutonIcone.jsx:3`

- **Règle** : A11Y-10 · **Référence** : WCAG 4.1.2 / 2.4.4 / RGAA 6.2, 11.9
- **Problème** : Le bouton de BoutonIcone n'a pour seul contenu qu'une icône Font Awesome `<i>` sans texte ni aria-label : son nom accessible est vide et un utilisateur de lecteur d'écran ne sait pas quelle action il déclenche.
- **Extrait** : `<button type="button" className="bouton-icone" onClick={onClick}>`
- **Correction** : Ajouter une prop `label` : `<button type="button" className="bouton-icone" onClick={onClick}>` → `<button type="button" className="bouton-icone" onClick={onClick} aria-label={label}>` et `<i className={"fa " + icone}></i>` → `<i className={"fa " + icone} aria-hidden="true"></i>`, puis fournir un libellé explicite (ex. « Supprimer ») à chaque appel ; vérifier dans l'arbre d'accessibilité que le bouton a un nom (RGAA 6.2.1, 11.9.1).

### F009 · majeure · `src/components/Connexion.jsx:17`

- **Règle** : LEARNED-51 · **Référence** : WCAG 3.3.1 / RGAA 11.10
- **Problème** : L'échec de connexion n'est signalé que par la classe `champ invalide`, c'est-à-dire une bordure rouge (Connexion.jsx:17, app.css:124). Il n'y a ni texte, ni aria-invalid, ni annonce : l'erreur passe uniquement par la couleur.
- **Extrait** : `setErreur(true);`
- **Autres emplacements** : `src/styles/app.css:124`
- **Correction** : className={erreur ? "champ invalide" : "champ"} → className=… aria-invalid={erreur} aria-describedby="err-connexion" + {erreur && &lt;p id="err-connexion" role="alert">E-mail ou mot de passe incorrect&lt;/p>}

### F010 · majeure · `src/components/Connexion.jsx:39`

- **Règle** : A11Y-03 · **Référence** : RGAA 11.1 ; WCAG 1.3.1, 3.3.2
- **Problème** : Les deux champs du formulaire de connexion (e-mail ligne 39, mot de passe ligne 46) n'ont qu'un placeholder pour libellé : pas de &lt;label>, pas d'aria-label. Le placeholder disparaît dès la saisie, et selon le lecteur d'écran le champ n'a pas de nom fiable. Le formulaire essentiel de l'application n'est pas étiqueté (WCAG 1.3.1, 3.3.2, 4.1.2).
- **Extrait** : `placeholder="E-mail"`
- **Correction** : `<input type="email" placeholder="E-mail" …/>` → `<label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" …/>` (même chose pour `motDePasse` avec `<label htmlFor="mdp">Mot de passe</label>`). Vérifier : tests RGAA 11.1.1 et 11.1.3 ; un clic sur le label place le focus dans le champ.

### F011 · majeure · `src/components/Graphique.jsx:41`

- **Règle** : A11Y-01 · **Référence** : WCAG 1.1.1 / RGAA 1.1, 1.3
- **Problème** : Le graphique `<Bar>` est rendu dans un `<canvas>` sans `role="img"`, sans nom accessible ni alternative textuelle (tableau ou résumé) : les valeurs de fréquentation par catégorie sont inaccessibles aux lecteurs d'écran.
- **Extrait** : `<Bar data={donnees} />`
- **Correction** : `<div className="graphique"><Bar data={donnees} /></div>` → `<Bar data={donnees} role="img" aria-label="Fréquentation par catégorie" />` plus un `<table>` (avec `<caption>`, `<th scope="col">`/`<th scope="row">`) ou un texte listant `s.categorie` et `s.participants` ; vérifier à l'arbre d'accessibilité et au lecteur d'écran.

### F012 · majeure · `src/styles/app.css:48`

- **Règle** : LEARNED-151 · **Référence** : WCAG 1.4.4 / RGAA 10.4
- **Problème** : `.bandeau` a une hauteur fixe de 360px avec `overflow: hidden` et contient `.bandeau-texte` en position absolue : au zoom 200 %/400 % le texte agrandi risque d'être rogné.
- **Extrait** : `height: 360px;`
- **Correction** : `height: 360px;` → `min-height: 360px;` et placer le texte dans le flux (retirer `position: absolute` de `.bandeau-texte`) ; vérifier à 200 % et 400 % de zoom.

### F013 · majeure · `src/styles/app.css:68`

- **Règle** : LEARNED-93 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : `.bandeau-texte` est positionné en absolu en blanc par-dessus les images `.bandeau img` sans fond semi-opaque ni voile : le contraste dépend de l'image et n'est pas garanti.
- **Extrait** : `color: #fff;`
- **Correction** : `.bandeau-texte { color: #fff }` → `.bandeau-texte { color: #fff; background: rgba(0,0,0,.65); padding: .25rem .75rem }` ; vérifier le contraste sur chacune des 3 images.

### F014 · majeure · `src/styles/app.css:90`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le texte `.date` et `.lieu` (0.85rem) est en #9aa5b1 sur le fond blanc de `.carte-evenement` (#fff), soit environ 2.5:1 : date et lieu des événements sont difficiles à lire.
- **Extrait** : `color: #9aa5b1;`
- **Correction** : `color: #9aa5b1` → `color: #5f6b77` (≈5.4:1 sur #fff) ; vérifier le ratio ≥ 4.5:1 au Colour Contrast Analyser.

### F015 · majeure · `src/styles/app.css:115`

- **Règle** : A11Y-24 · **Référence** : WCAG 2.2.2 / RGAA 13.8
- **Problème** : `.bouton-icone` pulse en boucle infinie (app.css:115). L'animation ne peut pas être mise en pause et ignore prefers-reduced-motion : elle gêne les utilisateurs sensibles au mouvement et consomme du CPU/GPU en continu.
- **Extrait** : `animation: pulsation 1.5s infinite;`
- **Correction** : animation: pulsation 1.5s infinite; → animation: pulsation 1.5s 3; + @media (prefers-reduced-motion: reduce) { .bouton-icone { animation: none; } }

### F016 · majeure · `src/styles/app.css:130`

- **Règle** : A11Y-12 · **Référence** : RGAA 3.2, WCAG 1.4.3
- **Problème** : Contraste insuffisant, calculé : `.pied` : #b0b8c1 sur #f4f6f8 = 1.85:1 (minimum 4.5:1).
- **Extrait** : `color: #b0b8c1;`
- **Correction** : Assombrir le texte ou éclaircir le fond pour atteindre le ratio WCAG 1.4.3. Méthode de référence : Foncer le texte ou éclaircir le fond jusqu'au seuil en gardant la teinte : `color: #999` sur `#fff` (2,8:1) → `color: #767676` (4,5:1) ou plus foncé. Penser aux états `:hover`/`:focus`, au texte sur image (fond plein ou voile) et aux placeholders ; texte désactivé exempté. Ratio calculé en code (luminance relative WCAG) ou au Colour Contrast Analyser. Vérifier : tests RGAA 3.2.1 à 3.2.4

### F017 · mineure · `src/App.jsx:17`

- **Règle** : LEARNED-78 · **Référence** : WCAG 2.4.2 / RGAA 8.5, 8.6
- **Problème** : Le changement de vue (agenda, stats, admin) ne met jamais à jour document.title : le titre de page reste identique pour toutes les vues.
- **Extrait** : `const [vue, setVue] = useState("agenda");`
- **Correction** : Ajouter `useEffect(() => { document.title = {agenda:"Agenda",stats:"Statistiques",admin:"Administration"}[vue] + " - Agenda des assos"; }, [vue]);` ; vérifier le titre de l'onglet à chaque vue.

### F018 · mineure · `src/App.jsx:27`

- **Règle** : A11Y-19 · **Référence** : RGAA 12.7 ; WCAG 2.4.1
- **Problème** : Avant le &lt;main>, la page répète le logo, le menu de navigation, le formulaire de connexion et le bandeau. Il n'existe aucun lien d'évitement vers le contenu principal, donc l'utilisateur au clavier doit traverser tout l'en-tête sur chaque vue (WCAG 2.4.1).
- **Extrait** : `<nav className="menu">`
- **Correction** : Placer un lien en tête de `.app` : `<a href="#contenu" className="visually-hidden-focusable">Aller au contenu</a>`, et changer `<main className="container">` en `<main id="contenu" tabIndex="-1" className="container">`. Vérifier : tests RGAA 12.7.1 ; le premier Tab affiche le lien et Entrée amène le focus sur le main.

### F019 · mineure · `src/App.jsx:28`

- **Règle** : LEARNED-79 · **Référence** : WCAG 1.3.1, 4.1.2 / RGAA 7.1
- **Problème** : L'onglet actif n'est distingué que par la classe CSS « actif » : l'état courant n'est pas exposé aux technologies d'assistance (lignes 28, 29, 31).
- **Extrait** : `className={vue === "agenda" ? "onglet actif" : "onglet"}`
- **Correction** : Ajouter `aria-current={vue === "agenda" ? "page" : undefined}` sur chaque bouton de navigation ; vérifier dans l'arbre d'accessibilité.

### F020 · mineure · `src/App.jsx:47`

- **Règle** : LEARNED-121 · **Référence** : WCAG 1.3.1, 2.4.6 / RGAA 9.1
- **Problème** : Seule la vue agenda contient un &lt;h1> dans App ; les vues stats et admin n'ont pas de titre principal défini ici.
- **Extrait** : `{vue === "stats" && <Graphique />}`
- **Correction** : Ajouter `<h1>Statistiques</h1>` avant `<Graphique />` et `<h1>Administration</h1>` avant `<Administration />` (ou dans ces composants) ; vérifier la liste des titres.

### F021 · mineure · `src/components/Administration.jsx:12`

- **Règle** : LEARNED-122 · **Référence** : WCAG 3.3.4
- **Problème** : La suppression d'une inscription (donnée personnelle) appelle directement l'API au clic, sans confirmation ni annulation possible : une activation accidentelle supprime définitivement.
- **Extrait** : `adminApi.delete("/inscriptions/" + id)`
- **Correction** : `adminApi.delete("/inscriptions/" + id)` → `if (!window.confirm("Supprimer l'inscription de " + nom + " ?")) return; adminApi.delete(...)` (ou un `<dialog>` de confirmation) ; vérifier qu'un clic sur Annuler ne supprime rien.

### F022 · mineure · `src/components/Administration.jsx:12`

- **Règle** : A11Y-26 · **Référence** : WCAG 4.1.3 / RGAA 7.5
- **Problème** : Le résultat de la suppression (réussie ou en échec, aucun .catch) n'est annoncé par aucune zone role="status" : l'utilisateur de lecteur d'écran ne sait pas si l'inscription a bien été supprimée.
- **Extrait** : `.then(() => setInscrits(`
- **Correction** : Ajouter `<p role="status">{message}</p>` présent dès le rendu initial avec `const [message, setMessage] = useState("")`, puis `.then(() => { setInscrits(...); setMessage("Inscription supprimée"); }).catch(() => setMessage("Erreur : suppression impossible"))` ; vérifier avec un lecteur d'écran que le message est lu.

### F023 · mineure · `src/components/Connexion.jsx:38`

- **Règle** : LEARNED-46 · **Référence** : WCAG 1.3.5 / RGAA 11.13
- **Problème** : Les champs e-mail (Connexion.jsx:38) et mot de passe (Connexion.jsx:45) du formulaire de connexion n'ont pas d'attribut autocomplete, ce qui ne permet pas d'identifier leur finalité (WCAG 1.3.5).
- **Extrait** : `type="email"`
- **Autres emplacements** : `src/components/Connexion.jsx:45`
- **Correction** : type="email" → type="email" autoComplete="email" ; type="password" → type="password" autoComplete="current-password"

### F024 · mineure · `src/components/FiltreCategorie.jsx:14`

- **Règle** : LEARNED-02
- **Problème** : Le contrôle qui affiche/masque `filtre-liste` n'expose pas son état replié/déplié (`aria-expanded`, `aria-controls` absents) : le lecteur d'écran ne sait pas si la liste est ouverte.
- **Extrait** : `onClick={() => setOuvert(!ouvert)}`
- **Correction** : `onClick={() => setOuvert(!ouvert)}` → `<button aria-expanded={ouvert} aria-controls="filtre-liste" ...>` et `<div id="filtre-liste" className="filtre-liste">` ; vérifier dans l'arbre d'accessibilité que l'état change.

### F025 · mineure · `src/components/Graphique.jsx:26`

- **Règle** : OTHER · **Référence** : WCAG 1.4.11 / RGAA 3.3
- **Problème** : Les barres du graphique utilisent des bleus très clairs (ex. `#e8f1fb` sur fond blanc, environ 1,1:1) : le contraste du graphique avec le fond est très inférieur à 3:1 et les barres sont à peine visibles.
- **Extrait** : `backgroundColor: ["#e8f1fb", "#d6e6f5", "#c4dbef", "#b2d0e9", "#a0c5e3"],`
- **Correction** : `backgroundColor: ["#e8f1fb", …]` → `backgroundColor: ["#1a4fd6", "#0b6b4f", "#8a2be2", "#b34700", "#5a5a5a"]` (chaque couleur ≥ 3:1 avec le blanc, calculé au Colour Contrast Analyser) ; vérifier visuellement et en niveaux de gris.

### F026 · mineure · `src/components/ListeEvenements.jsx:36`

- **Règle** : LEARNED-02 · **Référence** : RGAA 7.1 ; WCAG 4.1.2
- **Problème** : Le bouton favori est un bouton à bascule, mais son état (ajouté ou non aux favoris) n'est rendu que par le changement visuel de l'icône, plein ou vide. Aucun aria-pressed n'expose cet état, donc un utilisateur de lecteur d'écran ne sait pas si l'événement est en favori (WCAG 4.1.2). Ce constat s'ajoute à F010, qui ne porte que sur l'absence de nom.
- **Extrait** : `icone={favoris.includes(evenement.id) ? "fa-solid fa-heart" : "fa-regular fa-heart"}`
- **Correction** : Passer l'état au composant : `<button type="button" className="bouton-icone" onClick={onClick}>` → `<button type="button" aria-pressed={actif} aria-label={"Ajouter " + titre + " aux favoris"} …><i aria-hidden="true" …/></button>`. Vérifier : test RGAA 7.1.1 ; le lecteur d'écran annonce « bouton bascule, enfoncé / non enfoncé ».

### F027 · mineure · `src/styles/app.css:20`

- **Règle** : LEARNED-135 · **Référence** : RGAA 10.11 ; WCAG 1.4.10
- **Problème** : `.entete` est en display:flex sans flex-wrap, et aucune media query ne le modifie. Sur une même ligne, il aligne le logo, trois onglets, deux champs de saisie et un bouton, avec un gap de 2rem et un padding de 2rem. La largeur dépasse nettement 320px CSS, ce qui provoque un défilement horizontal au zoom 400 % ou sur mobile (WCAG 1.4.10).
- **Extrait** : `display: flex;`
- **Correction** : `.entete { display: flex; … }` → `.entete { display: flex; flex-wrap: wrap; … }` et `.menu { flex-wrap: wrap; }`, plus `@media (max-width: 40em) { .entete { flex-direction: column; align-items: flex-start; } }`. Vérifier : test RGAA 10.11.1 avec une fenêtre de 320px de large, sans barre de défilement horizontale.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:12` (no-main-landmark) : index.html ne contient qu'un conteneur `<div id="root">` rempli par React. Les landmarks (`<main>`, `<nav>`) relèvent des composants JSX, pas de ce gabarit. Ce fichier n'a aucun bloc de navigation répétée, donc A11Y-19 et LEARNED-143 ne s'appliquent pas.
- `index.html:2` (A11Y-04) : L'absence de `lang` sur `<html>` est déjà signalée par le scanner déterministe, je ne la répète pas.
- `index.html:6` (A11Y-05) : Le `<title>` est présent, non vide et descriptif. Sa mise à jour selon la vue (LEARNED-78) dépend du code React, hors de ce fichier.
- `index.html:5` (A11Y-16) : Le viewport est `width=device-width, initial-scale=1.0`, sans `user-scalable=no` ni `maximum-scale`. Le zoom n'est pas bloqué.
- `src/components/Connexion.jsx:37` (form-field-no-label) : Piste regex confirmée, regroupée dans le constat A11Y-03 (placeholder seul libellé) ; un seul constat pour les deux champs.
- `src/components/Connexion.jsx:44` (form-field-no-label) : Même problème que l.37, regroupé dans A11Y-03.

</details>

## Sécurité

### F028 · critique · `.github/workflows/deploy.yml:15`

- **Règle** : LEARNED-18 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP A01:2025 Broken Access Control
- **Problème** : Le workflow se déclenche sur `pull_request_target` (deploy.yml:4) et construit le code de la PR (deploy.yml:15) avec les secrets FTP. Un fork peut voler ces secrets et publier un site piégé, et chaque PR provoque un déploiement redondant.
- **Extrait** : `ref: ${{ github.event.pull_request.head.sha }}`
- **Autres emplacements** : `.github/workflows/deploy.yml:4`
- **Correction** : on: pull_request_target: + ref: ${{ github.event.pull_request.head.sha }} → on: push: branches: [main] uniquement (build de PR sur `pull_request` sans secrets ni déploiement)

### F029 · critique · `src/components/ListeEvenements.jsx:34`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention
- **Problème** : Dans `ListeEvenements`, le champ `evenement.description` reçu de `api.get("/evenements")` est injecté en HTML brut sans assainissement : une description d'événement contenant `<img src=x onerror=…>` s'exécute dans le navigateur de chaque visiteur de l'agenda (XSS stockée, vol de session ou de jeton, actions au nom d'un administrateur connecté).
- **Extrait** : `dangerouslySetInnerHTML={{ __html: evenement.description }}`
- **Correction** : Rendre la description en texte : `<div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />` → `<div className="description">{evenement.description}</div>` ; si du HTML riche est nécessaire, `dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(evenement.description) }}` avec assainissement serveur avant stockage. Vérifier : un événement dont la description vaut `<img src=x onerror=alert(1)>` s'affiche en texte (ou sans l'attribut `onerror`) et n'exécute rien.

### F030 · critique · `src/config.js:4`

- **Règle** : SEC-01 · **Référence** : OWASP A07:2025, OWASP A04:2025, OWASP A02:2025
- **Problème** : JWT en dur dans le code.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre. Méthode de référence : Secrets Management CS : révoquer et régénérer la clé d'abord (elle est compromise), puis la lire depuis l'environnement ou un coffre : `const key = "sk-…"` → `const key = process.env.API_KEY`, avec un `.env.example` sans valeur. Vérifier : `gitleaks dir .` ne remonte plus rien et l'app démarre avec la variable injectée.

### F031 · majeure · `.github/workflows/deploy.yml:28`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : Le déploiement utilise `ftp://` en clair : l'identifiant, le mot de passe FTP et les fichiers publiés transitent sans chiffrement, donc un attaquant placé sur le chemin réseau peut capter les identifiants ou modifier le site livré aux visiteurs.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}"`
- **Correction** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user …` → `curl --ssl-reqd --tlsv1.2 -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}" --user "$FTP_USER:$FTP_PASSWORD" --ftp-create-dirs` (ou `sftp://` avec clé de déploiement). Vérifier : `curl -v` affiche la négociation TLS avant `USER`, et l'envoi échoue si le serveur refuse TLS.

### F032 · majeure · `Dockerfile:8`

- **Règle** : LEARNED-64 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Docker Security
- **Problème** : Le conteneur lance le serveur de développement Vite 5.4.11 sur toutes les interfaces (Dockerfile:8, `server.host: true` dans vite.config.js:7). Cette version est touchée par des avis de lecture de fichiers arbitraires, et le code non minifié est servi à chaque visiteur.
- **Extrait** : `CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]`
- **Autres emplacements** : `vite.config.js:7`, `package.json:25`
- **Correction** : CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"] → build multi-étapes `RUN npm run build` puis `FROM nginx:alpine` + `COPY --from=build /app/dist /usr/share/nginx/html` ; host: true → supprimé ; "vite": "5.4.11" → "vite": "^5.4.19"

### F033 · majeure · `package.json:13`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : axios 0.21.1, lodash 4.17.20 et moment 2.29.1 (package.json:13-18) ont des avis élevés connus. moment est effectivement utilisé pour analyser sans format strict une date venue de l'API (ListeEvenements.jsx:32), ce qui expose à un ReDoS côté navigateur.
- **Extrait** : `"axios": "0.21.1",`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:32`
- **Correction** : "axios": "0.21.1", "lodash": "4.17.20", "moment": "2.29.1" → "axios": "^1.7.9", "lodash": "^4.17.21", moment retiré ; moment(evenement.date).format(…) → new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short" }).format(new Date(evenement.date)) Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

### F034 · majeure · `src/App.jsx:16`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 (Broken Access Control)
- **Problème** : L'état `utilisateur` (et donc `utilisateur.role`) est lu tel quel dans `localStorage`, puis sert ligne 30 de seul contrôle pour afficher l'onglet et le composant `<Administration />` : un visiteur qui exécute `localStorage.setItem("utilisateur", '{"role":"admin"}')` dans la console puis recharge la page accède à l'espace d'administration sans s'être connecté ; ce que cet accès permet réellement dépend des contrôles de l'API, non visibles dans ce fichier.
- **Extrait** : `const [utilisateur, setUtilisateur] = useState(JSON.parse(localStorage.getItem("utilisateur") || "null"));`
- **Correction** : Ne plus tirer le rôle du stockage client : `useState(JSON.parse(localStorage.getItem("utilisateur") || "null"))` → `useState(null)` puis `useEffect(() => { fetch("/api/moi", { credentials: "include" }).then(r => r.ok ? r.json() : null).then(setUtilisateur) }, [])` (la route `/api/moi` est à créer ou à adapter au nom réel côté API), le rôle étant renvoyé par le serveur à partir de la session, et chaque route d'administration contrôlée côté serveur (`requireAuth, requireRole("admin")`). Vérifier : après avoir forgé `localStorage.utilisateur` avec `role: "admin"` et rechargé, l'onglet Administration n'apparaît pas, et les appels d'API d'administration renvoient 401 sans session et 403 avec un compte simple.

### F035 · majeure · `src/components/Administration.jsx:8`

- **Règle** : SEC-10 · **Référence** : OWASP Top 10:2025 A01 Broken Access Control
- **Problème** : L'espace d'administration n'utilise jamais le jeton de la personne connectée : la lecture des inscrits (nom, e-mail, téléphone, ligne 8) et la suppression (`adminApi.delete`, ligne 12) passent par le compte de service partagé `adminApi`. L'API ne peut donc ni vérifier le rôle de l'appelant ni attribuer une action. Combiné au contrôle de rôle purement client de `App.jsx` (F043), un visiteur qui écrit `{"role":"admin"}` dans `localStorage` obtient un panneau pleinement fonctionnel : il lit les données personnelles de tous les inscrits et supprime des inscriptions sans s'être connecté. Le rapport signale le jeton (F037/F039) mais pas ce chemin d'accès, dont la correction est différente.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Correction** : Authorization CS : `adminApi.get("/inscriptions")` → `api.get("/admin/inscriptions")` (jeton de session de l'utilisateur, posé par l'intercepteur de `api`), suppression de `adminApi` et de `ADMIN_TOKEN`, et contrôle du rôle côté serveur sur chaque route `/admin`. Vérifier : sans jeton l'API répond 401, avec un compte non admin 403, même après avoir forgé `utilisateur` dans `localStorage`.

### F036 · majeure · `src/config.js:1`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : `API_URL` pointe vers l'API en HTTP clair : un attaquant placé sur le réseau (Wi-Fi public, proxy) peut lire ou modifier les appels, y compris le jeton d'administration `ADMIN_TOKEN` et les identifiants de connexion envoyés vers cette base d'URL.
- **Extrait** : `export const API_URL = "http://api.maison-assos.example/v1";`
- **Correction** : `export const API_URL = "http://api.maison-assos.example/v1";` → `export const API_URL = "https://api.maison-assos.example/v1";` (et activer HSTS côté API). Vérifier : `grep -rn "http://" src/` ne remonte plus rien et l'onglet Réseau du navigateur ne montre que des requêtes `https://`.

### F037 · mineure · `.github/workflows/deploy.yml:10`

- **Règle** : LEARNED-18 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le workflow ne déclare aucun bloc `permissions:` : le job `build-deploy` hérite des droits par défaut du `GITHUB_TOKEN` (écriture possible avec `pull_request_target`), ce qui élargit ce qu'un script de build compromis peut faire sur le dépôt.
- **Extrait** : `build-deploy:`
- **Correction** : Ajouter au niveau du workflow, avant `jobs:` : `permissions:` suivi de `contents: read`. Vérifier : dans le journal, la section « GITHUB_TOKEN Permissions » de l'étape « Set up job » n'affiche plus que `Contents: read`.

### F038 · mineure · `.github/workflows/deploy.yml:13`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025 Software Supply Chain Failures
- **Problème** : Les actions `actions/checkout@v3` et `actions/setup-node@v3` (ligne 17) sont référencées par une étiquette mobile et obsolète, et non par un SHA de commit : une étiquette réécrite ferait exécuter un autre code dans le job qui détient les secrets FTP.
- **Extrait** : `uses: actions/checkout@v3`
- **Correction** : `uses: actions/checkout@v3` → `uses: actions/checkout@<SHA complet de 40 caractères de la dernière version> # vX.Y.Z` (idem pour `actions/setup-node`), et activer Dependabot `github-actions` pour suivre les mises à jour. Vérifier : `grep -n 'uses:' .github/workflows/deploy.yml` ne montre que des références à 40 caractères hexadécimaux.

### F039 · mineure · `.github/workflows/deploy.yml:19`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025 Software Supply Chain Failures
- **Problème** : Le build tourne sur Node.js 18, en fin de vie depuis avril 2025 : le runtime qui exécute `npm install` et `npm run build` avec les secrets de déploiement ne reçoit plus de correctifs de sécurité.
- **Extrait** : `node-version: 18`
- **Correction** : `node-version: 18` → `node-version: 22` (LTS maintenue), et aligner le champ `engines` de `package.json`. Vérifier : l'étape `setup-node` affiche une version 22.x et `npm run build` réussit.

### F040 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet NPM Security
- **Problème** : Le dépôt n'a aucun lockfile (package.json). La CI (deploy.yml:21) et l'image Docker (Dockerfile:5) résolvent donc de nouvelles versions des dépendances à chaque build.
- **Extrait** : `run: npm install`
- **Autres emplacements** : `Dockerfile:5`, `package.json`
- **Correction** : run: npm install / RUN npm install → commiter package-lock.json puis run: npm ci / RUN npm ci Méthode de référence : Vulnerable Dependency Management CS : commiter le lockfile (`package-lock.json`), installer en CI avec `npm ci`, remplacer `*` ou `latest` par une version bornée (`^4.21.2`) ; Python : versions `==` générées par `pip-compile`. Vérifier : `npm ci` réussit sur un clone propre et reproduit le même arbre.

### F041 · mineure · `.github/workflows/deploy.yml:26`

- **Règle** : SEC-28 · **Référence** : OWASP A09:2025 Security Logging and Alerting Failures / OWASP Cheat Sheet Secrets Management
- **Problème** : L'étape écrit `secrets.FTP_USER` et `secrets.FTP_PASSWORD` dans le journal du job et les interpole directement dans le script shell (lignes 26 et 28) : le masquage de GitHub ne couvre que la valeur exacte (une forme encodée ou tronquée fuit), et un caractère spécial dans le secret casse ou détourne la commande.
- **Extrait** : `echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"`
- **Correction** : Supprimer la ligne `echo "Connexion FTP avec …"` et passer les secrets par l'environnement de l'étape : `env: { FTP_USER: ${{ secrets.FTP_USER }}, FTP_PASSWORD: ${{ secrets.FTP_PASSWORD }} }` puis `--user "$FTP_USER:$FTP_PASSWORD"`. Vérifier : le journal du job ne contient plus de ligne « Connexion FTP avec » et `grep -n 'secrets\.' deploy.yml` ne trouve plus d'occurrence dans un bloc `run:`.

### F042 · mineure · `Dockerfile`

- **Règle** : SEC-19 · **Référence** : OWASP A02:2025, OWASP A01:2025
- **Problème** : Le conteneur tourne en root (aucune instruction `USER`).
- **Correction** : Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`. Méthode de référence : Docker Security CS : `USER node` (ou utilisateur dédié créé par `adduser`) avant `CMD`, image de base minimale et figée, `chown` + droits minimaux au lieu de `chmod 777`, n'exposer que le port applicatif. Vérifier : `docker run --rm --entrypoint id image` ne renvoie pas `uid=0`.

### F043 · mineure · `Dockerfile:1`

- **Règle** : SEC-19 · **Référence** : OWASP A03:2025 Software Supply Chain Failures / OWASP Cheat Sheet Docker Security
- **Problème** : L'image de base `node:latest` (Dockerfile:1) n'est ni figée ni minimale : les builds ne sont pas reproductibles, l'image est volumineuse et sa surface d'attaque élargie.
- **Extrait** : `FROM node:latest`
- **Correction** : FROM node:latest → FROM node:22-alpine (ou épinglée par digest)

### F044 · mineure · `Dockerfile:4`

- **Règle** : LEARNED-15 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Docker Security
- **Problème** : `COPY . .` sans `.dockerignore` (absent de l'arborescence) copie tout le dépôt dans l'image, dont `.git/` (historique complet), `dist/` avec sa sourcemap et tout `.env` local éventuel : ces fichiers se retrouvent dans les couches de l'image et sous la racine servie par le serveur de dev.
- **Extrait** : `COPY . .`
- **Correction** : Créer un `.dockerignore` contenant `.git`, `.github`, `node_modules`, `dist`, `.env*`, `*.pem`, `*.key`, et copier de façon ciblée : `COPY . .` → `COPY package.json package-lock.json ./` puis `COPY index.html vite.config.js ./`, `COPY src ./src` et `COPY public ./public` ; vérifier : `docker run --rm --entrypoint ls image -a /app` ne liste ni `.git` ni `.env`.

### F045 · mineure · `dist/assets/index-B_TXm7Th.js.map`

- **Règle** : SEC-21 · **Référence** : OWASP A01:2025, OWASP A02:2025
- **Problème** : `build.sourcemap: true` (vite.config.js:11) génère `dist/assets/index-B_TXm7Th.js.map` (4 Mo). La boucle FTP de la CI publie cette sourcemap sans filtre (deploy.yml:27) : le code source complet devient public et le déploiement s'alourdit.
- **Autres emplacements** : `vite.config.js:11`, `.github/workflows/deploy.yml:27`
- **Correction** : sourcemap: true, → sourcemap: false, ; for f in $(find dist -type f) → for f in $(find dist -type f ! -name '*.map') Méthode de référence : Désactiver les sourcemaps du build de production (`build.sourcemap: false` Vite, `devtool: false` webpack, `GENERATE_SOURCEMAP=false` CRA) ou ne pas les déployer, retirer les `.map` de git et ajouter `*.map` au `.gitignore`. Vérifier : `GET /assets/app.js.map` renvoie 404.

### F046 · mineure · `index.html:4`

- **Règle** : LEARNED-72 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : La page ne définit aucune Content-Security-Policy (ni balise meta, ni configuration serveur dans le dépôt), alors qu'elle charge trois scripts tiers (lignes 8 à 10) et que le bundle contient un sink XSS alimenté par l'API (`dangerouslySetInnerHTML` sur `evenement.description`, `src/components/ListeEvenements.jsx:34`). Une description d'événement piégée ou un script tiers compromis peut donc exécuter du code sans restriction, lire `localStorage.jeton` et l'exfiltrer vers n'importe quel domaine. `dist/index.html` a le même défaut.
- **Extrait** : `<meta charset="UTF-8" />`
- **Correction** : Ajouter dans le `<head>` : `<meta charset="UTF-8" />` → `<meta charset="UTF-8" /><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://www.googletagmanager.com https://connect.facebook.net; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.maison-assos.example; img-src 'self' https: data:; object-src 'none'; base-uri 'self'">` (de préférence en en-tête HTTP côté hébergement, avec `frame-ancestors 'none'`). Vérifier : une description contenant `<img src=x onerror=alert(1)>` est bloquée et signalée dans la console comme violation CSP.

### F047 · mineure · `index.html:8`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025
- **Problème** : Les trois scripts tiers d'index.html (lignes 8, 9, 10) sont chargés sans attribut integrity (SRI).
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : &lt;script src="https://…">&lt;/script> → &lt;script src="https://…" integrity="sha384-…" crossorigin="anonymous">&lt;/script> (ou auto-hébergement) Méthode de référence : Third Party JavaScript Management CS : héberger le script localement ou figer la version et ajouter SRI : `<script src="https://cdn…/lib@3.7.1/lib.min.js">` → `<script src="https://cdn…/lib@3.7.1/lib.min.js" integrity="sha384-…" crossorigin="anonymous">` (hash SHA-384 du fichier exact, en base64). Vérifier : chaque script externe porte `integrity` et `crossorigin`, et un hash altéré bloque le chargement.

### F048 · mineure · `src/components/Connexion.jsx:13`

- **Règle** : SEC-13 · **Référence** : OWASP A07:2025 (Authentication Failures)
- **Problème** : La fonction `envoyer` stocke le jeton d'authentification `data.jeton` dans `localStorage` (et l'objet `data.utilisateur` à la ligne 14) : tout script exécuté sur la page (XSS, dépendance tierce compromise) peut le lire et usurper la session de l'utilisateur, alors qu'un cookie `HttpOnly` resterait hors de portée du JavaScript.
- **Extrait** : `localStorage.setItem("jeton", data.jeton);`
- **Correction** : Faire poser le jeton par le serveur dans un cookie `HttpOnly; Secure; SameSite=Lax` et ne plus le stocker côté client : `const { data } = await api.post("/auth/connexion", { email, motDePasse }); localStorage.setItem("jeton", data.jeton);` → `const { data } = await api.post("/auth/connexion", { email, motDePasse }, { withCredentials: true });` (supprimer les deux `localStorage.setItem`, garder l'utilisateur dans l'état React via `onConnexion(data.utilisateur)`). Vérifier : après connexion, `localStorage.getItem("jeton")` renvoie `null` dans la console et l'en-tête `Set-Cookie` porte `HttpOnly; Secure; SameSite=Lax`.

### F049 · mineure · `src/components/Connexion.jsx:22`

- **Règle** : LEARNED-123 · **Référence** : OWASP A07:2025 (Authentication Failures)
- **Problème** : La fonction `deconnecter` se limite à vider `localStorage` sans appeler de route serveur d'invalidation : un jeton déjà copié ou volé reste valable après la déconnexion, sans que l'utilisateur puisse le révoquer.
- **Extrait** : `localStorage.clear();`
- **Correction** : Invalider le jeton côté serveur avant de nettoyer le client : `function deconnecter() { localStorage.clear(); onConnexion(null); }` → `async function deconnecter() { try { await api.post("/auth/deconnexion"); } finally { localStorage.clear(); onConnexion(null); } }` (route serveur qui révoque le jeton ou détruit la session). Vérifier : rejouer une requête authentifiée avec l'ancien jeton après déconnexion renvoie 401.

### F050 · mineure · `src/config.js:4`

- **Règle** : LEARNED-80 · **Référence** : OWASP A07:2025 Authentication Failures
- **Problème** : Le payload décodé de `ADMIN_TOKEN` (`sub: service-admin`, `role: admin`, `iat`) ne contient aucun claim `exp` : ce jeton admin, déjà publié dans le bundle `dist/` et sa sourcemap, reste valable indéfiniment et ne peut être révoqué qu'en changeant le secret de signature côté API.
- **Extrait** : `export const ADMIN_TOKEN = "eyJh***`
- **Correction** : Changer le secret de signature de l'API pour invalider ce jeton, puis supprimer la constante : `export const ADMIN_TOKEN = "eyJ…"` → aucun jeton dans le front, l'API émettant à la connexion un jeton court signé avec `{ expiresIn: "15m" }`. Vérifier : l'ancien jeton rejoué sur une route admin renvoie 401 et le payload d'un nouveau jeton décodé contient `exp`.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `src/components/Administration.jsx:12` (sql-concat) : Ce n'est pas une requête SQL : c'est la construction d'une URL REST côté navigateur (`adminApi.delete("/inscriptions/" + id)`), et `id` vient de la réponse de l'API (`i.id`), pas d'une saisie ni de l'URL. Le contrôle d'autorisation de la suppression relève du serveur, absent de ce fichier.

</details>

## Green IT

### F051 · critique · `src/components/ListeEvenements.jsx:11`

- **Règle** : GREEN-11 · **Référence** : RGESN 6.1 / CNUMR BP 4022
- **Problème** : Le useEffect de ListeEvenements n'a pas de tableau de dépendances : chaque rendu relance api.get("/evenements"), dont la réponse fait setEvenements et déclenche un nouveau rendu, d'où une boucle infinie de requêtes réseau tant que le composant est monté.
- **Extrait** : `useEffect(() => {`
- **Correction** : `useEffect(() => { api.get("/evenements").then(...) })` → `useEffect(() => { api.get("/evenements").then((reponse) => setEvenements(reponse.data)); }, [])` ; vérifier dans l'onglet Réseau qu'une seule requête /evenements part au chargement.

### F052 · majeure · `.gitignore:1`

- **Règle** : LEARNED-65 · **Référence** : OWASP Cheat Sheet Secrets Management
- **Problème** : Le .gitignore ne contient ni `dist/` ni `.env*`. Le dossier de build `dist/` (17,6 Mo, avec la sourcemap et le jeton embarqué) est donc commité.
- **Extrait** : `node_modules/`
- **Autres emplacements** : `dist/`
- **Correction** : .gitignore `node_modules/` → `node_modules/\ndist/\n.env*\n*.pem\n*.key` puis git rm -r --cached dist

### F053 · majeure · `dist/img/bandeau-1.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : Les trois visuels du bandeau sont des PNG de 3,3 à 4 Mo, présents dans public/img/ et dupliqués dans dist/img/. Bandeau.jsx:4 les affiche sur la page d'accueil.
- **Autres emplacements** : `dist/img/bandeau-2.png`, `dist/img/bandeau-3.png`, `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`, `src/components/Bandeau.jsx:4`
- **Correction** : { src: "/img/bandeau-1.png" } → { src: "/img/bandeau-1.webp" } (conversion WebP/AVIF redimensionnée à la largeur affichée, < 200 Ko) Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F054 · majeure · `index.html:8`

- **Règle** : LEARNED-19 · **Référence** : OWASP A03:2025 Software Supply Chain Failures
- **Problème** : Trois scripts de tracking tiers (gtag, Hotjar, pixel Facebook, index.html:8-10) sont chargés de façon bloquante sur toutes les vues, sans consentement. Ils ajoutent des requêtes et du JS, et peuvent lire le DOM, y compris sur la connexion et l'administration.
- **Extrait** : `<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script>`
- **Autres emplacements** : `index.html:9`, `index.html:10`
- **Correction** : &lt;script src="https://www.googletagmanager.com/gtag/js?id=…">&lt;/script>&lt;script src="…hotjar…">&lt;/script>&lt;script src="…fbevents.js">&lt;/script> → suppression de Hotjar et du pixel Facebook ; mesure d'audience chargée en async après consentement

### F055 · majeure · `package.json:16`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5, CNUMR BP 040
- **Problème** : jQuery est déclaré (package.json:16) et embarqué dans le bundle (App.jsx:2) pour un unique défilement animé vers le haut.
- **Extrait** : `"jquery": "3.6.0",`
- **Autres emplacements** : `src/App.jsx:2`
- **Correction** : import $ from "jquery"; $("html, body").animate({ scrollTop: 0 }, 600) → window.scrollTo({ top: 0, behavior: "smooth" }) et suppression de "jquery" de package.json

### F056 · majeure · `package.json:17`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5, CNUMR BP 040
- **Problème** : lodash est déclaré en entier (package.json:17) et importé en entier (ListeEvenements.jsx:2) pour orderBy, filter et xor, que le JS natif couvre.
- **Extrait** : `"lodash": "4.17.20",`
- **Autres emplacements** : `src/components/ListeEvenements.jsx:2`
- **Correction** : import _ from "lodash"; _.filter(evenements, …) → evenements.filter(…) / [...].sort(…), puis suppression de "lodash"

### F057 · majeure · `package.json:18`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5, CNUMR BP 040
- **Problème** : moment est déclaré (package.json:18) et importé avec toutes ses locales (main.jsx:6, App.jsx:3, ListeEvenements.jsx:3) pour un seul formatage de date. Intl fait la même chose nativement.
- **Extrait** : `"moment": "2.29.1",`
- **Autres emplacements** : `src/App.jsx:3`, `src/components/ListeEvenements.jsx:3`, `src/main.jsx:6`
- **Correction** : import "moment/min/locales"; import moment from "moment"; moment.locale("fr"); moment(d).format(…) → new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short" }).format(new Date(d)), puis suppression de "moment"

### F058 · majeure · `src/App.jsx:7`

- **Règle** : LEARNED-66 · **Référence** : RGESN 6.5 / CNUMR BP 4017
- **Problème** : Graphique et Administration sont importés statiquement dans App.jsx:7, et chart.js/react-chartjs-2 dans Graphique.jsx:2. Toute la bibliothèque de graphiques est donc dans le bundle principal dès l'accueil, même si l'onglet Statistiques n'est jamais ouvert.
- **Extrait** : `import Graphique from "./components/Graphique";`
- **Autres emplacements** : `src/components/Graphique.jsx:2`
- **Correction** : import Graphique from "./components/Graphique"; → const Graphique = lazy(() => import("./components/Graphique")); (idem Administration) + &lt;Suspense fallback={…}>

### F059 · majeure · `src/config.js:8`

- **Règle** : GREEN-12 · **Référence** : RGESN 6.1 / CNUMR BP 4022
- **Problème** : RAFRAICHISSEMENT_MS = 5000 (config.js:8) fait interroger /stats/frequentation par Graphique toutes les 5 s (Graphique.jsx:16), même onglet masqué. Le graphique est réécrit sans qu'on puisse arrêter la mise à jour.
- **Extrait** : `export const RAFRAICHISSEMENT_MS = 5000;`
- **Autres emplacements** : `src/components/Graphique.jsx:16`
- **Correction** : export const RAFRAICHISSEMENT_MS = 5000; → export const RAFRAICHISSEMENT_MS = 60000; et setInterval(charger, …) → setInterval(() => { if (!document.hidden && !pause) charger(); }, RAFRAICHISSEMENT_MS) + bouton Pause

### F060 · majeure · `src/main.jsx:3`

- **Règle** : LEARNED-74 · **Référence** : RGESN 6.5, CNUMR BP 4018
- **Problème** : Toute la feuille Bootstrap (~230 Ko non compressés, ~30 Ko gzip) est importée globalement alors que le code n'utilise que 4 classes du framework : `container` (App.jsx:39), puis `table` et `btn btn-sm btn-danger` dans la seule vue Administration, réservée aux admins. Chaque visiteur télécharge et analyse des centaines de règles CSS jamais appliquées. Le constat F114 ne vise que le JS de Bootstrap, pas sa feuille CSS.
- **Extrait** : `import "bootstrap/dist/css/bootstrap.css";`
- **Correction** : `import "bootstrap/dist/css/bootstrap.css";` → supprimer cet import et écrire en CSS maison les 3 règles nécessaires (`.container{max-width:1140px;margin:auto;padding:0 1rem}`, `.table`, `.btn-danger`), ou importer seulement les partiels Sass utiles (`@import "bootstrap/scss/containers"; @import "bootstrap/scss/tables"; @import "bootstrap/scss/buttons";`) ; vérifier le poids CSS de l'accueil dans l'onglet Réseau et dans l'onglet Coverage.

### F061 · mineure · `.github/workflows/deploy.yml:21`

- **Règle** : OTHER
- **Problème** : `npm install` sans cache npm (`setup-node` n'a pas `cache: npm`) re-télécharge et résout toutes les dépendances à chaque exécution du workflow, ce qui consomme du réseau et du CPU de CI inutilement.
- **Extrait** : `- run: npm install`
- **Correction** : `- uses: actions/setup-node@v3 with: node-version: 18` → ajouter `cache: npm`, et `- run: npm install` → `- run: npm ci` ; vérifier la durée de l'étape d'installation et le message « Cache restored » dans les logs de la seconde exécution.

### F062 · mineure · `.github/workflows/deploy.yml:28`

- **Règle** : OTHER
- **Problème** : La boucle `for f in $(find dist -type f)` lance un `curl` (donc une connexion FTP) par fichier et renvoie tout `dist` à chaque déploiement, même les fichiers inchangés, ce qui gaspille du transfert et du temps de CI.
- **Extrait** : `curl -T "$f" "ftp://ftp.maison-assos.example/www/${f#dist/}"`
- **Correction** : `for f in $(find dist -type f); do curl -T ...; done` → `lftp -e "mirror -R --only-newer --parallel=4 dist /www; quit" -u "$FTP_USER,$FTP_PASSWORD" ftp.maison-assos.example` (une seule connexion, seuls les fichiers modifiés envoyés) ; vérifier en comparant la durée de l'étape et le volume transféré sur deux déploiements consécutifs identiques.

### F063 · mineure · `Dockerfile:4`

- **Règle** : OTHER · **Référence** : CNUMR BP 4018
- **Problème** : `COPY . .` précède `npm install` : toute modification d'un fichier source invalide la couche des dépendances et relance l'installation complète à chaque build, et sans `.dockerignore` visible, `node_modules`, `dist/` et les images PNG de plusieurs Mo sont aussi copiés dans l'image.
- **Extrait** : `COPY . .`
- **Correction** : `COPY . .` + `RUN npm install` → `COPY package*.json ./` + `RUN npm ci` + `COPY . .`, et ajouter un `.dockerignore` (`node_modules`, `dist`, `.git`) ; vérifier avec `docker build` répété (couche npm en cache) et `docker image ls` (taille).

### F064 · mineure · `index.html:7`

- **Règle** : GREEN-08 · **Référence** : RGESN 4.8, RGESN 6.7, CNUMR BP 029
- **Problème** : index.html:7 charge depuis Google Fonts trois familles (Poppins en 9 graisses, Merriweather en 4, Caveat), utilisées dans app.css:7. Ce chargement ajoute des téléchargements tiers et transmet l'IP de chaque visiteur à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&family=Merriweather:wght@300;400;700;900&`
- **Autres emplacements** : `src/styles/app.css:7`
- **Correction** : &lt;link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;…"> → @font-face auto-hébergé (Poppins 400/700 en woff2, font-display: swap), Caveat/Merriweather retirées ou remplacées par une pile système Méthode de référence : Police système `font-family: system-ui, sans-serif` ; sinon 1 famille, 2 graisses max, WOFF2 auto-hébergé sous-ensemblé latin (`pyftsubset`) : `@font-face { font-family: Inter; src: url(/f/inter-latin.woff2) format('woff2'); font-display: swap; }`, preload de cette seule police de texte. Mesurer : nombre et poids des polices (onglet Réseau, filtre Police).

### F065 · mineure · `package.json:12`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5, CNUMR BP 040
- **Problème** : Le paquet Font Awesome complet (package.json:12) est importé via `all.css` (main.jsx:5). Toutes les familles de polices sont ainsi embarquées, dont les ttf brands, regular et solid de 68 à 420 Ko dans dist/assets, pour quelques pictogrammes seulement.
- **Extrait** : `"@fortawesome/fontawesome-free": "6.5.1",`
- **Autres emplacements** : `src/main.jsx:5`, `dist/assets/fa-brands-400-DtZKBM2a.ttf`, `dist/assets/fa-regular-400-BMFokQJ2.ttf`, `dist/assets/fa-solid-900-DM0teJdg.ttf`
- **Correction** : import "@fortawesome/fontawesome-free/css/all.css"; → import "@fortawesome/fontawesome-free/css/fontawesome.css"; import "@fortawesome/fontawesome-free/css/solid.css"; import "@fortawesome/fontawesome-free/css/regular.css"; (ou icônes SVG individuelles) Méthode de référence : API native : `$('#x').on('click', f)` → `document.querySelector('#x').addEventListener('click', f)`, `$.ajax` → `fetch`, `moment(d).format('DD/MM/YYYY')` → `new Intl.DateTimeFormat('fr-FR').format(d)`, `_.cloneDeep` → `structuredClone` (données simples), `_.get(o, 'a.b')` → `o?.a?.b` ; sinon `import debounce from 'lodash/debounce'` ou `dayjs`. Mesurer : poids du bundle (source-map-explorer).

### F066 · mineure · `package.json:13`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5, CNUMR BP 040
- **Problème** : axios est déclaré alors que fetch natif suffit pour les appels de src/api.js ; la dépendance ajoute du poids JS inutile côté navigateur.
- **Extrait** : `"axios": "0.21.1",`
- **Correction** : `axios.get(url)` → `fetch(url).then(r => r.json())` puis `npm uninstall axios` ; vérifier le poids du bundle.

### F067 · mineure · `src/App.jsx:44`

- **Règle** : GREEN-11 · **Référence** : RGESN 6.1, CNUMR BP 4022
- **Problème** : ListeEvenements est démonté dès qu'on quitte l'onglet Agenda (rendu conditionnel `vue === "agenda"`) et ne met rien en cache. Chaque retour sur l'onglet refait le GET /evenements complet (liste entière, non paginée), alors que les données sont déjà venues. Ce problème persiste une fois corrigé le tableau de dépendances (F071).
- **Extrait** : `<ListeEvenements categorie={categorie} />`
- **Correction** : `useEffect(() => { api.get("/evenements")… })` → données remontées dans App ou cache par URL : `useQuery({ queryKey: ['evenements'], queryFn, staleTime: 5 * 60_000 })` (React Query), ou `Map` module clé = URL ; vérifier dans l'onglet Réseau qu'aucune requête /evenements ne part en alternant Agenda ↔ Statistiques.

### F068 · mineure · `src/api.js:13`

- **Règle** : GREEN-22 · **Référence** : CNUMR BP 103
- **Problème** : L'intercepteur de réponse de `api` logge dans la console l'URL et le corps entier de chaque réponse, y compris en production, ce qui coûte du CPU/mémoire à chaque appel et retient les payloads en mémoire.
- **Extrait** : `console.log("API", reponse.config.url, reponse.data);`
- **Correction** : `api.interceptors.response.use((reponse) => { console.log("API", reponse.config.url, reponse.data); return reponse; })` → `api.interceptors.response.use((reponse) => reponse)` (ou garder le log sous `if (import.meta.env.DEV)`), avec la règle ESLint `no-console` ; vérifier que la console du navigateur reste vide en build de production.

### F069 · mineure · `src/components/Administration.jsx:8`

- **Règle** : GREEN-15 · **Référence** : RGESN 4.2
- **Problème** : L'effet charge toute la liste des inscriptions sans limit/page, puis `inscrits.map` crée une ligne de tableau par inscrit dans le DOM : le JSON transféré et le DOM grossissent avec le nombre d'inscriptions.
- **Extrait** : `adminApi.get("/inscriptions").then((r) => setInscrits(r.data));`
- **Correction** : `adminApi.get("/inscriptions")` → `adminApi.get("/inscriptions", { params: { limit: 20, page } })` avec un état `page`, des boutons Précédent/Suivant sous le tableau et un plafond `LIMIT 20 OFFSET :offset` imposé côté serveur ; vérifier dans l'onglet Réseau que la réponse JSON ne contient que 20 lignes.

### F070 · mineure · `src/components/Graphique.jsx:2`

- **Règle** : LEARNED-21 · **Référence** : RGESN 6.5 / CNUMR BP 4017
- **Problème** : `registerables` enregistre tous les types de graphiques, échelles et plugins de Chart.js alors que `Graphique` n'affiche qu'un histogramme (`Bar`) ; le bundle JS embarque du code inutilisé téléchargé par chaque visiteur.
- **Extrait** : `import { Chart, registerables } from "chart.js";`
- **Correction** : `Chart.register(...registerables)` → `import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js"; Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);` ; vérifier avec source-map-explorer la baisse du poids du bundle.

### F071 · mineure · `src/components/ListeEvenements.jsx:16`

- **Règle** : GREEN-19 · **Référence** : RGESN 6.5 / CNUMR BP 076
- **Problème** : Toute la liste des événements est récupérée puis filtrée par catégorie et triée côté client (et recalculée à chaque rendu), sans pagination ni paramètre de filtre transmis à l'API.
- **Extrait** : `_.filter(evenements, (e) => !categorie || e.categorie === categorie),`
- **Correction** : `api.get("/evenements")` → `api.get("/evenements", { params: { categorie, limit: 20, order: "date" } })` avec `[categorie]` en dépendances, filtre/tri/LIMIT côté serveur ; vérifier la taille de la réponse JSON dans l'onglet Réseau.

### F072 · mineure · `src/components/ListeEvenements.jsx:29`

- **Règle** : GREEN-03 · **Référence** : RGESN 6.4 / CNUMR BP 037
- **Problème** : Les affiches de la liste d'événements sont chargées toutes d'un coup, sans loading="lazy" ni width/height, y compris celles hors écran.
- **Extrait** : `<img src={evenement.affiche} className="affiche" />`
- **Correction** : `<img src={evenement.affiche} className="affiche" />` → `<img src={evenement.affiche} className="affiche" width="400" height="300" loading="lazy" decoding="async" alt={evenement.titre} />` ; vérifier les requêtes initiales dans l'onglet Réseau.

### F073 · mineure · `src/main.jsx:4`

- **Règle** : LEARNED-21 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : Le point d'entrée importe tout le JS de Bootstrap par effet de bord (`import "bootstrap"`) sans qu'aucun symbole ni plugin (modal, collapse…) ne soit utilisé dans ce fichier, ce qui alourdit le bundle envoyé au navigateur.
- **Extrait** : `import "bootstrap";`
- **Correction** : `import "bootstrap";` → supprimer la ligne (ou `import Modal from "bootstrap/js/dist/modal"` dans le seul composant qui l'utilise) ; vérifier le poids du bundle avec source-map-explorer après `npm run build`.

### F074 · mineure · `vite.config.js:12`

- **Règle** : GREEN-10 · **Référence** : RGESN 6.5, CNUMR BP 077
- **Problème** : Le seuil d'alerte de taille de chunk passe de 500 Ko à 5 Mo. L'avertissement de Vite sur le bundle unique, qui contient moment avec toutes ses locales, lodash, jQuery, chart.js et Bootstrap, est ainsi masqué. L'obésité du JS n'est plus signalée au build, alors qu'aucun découpage (manualChunks, import()) n'est configuré.
- **Extrait** : `chunkSizeWarningLimit: 5000,`
- **Correction** : `chunkSizeWarningLimit: 5000,` → supprimer la ligne (valeur par défaut 500) et découper le bundle (`React.lazy(() => import('./components/Graphique'))`, `build.rollupOptions.output.manualChunks`) ; vérifier que `vite build` n'affiche plus d'avertissement et mesurer avec `npx vite-bundle-visualizer`.

<details><summary>7 pistes du pré-scan regex écartées après lecture du code</summary>

- `package.json:14` (GREEN-05) : bootstrap : usage réel non vérifiable depuis package.json seul (framework CSS pouvant servir au style de l'app), pas de preuve d'usage trivial.
- `src/App.jsx:3` (full-lib-import) : Retenu comme constat GREEN-05 (moment n'est utilisé que pour locale).
- `src/App.jsx:26` (img-no-lazy) : Logo SVG minuscule dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading attendu.
- `src/components/Bandeau.jsx:20` (img-no-lazy) : Le bandeau est en haut de page (au-dessus de la ligne de flottaison) : pas de loading="lazy" à exiger (LEARNED-83). Le problème réel est le format/poids des images, traité à part.
- `src/components/ListeEvenements.jsx:2` (?) : Retenu comme constat GREEN-05 (lodash pour 3 usages triviaux).
- `src/components/ListeEvenements.jsx:3` (?) : Retenu comme constat GREEN-05 (moment pour un seul format).
- `src/components/ListeEvenements.jsx:29` (?) : Retenu comme GREEN-03 (affiches de liste hors écran sans lazy).

</details>

## Méthode

- Inventaire : 40 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 45 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 22 pistes soumises aux appels LLM, qui les confirment ou les écartent (14 écartées, listées sous chaque axe).
- 2 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 24 regroupements par cause racine, 2 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 13.30 $, durée : 353 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 4 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 7 faux positifs retirés, 0 constats changés d'axe, 11 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>7 constats retirés par la relecture</summary>

- `src/components/ListeEvenements.jsx:32` (LEARNED-110) La date est formatée avec moment sans fixer la locale dans ce fichier : les noms de jours et de mois s'affichent en anglais (« Monday 5 May ») au milieu d'un texte français, sans balisage de langue. — **raison** : src/main.jsx:6 importe `moment/min/locales` et src/App.jsx:12 appelle `moment.locale("fr")`. Dans cette SPA à bundle unique (un seul point d'entrée), ce réglage global s'applique à tous les appels, y compris celui de ListeEvenements, et le bundle dist contient bien « janvier ». Les dates s'affichent en français, donc WCAG 3.1.2 n'est pas en échec (voir LEARNED-102).
- `src/components/FiltreCategorie.jsx:15` (A11Y-18) L'icône Font Awesome décorative du chevron n'est pas masquée aux technologies d'assistance et peut être lue comme un caractère parasite. — **raison** : Le chevron Font Awesome est rendu en pseudo-élément ::before avec un glyphe de la zone d'usage privé, à l'intérieur d'un div déjà signalé (`src/components/FiltreCategorie.jsx:14`). Il n'y a ni rôle inexistant, ni attribut aria-* erroné, ni aria-hidden sur un élément focusable : A11Y-18 ne s'applique pas. Ajouter aria-hidden est une bonne pratique, mais aucun critère WCAG A/AA n'est démontré en échec.
- `dist/assets/index-B_TXm7Th.js.map:1` (SEC-01) JWT présent dans un fichier généré/minifié commité : la valeur est déjà publiée. — **raison** : Doublon de `dist/assets/index-B_TXm7Th.js:234` et `src/config.js:4` : c'est le même JWT `ADMIN_TOKEN` (une seule occurrence dans la sourcemap, issue de `src/config.js:4`). Même cause racine, même révocation ; la sourcemap est déjà couverte par `dist/assets/index-B_TXm7Th.js.map`/`vite.config.js:11`. À fusionner dans `src/config.js:4` (LEARNED-95) au lieu de compter un quatrième critique.
- `src/api.js:19` (SEC-01) `adminApi` envoie un jeton d'administration statique `ADMIN_TOKEN` importé de `./config` : il est embarqué dans le bundle servi au navigateur (`dist/assets/index-*.js` et sa sourcemap sont commités), donc tout visiteur peut l'extraire et appeler les routes `/admin` sans se connecter (la valeur est définie dans `src/config.js`, à révoquer là-bas). — **raison** : Doublon de `src/config.js:4` : `src/api.js:19` ne contient aucun secret, il ne fait qu'utiliser `ADMIN_TOKEN` défini dans `src/config.js:4` (la description le reconnaît elle-même). L'usage doit être cité dans la description de `src/config.js:4`, pas compté comme un secret en dur distinct sous SEC-01.
- `src/api.js:13` (LEARNED-13) L'intercepteur de réponse de l'instance `api` journalise dans la console du navigateur le corps entier de chaque réponse (`reponse.data`), sans filtre : les réponses qui passent par `api` (jeton de connexion, données d'autres inscrits) restent lisibles dans la console et par tout script ou extension qui la collecte ; `adminApi`, créée séparément, n'est pas concernée. — **raison** : L'impact décrit n'existe pas dans le code : l'instance `api` ne sert qu'à `/evenements`, `/stats/frequentation` (données publiques) et `/auth/connexion` (le propre jeton de l'utilisateur, déjà lisible dans `localStorage`). Les « données d'autres inscrits » passent par `adminApi`, qui n'a pas cet intercepteur. Le log reste dans la console du navigateur, sans collecte : exclu par LEARNED-73.
- `src/api.js:7` (SEC-13) Le jeton de session est lu dans `localStorage` puis placé dans l'en-tête `Authorization` : il est lisible par n'importe quel script exécuté dans la page, donc une XSS ou une dépendance tierce compromise suffit à voler la session de l'utilisateur. — **raison** : Doublon de `src/components/Connexion.jsx:13` : même cause racine (jeton de session conservé dans `localStorage`). `src/api.js:7` n'en est que la lecture ; le choix de stockage est fait à `Connexion.jsx:13`. Un seul constat suffit, avec la lecture citée dans sa description.
- `dist/assets/index-B_TXm7Th.js:234` (SEC-01) JWT présent dans un fichier généré/minifié commité : la valeur est déjà publiée. — **raison** : Doublon de `src/config.js:4` : c'est le même `ADMIN_TOKEN` défini à `src/config.js:4`, simplement recopié par le build dans le bundle. Même cause racine et même correction (révoquer le jeton, le sortir du code client). Le constat jumeau sur la sourcemap a déjà été retiré pour cette raison ; l'emplacement `dist/assets/index-B_TXm7Th.js` doit être cité dans la description de `src/config.js:4` (LEARNED-161/LEARNED-95), pas compté comme un second constat critique.

</details>
