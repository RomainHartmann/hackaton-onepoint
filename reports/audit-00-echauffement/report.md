# Rapport d'audit : `audit-00-echauffement`

> **Note globale : B** (73/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 56/100 | 1 | 5 | 4 | 10 |
| Sécurité | 82/100 | 1 | 0 | 3 | 4 |
| Green IT | 82/100 | 0 | 3 | 3 | 6 |
| **Total** | **73/100** | 2 | 8 | 10 | **20** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le <div class="bouton"> déclenchant ouvrirCommande() n'est ni focusable ni activable au clavier, et n'a pas de rôle bouton ni d'aria-expanded/aria-controls pour le panneau #panneau-commande. |
| 2 | F011 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` est concaténé sans échappement dans `innerHTML` (ligne 14), ce qui permet une XSS réfléchie via un lien piégé comme index.html?prenom=<img src=x onerror=...>. |
| 3 | F002 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 4 | F003 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 5 | F004 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de #form-newsletter n'a pour seul label que son placeholder, sans <label for> ni aria-label. |
| 6 | F005 | Accessibilité | majeure | `style.css:28` | Des textes gris très pâles sont posés sur le fond #fffaf2 sans fond propre : le `.slogan` (#c9bfb3, style.css:28, environ 1,74:1) et les `.mentions` du footer (#d8d0c6, style.css:78, environ 1,47:1). Les deux sont très en dessous de 4,5:1. |
| 7 | F006 | Accessibilité | majeure | `style.css:64` | La règle `input:focus, button:focus` supprime l'outline sans aucun style de remplacement (ni border, ni box-shadow, ni background), donc le focus clavier est invisible sur les champs et boutons. |
| 8 | F015 | Green IT | majeure | `img/devanture.png` | La photo de la devanture (img/devanture.png, affichée en index.html:20) pèse 4,0 Mo. Elle est servie en PNG, un format sans perte inadapté à une photographie. |
| 9 | F016 | Green IT | majeure | `script.js:31` | jQuery entier est envoyé au navigateur pour seulement trois usages triviaux (.text, .removeAttr, .on) aux lignes 31, 36 et 52. |
| 10 | F017 | Green IT | majeure | `script.js:59` | Dans script.js:59, `setInterval(rafraichirStatut, 1000)` relance un fetch de horaires.json chaque seconde pour chaque visiteur, même quand l'onglet est masqué, alors que ce fichier statique change rarement. |

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07
- **Problème** : Le <div class="bouton"> déclenchant ouvrirCommande() n'est ni focusable ni activable au clavier, et n'a pas de rôle bouton ni d'aria-expanded/aria-controls pour le panneau #panneau-commande.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer le <div> par <button type="button" aria-expanded="false" aria-controls="panneau-commande"> et mettre aria-expanded à jour dans ouvrirCommande().

### F002 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F003 · majeure · `index.html:13`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F004 · majeure · `index.html:49`

- **Règle** : A11Y-02
- **Problème** : Le champ e-mail de #form-newsletter n'a pour seul label que son placeholder, sans <label for> ni aria-label.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter un <label for="email">Votre e-mail</label> avec id="email" sur l'input (ou un aria-label).

### F005 · majeure · `style.css:28`

- **Règle** : A11Y-12
- **Problème** : Des textes gris très pâles sont posés sur le fond #fffaf2 sans fond propre : le `.slogan` (#c9bfb3, style.css:28, environ 1,74:1) et les `.mentions` du footer (#d8d0c6, style.css:78, environ 1,47:1). Les deux sont très en dessous de 4,5:1.
- **Extrait** : `color: #c9bfb3;`
- **Autres emplacements** : `style.css:78`
- **Correction** : Assombrir ces couleurs pour atteindre au moins 4,5:1 sur #fffaf2, par exemple #6b5f52 ou plus foncé, et vérifier les deux règles avec un outil de contraste.

### F006 · majeure · `style.css:64`

- **Règle** : A11Y-09
- **Problème** : La règle `input:focus, button:focus` supprime l'outline sans aucun style de remplacement (ni border, ni box-shadow, ni background), donc le focus clavier est invisible sur les champs et boutons.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer `outline: none` ou ajouter un indicateur de remplacement, par ex. `input:focus-visible, button:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }`.

### F007 · mineure · `index.html:24`

- **Règle** : A11Y-06
- **Problème** : Saut de niveau de titre : le <h4> « Bienvenue » suit directement le <h1>, sans h2/h3.
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer le <h4> par un <h2> (et styler via CSS).

### F008 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le texte de #statut-ouverture est modifié par JS après chargement mais n'a ni role="status" ni aria-live, donc le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" (ou aria-live="polite") sur le <p id="statut-ouverture">.

### F009 · mineure · `index.html:56`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur vide #carte, rempli par un script, n'a pas de nom accessible ni d'alternative textuelle (adresse ou lien) à côté.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter role="region" et aria-label="Plan d'accès" sur #carte, et un lien/adresse textuelle (12 rue des Lilas, 75019 Paris) dans la section #plan.

### F010 · mineure · `script.js:29`

- **Règle** : LEARNED-35
- **Problème** : rafraichirStatut() ne vérifie pas r.ok et n'a pas de .catch : si horaires.json est absent ou invalide, #statut-ouverture reste bloqué sur « Chargement… » sans aucun message d'erreur visible ou annoncé. En plus, le setInterval relance la requête chaque seconde, donc un éventuel message serait réécrit en boucle (WCAG 3.3.1 / 4.1.3).
- **Extrait** : `.then(function (r) { return r.json(); })`
- **Correction** : Tester r.ok, ajouter un .catch qui écrit un message textuel explicite (« Horaires indisponibles ») dans une zone role="status", arrêter l'intervalle en cas d'échec et espacer le rafraîchissement (par exemple toutes les minutes) en ne modifiant le texte que s'il change.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:40` (click-on-non-interactive) : Retenu comme vrai constat (A11Y-07), pas écarté.
- `index.html:49` (form-field-no-label) : Retenu comme vrai constat (A11Y-02), pas écarté.
- `index.html:24` (heading-skip) : Retenu comme vrai constat (A11Y-06), pas écarté.
- `style.css:64` (outline-none) : Piste retenue comme constat A11Y-09 : aucun style de remplacement. Pas critique car les liens gardent leur focus par défaut.
- `style.css:28` (low-contrast-inherited-bg) : Piste confirmée : header sans background, le fond hérité est bien #fffaf2.
- `style.css:78` (low-contrast-inherited-bg) : Piste confirmée : footer sans background, le fond hérité est bien #fffaf2.

</details>

## Sécurité

### F011 · critique · `script.js:13`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `prenom` est concaténé sans échappement dans `innerHTML` (ligne 14), ce qui permet une XSS réfléchie via un lien piégé comme index.html?prenom=<img src=x onerror=...>.
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer `innerHTML` par `textContent` pour afficher `prenom` : `el.textContent = "Bonjour " + prenom + ", ravi de vous revoir !"`.

### F012 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F013 · mineure · `index.html:9`

- **Règle** : LEARNED-04
- **Problème** : La page charge jQuery depuis un CDN tiers et une feuille de style Google Fonts sans Content-Security-Policy (aucune balise meta http-equiv), donc rien ne limite l'impact d'une compromission du CDN ou d'une XSS.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter dans le <head> une balise <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://code.jquery.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com"> (ou l'en-tête serveur équivalent), en remplaçant le onclick inline de la ligne 40 par un addEventListener.

