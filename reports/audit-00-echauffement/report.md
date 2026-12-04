# Rapport d'audit : `audit-00-echauffement`

> **Note globale : B** (70/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 46/100 | 2 | 4 | 4 | 10 |
| Sécurité | 82/100 | 1 | 0 | 3 | 4 |
| Green IT | 82/100 | 0 | 3 | 3 | 6 |
| **Total** | **70/100** | 3 | 7 | 10 | **20** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : CSS, HTML, JavaScript
- **Protections déjà en place** : aucune détectée
- **Conventions déclarées** : aucune
- **Langue du site** : non déclarée ; README : pédagogique / démo, ne pas déployer
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le faux bouton `div.bouton` appelant `ouvrirCommande()` n'est ni focusable ni activable au clavier : un utilisateur clavier ou lecteur d'écran ne peut pas accéder aux informations de commande. |
| 2 | F002 | Accessibilité | critique | `style.css:64` | La règle `input:focus, button:focus` supprime l'indicateur de focus natif des champs et boutons sans style de remplacement : l'utilisateur au clavier ne voit plus où il se trouve. |
| 3 | F011 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` (lu par `params.get("prenom")` ligne 11) est concaténé puis injecté tel quel via `innerHTML` dans `#message-accueil` : un lien `index.html?prenom=<img src=x onerror=...>` envoyé à un visiteur exécute du JavaScript arbitraire dans sa page (XSS DOM, sans aucun prérequis). |
| 4 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 5 | F004 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 6 | F005 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de `#form-newsletter` n'a que son placeholder comme libellé : pas de nom accessible fiable et l'indication disparaît à la saisie. |
| 7 | F006 | Accessibilité | majeure | `style.css:28` | Les textes `.slogan` (#c9bfb3, style.css:28, environ 1,7:1) et `.mentions` (#d8d0c6, style.css:78, environ 1,5:1) sur le fond #fffaf2 sont loin du ratio minimal de 4.5:1. |
| 8 | F015 | Green IT | majeure | `img/devanture.png` | L'image hero `img/devanture.png` est une photo de 4 Mo en PNG, affichée en haut de page (index.html:20) sans format moderne ni dimensions. |
| 9 | F016 | Green IT | majeure | `index.html:9` | jQuery 3.7.1 non minifié (~280 Ko, chargé depuis un CDN tiers et bloquant le rendu, index.html:9) ne sert qu'à `.text()`, `.removeAttr()` et `.on('submit')` dans script.js (lignes 31, 36 et 52). |
| 10 | F017 | Green IT | majeure | `script.js:59` | `setInterval(rafraichirStatut, 1000)` (script.js:59) relance chaque seconde, sans fin et même onglet masqué, un fetch de `horaires.json` (fichier statique), puis réécrit le texte visible de #statut-ouverture. Aucun contrôle ne permet de mettre en pause cette mise à jour (WCAG 2.2.2). |

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07 · **Référence** : WCAG 2.1.1 / 4.1.2 / RGAA 7.3
- **Problème** : Le faux bouton `div.bouton` appelant `ouvrirCommande()` n'est ni focusable ni activable au clavier : un utilisateur clavier ou lecteur d'écran ne peut pas accéder aux informations de commande.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>` → `<button type="button" class="bouton" onclick="ouvrirCommande()" aria-expanded="false" aria-controls="panneau-commande">Commander</button>` (aria-expanded basculé dans ouvrirCommande) ; vérifier avec Tab puis Entrée/Espace.

### F002 · critique · `style.css:64`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : La règle `input:focus, button:focus` supprime l'indicateur de focus natif des champs et boutons sans style de remplacement : l'utilisateur au clavier ne voit plus où il se trouve.
- **Extrait** : `outline: none;`
- **Correction** : `input:focus, button:focus { outline: none; }` → `input:focus-visible, button:focus-visible { outline: 3px solid #1a4fd6; outline-offset: 2px; }` (≈7:1 sur #fffaf2) ; vérifier en parcourant la page à la touche Tab.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, 8.4, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`. Méthode de référence : `<html>` → `<html lang="fr">` ; dans un framework, le poser dans le gabarit racine (`index.html`, `_document`, `app.html`). Code valide et pertinent (pas `lang="en"` sur un site français). Passage dans une autre langue : `<span lang="en">`. Vérifier : tests RGAA 8.3.1, 8.4.1

### F004 · majeure · `index.html:13`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative). Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F005 · majeure · `index.html:49`

- **Règle** : A11Y-02 · **Référence** : WCAG 1.3.1 / 3.3.2 / RGAA 11.1
- **Problème** : Le champ e-mail de `#form-newsletter` n'a que son placeholder comme libellé : pas de nom accessible fiable et l'indication disparaît à la saisie.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : `<input type="email" name="email" placeholder="Votre e-mail">` → `<label for="email">Votre e-mail</label><input id="email" type="email" name="email" autocomplete="email" placeholder="ex. nom@exemple.fr">` ; vérifier que le clic sur le label donne le focus au champ.

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Les textes `.slogan` (#c9bfb3, style.css:28, environ 1,7:1) et `.mentions` (#d8d0c6, style.css:78, environ 1,5:1) sur le fond #fffaf2 sont loin du ratio minimal de 4.5:1.
- **Extrait** : `color: #c9bfb3;`
- **Autres emplacements** : `style.css:78`
- **Correction** : `color: #c9bfb3;` / `color: #d8d0c6;` → `color: #6b5e50;` ou toute autre teinte qui atteint au moins 4.5:1 sur #fffaf2.

### F007 · mineure · `index.html:33`

- **Règle** : LEARNED-01 · **Référence** : WCAG 4.1.3 / RGAA 7.5
- **Problème** : Le statut d'ouverture est mis à jour par script après chargement sans `role="status"` ni `aria-live` : le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : `<p id="statut-ouverture">` → `<p id="statut-ouverture" role="status">Chargement…</p>` ; vérifier l'annonce au lecteur d'écran.

### F008 · mineure · `index.html:41`

- **Règle** : LEARNED-02 · **Référence** : WCAG 4.1.2 / RGAA 7.1
- **Problème** : Le panneau `#panneau-commande` est révélé par un contrôle qui n'expose ni état replié/déplié ni lien avec le bloc.
- **Extrait** : `<div id="panneau-commande" hidden>`
- **Correction** : Ajouter `aria-expanded="false" aria-controls="panneau-commande"` sur le `<button>` Commander et basculer `aria-expanded` dans `ouvrirCommande()` ; vérifier au lecteur d'écran.

### F009 · mineure · `index.html:49`

- **Règle** : A11Y-20 · **Référence** : WCAG 1.3.5 ; RGAA 11.13
- **Problème** : Le champ de newsletter collecte l'e-mail de l'utilisateur, mais n'a pas d'attribut autocomplete. Le navigateur et les aides techniques ne peuvent donc pas identifier ni préremplir cette donnée (WCAG 1.3.5).
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : `<input type="email" name="email" placeholder="Votre e-mail">` → `<input type="email" id="email" name="email" autocomplete="email">`. Vérifier : test RGAA 11.13.1, le navigateur propose l'e-mail enregistré.

### F010 · mineure · `index.html:56`

- **Règle** : LEARNED-03 · **Référence** : WCAG 4.1.2 / 1.1.1 / RGAA 1.1
- **Problème** : Le conteneur `#carte` rempli par un script tiers n'a ni nom accessible ni alternative textuelle (adresse, lien) à proximité.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : `<div id="carte"></div>` → `<div id="carte" role="region" aria-label="Carte d'accès à la boulangerie"></div><p>12 rue des Lilas, 75019 Paris</p>` ; vérifier dans l'arbre d'accessibilité.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:24` (heading-skip) : Piste heading-skip retenue sous A11Y-06 (h4 incohérent), pas un simple saut.

</details>

## Sécurité

### F011 · critique · `script.js:13`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention
- **Problème** : Le paramètre d'URL `prenom` (lu par `params.get("prenom")` ligne 11) est concaténé puis injecté tel quel via `innerHTML` dans `#message-accueil` : un lien `index.html?prenom=<img src=x onerror=...>` envoyé à un visiteur exécute du JavaScript arbitraire dans sa page (XSS DOM, sans aucun prérequis).
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Encodage en sortie : `document.getElementById("message-accueil").innerHTML = "Bonjour " + prenom + ", ravi de vous revoir !"` → `document.getElementById("message-accueil").textContent = "Bonjour " + prenom + ", ravi de vous revoir !"` ; vérifier : ouvrir `index.html?prenom=<img src=x onerror=alert(1)>` affiche la balise en texte sans exécuter d'alerte.

### F012 · mineure · `README.md:10`

- **Règle** : LEARNED-68 · **Référence** : OWASP Top 10:2025 A02 Security Misconfiguration
- **Problème** : La commande de lancement documentée sert la racine du dépôt en statique, et `http.server` écoute par défaut sur toutes les interfaces (0.0.0.0). Toute machine du même réseau peut télécharger `/.git/` (historique complet, `.git/config` avec l'URL du remote), `README.md` et `.gitattributes`, et le listage des répertoires est actif pour tout dossier sans `index.html` (ex. `/img/`). Impact limité ici (aucun secret serveur dans le dépôt, la clé Maps étant déjà publique dans `script.js`), d'où mineure.
- **Extrait** : `python -m http.server 8080`
- **Correction** : Déplacer les fichiers publiés dans un dossier dédié et lier le serveur à la boucle locale : `python -m http.server 8080` → `python -m http.server 8080 --bind 127.0.0.1 --directory public` (avec `index.html`, `script.js`, `style.css`, `horaires.json`, `img/` dans `public/`). Vérifier : `curl -i http://localhost:8080/.git/config` renvoie 404 et le port n'est pas joignable depuis une autre machine du réseau.

### F013 · mineure · `index.html:4`

- **Règle** : LEARNED-04 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP Cheat Sheet Content Security Policy
- **Problème** : La page ne déclare aucune Content-Security-Policy (index.html:4). Le gestionnaire en ligne `onclick="ouvrirCommande()"` (index.html:40) obligerait de toute façon à autoriser `'unsafe-inline'`, ce qui annulerait la protection.
- **Extrait** : `<meta charset="utf-8">`
- **Autres emplacements** : `index.html:40`
- **Correction** : Ajouter `<meta http-equiv="Content-Security-Policy" content="script-src 'self' …">`, puis `onclick="ouvrirCommande()"` → `addEventListener("click", ouvrirCommande)` dans script.js.

### F014 · mineure · `index.html:9`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement. Méthode de référence : Third Party JavaScript Management CS : héberger le script localement ou figer la version et ajouter SRI : `<script src="https://cdn…/lib@3.7.1/lib.min.js">` → `<script src="https://cdn…/lib@3.7.1/lib.min.js" integrity="sha384-…" crossorigin="anonymous">` (hash SHA-384 du fichier exact, en base64). Vérifier : chaque script externe porte `integrity` et `crossorigin`, et un hash altéré bloque le chargement.


## Green IT

### F015 · majeure · `img/devanture.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : L'image hero `img/devanture.png` est une photo de 4 Mo en PNG, affichée en haut de page (index.html:20) sans format moderne ni dimensions.
- **Autres emplacements** : `index.html:20`
- **Correction** : `<img src="img/devanture.png" alt="…">` → `<img src="img/devanture.webp" width="1200" height="…" fetchpriority="high" alt="…">`, une photo redimensionnée et compressée en WebP/AVIF (< 200 Ko). Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F016 · majeure · `index.html:9`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : jQuery 3.7.1 non minifié (~280 Ko, chargé depuis un CDN tiers et bloquant le rendu, index.html:9) ne sert qu'à `.text()`, `.removeAttr()` et `.on('submit')` dans script.js (lignes 31, 36 et 52).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Autres emplacements** : `script.js:52`
- **Correction** : Supprimer `<script src="https://code.jquery.com/jquery-3.7.1.js">` et remplacer par le DOM natif : `$("#form-newsletter").on("submit", …)` → `document.getElementById("form-newsletter").addEventListener("submit", …)`, `.text(x)` → `.textContent = x`, `.removeAttr("hidden")` → `.hidden = false`.

### F017 · majeure · `script.js:59`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2.2 ; RGAA 13.8
- **Problème** : `setInterval(rafraichirStatut, 1000)` (script.js:59) relance chaque seconde, sans fin et même onglet masqué, un fetch de `horaires.json` (fichier statique), puis réécrit le texte visible de #statut-ouverture. Aucun contrôle ne permet de mettre en pause cette mise à jour (WCAG 2.2.2).
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : `setInterval(rafraichirStatut, 1000);` → calculer le statut une fois à partir de `HORAIRES` et de l'horloge, puis le recalculer au plus toutes les 60 s, seulement si `document.visibilityState === 'visible'`.

### F018 · mineure · `img/logo.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : Le logo `img/logo.png` pèse environ 800 Ko en PNG matriciel (index.html:13), alors que `.logo` ne l'affiche qu'à 120 px de large (style.css:24).
- **Autres emplacements** : `index.html:13`, `style.css:24`
- **Correction** : `<img src="img/logo.png" class="logo">` → `<img src="img/logo.svg" width="120" height="…" class="logo">`, ou un WebP de 240 px de quelques Ko. Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F019 · mineure · `index.html:7`

- **Règle** : LEARNED-47 · **Référence** : OWASP A08:2025 Software or Data Integrity Failures
- **Problème** : La CSS Google Fonts (index.html:7) charge trois familles tierces (Roboto, Lobster et Playfair Display, déclarées dans style.css:3) avec beaucoup plus de graisses que nécessaire (100..900, six graisses de Roboto), sans `font-display`. C'est du poids inutile, et l'IP de chaque visiteur part chez Google.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">`
- **Autres emplacements** : `style.css:3`
- **Correction** : `<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900">` → polices auto-hébergées en WOFF2 limitées à Roboto 400 et Playfair 700 avec `font-display: swap`, ou bien `font-family: system-ui, sans-serif`.

### F020 · mineure · `script.js:60`

- **Règle** : LEARNED-47 · **Référence** : OWASP A08:2025 Software or Data Integrity Failures
- **Problème** : `chargerCarte()` (script.js:60) injecte le SDK Google Maps dès le chargement dans le conteneur #carte (index.html:56), même si le visiteur ne descend jamais jusqu'au plan. Le SDK et ses tuiles sont téléchargés pour rien, et l'IP de chaque visiteur est transmise à Google sans consentement.
- **Extrait** : `chargerCarte();`
- **Autres emplacements** : `index.html:56`
- **Correction** : `chargerCarte();` → afficher l'adresse et un bouton « Afficher la carte » qui appelle `chargerCarte()` au clic, ou l'appeler via un `IntersectionObserver` sur `#carte`.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger (son poids est déjà couvert par le scanner).

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (2 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 8 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 3.15 $, durée : 104 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 3 faux positifs retirés, 0 constats changés d'axe, 5 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>3 constats retirés par la relecture</summary>

- `index.html:12` (A11Y-19) Aucun lien d'évitement en début de `<body>` vers `<main>` ; seul le premier Tab permet de le vérifier, mais le gabarit n'en propose pas. — **raison** : La page possède déjà un &lt;main> (index.html:18). Elle ne contient aucune navigation répétée (&lt;nav> ou menu) avant le contenu : seuls un logo, un h1 et un slogan précèdent &lt;main>. A11Y-19 exige l'absence de &lt;main> ET de lien d'évitement, sur un gabarit avec navigation répétée. Aucun critère WCAG 2.4.1 n'est en échec ici.
- `script.js:1` (SEC-01) Clé Google API en dur dans le code. — **raison** : Le constat existe mais la sévérité critique sous SEC-01 est injustifiée : `MAPS_API_KEY` (script.js:1) sert uniquement à construire l'URL `maps.googleapis.com/maps/api/js?key=…` chargée par le navigateur (script.js:41). C'est une clé Google Maps `AIza…` côté client, publique par conception ; aucun code serveur ni API facturée côté serveur ne l'utilise dans ce dépôt. Selon LEARNED-48 et LEARNED-69, elle doit être classée mineure, avec la recommandation de la restreindre par référent HTTP et par API, jamais critique.
- `index.html:24` (A11Y-06) Le titre de la section `#bienvenue` est un `<h4>` sous un `<h1>`, alors que les autres sections sont en `<h2>` : hiérarchie incohérente pour la navigation par titres. — **raison** : index.html:24 : le `<h4>Bienvenue</h4>` est bien le titre de sa section et n'est pas une sous-section placée au-dessus de sa section. Il s'agit seulement d'un saut de niveau (h1 → h4), puis les sections sœurs suivantes passent en h2. D'après la règle A11Y-06 et le glossaire RGAA « Titre », un saut de niveau n'invalide pas le critère 9.1, et aucun critère WCAG A/AA n'est en échec (1.3.1 est satisfait, car le titre est balisé comme titre).

</details>
