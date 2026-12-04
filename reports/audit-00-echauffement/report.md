# Rapport d'audit : `audit-00-echauffement`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 1 | 7 | 4 | 12 |
| Sécurité | 2 | 0 | 2 | 4 |
| Green IT | 0 | 6 | 7 | 13 |
| **Total** | 3 | 13 | 13 | **29** |

### À corriger en priorité

- **F001** Accessibilité · `index.html:40` : Le div cliquable avec onclick="ouvrirCommande()" n'a ni role, ni tabindex, ni gestion clavier : il est inaccessible au clavier et aux lecteurs d'écran.
- **F013** Sécurité · `script.js:1` : Clé Google API en dur dans le code.
- **F014** Sécurité · `script.js:13` : Le paramètre d'URL `prenom` est injecté sans échappement via innerHTML (ligne 13-14), ce qui permet un XSS réfléchi par un lien piégé.

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07
- **Problème** : Le div cliquable avec onclick="ouvrirCommande()" n'a ni role, ni tabindex, ni gestion clavier : il est inaccessible au clavier et aux lecteurs d'écran.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer par <button type="button" class="bouton" onclick="ouvrirCommande()">Commander</button>.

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
- **Problème** : Le champ e-mail n'a ni <label for> ni aria-label, le placeholder seul sert de libellé.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter <label for="email">Votre e-mail</label> et id="email" sur l'input (ou un aria-label).

### F005 · majeure · `index.html:49`