### F014 · mineure · `script.js:1`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `const MAPS_API_KEY = "AIza***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `script.js:13` (xss-sink) : Retenu comme constat SEC-06 : l'entrée vient de l'URL.
- `script.js:31` (jQuery .text()) : `.text()` échappe le contenu, donc pas de XSS.
- `script.js:41` (SEC-15/clé API) : La clé en dur est déjà signalée par le scanner, et l'URL est en HTTPS.

</details>

## Green IT

### F015 · majeure · `img/devanture.png`

- **Règle** : GREEN-01
- **Problème** : La photo de la devanture (img/devanture.png, affichée en index.html:20) pèse 4,0 Mo. Elle est servie en PNG, un format sans perte inadapté à une photographie.
- **Autres emplacements** : `index.html:20`
- **Correction** : Convertir la photo en AVIF/WebP (avec repli JPEG via `<picture>`), la redimensionner à sa taille d'affichage et proposer `srcset`/`sizes` pour viser moins de 200 Ko.

### F016 · majeure · `script.js:31`

- **Règle** : GREEN-05
- **Problème** : jQuery entier est envoyé au navigateur pour seulement trois usages triviaux (.text, .removeAttr, .on) aux lignes 31, 36 et 52.
- **Extrait** : `$("#statut-ouverture").text(data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment");`
- **Correction** : Remplacer par document.getElementById(...).textContent, removeAttribute('hidden') et addEventListener('submit', ...), puis retirer jQuery.

