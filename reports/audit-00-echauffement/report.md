# Rapport d'audit : `audit-00-echauffement`

> **Note globale : C** (68/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 45/100 | 2 | 4 | 5 | 11 |
| Sécurité | 78/100 | 1 | 1 | 2 | 4 |
| Green IT | 81/100 | 0 | 3 | 4 | 7 |
| **Total** | **68/100** | 3 | 8 | 11 | **22** |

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
| 1 | F001 | Accessibilité | critique | `index.html:40` | Le bouton « Commander » est un <div> avec onclick sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et non annoncé comme bouton. |
| 2 | F002 | Accessibilité | critique | `style.css:64` | La règle `input:focus, button:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier n'est plus visible sur les champs et boutons. |
| 3 | F012 | Sécurité | critique | `script.js:13` | Le paramètre d'URL `prenom` (lu ligne 11 via `params.get("prenom")`) est concaténé sans échappement dans `innerHTML` (lignes 13-14), ce qui permet une XSS réfléchie par simple lien du type `index.html?prenom=<img src=x onerror=...>`. |
| 4 | F003 | Accessibilité | majeure | `index.html:2` | `<html>` sans attribut `lang`. |
| 5 | F004 | Accessibilité | majeure | `index.html:13` | Image sans attribut `alt`. |
| 6 | F005 | Accessibilité | majeure | `index.html:49` | Le champ e-mail de la newsletter n'a ni <label>, ni aria-label, et le placeholder est son seul intitulé. |
| 7 | F006 | Accessibilité | majeure | `style.css:28` | Les textes gris clair `.slogan` (#c9bfb3, style.css:28) et `.mentions` (#d8d0c6, style.css:78) sont affichés sur le fond de page #fffaf2, avec des contrastes d'environ 1,74:1 et 1,47:1, très en dessous de 4,5:1. |
| 8 | F013 | Sécurité | majeure | `README.md:10` | La commande de lancement documentée sert la racine du dépôt en statique. Tout le dossier `.git/` (config, packed-refs, pack d'objets) et les fichiers de projet deviennent téléchargeables : l'historique complet peut être reconstruit par quiconque atteint le port. `http.server` écoute par défaut sur toutes les interfaces (0.0.0.0), donc aussi depuis le réseau local, et il active le listage des répertoires. |
| 9 | F016 | Green IT | majeure | `img/devanture.png` | La photo de devanture img/devanture.png (4,0 Mo), affichée dans index.html:20, est servie en PNG, un format inadapté à une photographie, sans dimensions ni srcset. |
| 10 | F017 | Green IT | majeure | `index.html:9` | jQuery 3.7.1, en version non minifiée, est chargé en bloquant dans le <head> (index.html:9) pour seulement trois appels triviaux (`.text`, `.removeAttr`, `.on('submit')`) dans script.js, alors que le reste du code utilise déjà le DOM natif. |

_1 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `index.html:40`

- **Règle** : A11Y-07 · **Référence** : RGAA 7.1, WCAG 2.1.1
- **Problème** : Le bouton « Commander » est un <div> avec onclick sans role, sans tabindex et sans gestion clavier, donc inutilisable au clavier et non annoncé comme bouton.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : Remplacer le <div class="bouton"> par <button type="button" class="bouton" onclick="ouvrirCommande()"> avec aria-expanded et aria-controls="panneau-commande" mis à jour par ouvrirCommande().

### F002 · critique · `style.css:64`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : La règle `input:focus, button:focus` supprime l'outline sans aucun style de remplacement, donc le focus clavier n'est plus visible sur les champs et boutons.
- **Extrait** : `outline: none;`
- **Correction** : Retirer `outline: none` ou définir un indicateur de remplacement, par exemple `input:focus-visible, button:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }`.

### F003 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, WCAG 3.1.1
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F004 · majeure · `index.html:13`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F005 · majeure · `index.html:49`

- **Règle** : A11Y-02 · **Référence** : RGAA 11.1, WCAG 1.3.1
- **Problème** : Le champ e-mail de la newsletter n'a ni <label>, ni aria-label, et le placeholder est son seul intitulé.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter <label for="email">Votre e-mail</label> avec id="email" sur l'input, et autocomplete="email".

### F006 · majeure · `style.css:28`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Les textes gris clair `.slogan` (#c9bfb3, style.css:28) et `.mentions` (#d8d0c6, style.css:78) sont affichés sur le fond de page #fffaf2, avec des contrastes d'environ 1,74:1 et 1,47:1, très en dessous de 4,5:1.
- **Extrait** : `color: #c9bfb3;`
- **Autres emplacements** : `style.css:78`
- **Correction** : Assombrir les deux couleurs pour atteindre au moins 4,5:1 sur #fffaf2 (par exemple #6b5f52 ou plus foncé), puis vérifier les valeurs avec un outil de mesure du contraste.

