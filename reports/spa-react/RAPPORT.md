# Rapport d'audit — `spa-react`

> **Note globale : E** (12/100) · accessibilité · sécurité · green IT

| | |
|---|---|
| Dépôt | `https://github.com/RoxaneGall/audit-04-spa-react` @ `0ffb5e5` |
| Périmètre | 24 fichiers, 11.3 Mo |
| Technologies | html, javascript, react, node (react) |
| Généré le | 04/12/2026 10:01 par un workflow agentique (pré-scan + 3 agents Claude Code `sonnet`) |

## Synthèse

| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |
|---|---|---|---|---|
| ♿ Accessibilité | 15/100 | 3 | 7 | 3 |
| 🔒 Sécurité | 20/100 | 4 | 3 | 5 |
| 🌱 Green IT | 0/100 | 3 | 5 | 4 |
| **Total** | **12/100** | **10** | **15** | **12** |

- ♿ **Accessibilité** : L'accessibilité est très insuffisante : la navigation par onglets et le filtre de catégories sont des <div> cliquables inutilisables au clavier, et l'indicateur de focus est supprimé globalement. S'ajoutent des images sans alt, des champs sans label, un bouton-icône sans nom, <html> sans lang, des contrastes insuffisants et un carrousel auto sans pause.
- 🔒 **Sécurité** : Posture très faible : un jeton JWT admin est embarqué dans le bundle client et l'accès admin repose uniquement sur un contrôle côté navigateur, une XSS stockée est possible via la description des événements, et le workflow CI (pull_request_target + secrets FTP affichés dans les logs) expose les identifiants de déploiement. S'ajoutent une API en HTTP clair, des dépendances vulnérables et un conteneur root basé sur node:latest.
- 🌱 **Green IT** : Le site est très peu sobre : 11 Mo d'images PNG de bandeau chargées d'un coup, un useEffect sans dépendances qui relance l'appel /evenements à chaque rendu (boucle infinie de requêtes), un polling à 5 s, et un bundle de ~950 Ko (jQuery, Moment, Lodash, Bootstrap JS, FontAwesome complet, Chart.js complet). Trois trackers tiers et 3 familles de polices (≈ 20 graisses) alourdissent encore chaque page.

## Plan d'action prioritaire

