# Rapport d'audit : `audit-01-vitrine`

> **Note globale : D** (31/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 5/100 | 3 | 9 | 5 | 17 |
| Sécurité | 25/100 | 3 | 4 | 10 | 17 |
| Green IT | 63/100 | 0 | 5 | 12 | 17 |
| **Total** | **31/100** | 6 | 18 | 27 | **51** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `css/style.css:15` | La règle `*:focus { outline: none; }` supprime l'indicateur de focus de tous les liens, boutons et champs, et aucun style `:focus` ou `:focus-visible` de remplacement n'existe dans la feuille. |
| 2 | F002 | Accessibilité | critique | `index.html:19` | Le burger d'index.html:19 est un <div> cliquable, inutilisable au clavier et sans nom accessible. Or, sous 700px, css/style.css:71 masque #menu et seul ce contrôle permet de le réafficher : la navigation devient inaccessible au clavier. |
| 3 | F003 | Accessibilité | critique | `index.html:50` | Les flèches du carrousel (carrouselPrecedent/carrouselSuivant) sont des <div> cliquables inaccessibles au clavier et sans nom accessible. |
| 4 | F018 | Sécurité | critique | `js/admin.js:6` | L'authentification de l'espace bénévoles se fait entièrement côté client. Le mot de passe est en clair dans js/config.js:9, un fichier public, et js/admin.js:6 le compare dans le navigateur. Ensuite, l'accès au tableau de bord repose sur un simple drapeau localStorage « benevole=oui » (js/admin.js:14), que n'importe qui peut créer depuis la console. |
| 5 | F019 | Sécurité | critique | `js/config.js:5` | Secret (mot de passe, clé, token) en dur dans le code. |
| 6 | F020 | Sécurité | critique | `js/main.js:27` | Le paramètre d'URL `q` (location.search) est concaténé tel quel dans `innerHTML` dans `afficherRecherche`, ce qui permet une XSS reflétée via un lien piégé index.html?q=<img onerror=...>. |
| 7 | F004 | Accessibilité | majeure | `css/style.css:101` | Plusieurs couleurs de texte de css/style.css ont un contraste inférieur à 4.5:1 : .btn-secondaire (l.101, 2.03:1), .scores (l.143, 2.3:1), placeholders (l.181, 1.6:1), .mentions et leurs liens dans le pied de page (l.239, 1.7 et 2.2:1). Les liens des .section-carte (l.156), restés à la couleur Bootstrap #337ab7 sur #f4f4f4, atteignent seulement environ 4.1:1. |
| 8 | F005 | Accessibilité | majeure | `galerie.html:28` | Les quatre photos de la galerie (galerie.html:28-31) n'ont pas d'attribut alt. Leur contenu n'est donc pas transmis aux lecteurs d'écran. |
| 9 | F006 | Accessibilité | majeure | `index.html:2` | La langue de la page est mal déclarée : l'attribut lang manque dans index.html:2 et inscription.html:2 déclare lang="en" alors que le contenu est en français. |
| 10 | F007 | Accessibilité | majeure | `index.html:5` | Le zoom est bloqué par la balise viewport. |

_14 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `css/style.css:15`

- **Règle** : A11Y-09
- **Problème** : La règle `*:focus { outline: none; }` supprime l'indicateur de focus de tous les liens, boutons et champs, et aucun style `:focus` ou `:focus-visible` de remplacement n'existe dans la feuille.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer cette règle, ou la remplacer par `*:focus-visible { outline: 3px solid var(--vert); outline-offset: 2px; }` avec un contraste d'au moins 3:1.

### F002 · critique · `index.html:19`

- **Règle** : A11Y-07
- **Problème** : Le burger d'index.html:19 est un <div> cliquable, inutilisable au clavier et sans nom accessible. Or, sous 700px, css/style.css:71 masque #menu et seul ce contrôle permet de le réafficher : la navigation devient inaccessible au clavier.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Autres emplacements** : `css/style.css:71`
- **Correction** : Remplacer le div par <button type="button" class="burger" aria-controls="menu" aria-expanded="false" aria-label="Menu">, puis mettre aria-expanded à jour dans basculerMenu().

### F003 · critique · `index.html:50`

- **Règle** : A11Y-07
- **Problème** : Les flèches du carrousel (carrouselPrecedent/carrouselSuivant) sont des <div> cliquables inaccessibles au clavier et sans nom accessible.
- **Extrait** : `<div class="fleche gauche" onclick="carrouselPrecedent()">‹</div>`
- **Correction** : Utiliser des <button type="button" aria-label="Actualité précédente"> et <button aria-label="Actualité suivante"> pour les deux flèches (lignes 50 et 52).

### F004 · majeure · `css/style.css:101`

- **Règle** : A11Y-12
- **Problème** : Plusieurs couleurs de texte de css/style.css ont un contraste inférieur à 4.5:1 : .btn-secondaire (l.101, 2.03:1), .scores (l.143, 2.3:1), placeholders (l.181, 1.6:1), .mentions et leurs liens dans le pied de page (l.239, 1.7 et 2.2:1). Les liens des .section-carte (l.156), restés à la couleur Bootstrap #337ab7 sur #f4f4f4, atteignent seulement environ 4.1:1.
- **Extrait** : `color: #fff;`
- **Autres emplacements** : `css/style.css:143`, `css/style.css:181`, `css/style.css:239`, `css/style.css:156`
- **Correction** : Revoir la palette pour atteindre au moins 4.5:1 : texte foncé sur #f5a623, .scores en #767676 ou plus sombre, placeholders en #757575, .mentions et liens en #ccc ou plus clair sur #333, couleur de lien explicite et plus foncée dans .section-carte.

### F005 · majeure · `galerie.html:28`

- **Règle** : A11Y-01
- **Problème** : Les quatre photos de la galerie (galerie.html:28-31) n'ont pas d'attribut alt. Leur contenu n'est donc pas transmis aux lecteurs d'écran.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Autres emplacements** : `galerie.html:29`, `galerie.html:30`, `galerie.html:31`
- **Correction** : Ajouter à chaque <img> de la galerie un alt qui décrit la photo (ex. alt="Équipe U15 lors du tournoi de printemps").

### F006 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : La langue de la page est mal déclarée : l'attribut lang manque dans index.html:2 et inscription.html:2 déclare lang="en" alors que le contenu est en français.
- **Extrait** : `<html>`
- **Autres emplacements** : `inscription.html:2`
- **Correction** : Déclarer <html lang="fr"> sur toutes les pages.

### F007 · majeure · `index.html:5`

- **Règle** : A11Y-16
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`.

### F008 · majeure · `index.html:18`

- **Règle** : A11Y-01
- **Problème** : Le logo d'index.html:18 n'a pas d'alt. Comme c'est le seul contenu du lien vers l'accueil, ce lien n'a aucun nom accessible.
- **Extrait** : `<a href="index.html"><img src="img/logo.png" class="logo"></a>`
- **Correction** : Ajouter alt="Club des Tilleuls – accueil" sur l'image du logo.

### F009 · majeure · `inscription.html:16`

- **Règle** : LEARNED-52
- **Problème** : La feuille commune masque #menu sous 700px (display:none) et ne le réaffiche qu'avec la classe .ouvert, posée par le burger. Or inscription.html, galerie.html et contact.html n'ont ni burger ni script de bascule : sur mobile ou au zoom 400 %, la navigation principale disparaît sans aucun moyen de l'afficher (WCAG 1.4.10 Redistribution, 2.4.5).
- **Extrait** : `<nav id="menu">`
- **Correction** : Ajouter sur chaque page un <button type="button" aria-expanded="false" aria-controls="menu">Menu</button> avec son script, ou ne pas masquer la nav quand aucun bouton n'est présent.

### F010 · majeure · `inscription.html:28`

- **Règle** : A11Y-13
- **Problème** : Le caractère obligatoire des champs n'est indiqué que par la couleur rouge (classe obligatoire), invisible pour les daltoniens et non annoncé aux lecteurs d'écran.
- **Extrait** : `<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>`
- **Correction** : Ajouter un marqueur textuel (« * » ou « (obligatoire) ») dans les labels et l'attribut required ou aria-required="true" sur les champs concernés.

### F011 · majeure · `inscription.html:33`

- **Règle** : A11Y-03
- **Problème** : Les champs nom, prénom, naissance, e-mail, téléphone et adresse (l.33-35, 47-49) n'ont que le placeholder comme libellé, sans <label> ni aria-label, et l'intitulé disparaît à la saisie.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : Ajouter pour chaque champ un id et un <label for> visible (Nom, Prénom, Date de naissance, E-mail, Téléphone, Adresse postale).

### F012 · majeure · `js/inscription.js:19`

- **Règle** : LEARNED-51
- **Problème** : Si un champ obligatoire est vide, la branche d'erreur se contente de recolorer la bordure puis fait return. Comme la classe .obligatoire porte déjà une bordure #d0021b, rien ne change visuellement. Aucun texte d'erreur, aucun aria-invalid, aucun déplacement du focus : l'utilisateur ne sait pas pourquoi l'envoi échoue (WCAG 3.3.1 Identification des erreurs, 3.3.3).
- **Extrait** : `$(".obligatoire").css("border-color", "#d0021b");`
- **Correction** : Pour chaque champ vide, mettre aria-invalid="true", afficher un message textuel lié par aria-describedby, écrire un résumé dans une zone role="alert" et placer le focus sur le premier champ en erreur.

### F013 · mineure · `contact.html:32`

- **Règle** : A11Y-14
- **Problème** : L'iframe de la carte Google Maps n'a pas d'attribut title et aucune alternative textuelle (adresse ou lien direct) n'est fournie à côté.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter title="Plan d'accès au gymnase du COT à Montreuil" sur l'iframe.

### F014 · mineure · `contact.html:39`

- **Règle** : LEARNED-46
- **Problème** : Les champs de données personnelles de contact.html:39-41 et inscription.html:33-49, ainsi que le mot de passe d'admin.html:15, n'ont pas d'attribut autocomplete (WCAG 1.3.5).
- **Extrait** : `<input type="text" id="contact-nom" name="nom">`
- **Autres emplacements** : `contact.html:41`, `inscription.html:33`, `admin.html:15`
- **Correction** : Ajouter les valeurs autocomplete adaptées : name, given-name, family-name, email, tel, street-address, bday, current-password.

### F015 · mineure · `index.html:47`

- **Règle** : LEARNED-01
- **Problème** : Trois zones mises à jour par JS ne sont pas des régions live et leurs changements ne sont donc pas annoncés (WCAG 4.1.3) : #resultat-recherche (index.html:47), #carrousel-contenu (index.html:51) et #message-formulaire (inscription.html:62).
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Autres emplacements** : `inscription.html:62`, `index.html:51`
- **Correction** : Ajouter role="status" (ou aria-live="polite") sur ces conteneurs, et role="alert" pour les messages d'erreur du formulaire.

### F016 · mineure · `index.html:57`

- **Règle** : A11Y-06
- **Problème** : Plusieurs <h1> (lignes 33 et 40) et sauts de niveau h1→h3 puis h3→h5 dans la hiérarchie des titres.
- **Extrait** : `<h3>Prochains matchs</h3>`
- **Correction** : Garder un seul <h1>, utiliser <h2> pour « Prochains matchs » et « Nos sections » et <h3> pour les cartes (ligne 74 etc.).

### F017 · mineure · `index.html:60`

- **Règle** : A11Y-17
- **Problème** : Le tableau des matchs n'a pas de cellules d'en-tête <th> : les en-têtes sont de simples <td><b>.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : Remplacer les <td><b> de la première ligne par <th scope="col"> dans un <thead>.

<details><summary>5 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:58` (table-no-th) : Doublon avec le constat A11Y-17 (ligne 60), un seul constat conservé.
- `index.html:74` (heading-skip) : Saut de titre déjà couvert par le constat A11Y-06.
- `index.html:81` (generic-link-text) : Doublon du constat A11Y-11 ligne 76.
- `index.html:86` (generic-link-text) : Doublon du constat A11Y-11 ligne 76.
- `index.html:52` (click-on-non-interactive) : Doublon du constat A11Y-07 ligne 50.

</details>

## Sécurité

### F018 · critique · `js/admin.js:6`

- **Règle** : SEC-10
- **Problème** : L'authentification de l'espace bénévoles se fait entièrement côté client. Le mot de passe est en clair dans js/config.js:9, un fichier public, et js/admin.js:6 le compare dans le navigateur. Ensuite, l'accès au tableau de bord repose sur un simple drapeau localStorage « benevole=oui » (js/admin.js:14), que n'importe qui peut créer depuis la console.
- **Extrait** : `if (saisie === CONFIG.motDePasseBenevoles) {`
- **Autres emplacements** : `js/admin.js:14`, `js/config.js:9`
- **Correction** : Supprimer motDePasseBenevoles du JS et changer ce mot de passe. Authentifier côté serveur (session ou jeton httpOnly), servir le tableau de bord seulement après vérification serveur et ne plus se fier à localStorage.

### F019 · critique · `js/config.js:5`

- **Règle** : SEC-01
- **Problème** : Secret (mot de passe, clé, token) en dur dans le code.
- **Extrait** : `brevoApiKey: "xkey***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F020 · critique · `js/main.js:27`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `q` (location.search) est concaténé tel quel dans `innerHTML` dans `afficherRecherche`, ce qui permet une XSS reflétée via un lien piégé index.html?q=<img onerror=...>.
- **Extrait** : `document.getElementById("resultat-recherche").innerHTML =`
- **Correction** : Remplacer l'innerHTML par `textContent` et construire le `<strong>` avec `document.createElement("strong")` dont on fixe `textContent = q`.

### F021 · majeure · `admin.html:22`

- **Règle** : SEC-10
- **Problème** : La section #tableau-bord n'est masquée que par l'attribut `hidden` côté client, donc les URLs d'export des adhérents et des certificats médicaux (données de santé) sont lisibles dans le source par n'importe quel visiteur, et ces liens `<a href>` simples ne transportent aucun jeton, ce qui laisse les endpoints /export/* atteignables sans authentification serveur si l'API ne vérifie pas elle-même une session.
- **Extrait** : `<a href="https://api.club-tilleuls.example/export/certificats.zip">Télécharger les certificats médicaux</a>`
- **Correction** : Retirer ces liens du HTML statique, les injecter uniquement après authentification serveur et exiger sur /export/inscriptions.csv et /export/certificats.zip une session ou un jeton vérifié côté API (URLs signées à courte durée).

### F022 · majeure · `contact.html:37`

- **Règle** : SEC-15
- **Problème** : Les données personnelles transitent vers l'API en HTTP clair, via l'action du formulaire de contact (contact.html:37) et via CONFIG.apiUrl (js/config.js:3). Un attaquant présent sur le réseau peut les lire ou les modifier.
- **Extrait** : `<form id="form-contact" action="http://api.club-tilleuls.example/contact" method="post">`
- **Autres emplacements** : `js/config.js:3`
- **Correction** : Servir l'API en HTTPS, remplacer toutes les URL http:// par https:// et activer HSTS.

### F023 · majeure · `js/main.js:67`

- **Règle** : SEC-06
- **Problème** : Dans `afficherCarrousel`, `a.image` et `a.titre` provenant de l'API sont concaténés dans du HTML passé à `.html()`, ce qui permet une XSS stockée si une actualité contient du balisage (attribut src cassé ou balise injectée).
- **Extrait** : `$("#carrousel-contenu").html(`
- **Correction** : Créer l'`img` et le `p` avec `document.createElement`, affecter `img.src` et `p.textContent`, puis les ajouter via `.empty().append(...)`.

### F024 · majeure · `nginx.conf:9`

- **Règle** : LEARNED-05
- **Problème** : Le listage des répertoires est activé et aucune règle ne refuse les fichiers cachés (/.git, /.env) ni les fichiers de projet (package.json, README.md) alors que la racine /var/www/club-tilleuls est une copie du dossier du dépôt, donc .git/ et les sources y sont téléchargeables et énumérables.
- **Extrait** : `autoindex on;`
- **Correction** : Passer `autoindex off;` et ajouter dans le server `location ~ /\. { deny all; }` ainsi qu'une règle refusant package.json, README.md et les autres fichiers de projet (ou ne déployer qu'un dossier public/ dédié).

### F025 · mineure · `contact.html:32`

- **Règle** : LEARNED-47
- **Problème** : L'iframe Google Maps (et la feuille de style Google Fonts ligne 7) se charge automatiquement à l'ouverture de la page, sans consentement, ce qui transmet l'IP du visiteur à Google (RGPD).
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ne charger l'iframe qu'après un clic/consentement (placeholder + attribut src injecté, ou loading="lazy" avec bandeau de consentement) et héberger les polices en local.

### F026 · mineure · `galerie.html:38`

- **Règle** : LEARNED-10
- **Problème** : Le lien externe vers Facebook ouvre un nouvel onglet avec target="_blank" sans rel="noopener noreferrer", ce qui laisse la page distante accéder à window.opener sur les navigateurs anciens et lui transmet le référent.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : Ajouter rel="noopener noreferrer" au lien <a> vers facebook.com.

### F027 · mineure · `index.html:11`

- **Règle** : SEC-18
- **Problème** : Les scripts jQuery, Bootstrap, lodash et moment sont chargés depuis cdnjs sans attribut integrity (index.html:11-14, inscription.html:10-11).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `index.html:12`, `index.html:13`, `index.html:14`, `inscription.html:10`, `inscription.html:11`
- **Correction** : Ajouter integrity="sha384-…" et crossorigin="anonymous" sur chaque <script> CDN, ou héberger ces fichiers localement.

### F028 · mineure · `inscription.html:10`

- **Règle** : LEARNED-04
- **Problème** : Aucun en-tête de sécurité n'est défini (CSP, X-Frame-Options, nosniff, Referrer-Policy, HSTS), ni dans nginx.conf:11 ni en meta. Index.html et inscription.html, qui chargent des scripts CDN et contiennent des XSS, n'ont donc aucune défense en profondeur.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `nginx.conf:11`, `index.html:11`
- **Correction** : Dans nginx.conf, ajouter add_header Content-Security-Policy (script-src 'self' + CDN explicites), X-Content-Type-Options nosniff, frame-ancestors 'self', Referrer-Policy strict-origin-when-cross-origin, puis HSTS une fois TLS activé.

### F029 · mineure · `inscription.html:55`

- **Règle** : SEC-08
- **Problème** : Le champ du certificat médical n'a ni attribut accept ni contrôle de type ou de taille dans js/inscription.js. N'importe quel fichier, de n'importe quelle taille, est envoyé tel quel à /inscriptions. Ces fichiers sont ensuite retéléchargés par les bénévoles via certificats.zip, donc un fichier piégé leur arriverait directement.
- **Extrait** : `<input type="file" id="certificat" name="certificat">`
- **Correction** : Ajouter accept="application/pdf" et vérifier le type et la taille côté client. Surtout, faire la validation (type MIME réel, taille, antivirus) côté API.

### F030 · mineure · `nginx.conf:8`

- **Règle** : OTHER
- **Problème** : `server_tokens on` expose la version exacte de nginx dans l'en-tête Server et les pages d'erreur, ce qui facilite le ciblage de vulnérabilités connues.
- **Extrait** : `server_tokens on;`
- **Correction** : Remplacer par `server_tokens off;`.

### F031 · mineure · `nginx.conf:12`

- **Règle** : LEARNED-54
- **Problème** : L'en-tête CORS `*` est appliqué globalement dans `location /`, ce qui rend tous les fichiers servis (js/config.js avec l'URL de l'API, listings autoindex, fichiers de projet) lisibles par n'importe quelle origine.
- **Extrait** : `add_header Access-Control-Allow-Origin *;`
- **Correction** : Supprimer cet `add_header` de `location /` ou le limiter à une origine précise et aux seules ressources qui en ont besoin (polices, images).

### F032 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F033 · mineure · `package.json:6`

- **Règle** : LEARNED-68
- **Problème** : Le script `start` sert la racine du dépôt (`.`) avec http-server, qui écoute sur toutes les interfaces et active le listage des répertoires par défaut, donc `.git/`, `package.json`, `nginx.conf` et le code source sont téléchargeables par toute machine du réseau.
- **Extrait** : `"start": "http-server -p 8080 ."`
- **Correction** : Servir uniquement un dossier public dédié (ex. `http-server ./public -p 8080 -a 127.0.0.1`) ou déplacer les pages dans un sous-dossier, et ajouter `-d false` pour désactiver le listage.

### F034 · mineure · `package.json:11`

- **Règle** : SEC-16
- **Problème** : Les versions de jQuery 3.4.1, Bootstrap 3.3.7, lodash 4.17.15 et moment 2.29.1 ont des avis connus. Elles sont déclarées dans package.json:11 et chargées dans index.html:11 et inscription.html:10-11. Les fonctions vulnérables à fort impact (_.template, moment.locale avec une entrée utilisateur, plugins Bootstrap) ne sont pas appelées avec des données de l'attaquant. Le seul chemin exploitable, .html() avec les données de l'API, fait déjà l'objet de C047.
- **Extrait** : `"lodash": "4.17.15",`
- **Autres emplacements** : `index.html:11`, `inscription.html:11`
- **Correction** : Mettre à jour vers des versions corrigées (jQuery ≥ 3.5, lodash ≥ 4.17.21, moment ≥ 2.29.4, Bootstrap ≥ 3.4.1), ou mieux supprimer ces bibliothèques.

<details><summary>12 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:7` (LEARNED-04) : Aucun script tiers ni innerHTML dans la page : seule une feuille de style Google Fonts est chargée, donc pas d'impact XSS démontrable ; CSP absente non retenue.
- `contact.html:39` (SEC-08) : La validation de longueur côté serveur n'est pas visible dans ce fichier HTML ; aucun exploit concret, pas de constat.
- `index.html:9` (stylesheet-cdn-no-sri) : Feuille de style Bootstrap sur cdnjs sans integrity : la règle SEC-18 vise les scripts, le risque est très faible et il est déjà couvert par la recommandation de CSP, donc pas de constat séparé.
- `inscription.html:8` (stylesheet-cdn-no-sri) : Feuille de style Bootstrap 3.3.7 (CSS seul) sur cdnjs : la règle SEC-18 vise les scripts tiers, pas de déclencheur ni d'impact concret démontré ; durcissement de moindre portée.
- `inscription.html:7` (LEARNED-47) : La règle vise les fichiers JS côté client ; Google Fonts en <link> statique n'est pas un chargement déclenché par du JS, impact RGPD marginal pour ce constat sécurité.
- `js/ancien-carrousel.js:18` (SEC-06) : innerHTML est affecté à une chaîne vide constante pour vider le conteneur ; aucune donnée externe n'est injectée, donc pas de XSS. Les images sont ajoutées via appendChild avec des objets Image.
- `js/config.js:3` (insecure-http) : Piste retenue comme vraie (SEC-15, majeure), voir le constat sur apiUrl.
- `js/config.js:6` (OTHER) : L'identifiant Google Analytics (G-…) est public par conception, ce n'est pas un secret. Le consentement relève des pages HTML, pas de ce fichier.
- `js/main.js:27` (xss-sink) : Piste regex confirmée : vrai problème, signalé en constat SEC-06.
- `js/main.js:92` (SEC-20) : catch vide sur un simple rafraîchissement de scores, aucun impact de sécurité.
- `js/main.js:56` (LEARNED-53) : moment(a.date) sans format, mais le résultat est affiché via textContent et aucune fonction vulnérable n'est exploitable ici (dépendance non évaluable depuis ce fichier).
- `js/main.js:34` (LEARNED-42) : Requêtes répétées par catégorie vers l'API du club, sans API payante à clé : problème de performance, pas de sécurité.

</details>

## Green IT

### F035 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01
- **Problème** : Les photos galerie-1 à galerie-4, affichées dans galerie.html, sont servies en PNG de 2.2 à 2.9 Mo chacune (environ 10.5 Mo par visite).
- **Autres emplacements** : `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html:28`
- **Correction** : Convertir en WebP/AVIF, redimensionner à la taille d'affichage (largeur max ~1200 px) et proposer srcset ; viser < 200 Ko par image.

### F036 · majeure · `index.html:14`

- **Règle** : GREEN-05
- **Problème** : Les pages chargent jQuery, Bootstrap (CSS et JS), lodash et moment-with-locales (index.html:9-14, inscription.html:8-11) pour des usages triviaux : un .html() (main.js:67), _.filter, _.flatten et _.sortBy (main.js:24), un formatage de date (main.js:3, inscription.js:31) et la seule classe container.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>`
- **Autres emplacements** : `inscription.html:8`, `inscription.html:10`, `inscription.html:11`, `js/inscription.js:31`, `js/main.js:3`, `js/main.js:67`, `index.html:9`, `js/main.js:24`
- **Correction** : Supprimer ces bibliothèques et utiliser l'équivalent natif : innerHTML/textContent, Array.filter/flat/sort, Intl.DateTimeFormat (formaterDate existe déjà), et une règle .container dans style.css.

### F037 · majeure · `index.html:31`

- **Règle** : A11Y-15
- **Problème** : La vidéo 4K de présentation (index.html:31) démarre en autoplay et boucle sans preload="none" ni poster. Cela télécharge un flux très lourd à chaque visite, et la vidéo n'a ni contrôle de pause ni sous-titres.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Retirer autoplay et loop, ajouter controls, preload="none", un poster léger et une piste <track kind="captions">. Servir une version 720p compressée.

### F038 · majeure · `js/config.js:7`

- **Règle** : GREEN-12
- **Problème** : Les scores sont rafraîchis toutes les 2 s : rafraichissementScores vaut 2000 (js/config.js:7) et alimente le setInterval de js/main.js:105. Ce polling continue quand l'onglet est masqué et n'offre aucun moyen de pause pour ce contenu mis à jour automatiquement (WCAG 2.2.2).
- **Extrait** : `rafraichissementScores: 2000,`
- **Autres emplacements** : `js/main.js:105`
- **Correction** : Passer l'intervalle à au moins 30 s (ou utiliser SSE), suspendre le polling sur visibilitychange quand l'onglet est masqué et ajouter un bouton Pause/Reprendre.

### F039 · majeure · `js/main.js:34`

- **Règle** : GREEN-11
- **Problème** : chargerActualites() refait le même appel /actualites une fois par catégorie de CONFIG.categories puis filtre côté client, soit N téléchargements identiques de la liste complète.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Faire un seul fetch de /actualites dans chargerActualites() puis filtrer par catégorie sur le résultat (ou passer la catégorie en paramètre côté API).

### F040 · mineure · `contact.html:7`

- **Règle** : GREEN-08
- **Problème** : Chaque page (index.html:7-8, contact.html:7, galerie.html:7, inscription.html:7) charge depuis Google Fonts quatre familles de polices (Montserrat 100..900, Open Sans 300..800, Bebas Neue, Pacifico), utilisées dans css/style.css:20. Cela ajoute des requêtes tierces et transmet l'IP des visiteurs à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Autres emplacements** : `galerie.html:7`, `index.html:7`, `index.html:8`, `inscription.html:7`, `css/style.css:20`
- **Correction** : Auto-héberger les polices en WOFF2 avec font-display: swap, limiter les familles et les graisses réellement utilisées (1 ou 2 familles, 2 ou 3 graisses) et supprimer les liens fonts.googleapis.com.

### F041 · mineure · `contact.html:32`

- **Règle** : LEARNED-50
- **Problème** : L'iframe Google Maps, placée sous le bloc de coordonnées et donc hors haut de page, est chargée immédiatement sans `loading="lazy"`, ce qui télécharge le SDK de carte et ses tuiles même si l'utilisateur ne descend pas.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter `loading="lazy"` à l'iframe `.carte` (ou la charger au clic/via IntersectionObserver).

### F042 · mineure · `galerie.html:28`

- **Règle** : GREEN-03
- **Problème** : Les quatre images de la galerie (lignes 28 à 31) n'ont ni `loading="lazy"` ni `width`/`height` alors qu'elles sont sous la ligne de flottaison, donc toutes chargées immédiatement et provoquent des décalages de mise en page.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : Ajouter `loading="lazy"`, `width`, `height` et un `alt` sur chaque `<img>` de `.galerie`.

### F043 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : img/logo.png pèse environ 0.9 Mo alors que css/style.css:46 l'affiche à 56 px de haut.
- **Autres emplacements** : `css/style.css:46`
- **Correction** : Exporter le logo en SVG, ou en PNG/WebP de ~112 px de haut (2x), soit quelques Ko.

### F044 · mineure · `index.html:9`

- **Règle** : GREEN-10
- **Problème** : Bootstrap CSS complet et les scripts jquery.js, bootstrap.js, lodash.js et moment-with-locales.js sont servis dans leur version non minifiée, nettement plus lourde que les `.min`.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Correction** : Utiliser les variantes `.min.css`/`.min.js` (ou supprimer Bootstrap au profit de css/style.css).

### F045 · mineure · `index.html:42`

- **Règle** : LEARNED-56
- **Problème** : Le formulaire de recherche n'a ni action ni gestionnaire submit avec preventDefault. Le filtrage est fait par afficherRecherche() à partir de `?q=` dans l'URL. Chaque recherche recharge donc toute l'accueil : la vidéo 4K, les 4 bibliothèques CDN, les polices et les 5 appels /actualites. Tout cela pour filtrer des données déjà en mémoire.
- **Extrait** : `<form id="recherche" class="recherche" role="search">`
- **Correction** : Intercepter submit avec preventDefault, filtrer le tableau `actualites` déjà chargé, et mettre à jour l'URL avec history.replaceState si besoin.

### F046 · mineure · `index.html:97`

- **Règle** : LEARNED-07
- **Problème** : js/ancien-carrousel.js est chargé à chaque visite de l'accueil. Or `CarrouselEquipes` n'est jamais appelé (main.js a son propre carrousel) : c'est du code mort téléchargé et analysé pour rien. Son préchargement et son setInterval ne s'exécutent jamais, donc le seul coût est le fichier chargé.
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Supprimer l'inclusion du script et le fichier ancien-carrousel.js.

### F047 · mineure · `js/inscription.js:23`

- **Règle** : OTHER
- **Problème** : Un console.log sérialise tout le formulaire (Object.fromEntries) à chaque soumission, travail inutile en production.
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : Supprimer le console.log du gestionnaire submit de #form-inscription.

### F048 · mineure · `js/main.js:96`

- **Règle** : GREEN-14
- **Problème** : Le handler de scroll relance querySelectorAll et getBoundingClientRect (reflow) sur chaque carte à chaque évènement de défilement, sans throttle.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : Utiliser un IntersectionObserver sur les .section-carte au lieu d'un écouteur scroll.

### F049 · mineure · `nginx.conf:17`

- **Règle** : GREEN-16
- **Problème** : Le location /img/ interdit tout cache avec `no-store`, ce qui force le retéléchargement des images à chaque visite.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : Utiliser `add_header Cache-Control "public, max-age=31536000, immutable";` (ou `expires 30d;`) dans le location /img/.

### F050 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16
- **Problème** : La compression gzip est explicitement désactivée, donc HTML, CSS et JS sont servis non compressés à chaque requête.
- **Extrait** : `gzip off;`
- **Correction** : Remplacer `gzip off;` par `gzip on;` avec `gzip_types text/css application/javascript image/svg+xml application/json;` (ou activer brotli).

### F051 · mineure · `package.json:9`

- **Règle** : LEARNED-09
- **Problème** : Les quatre dépendances (bootstrap, jquery, lodash, moment) sont déclarées alors que le seul script est `http-server` et qu'aucun bundler ne les lit depuis node_modules : si les pages les chargent depuis un CDN ou ne les utilisent pas, elles sont installées pour rien.
- **Extrait** : `"bootstrap": "3.3.7",`
- **Correction** : Vérifier les imports/balises script de chaque page, puis retirer de `dependencies` bootstrap, jquery, lodash et moment s'ils ne sont pas réellement utilisés, ou les remplacer par du CSS/JS natif ou `Intl`.

<details><summary>13 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à ajouter.
- `contact.html:37` (LEARNED-56) : Formulaire de contact en POST vers une API, pas un formulaire de recherche/filtre calculé en JS.
- `galerie.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à appliquer ; son poids est déjà traité par le scanner.
- `galerie.html:37` (GREEN-02) : vague.svg est déjà un SVG de 199 octets, format adapté.
- `index.html:31` (autoplay-media) : Retenu comme constat GREEN-04, pas écarté.
- `index.html:11` (many-third-party-scripts) : Les 4 scripts viennent d'un seul CDN et ne sont ni analytics ni widgets sociaux ; le problème réel est le poids des bibliothèques, traité sous GREEN-05.
- `index.html:18` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à demander ; son poids est déjà traité par le scanner.
- `index.html:42` (LEARNED-56) : Le formulaire de recherche n'a pas d'action, mais le gestionnaire submit éventuel est dans js/main.js, non visible ici : pas de preuve.
- `inscription.html:15` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : le lazy-loading serait contre-productif.
- `package.json:10` (GREEN-05) : Usage réel de jquery non vérifiable depuis ce seul fichier ; couvert par le constat unique sur les dépendances déclarées sans bundler (l.9).
- `package.json:11` (GREEN-05) : Usage de lodash non vérifiable ici ; même problème que l.9, pas de doublon.
- `package.json:12` (GREEN-05) : Usage de moment non vérifiable ici ; même problème que l.9, pas de doublon.
- `package.json:15` (GREEN-07) : http-server est correctement placé dans devDependencies.

</details>

## Méthode

- Inventaire : 21 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 36 pistes soumises aux appels LLM, qui les confirment ou les écartent (30 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 18 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 2.45 $, durée : 190 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 4 faux positifs retirés, 0 constats changés d'axe, 11 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>4 constats retirés par la relecture</summary>

- `index.html:76` (A11Y-11) Les trois liens « En savoir plus » sont identiques et mènent à la même page, mais le titre de la carte du même bloc donne le contexte. — **raison** : Chaque lien « En savoir plus » (index.html:76, 81, 86) se trouve dans une .section-carte, juste après un titre <h5> qui nomme la section (Basket, Handball, Volley-ball). Le contexte de lien déterminable par programme (titre qui précède, technique H80) satisfait WCAG 2.4.4. Le constat reconnaît d'ailleurs lui-même que le contexte suffit : aucun critère A/AA n'est en échec.
- `js/inscription.js:23` (LEARNED-13) Le gestionnaire de soumission journalise dans la console du navigateur l'objet complet du formulaire d'inscription (nom, date de naissance, coordonnées), exposant des données personnelles aux extensions et outils de monitoring côté client. — **raison** : console.log (js/inscription.js:23) s'exécute dans le navigateur de la personne qui saisit le formulaire. Il n'affiche que ses propres données, dans sa propre console, et n'envoie rien ailleurs. Aucun attaquant ne peut déclencher ce log ni le lire : ce n'est pas une fuite exploitable (au mieux une remarque de qualité de code).
- `contact.html:33` (SEC-01) Clé Google API en dur dans le code. — **raison** : Sévérité surévaluée. La clé AIza… est placée dans l'URL d'une iframe Maps Embed, donc publique par conception (LEARNED-48/69). Le classement correct est mineure, avec une restriction par référent HTTP. Elle ne doit jamais être classée critique sous SEC-01.
- `js/config.js:4` (SEC-01) Clé Google API en dur dans le code. — **raison** : Même clé navigateur Google Maps que dans F030, en doublon. Elle est publique par conception : mineure avec restriction par référent, pas critique. Le vrai secret critique de config.js est la clé Brevo (ligne 5), déjà couverte par F034.

</details>
