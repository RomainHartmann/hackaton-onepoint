# Rapport d'audit : `audit-00-echauffement`

> **Note globale : C** (67/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 39/100 | 2 | 5 | 6 | 13 |
| Sécurité | 81/100 | 1 | 0 | 4 | 5 |
| Green IT | 81/100 | 0 | 3 | 4 | 7 |
| **Total** | **67/100** | 3 | 8 | 14 | **25** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le bouton « Commander » est un <div> avec onclick, sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et au lecteur d'écran. |
| 2 | F002 | Accessibilité | critique | `style.css:64` | Le sélecteur `input:focus, button:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier n'est plus visible sur les champs et boutons. |
| 3 | F014 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` est concaténé sans échappement dans `innerHTML` (XSS réfléchi : ?prenom=<img src=x onerror=...>), exécutable via un simple lien piégé. |
| 4 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 5 | F004 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 6 | F005 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de la newsletter n'a ni <label>, ni aria-label, et le placeholder est son seul libellé. |
| 7 | F006 | Accessibilité | majeure | `style.css:28` | Le texte `.slogan` en #c9bfb3 sur le fond #fffaf2 du body (le header n'a pas de fond propre) n'a qu'un contraste d'environ 1,74:1, très inférieur à 4,5:1. |
| 8 | F007 | Accessibilité | majeure | `style.css:78` | Le texte `.mentions` du footer en #d8d0c6 sur le fond #fffaf2 (le footer n'a pas de fond propre) n'a qu'un contraste d'environ 1,47:1, avec en plus une petite taille de 0.8rem. |
| 9 | F019 | Green IT | majeure | `img/devanture.png` | img/devanture.png, affichée dans index.html:20, est une photo de 4,0 Mo servie en PNG, un format inadapté aux photos. |
| 10 | F020 | Green IT | majeure | `script.js:31` | jQuery est envoyé au navigateur pour seulement trois usages triviaux (lignes 31, 36 et 52 : .text, .removeAttr, .on). |

_1 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07
- **Problème** : Le bouton « Commander » est un <div> avec onclick, sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et au lecteur d'écran.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer le <div> par <button type="button" class="bouton" aria-expanded="false" aria-controls="panneau-commande"> qui appelle ouvrirCommande() et met aria-expanded à jour.

### F002 · critique · `style.css:64`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `input:focus, button:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier n'est plus visible sur les champs et boutons.
- **Extrait** : `outline: none;`
- **Correction** : Remplacer par un indicateur visible, par ex. `input:focus-visible, button:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }`, ou supprimer cette règle.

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
- **Problème** : Le champ e-mail de la newsletter n'a ni <label>, ni aria-label, et le placeholder est son seul libellé.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter <label for="email">Votre e-mail</label> avec id="email" sur l'input, et autocomplete="email".

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12
- **Problème** : Le texte `.slogan` en #c9bfb3 sur le fond #fffaf2 du body (le header n'a pas de fond propre) n'a qu'un contraste d'environ 1,74:1, très inférieur à 4,5:1.
- **Extrait** : `color: #c9bfb3;`
- **Correction** : Assombrir la couleur de `.slogan` (par ex. #6b5846, environ 6:1) pour atteindre au moins 4,5:1.

### F007 · majeure · `style.css:78`

- **Règle** : A11Y-12
- **Problème** : Le texte `.mentions` du footer en #d8d0c6 sur le fond #fffaf2 (le footer n'a pas de fond propre) n'a qu'un contraste d'environ 1,47:1, avec en plus une petite taille de 0.8rem.
- **Extrait** : `color: #d8d0c6;`
- **Correction** : Utiliser une couleur plus foncée pour `.mentions` (par ex. #6b5846) afin d'atteindre au moins 4,5:1.

### F008 · mineure · `index.html:24`

- **Règle** : A11Y-06
- **Problème** : La hiérarchie des titres saute de h1 à h4 pour la section « Bienvenue ».
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer <h4> par <h2>, comme les autres sections.

### F009 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le statut d'ouverture est modifié par le script après chargement, mais l'élément n'a ni role="status" ni aria-live, donc le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" (ou aria-live="polite") à #statut-ouverture.

### F010 · mineure · `index.html:49`

- **Règle** : LEARNED-46
- **Problème** : Le champ e-mail collecte une donnée personnelle sans attribut autocomplete.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter autocomplete="email" à l'input du formulaire #form-newsletter.

### F011 · mineure · `index.html:56`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur #carte, rempli par un script, n'a pas de nom accessible ni d'alternative textuelle comme un lien direct vers l'itinéraire.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter aria-label="Plan d'accès" à #carte et, à côté, un lien vers l'itinéraire avec l'adresse en texte.

### F012 · mineure · `script.js:29`

- **Règle** : LEARNED-35
- **Problème** : rafraichirStatut() ne vérifie pas r.ok et n'a pas de .catch(). Si l'appel échoue, #statut-ouverture reste bloqué sur « Chargement… » sans aucun message d'erreur annoncé. L'utilisateur, notamment celui d'un lecteur d'écran, ne sait pas que l'information sur l'ouverture n'est pas disponible. Critère en échec : WCAG 4.1.3 (Messages d'état).
- **Extrait** : `.then(function (r) { return r.json(); })`
- **Correction** : Vérifier r.ok et ajouter un .catch() qui écrit un texte explicite dans une zone role="status", par exemple « Statut indisponible, consultez les horaires ci-dessous ». Ne pas réécrire cette zone chaque seconde si le texte n'a pas changé.

### F013 · mineure · `script.js:36`

- **Règle** : LEARNED-02
- **Problème** : Le contrôle « Commander » affiche le panneau #panneau-commande en retirant `hidden`, mais aucun état aria-expanded ni aria-controls n'est exposé ni mis à jour. Le lecteur d'écran n'annonce pas que du contenu s'est déplié, ni où il se trouve. Transformer le div en bouton (F001) ne suffit pas : l'état reste absent. Critère en échec : WCAG 4.1.2 (Nom, rôle et valeur).
- **Extrait** : `$("#panneau-commande").removeAttr("hidden");`
- **Correction** : Utiliser <button type="button" aria-expanded="false" aria-controls="panneau-commande">Commander</button>, puis passer aria-expanded à "true" dans ouvrirCommande() (ou basculer la valeur à chaque clic).

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:40` (click-on-non-interactive) : Vrai problème, signalé sous A11Y-07.
- `index.html:49` (form-field-no-label) : Vrai problème, signalé sous A11Y-02.
- `index.html:24` (heading-skip) : Vrai problème, signalé sous A11Y-06.
- `style.css:64` (outline-none) : Piste retenue : vrai problème, signalé en A11Y-09 (aucun style de remplacement).
- `style.css:28` (low-contrast-inherited-bg) : Piste confirmée : le fond hérité est bien #fffaf2, contraste réel de 1,74:1, signalé.
- `style.css:78` (low-contrast-inherited-bg) : Piste confirmée : le footer n'a pas de fond propre, contraste réel de 1,47:1, signalé.

</details>

## Sécurité

### F014 · critique · `script.js:13`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `prenom` est concaténé sans échappement dans `innerHTML` (XSS réfléchi : ?prenom=<img src=x onerror=...>), exécutable via un simple lien piégé.
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer `innerHTML` par `textContent` pour afficher `prenom` dans `message-accueil`.

### F015 · mineure · `README.md:10`

- **Règle** : LEARNED-05
- **Problème** : La commande de lancement sert toute la racine du dépôt en statique, y compris le dossier .git/ (config, objets, historique), avec le listage des répertoires activé. Le README précise un usage local et « ne pas déployer », d'où un impact faible.
- **Extrait** : `python -m http.server 8080`
- **Correction** : Servir uniquement un dossier public dédié (ex. `python -m http.server -d public`), ou un serveur qui refuse les fichiers cachés. En production, ne jamais utiliser http.server.

### F016 · mineure · `index.html:9`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F017 · mineure · `index.html:9`

- **Règle** : LEARNED-04
- **Problème** : La page charge jQuery et des polices depuis des domaines tiers sans balise meta Content-Security-Policy, donc rien ne limite l'impact d'une XSS ou d'un script tiers compromis.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter dans le <head> une balise <meta http-equiv="Content-Security-Policy"> restreignant script-src à 'self' et code.jquery.com, et style-src/font-src à fonts.googleapis.com et fonts.gstatic.com.

### F018 · mineure · `script.js:1`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `const MAPS_API_KEY = "AIza***";`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.


## Green IT

### F019 · majeure · `img/devanture.png`

- **Règle** : GREEN-01
- **Problème** : img/devanture.png, affichée dans index.html:20, est une photo de 4,0 Mo servie en PNG, un format inadapté aux photos.
- **Autres emplacements** : `index.html:20`
- **Correction** : Convertir la photo en WebP/AVIF (avec repli JPEG via <picture>), la redimensionner à sa taille d'affichage réelle et proposer srcset/sizes. Viser moins de 200 Ko.

### F020 · majeure · `script.js:31`

- **Règle** : GREEN-05
- **Problème** : jQuery est envoyé au navigateur pour seulement trois usages triviaux (lignes 31, 36 et 52 : .text, .removeAttr, .on).
- **Extrait** : `$("#statut-ouverture").text(data.ouvert ? "Ouvert en ce moment" : "Fermé en ce moment");`
- **Correction** : Remplacer par document.getElementById(...).textContent, removeAttribute('hidden') et addEventListener('submit', ...), puis retirer jQuery.

### F021 · majeure · `script.js:59`

- **Règle** : GREEN-12
- **Problème** : script.js:59 : `setInterval(rafraichirStatut, 1000)` relance un fetch de horaires.json chaque seconde pour chaque visiteur, même quand l'onglet est masqué. Le statut d'ouverture change pourtant très rarement, et ce polling charge inutilement le serveur.
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Calculer le statut côté client à partir des horaires chargés une seule fois. Sinon, passer l'intervalle à au moins 60 s et suspendre le polling quand `document.hidden` est vrai (événement visibilitychange).

### F022 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : img/logo.png pèse environ 0,8 Mo alors que la classe `.logo` (style.css:24) l'affiche à 120 px de large (index.html:13). Le fichier est très surdimensionné.
- **Autres emplacements** : `style.css:24`
- **Correction** : Exporter le logo en SVG, ou en PNG/WebP de 240 px de large au plus pour les écrans haute densité. Il devrait alors peser quelques Ko.

### F023 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : index.html:7 charge les polices depuis fonts.googleapis.com dans le <head>. Cela ajoute des requêtes tierces et transmet l'IP de chaque visiteur à Google sans consentement (RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&d`
- **Correction** : Héberger les polices localement en woff2, avec des sous-ensembles limités aux graisses utilisées et `font-display: swap`, puis supprimer le lien vers Google Fonts.

### F024 · mineure · `index.html:7`

- **Règle** : LEARNED-67
- **Problème** : L'URL demande Playfair Display sur toute la plage 100..900, Roboto en 6 graisses et une troisième famille Lobster, soit de nombreux fichiers de police téléchargés.
- **Extrait** : `family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900`
- **Correction** : Limiter à 2 familles et 2-3 graisses réellement utilisées dans style.css (ex. Roboto:wght@400;700 et Playfair Display:wght@700).

### F025 · mineure · `script.js:60`

- **Règle** : LEARNED-47
- **Problème** : script.js:60 : `chargerCarte()` injecte le SDK Google Maps dès le chargement, sans action de l'utilisateur, alors que #carte est sous la ligne de flottaison. Le SDK est donc téléchargé inutilement et l'IP du visiteur est transmise à Google sans consentement.
- **Extrait** : `chargerCarte();`
- **Correction** : Charger la carte au clic sur un bouton « Afficher le plan », ou à défaut via IntersectionObserver après consentement. Afficher par défaut l'adresse et un lien vers l'itinéraire.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (GREEN-03) : Le logo est dans le <header>, au-dessus de la ligne de flottaison : pas de loading="lazy" à imposer.

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (7 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 5 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 0.77 $, durée : 64 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 1 faux positifs retirés, 1 constats changés d'axe, 4 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>1 constats retirés par la relecture</summary>

- `index.html:9` (GREEN-05) jQuery 3.7.1 (version non minifiée, bloquante dans le <head>) est envoyée au navigateur alors que cette page n'a aucun usage jQuery visible et que script.js ne fait que 1,6 Ko. — **raison** : C'est un doublon de F020, compté une seconde fois. Il affirme aussi que la page n'a « aucun usage jQuery visible », ce qui est inexact : script.js, inclus en index.html:64, utilise $ aux lignes 31, 36 et 52. Le seul élément nouveau (version non minifiée, chargée de façon bloquante dans le <head>) aurait dû être ajouté à F020 plutôt que de créer un second constat majeur.

</details>