### F017 · majeure · `script.js:59`

- **Règle** : GREEN-12
- **Problème** : Dans script.js:59, `setInterval(rafraichirStatut, 1000)` relance un fetch de horaires.json chaque seconde pour chaque visiteur, même quand l'onglet est masqué, alors que ce fichier statique change rarement.
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Calculer l'état ouvert/fermé côté client à partir d'un seul chargement de horaires.json. Si un rafraîchissement est nécessaire, utiliser un intervalle d'au moins 60 s et le suspendre via `document.visibilityState` / l'événement `visibilitychange`.

### F018 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Le logo img/logo.png pèse 0,8 Mo en PNG, alors que style.css:24 ne l'affiche qu'à 120 px de large.
- **Autres emplacements** : `style.css:24`
- **Correction** : Remplacer le logo par un SVG ou par un PNG/WebP redimensionné à 120 px (240 px pour les écrans haute densité), ce qui le ramène à quelques Ko.

### F019 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&d`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F020 · mineure · `script.js:60`

- **Règle** : LEARNED-19
- **Problème** : `chargerCarte()` (script.js:60) injecte l'API Google Maps dès le chargement de la page. Plusieurs centaines de Ko sont téléchargés pour une carte placée sous la ligne de flottaison, et l'IP de chaque visiteur part vers Google sans consentement.
- **Extrait** : `chargerCarte();`
- **Correction** : Remplacer la carte par une image statique ou par l'adresse avec un lien vers le plan. Sinon, charger Maps seulement au clic sur « Afficher la carte » ou à l'entrée dans le viewport (IntersectionObserver), après consentement.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (GREEN-03) : Le logo est dans le header, au-dessus de la ligne de flottaison : le lazy-loading n'est pas souhaitable ; son poids est déjà couvert par le scanner.
- `script.js:59` (polling) : Piste retenue : vrai polling à 1 s, signalé en GREEN-12.

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (11 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 5 regroupements par cause racine, 1 sévérités recalibrées sur le barème.
- Coût LLM : 0.76 $, durée : 70 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 3 faux positifs retirés, 1 constats changés d'axe, 6 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `index.html:9` (GREEN-05) jQuery, en version non minifiée et bloquante dans le <head>, est chargé depuis un CDN tiers alors que cette page n'en utilise rien (le seul handler inline, ouvrirCommande(), est du JS natif). — **raison** : C'est faux : la page utilise jQuery, puisque script.js inclus à la ligne 64 appelle $() aux lignes 31, 36 et 52. ouvrirCommande() appelle elle-même $("#panneau-commande"). Le vrai problème (bibliothèque entière pour 3 usages triviaux) est déjà couvert par F018. Seul le détail « version non minifiée » (jquery-3.7.1.js) est exact, mais il ne justifie pas un constat majeur séparé.
- `script.js:60` (LEARNED-30) chargerCarte() est appelée sans condition au chargement et télécharge l'API Google Maps sans vérifier que le conteneur #carte existe ni qu'il est visible. — **raison** : La règle LEARNED-30 vise un script commun à plusieurs pages qui initialise un widget sans vérifier que son conteneur est présent. Ici il n'y a qu'une page, #carte existe (index.html:56) et elle est visible (style.css:67-70, hauteur de 300 px, pas de display:none). La carte est donc bien affichée. Le vrai gaspillage est le chargement immédiat d'un widget placé sous la ligne de flottaison, signalé dans les oublis.
- `style.css:3` (GREEN-08) La feuille utilise trois familles de polices tierces (Roboto, Lobster, Playfair Display) sans aucun @font-face ni font-display, ce qui multiplie les téléchargements de polices et retarde l'affichage du texte. — **raison** : C'est un doublon de F021 (mêmes polices Google Fonts), et l'argument est faux : l'URL Google Fonts contient déjà display=swap, donc font-display est bien appliqué. L'absence de @font-face local est normale quand on passe par la feuille Google Fonts.

</details>
