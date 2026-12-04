# Rapport d'audit : `audit-01-vitrine`

> **Note globale : E** (23/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 3/100 | 3 | 9 | 7 | 19 |
| Sécurité | 5/100 | 4 | 5 | 10 | 19 |
| Green IT | 61/100 | 0 | 5 | 14 | 19 |
| **Total** | **23/100** | 7 | 19 | 31 | **57** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `css/style.css:15` | La règle `*:focus { outline: none; }` supprime l'indicateur de focus sur tous les éléments et aucun style `:focus`/`:focus-visible` de remplacement n'existe dans la feuille, donc la navigation au clavier est aveugle. |
| 2 | F002 | Accessibilité | critique | `css/style.css:71` | Sous 700px, la règle masque la navigation sur toutes les pages. Cela arrive sur mobile, mais aussi au zoom 200 % sur un écran de 1280px. Seule index.html a un « burger », et c'est un <div> non focalisable. inscription.html, contact.html et galerie.html n'ont aucun bouton pour rouvrir le menu. À cette largeur, la navigation disparaît donc pour tous les utilisateurs, et la Galerie devient inaccessible depuis les autres pages (WCAG 1.4.10, 2.1.1). |
| 3 | F003 | Accessibilité | critique | `index.html:19` | Des actions principales sont des `<div onclick>` non focalisables et sans gestion clavier : le bouton burger (index.html:19) et les flèches du carrousel (index.html:50). Elles sont inutilisables au clavier et n'ont pas de nom accessible. |
| 4 | F020 | Sécurité | critique | `js/admin.js:6` | Le mot de passe de l'espace bénévoles « Tilleuls93! » est en clair dans js/config.js:9, que tout visiteur reçoit, et js/admin.js:6 le compare côté client. N'importe qui le lit dans le source et accède à l'espace admin. |
| 5 | F021 | Sécurité | critique | `js/admin.js:14` | L'accès au tableau de bord repose sur le drapeau localStorage « benevole », que n'importe quel visiteur peut créer depuis la console (localStorage.setItem('benevole','oui')) pour afficher #tableau-bord sans mot de passe. |
| 6 | F022 | Sécurité | critique | `js/config.js:5` | Secret (mot de passe, clé, token) en dur dans le code. |
| 7 | F023 | Sécurité | critique | `js/main.js:28` | Le paramètre d'URL `q` lu dans afficherRecherche() est injecté sans échappement dans innerHTML, d'où un XSS réfléchi via index.html?q=<img src=x onerror=...>. |
| 8 | F004 | Accessibilité | majeure | `css/style.css:101` | Plusieurs couleurs de texte de css/style.css n'atteignent pas 4.5:1 : `.btn-secondaire` #fff sur #f5a623 (l.101, 2.03:1), `.scores` #aaa (l.143, ~2.3:1), placeholder #ccc (l.181, ~1.6:1), et `.mentions` #555/#666 sur le pied de page #333 (l.239, ~1.7 à 2.2:1). |
| 9 | F005 | Accessibilité | majeure | `galerie.html:28` | Des images porteuses de sens n'ont pas d'attribut alt : les quatre photos de galerie.html (l.28 à 31) et le logo de index.html:18. Comme le logo est le seul contenu de son lien, ce lien n'a pas non plus de nom accessible. |
| 10 | F006 | Accessibilité | majeure | `index.html:2` | La langue de la page est mal déclarée : `<html>` n'a pas de lang dans index.html:2, et inscription.html:2 déclare lang="en" pour un contenu en français. |

_16 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `css/style.css:15`

- **Règle** : A11Y-09
- **Problème** : La règle `*:focus { outline: none; }` supprime l'indicateur de focus sur tous les éléments et aucun style `:focus`/`:focus-visible` de remplacement n'existe dans la feuille, donc la navigation au clavier est aveugle.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer `*:focus { outline: none; }` ou la remplacer par `*:focus-visible { outline: 3px solid var(--vert); outline-offset: 2px; }` (contraste ≥ 3:1 sur le fond).

### F002 · critique · `css/style.css:71`

- **Règle** : A11Y-07
- **Problème** : Sous 700px, la règle masque la navigation sur toutes les pages. Cela arrive sur mobile, mais aussi au zoom 200 % sur un écran de 1280px. Seule index.html a un « burger », et c'est un <div> non focalisable. inscription.html, contact.html et galerie.html n'ont aucun bouton pour rouvrir le menu. À cette largeur, la navigation disparaît donc pour tous les utilisateurs, et la Galerie devient inaccessible depuis les autres pages (WCAG 1.4.10, 2.1.1).
- **Extrait** : `#menu { display: none; }`
- **Correction** : Ajouter sur chaque page un <button type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"> qui bascule la classe .ouvert, ou ne pas masquer le menu et le replier en colonne.

### F003 · critique · `index.html:19`

- **Règle** : A11Y-07
- **Problème** : Des actions principales sont des `<div onclick>` non focalisables et sans gestion clavier : le bouton burger (index.html:19) et les flèches du carrousel (index.html:50). Elles sont inutilisables au clavier et n'ont pas de nom accessible.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Autres emplacements** : `index.html:50`
- **Correction** : Les remplacer par des `<button type="button">` avec aria-label (« Ouvrir le menu », « Actualité précédente/suivante »), et ajouter aria-expanded et aria-controls sur le burger.

### F004 · majeure · `css/style.css:101`

- **Règle** : A11Y-12
- **Problème** : Plusieurs couleurs de texte de css/style.css n'atteignent pas 4.5:1 : `.btn-secondaire` #fff sur #f5a623 (l.101, 2.03:1), `.scores` #aaa (l.143, ~2.3:1), placeholder #ccc (l.181, ~1.6:1), et `.mentions` #555/#666 sur le pied de page #333 (l.239, ~1.7 à 2.2:1).
- **Extrait** : `color: #fff;`
- **Autres emplacements** : `css/style.css:143`, `css/style.css:181`, `css/style.css:239`
- **Correction** : Revoir la palette : texte foncé (#222) sur le bouton orange ou orange foncé, `.scores` en #595959 ou plus foncé, placeholder en #767676 au minimum, `.mentions` et ses liens en #ccc ou plus clair sur #333. Vérifier chaque paire à 4.5:1 minimum.

### F005 · majeure · `galerie.html:28`

- **Règle** : A11Y-01
- **Problème** : Des images porteuses de sens n'ont pas d'attribut alt : les quatre photos de galerie.html (l.28 à 31) et le logo de index.html:18. Comme le logo est le seul contenu de son lien, ce lien n'a pas non plus de nom accessible.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Autres emplacements** : `galerie.html:29`, `galerie.html:30`, `galerie.html:31`, `index.html:18`
- **Correction** : Ajouter un alt descriptif à chaque photo de la galerie, et alt="Club des Tilleuls – accueil" (ou équivalent) au logo pour nommer le lien.

### F006 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : La langue de la page est mal déclarée : `<html>` n'a pas de lang dans index.html:2, et inscription.html:2 déclare lang="en" pour un contenu en français.
- **Extrait** : `<html>`
- **Autres emplacements** : `inscription.html:2`
- **Correction** : Mettre `<html lang="fr">` sur toutes les pages (index.html, inscription.html, et vérifier les autres).

### F007 · majeure · `index.html:5`

- **Règle** : A11Y-16
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`.

### F008 · majeure · `index.html:31`

- **Règle** : A11Y-15
- **Problème** : La vidéo du hero démarre en autoplay et boucle sans contrôle de pause ni <track> de sous-titres.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Retirer autoplay/loop ou ajouter un bouton pause/lecture accessible (attribut controls) et un <track kind="captions"> ou une alternative textuelle.

### F009 · majeure · `inscription.html:28`

- **Règle** : A11Y-13
- **Problème** : Le caractère obligatoire des champs n'est indiqué que par la couleur rouge (classe obligatoire) et n'est ni textuel ni exposé par required/aria-required.
- **Extrait** : `Les champs en <span class="rouge">rouge</span> sont obligatoires.`
- **Correction** : Ajouter un astérisque ou « (obligatoire) » dans les labels et l'attribut required sur les champs nom, prénom, naissance et e-mail.

### F010 · majeure · `inscription.html:33`

- **Règle** : A11Y-02
- **Problème** : Les champs nom, prénom, naissance, e-mail, téléphone et adresse (lignes 33-35 et 47-49) n'ont ni <label for>, ni aria-label, le placeholder étant leur seul libellé, qui disparaît à la saisie.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : Ajouter pour chaque champ un id et un <label for="..."> visible (Nom, Prénom, Date de naissance, E-mail, Téléphone, Adresse postale).

### F011 · majeure · `js/inscription.js:19`

- **Règle** : LEARNED-33
- **Problème** : Quand un champ obligatoire est vide, la validation se contente de recolorer en rouge des bordures qui sont déjà rouges, puis s'interrompt. Aucun texte d'erreur, pas d'aria-invalid, aucun déplacement du focus, rien n'est annoncé. L'utilisateur ne sait pas pourquoi l'envoi échoue ni quel champ corriger (WCAG 3.3.1, 4.1.3).
- **Extrait** : `$(".obligatoire").css("border-color", "#d0021b");`
- **Correction** : Écrire un message textuel par champ manquant, relié par aria-describedby, poser aria-invalid="true", afficher un résumé dans une zone role="alert" et placer le focus sur le premier champ en erreur.

### F012 · majeure · `js/main.js:105`

- **Règle** : LEARNED-22
- **Problème** : Les scores en direct se mettent à jour toutes les 2 secondes (config.js), en permanence. Ce contenu change automatiquement sans aucun contrôle pour le mettre en pause ou l'arrêter (WCAG 2.2.2). Ajouter simplement une zone aria-live, comme le propose F025, ferait annoncer les scores toutes les 2 secondes.
- **Extrait** : `setInterval(rafraichirScores, CONFIG.rafraichissementScores);`
- **Correction** : Ajouter un bouton Pause/Reprendre les mises à jour, espacer le rafraîchissement et n'annoncer que les changements réels (aria-live="polite").

### F013 · mineure · `contact.html:32`

- **Règle** : A11Y-14
- **Problème** : L'iframe de la carte Google Maps n'a pas d'attribut title, donc les lecteurs d'écran ne peuvent pas annoncer son rôle.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter title="Plan d'accès au gymnase du club, Montreuil" sur l'iframe .carte.

### F014 · mineure · `contact.html:39`

- **Règle** : LEARNED-46
- **Problème** : Les champs de données personnelles n'ont pas d'attribut autocomplete, ni dans contact.html (l.39/41) ni dans inscription.html (nom, prénom, e-mail, téléphone, adresse) (WCAG 1.3.5).
- **Extrait** : `<input type="text" id="contact-nom" name="nom">`
- **Autres emplacements** : `inscription.html:33`
- **Correction** : Ajouter autocomplete="family-name", "given-name", "email", "tel", "street-address", "bday" ou "name" selon le champ.

### F015 · mineure · `index.html:47`

- **Règle** : LEARNED-01
- **Problème** : Les zones mises à jour par JavaScript n'ont ni role="status" ni aria-live : résultat de recherche (index.html:47), scores en direct (index.html:69) et message du formulaire d'inscription (inscription.html:62). Les lecteurs d'écran ne les annoncent pas.
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Autres emplacements** : `index.html:69`, `inscription.html:62`
- **Correction** : Ajouter role="status" (ou aria-live="polite") à #resultat-recherche et #message-formulaire. Pour #scores-direct, n'annoncer que les changements de score réels, ou proposer une mise à jour à la demande, plutôt qu'une annonce toutes les 2 s.

### F016 · mineure · `index.html:57`

- **Règle** : A11Y-06
- **Problème** : Saut de niveau de titre : h1 puis h3 (et h5 aux lignes 74/79/84), et deux <h1> dans la page (lignes 33 et 40).
- **Extrait** : `<h3>Prochains matchs</h3>`
- **Correction** : Passer les titres de section en <h2> et les titres de cartes en <h3>, et ne garder qu'un seul <h1>.

### F017 · mineure · `index.html:60`

- **Règle** : A11Y-17
- **Problème** : Le tableau des matchs utilise des <td><b> pour les en-têtes au lieu de <th>, les relations cellule/en-tête ne sont pas exposées.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : Remplacer ces cellules par <th scope="col"> et ajouter un <caption> pour table.matchs.

### F018 · mineure · `js/inscription.js:34`

- **Règle** : LEARNED-41
- **Problème** : Contrairement à main.js, inscription.js n'appelle jamais moment.locale("fr"). Le message de confirmation, en français, affiche donc le mois de naissance en anglais (« 12 March 2010 »), ou « Invalid date » si la saisie est mal formée (WCAG 3.1.2).
- **Extrait** : `naissance.format("D MMMM YYYY")`
- **Correction** : Appeler moment.locale("fr") ou réutiliser formaterDate(), et valider le format de la date avant de l'afficher.

### F019 · mineure · `js/main.js:92`

- **Règle** : LEARNED-35
- **Problème** : Les échecs réseau sont ignorés sans rien signaler. Pour les scores, le catch est vide. Pour chargerActualites, il n'y a aucun catch. Le carrousel et la liste d'actualités restent vides, sans aucun message visible ni annoncé.
- **Extrait** : `.catch(function () {});`
- **Correction** : Dans le catch, afficher un message textuel (« Actualités indisponibles, réessayez plus tard ») dans une zone role="status".

<details><summary>13 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:58` (table-no-th) : Doublon avec A11Y-17 déjà signalé (ligne 60)
- `index.html:74` (heading-skip) : Saut de titre regroupé dans le constat A11Y-06
- `index.html:81` (generic-link-text) : Regroupé avec le constat A11Y-11 ligne 76
- `index.html:86` (generic-link-text) : Regroupé avec le constat A11Y-11 ligne 76
- `index.html:52` (click-on-non-interactive) : Regroupé avec le constat de la flèche ligne 50
- `inscription.html:34` (form-field-no-label) : Réel, mais fusionné dans le constat unique A11Y-02 de la ligne 33 (même problème).
- `inscription.html:35` (form-field-no-label) : Réel, fusionné dans le constat A11Y-02 de la ligne 33.
- `inscription.html:47` (form-field-no-label) : Réel, fusionné dans le constat A11Y-02 de la ligne 33.
- `inscription.html:48` (form-field-no-label) : Réel, fusionné dans le constat A11Y-02 de la ligne 33.
- `inscription.html:49` (form-field-no-label) : Réel, fusionné dans le constat A11Y-02 de la ligne 33.
- `css/style.css:15` (?) : Piste retenue : c'est un vrai problème, signalé en constat (aucun remplacement :focus).
- `css/style.css:143` (?) : Piste retenue : le fond du parent n'est pas modifié dans la feuille, le fond blanc du body s'applique, constat signalé.
- `css/style.css:181` (?) : Piste retenue : constat signalé, fond de champ blanc par défaut.

</details>

## Sécurité

### F020 · critique · `js/admin.js:6`

- **Règle** : SEC-10
- **Problème** : Le mot de passe de l'espace bénévoles « Tilleuls93! » est en clair dans js/config.js:9, que tout visiteur reçoit, et js/admin.js:6 le compare côté client. N'importe qui le lit dans le source et accède à l'espace admin.
- **Extrait** : `if (saisie === CONFIG.motDePasseBenevoles) {`
- **Autres emplacements** : `js/config.js:9`
- **Correction** : Retirer motDePasseBenevoles du code et le changer. Faire l'authentification côté serveur (session ou jeton vérifié par l'API) et ne servir le tableau de bord et les exports qu'après cette vérification.

### F021 · critique · `js/admin.js:14`

- **Règle** : SEC-10
- **Problème** : L'accès au tableau de bord repose sur le drapeau localStorage « benevole », que n'importe quel visiteur peut créer depuis la console (localStorage.setItem('benevole','oui')) pour afficher #tableau-bord sans mot de passe.
- **Extrait** : `if (localStorage.getItem("benevole") === "oui") {`
- **Correction** : Ne plus utiliser un drapeau local comme preuve d'authentification : faire contrôler l'accès et fournir les données du tableau de bord par le serveur après vérification d'une session.

### F022 · critique · `js/config.js:5`

- **Règle** : SEC-01
- **Problème** : Secret (mot de passe, clé, token) en dur dans le code.
- **Extrait** : `brevoApiKey: "xkey***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F023 · critique · `js/main.js:28`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `q` lu dans afficherRecherche() est injecté sans échappement dans innerHTML, d'où un XSS réfléchi via index.html?q=<img src=x onerror=...>.
- **Extrait** : `trouvees.length + " résultat(s) pour <strong>" + q + "</strong>";`
- **Correction** : Construire le nœud avec createElement('strong') et textContent = q (ou échapper q) au lieu de concaténer dans innerHTML.

### F024 · majeure · `admin.html:19`

- **Règle** : SEC-10
- **Problème** : Les liens d'export des adhérents et des certificats médicaux sont présents en clair dans le HTML et seulement masqués par l'attribut `hidden` de `#tableau-bord`, donc n'importe quel visiteur peut les lire dans le source ou retirer `hidden` et appeler directement les URL /export/inscriptions.csv et /export/certificats.zip, sans que ce fichier n'impose d'authentification.
- **Extrait** : `<section id="tableau-bord" hidden>`
- **Correction** : Ne pas mettre ces liens dans le HTML statique : les générer après une authentification serveur et faire exiger un jeton/session côté API sur les routes /export/*, la protection par `hidden` ne contrôlant rien.

### F025 · majeure · `contact.html:33`

- **Règle** : SEC-01
- **Problème** : La même clé Google Maps est en dur dans js/config.js:4 et dans l'URL de l'iframe de contact.html:33. Une clé Maps Embed est publique par nature, mais si elle n'est pas restreinte, n'importe qui peut la réutiliser et épuiser le quota ou la facturation du club.
- **Extrait** : `src="https://www.google.com/maps/embed/v1/place?key=AIza***&q=Montreuil"`
- **Autres emplacements** : `js/config.js:4`
- **Correction** : Restreindre la clé dans la console Google Cloud (référents HTTP du domaine du club, API Maps Embed uniquement), la régénérer, puis la définir à un seul endroit (ou remplacer l'iframe par un lien ou une carte OpenStreetMap sans clé).

### F026 · majeure · `contact.html:37`

- **Règle** : SEC-15
- **Problème** : L'API qui reçoit les données personnelles est appelée en HTTP clair : CONFIG.apiUrl (js/config.js:3) pour les inscriptions et action du formulaire de contact (contact.html:37). Un attaquant présent sur le réseau peut lire ou modifier ces données.
- **Extrait** : `action="http://api.club-tilleuls.example/contact"`
- **Autres emplacements** : `js/config.js:3`
- **Correction** : Servir l'API en HTTPS et utiliser https://api.club-tilleuls.example dans config.js et dans l'action du formulaire de contact.

### F027 · majeure · `js/main.js:68`

- **Règle** : SEC-06
- **Problème** : Dans afficherCarrousel(), a.image et a.titre issus de l'API sont concaténés dans du HTML passé à $.html(), ce qui permet un XSS stocké si l'API contient une actualité malveillante.
- **Extrait** : `'<img src="' + a.image + '" alt="">' +`
- **Correction** : Créer l'img et le p avec createElement, définir src via setAttribute (après validation du schéma http/https) et le titre via textContent.

### F028 · majeure · `nginx.conf:9`

- **Règle** : LEARNED-05
- **Problème** : Le listage des répertoires est activé sur une racine web `/var/www/club-tilleuls` qui est le dossier du projet copié tel quel, et aucune règle `location ~ /\.` ne refuse les fichiers cachés (.git, .env) ni les fichiers de projet (package.json), qui peuvent donc être listés et téléchargés.
- **Extrait** : `autoindex on;`
- **Correction** : Remplacer par `autoindex off;` et ajouter `location ~ /\.(?!well-known) { deny all; }` ainsi qu'un refus explicite de `package.json` et autres fichiers de projet, ou ne déployer qu'un dossier de build.

### F029 · mineure · `galerie.html:38`

- **Règle** : LEARNED-10
- **Problème** : Le lien externe vers Facebook utilise target="_blank" sans rel="noopener noreferrer", ce qui expose window.opener et le référent à la page tierce sur les navigateurs anciens.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : Ajouter rel="noopener noreferrer" au lien <a> pointant vers https://www.facebook.com/.

### F030 · mineure · `index.html:4`

- **Règle** : LEARNED-04
- **Problème** : Aucune Content-Security-Policy n'est définie, ni sur index.html:4 ni sur inscription.html:4, alors que ces pages chargent des scripts tiers et des gestionnaires inline.
- **Extrait** : `<meta charset="utf-8">`
- **Autres emplacements** : `inscription.html:4`
- **Correction** : Définir une CSP dans nginx.conf (script-src 'self' cdnjs.cloudflare.com, object-src 'none', frame-ancestors 'self'…) après avoir remplacé les onclick inline par des addEventListener.

### F031 · mineure · `index.html:11`

- **Règle** : SEC-18
- **Problème** : Les scripts cdnjs (jQuery, Bootstrap, lodash, moment) sont chargés sans attribut integrity dans index.html:11-14 et inscription.html:10-11. Un CDN compromis pourrait donc injecter du code.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js">`
- **Autres emplacements** : `index.html:12`, `index.html:13`, `index.html:14`, `inscription.html:10`, `inscription.html:11`
- **Correction** : Ajouter integrity="sha384-…" et crossorigin="anonymous" à chaque balise, ou héberger les fichiers localement.

### F032 · mineure · `nginx.conf:2`

- **Règle** : SEC-15
- **Problème** : Le serveur n'écoute qu'en HTTP clair, sans TLS ni redirection vers HTTPS, alors que le site collecte des données personnelles via inscription.html et l'espace bénévoles admin.html, qui transitent donc en clair.
- **Extrait** : `listen 80;`
- **Correction** : Ajouter un bloc `listen 443 ssl;` avec certificat, rediriger le port 80 par `return 301 https://$host$request_uri;` et activer Strict-Transport-Security.

### F033 · mineure · `nginx.conf:8`

- **Règle** : OTHER
- **Problème** : `server_tokens on` divulgue la version exacte de nginx dans l'en-tête Server et les pages d'erreur, ce qui facilite le ciblage de vulnérabilités connues.
- **Extrait** : `server_tokens on;`
- **Correction** : Remplacer par `server_tokens off;`.

### F034 · mineure · `nginx.conf:11`

- **Règle** : LEARNED-06
- **Problème** : Aucun en-tête de sécurité de base n'est défini (X-Frame-Options ou frame-ancestors, X-Content-Type-Options nosniff, Referrer-Policy), ce qui laisse les pages admin.html et inscription.html encadrables (clickjacking).
- **Extrait** : `location / {`
- **Correction** : Ajouter dans le bloc `server` les directives `add_header X-Frame-Options "DENY" always;`, `add_header X-Content-Type-Options "nosniff" always;` et `add_header Referrer-Policy "strict-origin-when-cross-origin" always;`.

### F035 · mineure · `nginx.conf:12`

- **Règle** : SEC-11
- **Problème** : Le serveur ajoute `Access-Control-Allow-Origin: *` à toutes les réponses de la racine web. Comme cette racine est le dossier du dépôt (README : « Copier le dossier sur le serveur »), n'importe quel site tiers peut lire par fetch les fichiers servis, notamment js/config.js (clé Brevo, mot de passe bénévoles) et, avec autoindex, les listings de répertoires. L'impact reste limité parce que ces fichiers sont déjà publics.
- **Extrait** : `add_header Access-Control-Allow-Origin *;`
- **Correction** : Supprimer cet en-tête CORS (un site vitrine statique n'en a pas besoin) ou le limiter aux origines et aux ressources qui en ont réellement besoin.

### F036 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F037 · mineure · `package.json:6`

- **Règle** : LEARNED-31
- **Problème** : Le script `start` sert la racine du dépôt (`.`) avec http-server, qui écoute sur toutes les interfaces, active le listage des répertoires et ne filtre pas les dotfiles : package.json, les sources et le dossier .git sont téléchargeables par tout poste du réseau local.
- **Extrait** : `"start": "http-server -p 8080 ."`
- **Correction** : Servir un dossier dédié (ex. `public/`) ou ajouter `-a 127.0.0.1 --no-dotfiles -d false` au script `start` pour limiter l'exposition.

### F038 · mineure · `package.json:11`

- **Règle** : SEC-16
- **Problème** : Le projet utilise des versions anciennes avec des avis connus, déclarées dans package.json (l.9 à 12) et chargées depuis cdnjs dans index.html:11-14 : jQuery 3.4.1, Bootstrap 3.3.7, lodash 4.17.15 et moment 2.29.1. Les fonctions vulnérables (_.template, _.zipObjectDeep, moment.locale côté Node, plugins Bootstrap à data-attributes) ne sont appelées sur aucune entrée attaquant dans ce dépôt, d'où la sévérité mineure. Le XSS jQuery réellement atteignable est traité dans C053.
- **Extrait** : `"lodash": "4.17.15",`
- **Autres emplacements** : `package.json:12`, `package.json:9`, `package.json:10`, `index.html:11`
- **Correction** : Supprimer les bibliothèques inutiles (voir les constats green), sinon passer à jQuery ≥ 3.5, Bootstrap ≥ 3.4.1 (ou 5.x), lodash ≥ 4.17.21 et moment ≥ 2.29.4 (ou Intl/dayjs), dans package.json comme dans les URL CDN.

<details><summary>11 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:33` (LEARNED-48) : Clé Google Maps déjà signalée par le scanner déterministe, non répétée.
- `contact.html:33` (LEARNED-47) : LEARNED-47 vise les fichiers JS côté client ; ici il s'agit d'une iframe statique, pas de script de chargement automatique à signaler dans ce fichier.
- `contact.html:7` (SEC-18) : Feuille de style de polices Google sans SRI : SEC-18 ne concerne que les scripts, et aucun script tiers ni innerHTML n'est présent donc LEARNED-04 ne s'applique pas.
- `index.html:9` (stylesheet-cdn-no-sri) : La règle SRI vise les scripts ; une feuille de style Bootstrap sans integrity a un impact limité et le problème de version est déjà couvert par le constat SEC-16.
- `inscription.html:8` (stylesheet-cdn-no-sri) : Feuille de style Bootstrap sans SRI : la règle SEC-18 vise les scripts tiers, et les deux scripts du même CDN sont déjà signalés par le scanner déterministe ; l'impact d'une feuille CSS seule est limité.
- `js/ancien-carrousel.js:18` (SEC-06) : conteneur.innerHTML = "" n'écrit qu'une chaîne vide pour vider le conteneur : aucune donnée utilisateur n'est injectée, donc pas de XSS. Les images sont ajoutées via appendChild avec des objets Image.
- `js/config.js:3` (insecure-http) : Piste regex retenue comme constat SEC-15 : l'API reçoit les inscriptions en HTTP clair.
- `js/config.js:6` (analyticsId) : L'identifiant Google Analytics `G-…` est public par nature, ce n'est pas un secret.
- `js/main.js:27` (SEC-06) : Piste regex confirmée : retenue comme constat à la ligne 28 (même problème, une seule entrée).
- `js/main.js:92` (SEC-20) : catch vide sur le rafraîchissement des scores : chemin non sensible, aucun impact de sécurité.
- `js/main.js:34` (LEARNED-42) : Appel à l'API du club sans clé payante ; pas de quota facturé visible dans ce fichier.

</details>

## Green IT

### F039 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01
- **Problème** : Les quatre photos de la galerie (img/galerie-1 à 4) sont des PNG de 2,2 à 2,9 Mo affichés sur galerie.html, soit environ 10 Mo par visite pour des photographies.
- **Autres emplacements** : `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html:29`
- **Correction** : Les redimensionner à leur taille d'affichage et les convertir en WebP ou AVIF (cible < 200 Ko chacune), avec srcset pour les différentes résolutions.

### F040 · majeure · `index.html:11`

- **Règle** : GREEN-05
- **Problème** : jQuery, Bootstrap (CSS et JS), lodash et moment-with-locales sont envoyés au navigateur sur index.html et inscription.html pour des usages triviaux : un .html(), quelques sélecteurs et .css(), _.filter/_.flatten/_.sortBy, un seul formatage de date, et une seule classe `.container`. Bootstrap JS n'est jamais utilisé.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `inscription.html:10`, `inscription.html:11`, `js/inscription.js:10`, `js/inscription.js:31`, `js/main.js:3`, `js/main.js:24`, `js/main.js:67`, `inscription.html:8`, `index.html:9`
- **Correction** : Retirer ces quatre bibliothèques : DOM natif (querySelector, textContent, classList), méthodes Array (filter, flat, sort), Intl.DateTimeFormat('fr') ou formaterDate() existant, et une règle `.container` dans style.css.

### F041 · majeure · `index.html:31`

- **Règle** : GREEN-04
- **Problème** : Une vidéo 4K en autoplay et en boucle est téléchargée et lue à chaque visite de l'accueil, ce qui consomme beaucoup de bande passante et d'énergie.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Remplacer la vidéo du hero par une image optimisée (WebP) ou une vidéo compressée en basse résolution avec preload="none" et un poster, lancée à la demande.

### F042 · majeure · `js/config.js:7`

- **Règle** : GREEN-12
- **Problème** : Les scores sont interrogés toutes les 2 s (CONFIG.rafraichissementScores dans js/config.js:7, setInterval dans js/main.js:105), y compris quand l'onglet est masqué.
- **Extrait** : `rafraichissementScores: 2000,`
- **Autres emplacements** : `js/main.js:105`
- **Correction** : Passer l'intervalle à 30 à 60 s (ou utiliser SSE/WebSocket), et suspendre le polling quand document.hidden est vrai (événement visibilitychange).

### F043 · majeure · `js/main.js:34`

- **Règle** : GREEN-11
- **Problème** : chargerActualites() refait le même appel GET /actualites une fois par catégorie de CONFIG.categories, puis filtre côté client, ce qui multiplie les requêtes identiques.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Faire un seul fetch de /actualites dans chargerActualites() puis grouper/filtrer par catégorie localement.

### F044 · mineure · `contact.html:7`

- **Règle** : GREEN-08
- **Problème** : Toutes les pages (index, contact, galerie, inscription) chargent leurs polices depuis Google Fonts, ce qui ajoute des requêtes tierces et pose un problème RGPD.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Autres emplacements** : `galerie.html:7`, `index.html:7`, `index.html:8`, `inscription.html:7`
- **Correction** : Auto-héberger les polices en WOFF2, sous-ensemble latin et graisses réellement utilisées, ou passer à une pile de polices système.

### F045 · mineure · `contact.html:32`

- **Règle** : LEARNED-50
- **Problème** : L'iframe Google Maps (iframe.carte) est chargée immédiatement au chargement de la page alors qu'elle se trouve sous le bloc coordonnées, hors de l'écran initial, et télécharge ainsi le SDK et les tuiles de carte pour rien si le visiteur ne défile pas.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter loading="lazy" sur l'iframe.carte (ou ne l'injecter qu'au clic ou via IntersectionObserver).

### F046 · mineure · `css/style.css:30`

- **Règle** : GREEN-08
- **Problème** : Le CSS s'appuie sur quatre familles de polices distinctes (Open Sans, Montserrat, Bebas Neue, Pacifico), dont Bebas Neue qui ne sert que pour `h5`, ce qui multiplie les téléchargements de polices.
- **Extrait** : `font-family: "Bebas Neue", sans-serif;`
- **Correction** : Réduire à une ou deux familles (par exemple supprimer Bebas Neue et Pacifico au profit de Montserrat). Charger le reste avec `font-display: swap` et un sous-ensemble latin.

### F047 · mineure · `galerie.html:28`

- **Règle** : GREEN-03
- **Problème** : Les quatre images de la galerie (lignes 28 à 31) sont sous la ligne de flottaison, sans `loading="lazy"` ni `width`/`height`, donc toutes chargées d'emblée et sans réservation d'espace.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : Ajouter `loading="lazy"`, `width`, `height` (et un `alt`) sur chaque `<img>` de la div `.galerie`.

### F048 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Le logo img/logo.png pèse environ 0,9 Mo, alors que `.logo` (css/style.css:46) l'affiche à 56 px de haut dans index.html:18, sans width ni height.
- **Autres emplacements** : `css/style.css:46`, `index.html:18`
- **Correction** : Remplacer le logo par un SVG, ou un PNG/WebP redimensionné à 112 px de haut (2x), de quelques Ko, et lui donner des attributs width et height.

### F049 · mineure · `index.html:9`

- **Règle** : GREEN-10
- **Problème** : Bootstrap CSS et les scripts jquery/bootstrap/lodash/moment sont chargés en versions non minifiées (.css/.js sans .min).
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Correction** : Utiliser les versions .min (bootstrap.min.css, jquery.min.js, etc.) ou supprimer ces dépendances.

### F050 · mineure · `index.html:42`

- **Règle** : GREEN-11
- **Problème** : Le formulaire de recherche n'a ni action ni gestionnaire submit qui bloque l'envoi. Pourtant, le filtrage est fait en JS à partir de `?q=` (afficherRecherche). Chaque recherche recharge donc toute la page : vidéo 4K, logo de 878 Ko servi en no-store, 4 bibliothèques CDN et 5 appels GET /actualites, simplement pour filtrer une liste déjà en mémoire.
- **Extrait** : `<form id="recherche" class="recherche" role="search">`
- **Correction** : Intercepter l'événement submit (preventDefault), filtrer le tableau `actualites` déjà chargé et mettre à jour l'URL avec history.replaceState.

### F051 · mineure · `index.html:97`

- **Règle** : LEARNED-07
- **Problème** : Le script ancien-carrousel.js est chargé sur la page d'accueil alors que son nom indique un ancien carrousel, probablement redondant avec le carrousel géré par main.js (carrouselPrecedent/carrouselSuivant).
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Vérifier que les symboles de ancien-carrousel.js sont utilisés par la page ou main.js, sinon retirer cette balise script.

### F052 · mineure · `js/inscription.js:23`

- **Règle** : OTHER
- **Problème** : Un `console.log` de débogage reste en production et sérialise tout le formulaire (`Object.fromEntries(donnees)`) à chaque soumission.
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : Supprimer ce `console.log` du gestionnaire de soumission.

### F053 · mineure · `js/main.js:51`

- **Règle** : GREEN-15
- **Problème** : Toutes les actualités renvoyées par l'API sont rendues dans le DOM sans limite ni pagination, alors que le endpoint /actualites renvoie déjà la totalité des actualités, et cela cinq fois.
- **Extrait** : `_.sortBy(actualites, "date").reverse().forEach`
- **Correction** : Appeler l'API avec un paramètre de limite ou de pagination (par ex. les 10 dernières) et ajouter un bouton « voir plus ».

### F054 · mineure · `js/main.js:96`

- **Règle** : GREEN-14
- **Problème** : Le handler de scroll refait querySelectorAll et getBoundingClientRect sur toutes les .section-carte à chaque événement, sans throttle, ce qui force des recalculs de layout.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : Utiliser un IntersectionObserver sur les .section-carte au lieu d'un écouteur scroll.

### F055 · mineure · `nginx.conf:17`

- **Règle** : GREEN-16
- **Problème** : Le bloc `location /img/` impose `no-store` : les images (plusieurs Mo de PNG) sont retéléchargées à chaque visite sans aucun cache navigateur.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : Remplacer par `add_header Cache-Control "public, max-age=31536000, immutable";` ou au moins `expires 30d;` pour `/img/`.

### F056 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16
- **Problème** : La compression gzip est explicitement désactivée, donc le HTML, CSS et JS sont servis non compressés à chaque requête.
- **Extrait** : `gzip off;`
- **Correction** : Remplacer `gzip off;` par `gzip on;` avec `gzip_types text/css application/javascript image/svg+xml application/json;` (ou activer brotli).

### F057 · mineure · `package.json:8`

- **Règle** : LEARNED-09
- **Problème** : bootstrap, jquery, lodash et moment sont déclarés en dépendances, mais les pages les chargent depuis cdnjs et aucun bundler ni import ne les lit dans node_modules. `npm install` télécharge donc environ 10 Mo de paquets inutiles.
- **Extrait** : `"dependencies": {`
- **Correction** : Retirer ces dépendances du manifeste, ou les servir localement depuis un bundle minifié au lieu du CDN.

<details><summary>12 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : le lazy-loading y serait contre-productif.
- `contact.html:7` (GREEN-08) : Déjà signalé par le scanner déterministe (Google Fonts), pas de doublon.
- `galerie.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à imposer.
- `galerie.html:7` (GREEN-08) : Déjà signalé par le scanner déterministe (Google Fonts).
- `galerie.html:37` (GREEN-02) : vague.svg est déjà un SVG, format adapté.
- `index.html:11` (GREEN-09) : Ce sont des bibliothèques sur cdnjs (déjà traitées en GREEN-05), pas des analytics ou trackers ; pas de constat séparé.
- `index.html:18` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading attendu.
- `inscription.html:15` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading attendu.
- `package.json:9` (GREEN-05) : Bootstrap 3.3.7 est une dépendance CSS/JS classique. Le package.json seul ne montre pas son usage réel, donc rien ne prouve un gaspillage.
- `package.json:10` (GREEN-05) : Le nombre d'usages de jQuery dépend des fichiers JS et HTML, que je n'ai pas. Le fichier audité ne prouve pas un usage trivial.
- `package.json:11` (GREEN-05) : Les imports de lodash ne sont pas visibles dans ce fichier. Sans compter les imports, le constat serait une supposition.
- `package.json:12` (GREEN-05) : Les usages de moment ne sont pas visibles dans ce fichier. GREEN-06 et LEARNED-09 demandent de vérifier les imports ou les CDN dans les pages, ce qui est impossible ici.

</details>

## Méthode

- Inventaire : 21 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 36 pistes soumises aux appels LLM, qui les confirment ou les écartent (36 écartées, listées sous chaque axe).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 17 regroupements par cause racine, 0 sévérités recalibrées sur le barème.
- Coût LLM : 2.39 $, durée : 195 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 6 faux positifs retirés, 0 constats changés d'axe, 10 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>6 constats retirés par la relecture</summary>

- `index.html:76` (A11Y-11) Trois liens « En savoir plus » identiques mènent vers la même page ; le contexte de la carte aide mais le nom reste ambigu hors contexte. — **raison** : Chaque lien « En savoir plus » est dans une .section-carte, juste après le <h5> de la section et son paragraphe. Ce contexte programmatique suffit à WCAG 2.4.4, et le rapport reconnaît lui-même que le contexte de la carte aide. Il n'y a donc pas d'échec A/AA, seulement une bonne pratique (2.4.9 AAA).
- `inscription.html:11` (SEC-16) moment.js 2.29.1 est concerné par la ReDoS CVE-2022-31129 (analyse de chaînes de date longues), pertinente pour le champ de date de naissance saisi par l'utilisateur. — **raison** : inscription.js:31 appelle moment(..., "DD/MM/YYYY") avec un format explicite, donc l'analyse RFC2822 vulnérable (CVE-2022-31129) n'est jamais essayée. Une ReDoS côté client ne bloquerait de toute façon que le propre onglet de l'utilisateur.
- `inscription.html:10` (SEC-16) jQuery 3.4.1 est une version ancienne touchée par les avis CVE-2020-11022 et CVE-2020-11023 (XSS via le HTML passé à .html()/.append()), exploitables si inscription.js injecte des données non maîtrisées. — **raison** : inscription.js n'utilise que .text(), .css() et .on() de jQuery, jamais .html() ni .append() avec du HTML. Le constat reconnaît lui-même dépendre de « si inscription.js injecte des données non maîtrisées », ce que le code ne fait pas.
- `js/inscription.js:23` (LEARNED-13) Le console.log sérialise l'objet entier du formulaire d'inscription (donnees), qui contient des données personnelles (nom, date de naissance, coordonnées) exposées dans la console du navigateur. — **raison** : Ce console.log s'exécute dans le navigateur du visiteur et n'affiche que les données qu'il vient lui-même de saisir. Rien n'est transmis à un tiers ni écrit dans un journal serveur : aucun impact de sécurité, au mieux de l'hygiène de code.
- `js/ancien-carrousel.js:10` (GREEN-03) La fonction precharger() crée un objet Image pour toute la liste et déclenche le téléchargement immédiat de toutes les photos, même celles qui ne seront affichées que bien plus tard (ou jamais). — **raison** : CarrouselEquipes.demarrer() n'est appelé nulle part dans le dépôt (vérifié par grep). precharger() ne s'exécute donc jamais et aucune image n'est préchargée. Le seul problème réel est le chargement du fichier mort, déjà signalé par F090.
- `js/ancien-carrousel.js:27` (GREEN-12) Le setInterval de demarrer() continue de tourner et de reconstruire le DOM via afficher() quand l'onglet est masqué, ce qui consomme du CPU pour rien. — **raison** : Le setInterval de demarrer() n'est jamais lancé, car CarrouselEquipes.demarrer n'est jamais invoqué. Il n'y a donc ni consommation CPU ni reconstruction du DOM, que l'onglet soit masqué ou non.

</details>