### F007 · mineure · `index.html:24`

- **Règle** : A11Y-06 · **Référence** : RGAA 9.1
- **Problème** : Le titre « Bienvenue » est un <h4> placé directement après le <h1>, ce qui saute des niveaux de titre.
- **Extrait** : `<h4>Bienvenue</h4>`
- **Correction** : Remplacer <h4> par <h2> pour la section #bienvenue.

### F008 · mineure · `index.html:33`

- **Règle** : LEARNED-01
- **Problème** : Le statut d'ouverture #statut-ouverture est modifié par JS après le chargement sans role="status" ni aria-live, donc le changement n'est pas annoncé.
- **Extrait** : `<p id="statut-ouverture">Chargement…</p>`
- **Correction** : Ajouter role="status" sur <p id="statut-ouverture">.

### F009 · mineure · `index.html:40`

- **Règle** : LEARNED-02 · **Référence** : WCAG 2.2 – 4.1.2 Nom, rôle et valeur (A) ; MDN aria-expanded
- **Problème** : Le contrôle « Commander » affiche le bloc #panneau-commande (ouvrirCommande() retire l'attribut hidden). Il n'expose ni aria-expanded ni aria-controls, donc le lecteur d'écran n'annonce pas que du contenu vient d'apparaître. WCAG 4.1.2 (Nom, rôle, valeur) est en échec. C'est un problème distinct de F001, qui porte sur le div non focusable.
- **Extrait** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`
- **Correction** : <button type="button" aria-expanded="false" aria-controls="panneau-commande">Commander</button>, et passer aria-expanded à true dans ouvrirCommande().

### F010 · mineure · `index.html:49`

- **Règle** : LEARNED-46 · **Référence** : WCAG 2.2 – 1.3.5 Identifier la finalité de la saisie (AA) ; RGAA 4.1 critère 11.13
- **Problème** : Le champ e-mail de la newsletter collecte une donnée personnelle sans attribut autocomplete="email". La finalité du champ n'est donc pas identifiable par programme. WCAG 1.3.5 (Identifier la finalité de la saisie) est en échec.
- **Extrait** : `<input type="email" name="email" placeholder="Votre e-mail">`
- **Correction** : Ajouter autocomplete="email" (en plus du label demandé par F005).

### F011 · mineure · `index.html:56`

- **Règle** : LEARNED-03
- **Problème** : Le conteneur #carte, rempli par un script, n'a ni nom accessible ni alternative textuelle (adresse ou lien) à côté.
- **Extrait** : `<div id="carte"></div>`
- **Correction** : Ajouter role="region" et aria-label="Plan d'accès" sur #carte, et une adresse en texte ou un lien vers le plan juste à côté.

<details><summary>4 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:24` (heading-skip) : Piste heading-skip retenue (A11Y-06), pas écartée.
- `style.css:64` (outline-none) : Piste retenue (pas écartée) : confirmée comme vrai problème, signalée ci-dessus.
- `style.css:28` (low-contrast-inherited-bg) : Piste retenue : header sans background, le fond réel est bien #fffaf2, constat confirmé.
- `style.css:78` (low-contrast-inherited-bg) : Piste retenue : footer sans background, le fond réel est bien #fffaf2, constat confirmé.