| # | Axe | Problème | Sévérité | Emplacements |
|---|---|---|---|---|
| 1 | 🌱 | [Images de bandeau PNG de 3,2 à 3,9 Mo chacune (11 Mo au total)](#green-01) | 🔴 critique | 4 |
| 2 | ♿ | [Navigation principale (onglets) en <div onClick> inutilisable au clavier](#a11y-01) | 🔴 critique | 3 |
| 3 | ♿ | [Filtre de catégories en <div onClick> (bouton et options) inutilisable au clavier](#a11y-02) | 🔴 critique | 3 |
| 4 | 🔒 | [Contrôle d'accès administrateur uniquement côté client](#sec-01) | 🔴 critique | 3 |
| 5 | 🔒 | [Jeton JWT admin codé en dur dans le bundle client](#sec-02) | 🔴 critique | 2 |
| 6 | 🌱 | [Polling toutes les 5 s sur les statistiques de fréquentation, même onglet masqué](#green-02) | 🔴 critique | 2 |
| 7 | ♿ | [Indicateur de focus supprimé globalement](#a11y-03) | 🔴 critique | 1 |
| 8 | 🔒 | [XSS via dangerouslySetInnerHTML sur la description des événements](#sec-03) | 🔴 critique | 1 |
| 9 | 🌱 | [useEffect sans tableau de dépendances : requête /evenements relancée à chaque rendu (boucle infinie)](#green-03) | 🔴 critique | 1 |
| 10 | 🌱 | [Bibliothèques lourdes pour un usage trivial (moment, lodash complet, jQuery, Bootstrap JS)](#green-04) | 🟠 majeure | 6 |

## ♿ Accessibilité

**Score : 15/100** — L'accessibilité est très insuffisante : la navigation par onglets et le filtre de catégories sont des <div> cliquables inutilisables au clavier, et l'indicateur de focus est supprimé globalement. S'ajoutent des images sans alt, des champs sans label, un bouton-icône sans nom, <html> sans lang, des contrastes insuffisants et un carrousel auto sans pause.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🔴 critique | Navigation principale (onglets) en <div onClick> inutilisable au clavier | `src/App.jsx`:28, `src/App.jsx`:29, … (+1) |
| [A11Y-02](#a11y-02) | 🔴 critique | Filtre de catégories en <div onClick> (bouton et options) inutilisable au clavier | `src/components/FiltreCategorie.jsx`:14, `src/components/FiltreCategorie.jsx`:19, … (+1) |
| [A11Y-03](#a11y-03) | 🔴 critique | Indicateur de focus supprimé globalement | `src/styles/app.css`:15 |
| [A11Y-04](#a11y-04) | 🟠 majeure | Images sans attribut alt | `src/App.jsx`:26, `src/components/Bandeau.jsx`:20, … (+1) |
| [A11Y-05](#a11y-05) | 🟠 majeure | Bouton-icône sans nom accessible (favori, retour en haut) | `src/components/BoutonIcone.jsx`:3, `src/components/ListeEvenements.jsx`:33, … (+1) |
| [A11Y-06](#a11y-06) | 🟠 majeure | Champs de connexion sans <label> (placeholder seul) | `src/components/Connexion.jsx`:37, `src/components/Connexion.jsx`:44 |
| [A11Y-07](#a11y-07) | 🟠 majeure | Contrastes de texte insuffisants | `src/styles/app.css`:127, `src/styles/app.css`:89 |
| [A11Y-08](#a11y-08) | 🟠 majeure | Carrousel automatique sans pause ni respect de prefers-reduced-motion | `src/components/Bandeau.jsx`:14, `src/components/BoutonIcone.jsx`:1 |
| [A11Y-09](#a11y-09) | 🟠 majeure | <html> sans attribut lang | `index.html`:2 |
| [A11Y-10](#a11y-10) | 🟠 majeure | Erreur de connexion non affichée ni annoncée | `src/components/Connexion.jsx`:47 |
| [A11Y-11](#a11y-11) | 🟡 mineure | Structure : h1 absent hors vue Agenda, landmarks et changements de vue | `src/App.jsx`:25, `src/components/Graphique.jsx`:33, … (+1) |
| [A11Y-12](#a11y-12) | 🟡 mineure | Graphique sans alternative textuelle et couleurs peu contrastées | `src/components/Graphique.jsx`:41 |
| [A11Y-13](#a11y-13) | 🟡 mineure | Lien externe target=_blank sans avertissement | `src/App.jsx`:44 |

<a id="a11y-01"></a>
### A11Y-01 — Navigation principale (onglets) en <div onClick> inutilisable au clavier

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/App.jsx`:28, `src/App.jsx`:29, `src/App.jsx`:31
- **Référence** : WCAG 2.1.1, 4.1.2 / RGAA 7.1, 12.x
- **Impact** : Les onglets Agenda / Statistiques / Administration ne sont ni focusables ni activables au clavier, et n'ont pas de rôle annoncé aux lecteurs d'écran : la navigation entre vues est impossible sans souris.

```
<div className={vue === "agenda" ? "onglet actif" : "onglet"} onClick={() => setVue("agenda")}>Agenda</div>
```

**Correction** : Utiliser de vrais boutons : <button type="button" className="onglet" aria-current={vue === "agenda" ? "page" : undefined} onClick={() => setVue("agenda")}>Agenda</button> (et réinitialiser le style bouton en CSS). Ajouter aria-label sur <nav>.

<a id="a11y-02"></a>
### A11Y-02 — Filtre de catégories en <div onClick> (bouton et options) inutilisable au clavier

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/components/FiltreCategorie.jsx`:14, `src/components/FiltreCategorie.jsx`:19, `src/components/FiltreCategorie.jsx`:21
- **Référence** : WCAG 2.1.1, 4.1.2 / RGAA 7.1
- **Impact** : Impossible d'ouvrir la liste ou de choisir une catégorie au clavier ou avec une technologie d'assistance ; l'état ouvert/fermé n'est pas annoncé.

```
<div className="filtre-bouton" onClick={() => setOuvert(!ouvert)}>…</div> / <div className="filtre-option" onClick={() => choisir(c)}>
```

**Correction** : Remplacer par un <select> natif avec <label>, ou des <button> avec aria-expanded/aria-controls, la liste en <ul> de <button>, fermeture à Échap.

<a id="a11y-03"></a>
### A11Y-03 — Indicateur de focus supprimé globalement

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/styles/app.css`:15
- **Référence** : WCAG 2.4.7, 2.4.11 / RGAA 10.7
- **Impact** : Aucun élément ne montre le focus clavier (liens, boutons, champs) : l'utilisateur au clavier ne sait jamais où il se trouve.

```
*:focus { outline: none !important; box-shadow: none !important; }
```

**Correction** : Supprimer la règle, ou : *:focus-visible { outline: 3px solid var(--bleu); outline-offset: 2px; } (contraste ≥ 3:1 avec le fond).

<a id="a11y-04"></a>
### A11Y-04 — Images sans attribut alt

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/App.jsx`:26, `src/components/Bandeau.jsx`:20, `src/components/ListeEvenements.jsx`:29
- **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Impact** : Le logo, les affiches d'événements et le bandeau sont annoncés par leur nom de fichier ou ignorés ; les images cachées du carrousel (opacity:0) restent lues.

```
<img src="/img/logo.svg" className="logo" /> ; <img key={image.src} src={image.src} … /> ; <img src={evenement.affiche} className="affiche" />
```

**Correction** : Logo : alt="Agenda des assos – accueil". Affiches : alt={`Affiche : ${evenement.titre}`} (ou alt="" si redondant). Bandeau : alt={image.texte} sur l'image visible et alt="" + aria-hidden sur les autres (ou supprimer le <p> redondant).

<a id="a11y-05"></a>
### A11Y-05 — Bouton-icône sans nom accessible (favori, retour en haut)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/components/BoutonIcone.jsx`:3, `src/components/ListeEvenements.jsx`:33, `src/App.jsx`:49
- **Référence** : WCAG 4.1.2, 1.1.1 / RGAA 11.9
- **Impact** : Le bouton n'a aucun texte : annoncé « bouton » seul (cœur favori, flèche haut). L'état favori n'est pas exposé.

```
<button type="button" className="bouton-icone" onClick={onClick}><i className={"fa " + icone}></i></button>
```

**Correction** : Ajouter une prop `libelle` : <button aria-label={libelle} aria-pressed={pressed}> et <i aria-hidden="true">. Ex. libelle="Ajouter aux favoris" / "Retour en haut de page".

<a id="a11y-06"></a>
### A11Y-06 — Champs de connexion sans <label> (placeholder seul)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/components/Connexion.jsx`:37, `src/components/Connexion.jsx`:44
- **Référence** : WCAG 1.3.1, 3.3.2, 1.3.5 / RGAA 11.1
- **Impact** : Le placeholder disparaît à la saisie et n'est pas un nom accessible fiable ; pas d'autocomplete non plus.

```
<input type="email" placeholder="E-mail" … /> <input type="password" placeholder="Mot de passe" … />
```

**Correction** : Ajouter <label htmlFor="email">E-mail</label> (visible ou classe sr-only) + id, autoComplete="email" / "current-password".

<a id="a11y-07"></a>
### A11Y-07 — Contrastes de texte insuffisants

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/styles/app.css`:127, `src/styles/app.css`:89
- **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Impact** : Pied de page, dates et lieux des événements (informations clés) quasi illisibles pour les personnes malvoyantes. Le texte blanc .bandeau-texte est posé sur des images variables sans fond de garantie de contraste.

```
.pied : #b0b8c1 sur #f4f6f8 ≈ 1.85:1 ; .date,.lieu : #9aa5b1 sur #fff ≈ 2.5:1 (seuil 4.5:1)
```

**Correction** : .pied { color: #4a5560; } .date,.lieu { color: #566370; } (≥ 4.5:1) ; ajouter un fond semi-opaque derrière .bandeau-texte.

<a id="a11y-08"></a>
### A11Y-08 — Carrousel automatique sans pause ni respect de prefers-reduced-motion

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/components/Bandeau.jsx`:14, `src/components/BoutonIcone.jsx`:1
- **Référence** : WCAG 2.2.2, 2.3.3 / RGAA 13.8, 4.10
- **Impact** : Contenu qui change toutes les 3 s sans contrôle (texte du bandeau illisible pour certains), animation infinie du bouton ; aucun media query prefers-reduced-motion.

```
setInterval(() => setCourant(...), 3000) ; .bouton-icone { animation: pulsation 1.5s infinite; }
```

**Correction** : Ajouter un bouton Pause/Lecture, arrêter l'auto-rotation si prefers-reduced-motion: reduce, et dans le CSS : @media (prefers-reduced-motion: reduce) { .bouton-icone { animation: none; } .bandeau img { transition: none; } }.

<a id="a11y-09"></a>
### A11Y-09 — <html> sans attribut lang

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:2
- **Référence** : WCAG 3.1.1 / RGAA 8.3
- **Impact** : Les lecteurs d'écran ne savent pas prononcer le contenu en français (mauvaise voix/prononciation).

```
<html>
```

**Correction** : <html lang="fr">

<a id="a11y-10"></a>
### A11Y-10 — Erreur de connexion non affichée ni annoncée

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/components/Connexion.jsx`:47
- **Référence** : WCAG 3.3.1, 1.4.1, 4.1.3 / RGAA 11.10, 11.11
- **Impact** : L'échec n'est signalé que par une bordure rouge : invisible pour les lecteurs d'écran et pour les personnes daltoniennes.

```
className={erreur ? "champ invalide" : "champ"} (aucun message texte, pas d'aria-invalid)
```

**Correction** : Afficher <p role="alert" id="erreur-connexion">E-mail ou mot de passe incorrect</p> et ajouter aria-invalid={erreur} aria-describedby="erreur-connexion" sur les champs.

<a id="a11y-11"></a>
### A11Y-11 — Structure : h1 absent hors vue Agenda, landmarks et changements de vue

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/App.jsx`:25, `src/components/Graphique.jsx`:33, `src/components/Administration.jsx`:17
- **Référence** : WCAG 1.3.1, 2.4.2, 2.4.6 / RGAA 9.1, 8.5
- **Impact** : Les vues Statistiques et Administration n'ont pas de h1 ; le changement de vue SPA n'est pas annoncé et ne déplace pas le focus ; document.title ne change pas.

```
<h1> uniquement dans vue === "agenda" ; <h2> dans stats/admin ; <nav className="menu"> sans aria-label
```

**Correction** : Un h1 par vue, aria-label="Navigation principale" sur <nav>, mettre à jour document.title et placer le focus sur le h1 lors du changement de vue.

<a id="a11y-12"></a>
### A11Y-12 — Graphique sans alternative textuelle et couleurs peu contrastées

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/components/Graphique.jsx`:41
- **Référence** : WCAG 1.1.1, 1.4.11 / RGAA 1.1, 3.3
- **Impact** : Le canvas Chart.js n'est pas lisible par les lecteurs d'écran ; les barres bleu pâle sur blanc sont sous 3:1.

```
<Bar data={donnees} /> avec backgroundColor ["#e8f1fb", …, "#a0c5e3"]
```

**Correction** : Ajouter role="img" aria-label sur le canvas et un tableau de données alternatif ; utiliser des couleurs ≥ 3:1 avec le fond.

<a id="a11y-13"></a>
### A11Y-13 — Lien externe target=_blank sans avertissement

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/App.jsx`:44
- **Référence** : WCAG 3.2.5 / RGAA 6.2
- **Impact** : L'ouverture dans un nouvel onglet n'est pas annoncée.

```
<a href="https://www.villebrune.example/associations" target="_blank" rel="noopener noreferrer">Annuaire des associations</a>
```

**Correction** : Ajouter « (nouvelle fenêtre) » dans le texte ou le title du lien.

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `src/components/Graphique.jsx` (form-field-no-label) : Faux positif : le <select id="periode"> est associé à <label htmlFor="periode">Période</label> (ligne 34).
- `index.html` (no-main-landmark) : Faux positif : <main className="container"> est rendu par src/App.jsx, ainsi que <header>, <nav> et <footer>.
- `src/styles/app.css` (low-contrast (sévérité critique du scanner)) : Constat conservé mais requalifié en majeure selon le barème (contraste < 4.5:1 sur texte courant).

</details>

## 🔒 Sécurité

**Score : 20/100** — Posture très faible : un jeton JWT admin est embarqué dans le bundle client et l'accès admin repose uniquement sur un contrôle côté navigateur, une XSS stockée est possible via la description des événements, et le workflow CI (pull_request_target + secrets FTP affichés dans les logs) expose les identifiants de déploiement. S'ajoutent une API en HTTP clair, des dépendances vulnérables et un conteneur root basé sur node:latest.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [SEC-01](#sec-01) | 🔴 critique | Contrôle d'accès administrateur uniquement côté client | `src/App.jsx`:14, `src/App.jsx`:33, … (+1) |
| [SEC-02](#sec-02) | 🔴 critique | Jeton JWT admin codé en dur dans le bundle client | `src/config.js`:4, `src/api.js`:21 |
| [SEC-03](#sec-03) | 🔴 critique | XSS via dangerouslySetInnerHTML sur la description des événements | `src/components/ListeEvenements.jsx`:34 |
| [SEC-04](#sec-04) | 🔴 critique | Workflow CI : pull_request_target + checkout du code de la PR + secrets affichés | _global_ |
| [SEC-05](#sec-05) | 🟠 majeure | Dépendances avec vulnérabilités connues (axios, lodash, moment) | `package.json`:8, `package.json`:11, … (+1) |
| [SEC-06](#sec-06) | 🟠 majeure | Dockerfile : conteneur root, image node:latest, serveur de dev exposé | `Dockerfile`:1, `Dockerfile`:8 |
| [SEC-07](#sec-07) | 🟠 majeure | API appelée en HTTP clair (identifiants et données personnelles en transit) | `src/config.js`:1 |
| [SEC-08](#sec-08) | 🟡 mineure | Scripts tiers (analytics/publicité) chargés sans SRI ni CSP | `index.html`:8, `index.html`:9, … (+1) |
| [SEC-09](#sec-09) | 🟡 mineure | Jeton de session et profil stockés dans localStorage | `src/components/Connexion.jsx`:14, `src/api.js`:7 |
| [SEC-10](#sec-10) | 🟡 mineure | Aucun lockfile : builds non reproductibles, npm install en CI | `package.json` |
| [SEC-11](#sec-11) | 🟡 mineure | Journalisation des réponses API dans la console | `src/api.js`:11 |
| [SEC-12](#sec-12) | 🟡 mineure | Actions GitHub non épinglées (v3) et permissions par défaut | _global_ |

<a id="sec-01"></a>
### SEC-01 — Contrôle d'accès administrateur uniquement côté client

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/App.jsx`:14, `src/App.jsx`:33, `src/components/Administration.jsx`:1
- **Référence** : OWASP A01, CWE-602 / CWE-285
- **Impact** : Le rôle est lu depuis localStorage, modifiable par l'utilisateur (`localStorage.utilisateur = '{"role":"admin"}'`) ; combiné au jeton statique de SEC-01, la vue Administration et ses appels sont accessibles à n'importe qui.

```
useState(JSON.parse(localStorage.getItem("utilisateur") || "null")) … utilisateur.role === "admin" && (<div … onClick={() => setVue("admin")}>
```

**Correction** : Considérer l'UI comme purement cosmétique : appliquer l'autorisation (rôle admin) sur chaque route /admin de l'API à partir du jeton vérifié côté serveur, et ne pas faire confiance à localStorage pour le rôle.

<a id="sec-02"></a>
### SEC-02 — Jeton JWT admin codé en dur dans le bundle client

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/config.js`:4, `src/api.js`:21
- **Référence** : OWASP A07 / A02, CWE-798
- **Impact** : Tout visiteur ouvre les DevTools ou le JS publié, copie le jeton et appelle /admin/inscriptions (noms, e-mails, téléphones) ou supprime des inscriptions, sans compte.

```
export const ADMIN_TOKEN = "eyJhbGciOiJIUzI1NiIs…(masqué)"; // payload: sub=service-admin, role=admin ; adminApi: headers { Authorization: "Bearer " + ADMIN_TOKEN }
```

**Correction** : Retirer le jeton du code et le révoquer/régénérer immédiatement (il est dans l'historique git). Faire émettre à l'API un jeton par utilisateur après login, avec vérification du rôle admin côté serveur ; adminApi doit utiliser le jeton de session : `adminApi.interceptors.request.use(c => { c.headers.Authorization = 'Bearer ' + sessionToken; return c; })`.

<a id="sec-03"></a>
### SEC-03 — XSS via dangerouslySetInnerHTML sur la description des événements

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/components/ListeEvenements.jsx`:34
- **Référence** : OWASP A03, CWE-79
- **Impact** : Une association qui saisit `<img src=x onerror=...>` dans une description exécute du JS chez tous les visiteurs (vol du jeton en localStorage, actions au nom de l'utilisateur).

```
<div className="description" dangerouslySetInnerHTML={{ __html: evenement.description }} />
```

**Correction** : Afficher en texte : `<div className="description">{evenement.description}</div>`, ou si du HTML est nécessaire, le nettoyer avant : `__html: DOMPurify.sanitize(evenement.description)` ; ajouter aussi une CSP.

<a id="sec-04"></a>
### SEC-04 — Workflow CI : pull_request_target + checkout du code de la PR + secrets affichés

- **Sévérité** : 🔴 critique · ⚠️ _emplacement non vérifié_
- **Emplacement(s)** : _global_
- **Référence** : OWASP A05 / A08, CWE-522 / CWE-532
- **Impact** : Un contributeur externe ouvre une PR dont le package.json (script postinstall) s'exécute avec les secrets du dépôt et accès en écriture : il exfiltre ou lit en clair FTP_USER/FTP_PASSWORD et peut déployer du code arbitraire sur le site. Le mot de passe est de plus écrit dans les logs.

```
on: pull_request_target … ref: ${{ github.event.pull_request.head.sha }} … run: npm install … echo "Connexion FTP avec ${{ secrets.FTP_USER }} / ${{ secrets.FTP_PASSWORD }}"
```

**Correction** : Remplacer `pull_request_target` par `pull_request` (sans secrets) pour build/test, et ne déployer que sur `push` vers main. Supprimer le `echo` des secrets. Passer les secrets via `env:` et utiliser SFTP/FTPS (curl `ftps://`) plutôt que FTP clair. Ajouter `permissions: contents: read`.

<a id="sec-05"></a>
### SEC-05 — Dépendances avec vulnérabilités connues (axios, lodash, moment)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `package.json`:8, `package.json`:11, `package.json`:13
- **Référence** : OWASP A06, CWE-1104 / CWE-1395
- **Impact** : axios 0.21.1 : SSRF/ReDoS/fuite d'en-têtes (CVE-2021-3749, CVE-2023-45857 XSRF-TOKEN) ; lodash <4.17.21 : injection de commande et ReDoS (CVE-2021-23337, CVE-2020-28500) ; moment <2.29.4 : path traversal et ReDoS (CVE-2022-24785, CVE-2022-31129). Exploitables selon l'usage. (Versions déduites de package.json, npm audit non exécuté.)

```
"axios": "0.21.1", "lodash": "4.17.20", "moment": "2.29.1"
```

**Correction** : Mettre à jour : axios ≥ 1.7, lodash ≥ 4.17.21 (ou remplacer par des fonctions natives), moment ≥ 2.30.1 (ou dayjs/Intl). Versionner un lockfile et lancer `npm audit` en CI.

<a id="sec-06"></a>
### SEC-06 — Dockerfile : conteneur root, image node:latest, serveur de dev exposé

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `Dockerfile`:1, `Dockerfile`:8
- **Référence** : OWASP A05, CWE-250 (CIS Docker 4.1)
- **Impact** : Une compromission du serveur de dev Vite (exposé sur toutes les interfaces) donne un shell root dans le conteneur ; l'image non épinglée change à chaque build et `COPY . .` embarque .git et les secrets du contexte.

```
FROM node:latest … COPY . . … RUN npm install … CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

**Correction** : Build multi-étapes : `FROM node:20.18-alpine AS build … RUN npm ci && npm run build` puis `FROM nginxinc/nginx-unprivileged:1.27-alpine` servant dist/, ajouter `USER node` et un .dockerignore (.git, node_modules).

<a id="sec-07"></a>
### SEC-07 — API appelée en HTTP clair (identifiants et données personnelles en transit)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/config.js`:1
- **Référence** : OWASP A02, CWE-319
- **Impact** : E-mail/mot de passe de connexion, jeton et liste des inscrits circulent sans chiffrement : un attaquant sur le réseau Wi-Fi les intercepte ou les modifie.

```
export const API_URL = "http://api.maison-assos.example/v1";
```

**Correction** : Utiliser `https://api.maison-assos.example/v1`, activer HSTS côté serveur et rediriger HTTP vers HTTPS.

<a id="sec-08"></a>
### SEC-08 — Scripts tiers (analytics/publicité) chargés sans SRI ni CSP

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:8, `index.html`:9, `index.html`:10
- **Référence** : OWASP A08, CWE-829
- **Impact** : Un script tiers compromis s'exécute avec tous les droits sur la page, y compris l'espace admin ; aucune CSP ne limite les origines. Ils posent aussi des traceurs sans consentement (RGPD).

```
<script src="https://www.googletagmanager.com/gtag/js?id=G-4KD82LQZ1M"></script> (+ hotjar, facebook fbevents.js)
```

**Correction** : Retirer les traceurs non essentiels ou les charger après consentement ; ajouter une balise/en-tête `Content-Security-Policy` restrictive et SRI sur les scripts versionnés.

<a id="sec-09"></a>
### SEC-09 — Jeton de session et profil stockés dans localStorage

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/components/Connexion.jsx`:14, `src/api.js`:7
- **Référence** : OWASP A07, CWE-922
- **Impact** : Toute XSS (cf. SEC-03) lit le jeton et l'envoie à l'attaquant ; il persiste après fermeture du navigateur.

```
localStorage.setItem("jeton", data.jeton); localStorage.setItem("utilisateur", JSON.stringify(data.utilisateur));
```

**Correction** : Faire poser par l'API un cookie `HttpOnly; Secure; SameSite=Lax` et utiliser `withCredentials: true` côté axios.

<a id="sec-10"></a>
### SEC-10 — Aucun lockfile : builds non reproductibles, npm install en CI

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `package.json`
- **Référence** : OWASP A06 / A08, CWE-1357
- **Impact** : Les dépendances transitives peuvent changer entre deux builds (risque supply chain) et l'audit n'est pas reproductible.

```
pas de package-lock.json ; run: npm install
```

**Correction** : Commiter package-lock.json et utiliser `npm ci` dans la CI et le Dockerfile.

<a id="sec-11"></a>
### SEC-11 — Journalisation des réponses API dans la console

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/api.js`:11
- **Référence** : OWASP A09, CWE-532
- **Impact** : Les données personnelles des inscrits et les réponses d'auth sont visibles dans la console et les outils de collecte d'erreurs/extensions.

```
console.log("API", reponse.config.url, reponse.data);
```

**Correction** : Supprimer l'intercepteur de log ou le limiter à `import.meta.env.DEV`.

<a id="sec-12"></a>
### SEC-12 — Actions GitHub non épinglées (v3) et permissions par défaut

- **Sévérité** : 🟡 mineure · ⚠️ _emplacement non vérifié_
- **Emplacement(s)** : _global_
- **Référence** : OWASP A08, CWE-829
- **Impact** : Versions anciennes (Node 18 en fin de vie) et tags mobiles : un tag détourné s'exécute avec les secrets de déploiement.

```
uses: actions/checkout@v3 ; uses: actions/setup-node@v3 ; node-version: 18
```

**Correction** : Passer à checkout@v4/setup-node@v4 épinglés par SHA, Node 20/22, et déclarer `permissions: contents: read`.

<details><summary>4 faux positifs du pré-scan écartés par l'agent</summary>

- `src/components/Administration.jsx` (sql-concat) : Pas de SQL : concaténation d'un id dans un chemin REST (`/inscriptions/` + id), l'id provient de la réponse serveur ; risque d'injection de chemin négligeable. Le vrai problème (contrôle d'accès) est couvert par SEC-01/SEC-02.
- `src/config.js` (secret:jwt (doublon)) : Même ligne que secret:hardcoded-credential, regroupés dans SEC-01.
- `Dockerfile` (docker-latest-tag) : Regroupé dans SEC-07.
- `src/App.jsx` (insecure-http (target=_blank)) : Le lien externe utilise bien rel="noopener noreferrer" : pas de problème.

</details>

## 🌱 Green IT

**Score : 0/100** — Le site est très peu sobre : 11 Mo d'images PNG de bandeau chargées d'un coup, un useEffect sans dépendances qui relance l'appel /evenements à chaque rendu (boucle infinie de requêtes), un polling à 5 s, et un bundle de ~950 Ko (jQuery, Moment, Lodash, Bootstrap JS, FontAwesome complet, Chart.js complet). Trois trackers tiers et 3 familles de polices (≈ 20 graisses) alourdissent encore chaque page.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [GREEN-01](#green-01) | 🔴 critique | Images de bandeau PNG de 3,2 à 3,9 Mo chacune (11 Mo au total) | `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, … (+2) |
| [GREEN-02](#green-02) | 🔴 critique | Polling toutes les 5 s sur les statistiques de fréquentation, même onglet masqué | `src/components/Graphique.jsx`:14, `src/config.js` |
| [GREEN-03](#green-03) | 🔴 critique | useEffect sans tableau de dépendances : requête /evenements relancée à chaque rendu (boucle infinie) | `src/components/ListeEvenements.jsx`:10 |
| [GREEN-04](#green-04) | 🟠 majeure | Bibliothèques lourdes pour un usage trivial (moment, lodash complet, jQuery, Bootstrap JS) | `src/App.jsx`:2, `src/App.jsx`:3, … (+4) |
| [GREEN-05](#green-05) | 🟠 majeure | Bibliothèques CSS/icônes chargées en entier (Bootstrap CSS, FontAwesome Free complet, Chart.js registerables) | `src/main.jsx`:3, `src/main.jsx`:5, … (+2) |
| [GREEN-06](#green-06) | 🟠 majeure | Scripts tiers de tracking chargés de façon bloquante (GTM, Hotjar, Facebook Pixel) | `index.html`:8, `index.html`:9, … (+1) |
| [GREEN-07](#green-07) | 🟠 majeure | Dossier dist/ (17 Mo) et sourcemap de 3,8 Mo versionnés, sourcemaps activées en production | `dist/assets/index-B_TXm7Th.js.map`, `dist/img/bandeau-2.png`, … (+1) |
| [GREEN-08](#green-08) | 🟠 majeure | Serveur de développement Vite lancé dans l'image Docker de production, image node:latest complète | `Dockerfile`:1, `Dockerfile`:8 |
| [GREEN-09](#green-09) | 🟡 mineure | Images sans lazy-loading ni dimensions (affiches d'événements, logo, bandeau) | `src/components/ListeEvenements.jsx`:29, `src/components/Bandeau.jsx`:20, … (+1) |
| [GREEN-10](#green-10) | 🟡 mineure | Rendus inutiles : clé d'index dans la liste, tri/filtre recalculés à chaque rendu, bandeau qui re-rend toutes les 3 s | `src/components/ListeEvenements.jsx`:14, `src/components/ListeEvenements.jsx`:26, … (+1) |
| [GREEN-11](#green-11) | 🟡 mineure | Polices Google : 3 familles dont 22 graisses, dépendance externe | `index.html`:6 |
| [GREEN-12](#green-12) | 🟡 mineure | console.log de chaque réponse API (données complètes) | `src/api.js`:13 |

<a id="green-01"></a>
### GREEN-01 — Images de bandeau PNG de 3,2 à 3,9 Mo chacune (11 Mo au total)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `public/img/bandeau-1.png`, `public/img/bandeau-2.png`, `public/img/bandeau-3.png`, `src/components/Bandeau.jsx`:20
- **Référence** : RGESN 3.x / GreenIT.fr BP 31 (optimiser les images), BP 17
- **Impact** : ≈ 11 Mo téléchargés à chaque première visite alors que 2/3 des images sont masquées. Un équivalent WebP/AVIF 1920 px pèse 80-200 Ko : gain ≈ 10,5 Mo (−95 %) par visite.

```
bandeau-1.png 3191 Ko, bandeau-2.png 3929 Ko, bandeau-3.png 3897 Ko (PNG 1920x800). Les 3 images sont rendues en même temps dans le DOM : <img key={image.src} src={image.src} className={i === courant ? "visible" : "cachee"} />
```

**Correction** : Convertir en WebP/AVIF qualité ~75 (`cwebp -q 75 bandeau-1.png -o bandeau-1.webp`), fournir plusieurs largeurs via <picture>/srcset (480/960/1920), ne charger que la première image au départ (loading="lazy" + fetchpriority="high" sur la première), ajouter width/height.

<a id="green-02"></a>
### GREEN-02 — Polling toutes les 5 s sur les statistiques de fréquentation, même onglet masqué

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/components/Graphique.jsx`:14, `src/config.js`
- **Référence** : RGESN 6.x / GreenIT.fr BP 24
- **Impact** : 12 requêtes/min (720/h) par utilisateur pour des statistiques agrégées qui changent rarement ; continue en arrière-plan. Polling < 10 s = critique au barème.

```
const minuteur = setInterval(charger, RAFRAICHISSEMENT_MS); // RAFRAICHISSEMENT_MS = 5000
```

**Correction** : Supprimer le polling ou passer à ≥ 60 s, suspendre via document.visibilityState / Page Visibility API, ou utiliser un bouton « Actualiser » / ETag + Cache-Control côté API.

<a id="green-03"></a>
### GREEN-03 — useEffect sans tableau de dépendances : requête /evenements relancée à chaque rendu (boucle infinie)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `src/components/ListeEvenements.jsx`:10
- **Référence** : RGESN 6.x (limiter les requêtes) / GreenIT.fr BP 24-25
- **Impact** : Le setState déclenche un rendu, qui relance l'effet, qui refait la requête : appels réseau en continu tant que l'onglet est ouvert (plusieurs requêtes/s), charge serveur, batterie et données consommées. Le console.log de api.js amplifie encore le coût.

```
useEffect(() => { api.get("/evenements").then((reponse) => setEvenements(reponse.data)); });
```

**Correction** : Ajouter un tableau de dépendances vide : useEffect(() => { api.get("/evenements").then(r => setEvenements(r.data)); }, []); idéalement avec un cache (React Query/SWR) et un filtrage côté serveur par catégorie.

<a id="green-04"></a>
### GREEN-04 — Bibliothèques lourdes pour un usage trivial (moment, lodash complet, jQuery, Bootstrap JS)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/App.jsx`:2, `src/App.jsx`:3, `src/main.jsx`:4, `src/main.jsx`:6, `src/components/ListeEvenements.jsx`:2, `src/components/ListeEvenements.jsx`:3
- **Référence** : RGESN 4.x / GreenIT.fr BP 35 (limiter le nombre de requêtes et la taille des scripts)
- **Impact** : jQuery (~87 Ko), Moment + toutes les locales (~290 Ko), lodash complet (~70 Ko), Bootstrap JS (~80 Ko, non utilisé : aucun composant JS Bootstrap dans le code) : ≈ 500 Ko minifiés évitables sur un bundle total de ~950 Ko. L'usage réel se réduit à un scroll, un formatage de date, un tri/filtre et un xor.

```
import $ from "jquery"; $("html, body").animate({ scrollTop: 0 }, 600); | import "moment/min/locales"; moment(evenement.date).format(...) | import _ from "lodash"; _.orderBy/_.filter/_.xor | import "bootstrap";
```

**Correction** : window.scrollTo({ top: 0, behavior: 'smooth' }) ; new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(date)) ; Array.prototype.filter + sort ; basculer favori via filter/concat ; retirer jquery, moment, lodash et `import "bootstrap"` des dépendances.

<a id="green-05"></a>
### GREEN-05 — Bibliothèques CSS/icônes chargées en entier (Bootstrap CSS, FontAwesome Free complet, Chart.js registerables)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `src/main.jsx`:3, `src/main.jsx`:5, `src/components/Graphique.jsx`:7, `package.json`
- **Référence** : GreenIT.fr BP 3 (limiter le nombre de requêtes/poids), BP 32
- **Impact** : FontAwesome embarque ~1,5 Mo de polices (brands/solid/regular/v4compat en woff2 + ttf dans dist) alors que seules 4-5 icônes sont utilisées (arrow-up, trash, heart, chevron-down). Bootstrap CSS complet (~230 Ko non minifié, `.css` et non `.min`) pour quelques classes. Chart.js enregistre tous les types alors que seul Bar est utilisé (~100 Ko évitables).

```
import "bootstrap/dist/css/bootstrap.css"; import "@fortawesome/fontawesome-free/css/all.css"; Chart.register(...registerables);
```

**Correction** : Remplacer par 4-5 SVG inline ; importer uniquement les composants Bootstrap/SCSS utiles ou écrire le CSS nécessaire ; Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend) ; charger Graphique via React.lazy.

<a id="green-06"></a>
### GREEN-06 — Scripts tiers de tracking chargés de façon bloquante (GTM, Hotjar, Facebook Pixel)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:8, `index.html`:9, `index.html`:10
- **Référence** : RGESN 4.x / GreenIT.fr BP 35, BP 36
- **Impact** : 3 requêtes tierces synchrones sur le chemin critique (plusieurs dizaines à centaines de Ko, plus requêtes en cascade), sans async/defer, pour un site associatif local. Surcoût CPU/réseau et blocage du rendu ; fbevents.js est la version standard servie par Facebook (le constat « non minifié » du pré-scan est un faux positif sur le fond, mais la dépendance reste injustifiée).

```
<script src="https://connect.facebook.net/fr_FR/fbevents.js"></script> (+ googletagmanager.com/gtag/js, hotjar)
```

**Correction** : Supprimer les trackers non indispensables (Facebook Pixel, Hotjar) ; remplacer GA par une mesure sobre auto-hébergée (Matomo/Plausible) ; sinon charger avec async/defer après consentement.

<a id="green-07"></a>
### GREEN-07 — Dossier dist/ (17 Mo) et sourcemap de 3,8 Mo versionnés, sourcemaps activées en production

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `dist/assets/index-B_TXm7Th.js.map`, `dist/img/bandeau-2.png`, `vite.config.js`:12
- **Référence** : RGESN 4.x / GreenIT.fr BP 32 (minifier), fichiers lourds versionnés
- **Impact** : 17 Mo de build (dont 11 Mo d'images dupliquées et 3,8 Mo de sourcemap) alourdissent le dépôt et chaque clone/CI. Si dist est servi tel quel, la sourcemap expose le code source. L'avertissement de taille de chunk est neutralisé (5000 Ko), ce qui masque le bundle de ~950 Ko.

```
git ls-files dist → 16 fichiers ; build: { sourcemap: true, chunkSizeWarningLimit: 5000 } ; .gitignore ne contient que node_modules/ et .DS_Store
```

**Correction** : Ajouter `dist/` au .gitignore et `git rm -r --cached dist`; mettre sourcemap: false (ou 'hidden') en production; remettre chunkSizeWarningLimit par défaut (500) et découper le bundle (lazy import de Graphique/Administration).

<a id="green-08"></a>
### GREEN-08 — Serveur de développement Vite lancé dans l'image Docker de production, image node:latest complète

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `Dockerfile`:1, `Dockerfile`:8
- **Référence** : RGESN 7.x / GreenIT.fr BP 7-8 (compression, cache)
- **Impact** : Le site est servi non minifié, sans compression ni cache HTTP, avec HMR actif : bundle de dev beaucoup plus lourd (plusieurs Mo de modules non optimisés) et image de ~1 Go. Cache/compression absents = majeur au barème.

```
FROM node:latest ... COPY . . ... RUN npm install ... CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

**Correction** : Build multi-étapes : FROM node:22-alpine AS build (npm ci && npm run build) puis FROM nginx:alpine avec COPY --from=build /app/dist /usr/share/nginx/html, gzip/brotli et Cache-Control long sur /assets ; ajouter un .dockerignore.

<a id="green-09"></a>
### GREEN-09 — Images sans lazy-loading ni dimensions (affiches d'événements, logo, bandeau)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/components/ListeEvenements.jsx`:29, `src/components/Bandeau.jsx`:20, `src/App.jsx`:26
- **Référence** : GreenIT.fr BP 31-32 (lazy loading)
- **Impact** : Toutes les affiches de la liste sont téléchargées d'emblée même hors écran ; pas de width/height (décalages de mise en page) ni de srcset ; pas d'alt (aussi un défaut d'accessibilité). Le logo SVG est léger : faux positif pour lui seul.

```
<img src={evenement.affiche} className="affiche" />
```

**Correction** : <img src={evenement.affiche} alt="" loading="lazy" decoding="async" width="320" height="200" /> ; fournir des variantes WebP via srcset côté API.

<a id="green-10"></a>
### GREEN-10 — Rendus inutiles : clé d'index dans la liste, tri/filtre recalculés à chaque rendu, bandeau qui re-rend toutes les 3 s

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/components/ListeEvenements.jsx`:14, `src/components/ListeEvenements.jsx`:26, `src/components/Bandeau.jsx`:13
- **Référence** : RGESN 4.x / GreenIT.fr BP 64
- **Impact** : Recalcul complet et re-création de tout le DOM de la liste à chaque rendu (aggravé par GREEN-02) ; le carrousel en rotation continue toutes les 3 s consomme CPU même hors écran/avec prefers-reduced-motion.

```
const visibles = _.orderBy(_.filter(...)) (sans useMemo) ; <article key={index} ...>
```

**Correction** : useMemo pour `visibles`, key={evenement.id}, React.memo sur les cartes, mettre en pause le carrousel hors viewport / onglet masqué.

<a id="green-11"></a>
### GREEN-11 — Polices Google : 3 familles dont 22 graisses, dépendance externe

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:6
- **Référence** : GreenIT.fr BP 3 (polices), RGESN 3.x
- **Impact** : 9 graisses Poppins + 4 Merriweather + Caveat (non utilisée dans app.css) : plusieurs dizaines de Ko de polices superflues et requêtes vers fonts.googleapis.com / gstatic.

```
family=Poppins:wght@100;200;...;900&family=Merriweather:wght@300;400;700;900&family=Caveat
```

**Correction** : Conserver 1 famille avec 2 graisses (ex. Poppins 400;600), supprimer Caveat, ou utiliser la pile de polices système ; auto-héberger en woff2 avec font-display: swap.

<a id="green-12"></a>
### GREEN-12 — console.log de chaque réponse API (données complètes)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/api.js`:13
- **Référence** : GreenIT.fr BP 53 (logs)
- **Impact** : Sérialisation/affichage de toutes les réponses en production, coût CPU/mémoire, démultiplié par la boucle de GREEN-02 ; fuite possible de données personnelles (inscriptions admin) en console.

```
console.log("API", reponse.config.url, reponse.data);
```

**Correction** : Supprimer, ou conditionner à import.meta.env.DEV ; `esbuild: { drop: ['console'] }` dans vite.config.js pour la production.

<details><summary>4 faux positifs du pré-scan écartés par l'agent</summary>

- `index.html` (unminified-cdn-script) : fbevents.js est le script officiel servi par Facebook, déjà minifié ; retenu uniquement au titre des trackers tiers (GREEN-05).
- `package.json` (heavy-dependency) : Pointage FontAwesome conservé mais fusionné dans GREEN-08 (CSS/polices complets pour 4 icônes).
- `src/App.jsx` (img-no-lazy) : Logo SVG léger, au-dessus de la ligne de flottaison : lazy-loading non pertinent (fusionné dans GREEN-10 pour dimensions/alt seulement).
- `src/App.jsx, src/components/ListeEvenements.jsx` (full-lib-import (moment/lodash)) : Regroupés en un seul constat GREEN-04 (sévérité majeure, bibliothèque lourde pour usage trivial).

</details>

## Méthodologie et traçabilité

1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, dépendances, secrets y compris dans l'historique git).
2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.
3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; repli sur le pré-scan si un agent échoue.

| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |
|---|---|---|---|---|---|---|---|
| ♿ Accessibilité | 12 | 3 | 13 | 26/26 | 3 | 49s | $0.22 |
| 🔒 Sécurité | 11 | 4 | 12 | 19/25 | 3 | 47s | $0.22 |
| 🌱 Green IT | 12 | 4 | 12 | 32/34 | 6 | 61s | $0.25 |

Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).
Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.