- **Règle** : A11Y-03
- **Problème** : Le placeholder est le seul libellé du champ e-mail et disparaît à la saisie.
- **Extrait** : `placeholder="Votre e-mail"`
- **Correction** : Ajouter un <label> visible lié à l'input en conservant le placeholder en complément.

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12
- **Problème** : Le texte de `.slogan` (#c9bfb3) sur le fond #fffaf2 a un contraste d'environ 1,7:1, très inférieur au minimum de 4.5:1.
- **Extrait** : `color: #c9bfb3;`
- **Correction** : Assombrir la couleur de `.slogan` (par ex. #6b5a4a ou plus foncé) pour atteindre au moins 4.5:1 sur #fffaf2.

### F007 · majeure · `style.css:64`

- **Règle** : A11Y-09
- **Problème** : La règle `input:focus, button:focus` supprime l'outline sans fournir de style de focus de remplacement, rendant le focus clavier invisible.
- **Extrait** : `outline: none;`
- **Correction** : Retirer `outline: none` ou le remplacer par un indicateur visible, par ex. `outline: 3px solid #8b4513; outline-offset: 2px;` dans `input:focus, button:focus`.

### F008 · majeure · `style.css:78`

- **Règle** : A11Y-12
- **Problème** : Le texte de `.mentions` (#d8d0c6, en petite taille 0.8rem) sur le fond #fffaf2 a un contraste d'environ 1,4:1, bien en dessous de 4.5:1.
- **Extrait** : `color: #d8d0c6;`
- **Correction** : Utiliser une couleur nettement plus foncée pour `.mentions` (par ex. #5e4e3e) afin d'atteindre au moins 4.5:1 sur #fffaf2.

### F009 · mineure · `index.html:24`

- **Règle** : A11Y-06
- **Problème** : Le h4 « Bienvenue » saute des niveaux (h1 → h4) sans h2 ni h3 intermédiaire.
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer <h4> par <h2> pour respecter la hiérarchie des titres.

### F010 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le paragraphe #statut-ouverture est mis à jour par JS après chargement sans role="status" ni aria-live, le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" (ou aria-live="polite") sur #statut-ouverture.

### F011 · mineure · `index.html:40`

- **Règle** : LEARNED-02
- **Problème** : Le contrôle qui révèle #panneau-commande (hidden) n'a ni aria-expanded ni aria-controls.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Utiliser un <button> avec aria-controls="panneau-commande" et aria-expanded mis à jour dans ouvrirCommande().

### F012 · mineure · `index.html:56`

- **Règle** : A11Y-14
- **Problème** : La carte Google Maps injectée dans #carte n'a ni nom accessible (aria-label / title) ni alternative textuelle à côté (lien vers l'itinéraire, adresse dans la section). Pour un lecteur d'écran, c'est un bloc interactif opaque, et les utilisateurs au clavier tombent dans une zone de focus complexe sans explication.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter aria-label="Plan d'accès : 12 rue des Lilas, 75019 Paris" (ou role="region" avec un label) sur le conteneur, et placer juste avant l'adresse en texte ainsi qu'un lien vers l'itinéraire.


## Sécurité

### F013 · critique · `script.js:1`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `const MAPS_API_KEY = "AIza***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F014 · critique · `script.js:13`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `prenom` est injecté sans échappement via innerHTML (ligne 13-14), ce qui permet un XSS réfléchi par un lien piégé.
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer innerHTML par textContent : `document.getElementById("message-accueil").textContent = "Bonjour " + prenom + ", ravi de vous revoir !";`.

### F015 · mineure · `index.html:4`

- **Règle** : SEC-06
- **Problème** : Aucune Content-Security-Policy (ni meta, ni configuration serveur), alors que la page a un XSS par innerHTML et charge des scripts depuis plusieurs domaines tiers (code.jquery.com, maps.googleapis.com). Rien ne limite l'impact d'une injection.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter une CSP stricte (script-src 'self' https://maps.googleapis.com ; object-src 'none' ; base-uri 'none'), retirer l'attribut onclick en ligne et héberger jQuery localement, ou le supprimer.

### F016 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.


## Green IT

### F017 · majeure · `index.html:9`

- **Règle** : GREEN-05
- **Problème** : jQuery est chargé complet (version non minifiée, bloquante dans le <head>) alors que la page n'a besoin que de peu d'interactions (ouvrirCommande, formulaire).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Supprimer jQuery et utiliser le JavaScript natif (querySelector, addEventListener, fetch) dans script.js.

### F018 · majeure · `index.html:9`

- **Règle** : GREEN-09
- **Problème** : Le script tiers jQuery est chargé depuis un CDN externe, en plus de fonts.googleapis.com, ce qui multiplie les domaines et les requêtes.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Supprimer jQuery ou l'auto-héberger, et auto-héberger aussi les polices pour réduire les CDN tiers.

### F019 · majeure · `index.html:20`

- **Règle** : GREEN-01
- **Problème** : L'image img/devanture.png pèse environ 4 Mo (> 1 Mo), ce qui alourdit fortement le chargement de la page.
- **Extrait** : `<img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">`
- **Correction** : Redimensionner et recompresser devanture.png (cible < 200 Ko) et la servir en WebP/AVIF.

### F020 · majeure · `script.js:28`

- **Règle** : GREEN-11
- **Problème** : Le même appel `fetch("horaires.json")` est répété en continu par `rafraichirStatut` sans cache ni vérification de changement.
- **Extrait** : `fetch("horaires.json")`
- **Correction** : Mettre le résultat en cache (variable ou en-tête Cache-Control/ETag) et ne refaire la requête que très rarement.

### F021 · majeure · `script.js:41`

- **Règle** : GREEN-09
- **Problème** : `chargerCarte` charge l'API Google Maps complète (script tiers lourd) dès le chargement de la page, pour une simple carte de localisation.
- **Extrait** : `s.src = "https://maps.googleapis.com/maps/api/js?key=" + MAPS_API_KEY + "&callback=initCarte";`
- **Correction** : Remplacer par une image de carte statique ou un iframe/OpenStreetMap, ou ne charger l'API qu'au clic ou à l'apparition de la carte (IntersectionObserver).

### F022 · majeure · `script.js:59`

- **Règle** : GREEN-12
- **Problème** : `rafraichirStatut` est appelée toutes les secondes via setInterval et refait un fetch de `horaires.json`, alors que le statut d'ouverture change au plus quelques fois par jour.
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Espacer l'intervalle à plusieurs minutes (ou calculer le statut côté client à partir de `HORAIRES`) au lieu d'un fetch par seconde.

### F023 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Image de 0.8 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F024 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&d`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F025 · mineure · `index.html:9`

- **Règle** : GREEN-10
- **Problème** : Le fichier jquery-3.7.1.js est la version non minifiée, servie en production.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Si jQuery est conservé, utiliser jquery-3.7.1.min.js et l'attribut defer.

### F026 · mineure · `index.html:13`

- **Règle** : GREEN-02
- **Problème** : Le logo est en PNG lourd alors qu'un SVG ou un WebP conviendrait.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Remplacer logo.png par un SVG ou un WebP.

### F027 · mineure · `index.html:13`

- **Règle** : GREEN-03
- **Problème** : L'image du logo n'a ni width/height, ce qui provoque des décalages de mise en page.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter width et height sur l'<img class="logo"> aux dimensions réelles d'affichage.

### F028 · mineure · `index.html:20`

- **Règle** : GREEN-02
- **Problème** : La photo devanture.png est au format PNG alors qu'une photo se compresse bien mieux en WebP/AVIF.
- **Extrait** : `<img src="img/devanture.png"`
- **Correction** : Convertir devanture.png en WebP ou AVIF, avec un <picture> pour le repli.

### F029 · mineure · `index.html:20`

- **Règle** : GREEN-03
- **Problème** : L'image hero n'a ni width/height, ce qui provoque des décalages de mise en page lors du chargement.
- **Extrait** : `<img src="img/devanture.png" alt="La devanture de la boulangerie, rue des Lilas">`
- **Correction** : Ajouter width et height sur l'<img> de devanture.png (pas de lazy-loading si elle est au-dessus de la ligne de flottaison).


## Méthode

- Inventaire : 9 fichiers. Scanners déterministes (tailles, secrets, HTML) + 7 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 5 faux positifs retirés, 2 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