</details>

## Sécurité

### F012 · critique · `script.js:13`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (Rule #1 : encodage HTML, sinks sûrs comme textContent)
- **Problème** : Le paramètre d'URL `prenom` (lu ligne 11 via `params.get("prenom")`) est concaténé sans échappement dans `innerHTML` (lignes 13-14), ce qui permet une XSS réfléchie par simple lien du type `index.html?prenom=<img src=x onerror=...>`.
- **Extrait** : `document.getElementById("message-accueil").innerHTML =`
- **Correction** : Remplacer `innerHTML` par `textContent` pour l'élément `message-accueil` (et borner la longueur de `prenom`).

### F013 · majeure · `README.md:10`

- **Règle** : LEARNED-68 · **Référence** : OWASP Top 10:2025 A02 Security Misconfiguration
- **Problème** : La commande de lancement documentée sert la racine du dépôt en statique. Tout le dossier `.git/` (config, packed-refs, pack d'objets) et les fichiers de projet deviennent téléchargeables : l'historique complet peut être reconstruit par quiconque atteint le port. `http.server` écoute par défaut sur toutes les interfaces (0.0.0.0), donc aussi depuis le réseau local, et il active le listage des répertoires.
- **Extrait** : `python -m http.server 8080`
- **Correction** : Déplacer les fichiers publics dans un sous-dossier dédié (par exemple `public/`) et servir uniquement celui-ci, en liant à la boucle locale : `python -m http.server 8080 --bind 127.0.0.1 --directory public`.

### F014 · mineure · `index.html:9`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F015 · mineure · `index.html:64`

- **Règle** : LEARNED-72 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : La page charge script.js, qui contient un sink XSS alimenté par l'URL (innerHTML avec le paramètre `prenom`), ainsi que des scripts tiers (jQuery depuis un CDN, Google Maps injecté dynamiquement). Elle ne déclare aucune Content-Security-Policy, ni en balise meta ni en en-tête (aucune config serveur dans le dépôt). Rien ne limite donc l'impact de la XSS réfléchie F012 : script inline, exfiltration vers n'importe quel domaine.
- **Extrait** : `<script src="script.js"></script>`
- **Correction** : Ajouter une CSP restrictive, par exemple `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.googleapis.com https://*.gstatic.com; object-src 'none'; base-uri 'self'">`, ou mieux l'envoyer en en-tête serveur. Remplacer aussi le `onclick` inline par un addEventListener pour éviter 'unsafe-inline'.


## Green IT

### F016 · majeure · `img/devanture.png`

- **Règle** : GREEN-01
- **Problème** : La photo de devanture img/devanture.png (4,0 Mo), affichée dans index.html:20, est servie en PNG, un format inadapté à une photographie, sans dimensions ni srcset.
- **Autres emplacements** : `index.html:20`
- **Correction** : Convertir la photo en WebP/AVIF (ou JPEG) redimensionnée à la taille d'affichage, proposer plusieurs tailles via srcset/sizes et ajouter width/height.

### F017 · majeure · `index.html:9`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.1
- **Problème** : jQuery 3.7.1, en version non minifiée, est chargé en bloquant dans le <head> (index.html:9) pour seulement trois appels triviaux (`.text`, `.removeAttr`, `.on('submit')`) dans script.js, alors que le reste du code utilise déjà le DOM natif.
- **Extrait** : `<script src="https://code.jquery.com/jquery-3.7.1.js"></script>`
- **Autres emplacements** : `script.js:31`
- **Correction** : Remplacer ces trois appels par `textContent`, `removeAttribute` et `addEventListener('submit', …)`, puis supprimer la balise <script> jQuery.

### F018 · majeure · `script.js:59`

- **Règle** : LEARNED-70 · **Référence** : WCAG 2.2 – 2.2.2 Pause, arrêt, masquage (A) ; RGAA 4.1 critère 13.8
- **Problème** : `setInterval(rafraichirStatut, 1000)` (script.js:59) relance chaque seconde, sans fin, un fetch de horaires.json, même quand l'onglet est masqué. Le texte de #statut-ouverture est aussi réécrit en continu sans aucun moyen de mettre en pause (WCAG 2.2.2).
- **Extrait** : `setInterval(rafraichirStatut, 1000);`
- **Correction** : Supprimer le polling et calculer le statut ouvert/fermé côté client à partir de HORAIRES et de l'horloge, en le recalculant au plus à chaque changement d'horaire ou toutes les minutes, et le suspendre via `visibilitychange` quand l'onglet est masqué.

### F019 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : img/logo.png pèse environ 0,8 Mo alors que la règle `.logo` (style.css:24) ne l'affiche qu'à 120 px de large.
- **Autres emplacements** : `style.css:24`
- **Correction** : Fournir le logo en SVG, ou en WebP/PNG redimensionné à 240 px (pour le 2x), soit quelques Ko seulement.

### F020 · mineure · `index.html:7`

- **Règle** : LEARNED-47
- **Problème** : Le chargement de Google Fonts (index.html:7) génère des requêtes tierces à chaque ouverture de page et transmet l'IP des visiteurs à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900&display=swap">`
- **Correction** : Auto-héberger les polices en WOFF2 dans le dépôt (avec `font-display: swap`) ou passer à une pile de polices système, puis supprimer le lien vers fonts.googleapis.com.

### F021 · mineure · `index.html:7`

- **Règle** : LEARNED-67 · **Référence** : 115 bonnes pratiques CNUMR (polices : limiter le nombre de graisses et de familles)
- **Problème** : L'URL demande trois familles dont Playfair Display sur toute la plage 100..900 et Roboto en six graisses, chaque graisse étant un fichier téléchargé en plus.
- **Extrait** : `family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900`
- **Correction** : Limiter à 1-2 familles et 2-3 graisses réellement utilisées (ex. Roboto:wght@400;700) ou utiliser des polices système.

### F022 · mineure · `script.js:60`

- **Règle** : LEARNED-47 · **Référence** : OWASP A03:2025 Software Supply Chain Failures
- **Problème** : `chargerCarte()` (script.js:60) est appelée automatiquement au chargement. Elle injecte le SDK Google Maps sans vérifier que #carte existe ni attendre qu'il soit visible, et sans clic ni consentement, ce qui envoie aussi l'IP des visiteurs à Google.
- **Extrait** : `chargerCarte();`
- **Correction** : Charger la carte à la demande : afficher d'abord l'adresse en texte et un bouton « Afficher la carte », ou utiliser un IntersectionObserver sur #carte, et ne pas injecter le script si le conteneur est absent.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:13` (GREEN-03) : Le logo est dans le header, au-dessus de la ligne de flottaison : pas de loading="lazy" à exiger.

</details>

## Méthode

- Inventaire : 9 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 8 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 9 pistes soumises aux appels LLM, qui les confirment ou les écartent (5 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 7 regroupements par cause racine, 1 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 1.94 $, durée : 86 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 2 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 1 faux positifs retirés, 0 constats changés d'axe, 5 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>1 constats retirés par la relecture</summary>

- `script.js:1` (SEC-01) Clé Google API en dur dans le code. — **raison** : Le constat est réel mais la sévérité critique est injustifiée : il faut le reclasser en mineure plutôt que le supprimer. La clé `AIza…` de script.js:1 n'est utilisée qu'à la ligne 41, dans l'URL du script `maps.googleapis.com/maps/api/js?key=` chargé par le navigateur. Elle est donc publique par conception (LEARNED-48, LEARNED-69 : jamais critique sous SEC-01). Aucun usage côté serveur ni API facturée appelée dans le dépôt. Recommandation attendue : restreindre la clé par référent HTTP et par API dans la console Google.

</details>
