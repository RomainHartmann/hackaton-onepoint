# Rapport d'audit : `audit-00-echauffement`

> **Note globale : C** (64/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 42/100 | 2 | 5 | 3 | 10 |
| Sécurité | 68/100 | 2 | 0 | 2 | 4 |
| Green IT | 81/100 | 0 | 3 | 4 | 7 |
| **Total** | **64/100** | 4 | 8 | 9 | **21** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le bouton « Commander » est un <div> avec onclick, sans role, sans tabindex et sans gestion clavier : il est inutilisable au clavier et au lecteur d'écran, et il bloque l'accès aux informations de commande. |
| 2 | F002 | Accessibilité | critique | `style.css:64` | Le sélecteur `input:focus, button:focus` supprime l'outline sans style de remplacement (ni box-shadow, ni bordure), donc le focus clavier est invisible sur les champs et boutons. |
| 3 | F011 | Sécurité | critique | `script.js:1` | Clé Google API en dur dans le code. |
| 4 | F012 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` est concaténé sans échappement puis injecté via innerHTML, ce qui permet un XSS réfléchi par simple lien piégé (index.html?prenom=<img src=x onerror=...>). |
| 5 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 6 | F004 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 7 | F005 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de la gazette n'a pas de label : le placeholder est son seul nom accessible. Il n'a pas non plus d'attribut autocomplete. |
| 8 | F006 | Accessibilité | majeure | `style.css:28` | Le `.slogan` en #c9bfb3 sur le fond de page #fffaf2 a un contraste d'environ 1,74:1, très inférieur à 4,5:1. |
| 9 | F007 | Accessibilité | majeure | `style.css:78` | Les `.mentions` du pied de page en #d8d0c6 sur le fond #fffaf2 (le footer n'a pas de fond propre) ont un contraste d'environ 1,47:1, inférieur à 4,5:1. |
| 10 | F015 | Green IT | majeure | `img/devanture.png` | Image de 4.0 Mo en PNG. |

_2 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07
- **Problème** : Le bouton « Commander » est un <div> avec onclick, sans role, sans tabindex et sans gestion clavier : il est inutilisable au clavier et au lecteur d'écran, et il bloque l'accès aux informations de commande.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer le <div> par <button type="button" aria-expanded="false" aria-controls="panneau-commande"> qui appelle ouvrirCommande() et met aria-expanded à jour.

### F002 · critique · `style.css:64`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `input:focus, button:focus` supprime l'outline sans style de remplacement (ni box-shadow, ni bordure), donc le focus clavier est invisible sur les champs et boutons.
- **Extrait** : `outline: none;`
- **Correction** : Remplacer par un style `:focus-visible` explicite, par ex. `outline: 3px solid #8b4513; outline-offset: 2px;`, ou retirer la règle.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `index.html:13`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F005 · majeure · `index.html:49`

- **Règle** : A11Y-03
- **Problème** : Le champ e-mail de la gazette n'a pas de label : le placeholder est son seul nom accessible. Il n'a pas non plus d'attribut autocomplete.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter un <label for> lié à l'input (avec un id), ou un aria-label="Votre e-mail", et ajouter autocomplete="email".

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12
- **Problème** : Le `.slogan` en #c9bfb3 sur le fond de page #fffaf2 a un contraste d'environ 1,74:1, très inférieur à 4,5:1.
- **Extrait** : `color: #c9bfb3;`
- **Correction** : Utiliser une couleur plus foncée pour `.slogan`, par ex. #6b5846 (contraste supérieur à 4,5:1).

### F007 · majeure · `style.css:78`

- **Règle** : LEARNED-08
- **Problème** : Les `.mentions` du pied de page en #d8d0c6 sur le fond #fffaf2 (le footer n'a pas de fond propre) ont un contraste d'environ 1,47:1, inférieur à 4,5:1.
- **Extrait** : `color: #d8d0c6;`
- **Correction** : Assombrir `.mentions` avec une couleur comme #6b5846, ou lui donner un fond sombre contrasté.

### F008 · mineure · `index.html:24`

- **Règle** : A11Y-06
- **Problème** : La hiérarchie des titres saute de h1 à h4 pour la section « Bienvenue ».
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer <h4> par <h2>, comme pour les autres sections.

### F009 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le texte de #statut-ouverture est remplacé par script après le chargement. L'élément n'a ni role="status" ni aria-live, donc le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" (ou aria-live="polite") à #statut-ouverture.

### F010 · mineure · `index.html:56`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur #carte est vide et sera rempli par un script. Il n'a ni nom accessible ni alternative textuelle à côté. L'adresse du pied de page est trop éloignée pour jouer ce rôle.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter aria-label="Plan d'accès" (ou title) à #carte, et placer l'adresse en texte ou un lien direct vers la carte juste à côté.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:40` (click-on-non-interactive) : Piste retenue et signalée comme constat A11Y-07.
- `index.html:49` (form-field-no-label) : Piste retenue et signalée comme constat A11Y-03.
- `index.html:24` (heading-skip) : Piste retenue et signalée comme constat A11Y-06.
- `style.css:64` (outline-none) : Piste confirmée : signalée comme constat A11Y-09.
- `style.css:28` (low-contrast-inherited-bg) : Piste confirmée : le fond du parent est bien #fffaf2 (header sans fond propre), signalée en A11Y-12.
- `style.css:78` (low-contrast-inherited-bg) : Piste confirmée : le footer n'a pas de fond propre, le fond reste #fffaf2, signalée en LEARNED-08.

</details>

## Sécurité

### F011 · critique · `script.js:1`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `const MAPS_API_KEY = "AIza***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F012 · critique · `script.js:13`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `prenom` est concaténé sans échappement puis injecté via innerHTML, ce qui permet un XSS réfléchi par simple lien piégé (index.html?prenom=<img src=x onerror=...>).
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer innerHTML par `textContent` pour afficher `prenom` (et ajouter une Content-Security-Policy sur index.html).

### F013 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F014 · mineure · `index.html:9`

- **Règle** : LEARNED-04
- **Problème** : La page charge jQuery depuis un CDN tiers et le gestionnaire inline `onclick="ouvrirCommande()"`, mais n'a aucune Content-Security-Policy (ni meta http-equiv), donc rien ne limite l'impact d'une éventuelle XSS ou d'un script tiers compromis.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter dans le <head> une balise <meta http-equiv="Content-Security-Policy"> restreignant script-src à 'self' et code.jquery.com, et remplacer l'attribut onclick par un addEventListener dans script.js.

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `script.js:13` (xss-sink) : Piste retenue comme vrai constat (SEC-06), non écartée.
- `script.js:31` (jQuery .text()) : `.text()` n'interprète pas le HTML et la donnée vient d'un fichier local : pas de sink XSS.

</details>

## Green IT

### F015 · majeure · `img/devanture.png`

- **Règle** : GREEN-01
- **Problème** : Image de 4.0 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F016 · majeure · `index.html:9`

- **Règle** : GREEN-05
- **Problème** : jQuery 3.7.1 non minifié est chargé de façon bloquante depuis un CDN tiers (index.html:9), pour trois usages triviaux dans script.js ($.text, $.removeAttr, $.on('submit')).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Autres emplacements** : `script.js:31`
- **Correction** : Supprimer la balise script jQuery. Réécrire les usages en JS natif : textContent, removeAttribute et addEventListener('submit').

### F017 · majeure · `script.js:59`

- **Règle** : GREEN-12
- **Problème** : script.js:59 relance un fetch de horaires.json chaque seconde (setInterval 1000), même onglet masqué, pour un statut qui change au plus quelques fois par jour. Cela charge inutilement le réseau et le serveur.
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Charger le statut une seule fois, ou utiliser un intervalle d'au moins 5 à 10 minutes. Suspendre le polling quand document.hidden est vrai, ou calculer le statut côté client à partir des horaires déjà chargés.

### F018 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Le logo img/logo.png pèse environ 0,8 Mo en PNG alors qu'il est affiché à 120 px de large, sans width/height ni srcset. L'image est très surdimensionnée par rapport à sa taille d'affichage.
- **Autres emplacements** : `index.html:13`, `style.css:24`
- **Correction** : Redimensionner le logo à environ 240 px (2x) et le convertir en SVG ou WebP, pour viser moins de 30 Ko. Ajouter width/height sur la balise img.

### F019 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Les polices viennent de Google Fonts (requêtes tierces, RGPD) et la requête demande trois familles : Playfair Display sur toute la plage 100..900, Lobster, et Roboto en six graisses. Cela représente de nombreux fichiers de police.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&d`
- **Correction** : Auto-héberger en woff2 uniquement les graisses utilisées (une ou deux par famille). Supprimer les familles inutilisées et le lien vers fonts.googleapis.com.

### F020 · mineure · `index.html:20`

- **Règle** : GREEN-03
- **Problème** : L'image hero n'a ni width/height, ce qui provoque un décalage de mise en page ; le lazy-loading n'est pas requis car elle est en haut de page.
- **Extrait** : `<img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">`
- **Correction** : Ajouter width et height à l'img de la section .hero (sans loading="lazy").

### F021 · mineure · `index.html:56`

- **Règle** : LEARNED-30
- **Problème** : chargerCarte() est appelée inconditionnellement au chargement (script.js:60). Le SDK Google Maps et ses tuiles sont téléchargés en bas de page sans que la carte soit visible, et l'IP du visiteur est transmise à Google sans consentement.
- **Extrait** : `<div id="carte"></div>`
- **Autres emplacements** : `script.js:60`
- **Correction** : Charger la carte à la demande, au clic sur un bouton « Afficher la carte » ou via un IntersectionObserver sur #carte, après avoir vérifié que le conteneur existe. Afficher l'adresse en texte comme alternative.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger. Le problème de poids et de dimensions est signalé par ailleurs.

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (9 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 5 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 0.31 $, durée : 28 s.
- Secrets masqués (4 premiers caractères + `***`).

