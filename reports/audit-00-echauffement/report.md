# Rapport d'audit : `audit-00-echauffement`

> **Note globale : B** (70/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 45/100 | 2 | 4 | 5 | 11 |
| Sécurité | 82/100 | 1 | 0 | 3 | 4 |
| Green IT | 82/100 | 0 | 3 | 3 | 6 |
| **Total** | **70/100** | 3 | 7 | 11 | **21** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le bouton « Commander » est un <div> cliquable sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et au lecteur d'écran. |
| 2 | F002 | Accessibilité | critique | `style.css:64` | La règle `input:focus, button:focus { outline: none; }` supprime l'indicateur de focus des champs et boutons sans style de remplacement, ce qui bloque la navigation au clavier. |
| 3 | F012 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` est concaténé sans échappement puis injecté via innerHTML, ce qui permet une XSS réfléchie avec un lien du type index.html?prenom=<img src=x onerror=...>. |
| 4 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 5 | F004 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 6 | F005 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de la newsletter n'a pour seul label que son placeholder, sans <label>, aria-label ni aria-labelledby. |
| 7 | F006 | Accessibilité | majeure | `style.css:28` | Deux textes gris clair sont posés sur le fond de page #fffaf2 avec un contraste très inférieur à 4,5:1 : .slogan (#c9bfb3, environ 1,74:1, style.css:28) et .mentions (#d8d0c6, environ 1,47:1, style.css:78). |
| 8 | F016 | Green IT | majeure | `img/devanture.png` | La photo de devanture img/devanture.png, affichée dans index.html:20, pèse 4,0 Mo parce qu'elle est servie en PNG, un format inadapté à une photographie. |
| 9 | F017 | Green IT | majeure | `index.html:9` | jQuery 3.7.1 est chargé en version non minifiée et bloquante dans le <head> d'index.html (ligne 9), alors que script.js ne s'en sert que pour trois appels triviaux (.text, .removeAttr, .on) dans rafraichirStatut, ouvrirCommande et le handler de #form-newsletter. |
| 10 | F018 | Green IT | majeure | `script.js:59` | rafraichirStatut() refait un fetch de horaires.json chaque seconde, y compris onglet masqué, alors que les horaires d'ouverture changent très rarement. |

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07
- **Problème** : Le bouton « Commander » est un <div> cliquable sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et au lecteur d'écran.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer le <div class="bouton"> par <button type="button" onclick="ouvrirCommande()"> et conserver la classe pour le style.

### F002 · critique · `style.css:64`

- **Règle** : A11Y-09
- **Problème** : La règle `input:focus, button:focus { outline: none; }` supprime l'indicateur de focus des champs et boutons sans style de remplacement, ce qui bloque la navigation au clavier.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer `outline: none` ou ajouter un style `:focus-visible` de remplacement, par exemple `outline: 3px solid #8b4513; outline-offset: 2px;`.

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

- **Règle** : A11Y-02
- **Problème** : Le champ e-mail de la newsletter n'a pour seul label que son placeholder, sans <label>, aria-label ni aria-labelledby.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter <label for="email">Votre e-mail</label> avec id="email" sur l'input, ou un aria-label.

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12
- **Problème** : Deux textes gris clair sont posés sur le fond de page #fffaf2 avec un contraste très inférieur à 4,5:1 : .slogan (#c9bfb3, environ 1,74:1, style.css:28) et .mentions (#d8d0c6, environ 1,47:1, style.css:78).
- **Extrait** : `color: #c9bfb3;`
- **Autres emplacements** : `style.css:78`
- **Correction** : Foncer les couleurs de .slogan et de .mentions pour atteindre au moins 4,5:1 sur #fffaf2, par exemple #6b5f53 ou plus foncé.

### F007 · mineure · `index.html:24`

- **Règle** : A11Y-06
- **Problème** : Saut de niveau de titre : le h1 est suivi directement d'un h4 pour « Bienvenue ».
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer <h4> par <h2> pour rester cohérent avec les autres sections.

### F008 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le statut d'ouverture est modifié par JS après chargement, mais l'élément n'a ni role="status" ni aria-live, donc le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" sur <p id="statut-ouverture">.

### F009 · mineure · `index.html:40`

- **Règle** : LEARNED-02
- **Problème** : Le contrôle qui révèle #panneau-commande n'expose ni aria-expanded ni aria-controls.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Utiliser un <button> avec aria-controls="panneau-commande" et aria-expanded mis à jour dans ouvrirCommande().

### F010 · mineure · `index.html:49`

- **Règle** : LEARNED-46
- **Problème** : Le champ e-mail collecte une donnée personnelle sans attribut autocomplete.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter autocomplete="email" sur l'input.

### F011 · mineure · `index.html:56`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur de carte rempli par un script n'a ni nom accessible ni alternative textuelle (adresse ou lien) à proximité.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter role="region" avec aria-label="Plan d'accès" sur #carte, et un paragraphe avec l'adresse ou un lien vers la carte.

<details><summary>4 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:24` (heading-skip) : Retenu comme constat A11Y-06 (h1 -> h4).
- `style.css:64` (outline-none) : Retenu comme vrai problème (A11Y-09) : aucun style de remplacement n'est défini.
- `style.css:28` (low-contrast-inherited-bg) : Retenu : le parent `header` n'a pas de fond propre, donc le fond hérité #fffaf2 est correct.
- `style.css:78` (low-contrast-inherited-bg) : Retenu : le parent `footer` n'a pas de fond propre, donc le fond hérité #fffaf2 est correct.

</details>

## Sécurité

### F012 · critique · `script.js:13`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `prenom` est concaténé sans échappement puis injecté via innerHTML, ce qui permet une XSS réfléchie avec un lien du type index.html?prenom=<img src=x onerror=...>.
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer innerHTML par `textContent` pour affecter "Bonjour " + prenom dans #message-accueil.

### F013 · mineure · `README.md:10`

- **Règle** : LEARNED-68
- **Problème** : La commande de lancement sert la racine du dépôt en statique, donc /.git/ (config, objets, historique), README.md et tous les fichiers du projet sont téléchargeables par quiconque atteint le port. Avec http.server, tout l'historique git peut être reconstruit. Le README précise bien « ne pas déployer », d'où la sévérité mineure.
- **Extrait** : `python -m http.server 8080`
- **Correction** : Servir un dossier de sortie dédié (par ex. public/) qui ne contient pas .git, ou ajouter --bind 127.0.0.1 --directory <dossier_public> ; en production, utiliser un serveur web qui refuse les fichiers cachés.

### F014 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F015 · mineure · `index.html:9`

- **Règle** : LEARNED-04
- **Problème** : La page charge jQuery depuis un CDN tiers et des polices Google, et exécute un gestionnaire inline (onclick), sans aucune Content-Security-Policy (meta http-equiv) : rien ne limite l'impact d'un script tiers compromis ou d'une XSS.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter dans le <head> une balise <meta http-equiv="Content-Security-Policy"> limitant script-src et style-src à 'self', code.jquery.com et fonts.googleapis.com, et remplacer l'onclick de la ligne 40 par un addEventListener dans script.js.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `script.js:13` (xss-sink) : Piste confirmée : retenue comme constat SEC-06 (XSS via ?prenom).

</details>

## Green IT

### F016 · majeure · `img/devanture.png`

- **Règle** : GREEN-01
- **Problème** : La photo de devanture img/devanture.png, affichée dans index.html:20, pèse 4,0 Mo parce qu'elle est servie en PNG, un format inadapté à une photographie.
- **Autres emplacements** : `index.html:20`
- **Correction** : Convertir la photo en WebP ou AVIF, la redimensionner à sa taille d'affichage réelle et proposer des variantes via srcset/sizes, pour viser moins de 200 Ko.

### F017 · majeure · `index.html:9`

- **Règle** : GREEN-05
- **Problème** : jQuery 3.7.1 est chargé en version non minifiée et bloquante dans le <head> d'index.html (ligne 9), alors que script.js ne s'en sert que pour trois appels triviaux (.text, .removeAttr, .on) dans rafraichirStatut, ouvrirCommande et le handler de #form-newsletter.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Autres emplacements** : `script.js:31`
- **Correction** : Supprimer la balise <script> jQuery d'index.html et remplacer les trois appels de script.js par leurs équivalents natifs : textContent, removeAttribute et addEventListener.

### F018 · majeure · `script.js:59`

- **Règle** : GREEN-12
- **Problème** : rafraichirStatut() refait un fetch de horaires.json chaque seconde, y compris onglet masqué, alors que les horaires d'ouverture changent très rarement.
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Supprimer le setInterval (ou passer à au moins 5 min avec arrêt via document.visibilityState) et calculer le statut localement à partir de HORAIRES.

### F019 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Le logo img/logo.png pèse environ 0,8 Mo alors que la règle .logo de style.css:24 ne l'affiche qu'à 120 px de large.
- **Autres emplacements** : `style.css:24`
- **Correction** : Fournir le logo en SVG, ou en WebP redimensionné à 120 px (et 240 px pour les écrans haute densité), pour qu'il pèse quelques Ko.

### F020 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : index.html:7 charge depuis Google Fonts trois familles de polices, dont Playfair Display sur toute la plage 100..900 et Roboto en 6 graisses. Cela ajoute des requêtes tierces et multiplie les fichiers de police téléchargés.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&d`
- **Correction** : Héberger les polices localement en WOFF2, ne garder que les familles et graisses réellement utilisées (ou passer à une pile de polices système) et ajouter font-display: swap.

### F021 · mineure · `script.js:60`

- **Règle** : LEARNED-47
- **Problème** : chargerCarte() est appelée automatiquement au chargement (script.js:60). Elle injecte le SDK Google Maps pour une carte située hors du haut de page, et transmet au passage l'IP du visiteur à Google sans clic ni consentement.
- **Extrait** : `chargerCarte();`
- **Correction** : Charger le SDK seulement au clic sur un bouton « Afficher la carte » ou quand le conteneur #carte devient visible (IntersectionObserver), et afficher en attendant l'adresse en texte avec un lien vers la carte.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (img-no-lazy) : Le logo est dans le <header>, au-dessus de la ligne de flottaison : pas de loading="lazy" à exiger.

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (6 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 6 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 0.85 $, durée : 57 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 1 faux positifs retirés, 0 constats changés d'axe, 1 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>1 constats retirés par la relecture</summary>

- `script.js:1` (SEC-01) Clé Google API en dur dans le code. — **raison** : La clé AIza… est une clé Google Maps JavaScript destinée au navigateur : script.js:41 l'injecte dans l'URL du script maps.googleapis.com chargé côté client. Elle est publique par conception, la classer critique sous SEC-01 n'est pas justifié. Selon LEARNED-48/69, il faut la classer mineure et recommander de la restreindre par référent HTTP et par API.

</details>
