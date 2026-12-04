# Rapport d'audit : `audit-01-vitrine`

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque constat a été vérifié dans le code (extrait cité présent à la ligne indiquée).

## Synthèse

| Axe | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|
| Accessibilité | 2 | 16 | 8 | 26 |
| Sécurité | 7 | 12 | 14 | 33 |
| Green IT | 0 | 23 | 17 | 40 |
| **Total** | 9 | 51 | 39 | **99** |

### À corriger en priorité

- **F001** Accessibilité · `index.html:19` : Le bouton burger est un `<div>` avec `onclick` sans `role`, sans `tabindex` ni gestion clavier, donc inaccessible au clavier, et il n'a ni nom accessible ni état (`aria-expanded`, `aria-controls` vers `#menu`).
- **F002** Accessibilité · `index.html:50` : La flèche du carrousel `carrouselPrecedent()` est un `<div>` cliquable sans `role`, `tabindex` ni gestion clavier, et sans nom accessible (idem ligne 52 pour `carrouselSuivant()`).
- **F027** Sécurité · `admin.html:19` : Le tableau de bord admin n'est masqué que par l'attribut `hidden` côté client (basculé par js/admin.js après saisie du mot de passe), et les liens d'export des adhérents et des certificats médicaux pointent vers des URLs directes sans contrôle d'authentification visible côté serveur.
- **F028** Sécurité · `contact.html:33` : Clé Google API en dur dans le code.
- **F029** Sécurité · `js/admin.js:6` : L'authentification de l'espace bénévoles est entièrement côté client : le mot de passe est comparé à CONFIG.motDePasseBenevoles, exposé dans js/config.js, donc lisible par tout visiteur, et le tableau de bord n'est protégé que par l'attribut hidden.
- **F030** Sécurité · `js/config.js:4` : Clé Google API en dur dans le code.
- **F031** Sécurité · `js/config.js:5` : Secret en dur en dur dans le code.
- **F032** Sécurité · `js/config.js:9` : Le mot de passe des bénévoles (motDePasseBenevoles) est en clair dans un fichier JS public, ce qui permet à n'importe qui de l'obtenir et de s'authentifier.
- **F033** Sécurité · `js/main.js:28` : Dans afficherRecherche, le paramètre d'URL `q` est injecté tel quel dans innerHTML, ce qui permet une XSS réfléchie via index.html?q=<payload>.

## Accessibilité

### F001 · critique · `index.html:19`

- **Règle** : A11Y-07
- **Problème** : Le bouton burger est un `<div>` avec `onclick` sans `role`, sans `tabindex` ni gestion clavier, donc inaccessible au clavier, et il n'a ni nom accessible ni état (`aria-expanded`, `aria-controls` vers `#menu`).
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Correction** : Le remplacer par `<button type="button" class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu" onclick="basculerMenu()">` et mettre à jour `aria-expanded` dans `basculerMenu()`.

### F002 · critique · `index.html:50`

- **Règle** : A11Y-07
- **Problème** : La flèche du carrousel `carrouselPrecedent()` est un `<div>` cliquable sans `role`, `tabindex` ni gestion clavier, et sans nom accessible (idem ligne 52 pour `carrouselSuivant()`).
- **Extrait** : `<div class="fleche gauche" onclick="carrouselPrecedent()">‹</div>`
- **Correction** : Utiliser `<button type="button" aria-label="Actualité précédente">` et de même `aria-label="Actualité suivante"` pour la flèche de droite.

### F003 · majeure · `css/style.css:15`

- **Règle** : A11Y-09
- **Problème** : Le sélecteur `*:focus` supprime l'outline sur tous les éléments sans aucun style de remplacement, rendant le focus clavier invisible.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer la règle `*:focus { outline: none; }` ou la remplacer par un style `:focus-visible` visible (ex. `outline: 3px solid var(--orange); outline-offset: 2px;`).

### F004 · majeure · `css/style.css:101`

- **Règle** : A11Y-12
- **Problème** : Le texte blanc de `.btn-secondaire` sur fond `var(--orange)` (#f5a623) a un contraste d'environ 2:1, très inférieur à 4.5:1.
- **Extrait** : `color: #fff;`
- **Correction** : Utiliser un texte foncé (ex. `color: var(--texte)`) sur le fond orange, ou assombrir le fond de `.btn-secondaire`.

### F005 · majeure · `css/style.css:143`

- **Règle** : A11Y-12
- **Problème** : Le texte de `.scores` en #aaa sur fond blanc a un contraste d'environ 2.3:1, insuffisant pour du texte de 0.9rem.
- **Extrait** : `color: #aaa;`
- **Correction** : Foncer la couleur de `.scores` à #595959 ou plus sombre pour atteindre au moins 4.5:1.

### F006 · majeure · `css/style.css:181`

- **Règle** : A11Y-12
- **Problème** : La couleur du `input::placeholder` (#ccc) sur fond blanc a un contraste d'environ 1.6:1, le texte indicatif est quasi illisible.
- **Extrait** : `color: #ccc;`
- **Correction** : Passer la couleur du placeholder à #767676 ou plus foncé (contraste ≥ 4.5:1).

### F007 · majeure · `css/style.css:239`

- **Règle** : A11Y-12
- **Problème** : Le texte des mentions légales `.mentions` (#555) est posé sur le fond du pied de page #333 : contraste d'environ 1.7:1. En plus, le texte est petit (0.75rem).
- **Extrait** : `color: #555;`
- **Correction** : Utiliser une couleur claire (#ccc ou plus) sur #333 pour atteindre au moins 4.5:1.

### F008 · majeure · `css/style.css:243`

- **Règle** : A11Y-12
- **Problème** : Le lien « Espace bénévoles » du pied de page (#666 sur #333) a un contraste d'environ 2:1. Il est presque invisible.
- **Extrait** : `color: #666;`
- **Correction** : Choisir une couleur de lien au contraste ≥ 4.5:1 sur #333 et ajouter un soulignement ou un style de focus.

### F009 · majeure · `galerie.html:28`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F010 · majeure · `galerie.html:29`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/galerie-2.png">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F011 · majeure · `galerie.html:30`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/galerie-3.png">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F012 · majeure · `galerie.html:31`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/galerie-4.png">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F013 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F014 · majeure · `index.html:5`

- **Règle** : A11Y-16
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`.

### F015 · majeure · `index.html:18`

- **Règle** : A11Y-01
- **Problème** : Image sans attribut `alt`.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter un `alt` descriptif (ou `alt=""` si décorative).

### F016 · majeure · `index.html:31`

- **Règle** : A11Y-15
- **Problème** : La vidéo du hero démarre en `autoplay` et en boucle, sans contrôle de pause ni `<track>` de sous-titres.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Retirer `autoplay`/`loop` ou ajouter un bouton de pause, et ajouter un `<track kind="captions" srclang="fr">`.

### F017 · majeure · `inscription.html:2`

- **Règle** : A11Y-04
- **Problème** : La page est rédigée en français mais déclare lang="en", ce qui fait lire le contenu avec la mauvaise prononciation par les lecteurs d'écran.
- **Extrait** : `<html lang="en">`
- **Correction** : Remplacer par <html lang="fr">.

### F018 · majeure · `inscription.html:33`

- **Règle** : A11Y-02
- **Problème** : Les champs nom, prénom, naissance, e-mail, téléphone et adresse (lignes 33-35 et 47-49) n'ont ni <label for> ni aria-label, le placeholder étant leur seul intitulé, qui disparaît à la saisie et n'est pas un label fiable.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : Ajouter un id et un <label for> visible à chaque input (nom, prenom, naissance, email, telephone, adresse) et conserver le placeholder uniquement comme exemple de format.

### F019 · mineure · `contact.html:32`

- **Règle** : A11Y-14
- **Problème** : L'iframe de la carte Google Maps (classe "carte") n'a pas d'attribut `title`, donc son nom accessible est absent et aucune alternative textuelle (lien direct) n'est fournie à côté.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter `title="Carte du club à Montreuil"` sur l'iframe `.carte` et un lien texte vers l'adresse ou l'itinéraire juste après.

### F020 · mineure · `galerie.html:38`

- **Règle** : OTHER
- **Problème** : Le lien s'ouvre dans un nouvel onglet (target="_blank") sans en avertir l'utilisateur, ce qui peut désorienter les utilisateurs de lecteurs d'écran.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">Toutes les photos sur notre page Facebook</a>`
- **Correction** : Indiquer l'ouverture dans un nouvel onglet dans le texte du lien (ex. « (nouvel onglet) ») ou via un aria-label, et ajouter rel="noopener noreferrer".

### F021 · mineure · `index.html:47`

- **Règle** : LEARNED-01
- **Problème** : Le paragraphe `#resultat-recherche` est rempli par JS après la recherche sans `role="status"` ni `aria-live`, le résultat n'est pas annoncé (même cas pour `#scores-direct` ligne 69).
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Correction** : Ajouter `role="status"` (ou `aria-live="polite"`) à `#resultat-recherche` et à `#scores-direct`.

### F022 · mineure · `index.html:57`

- **Règle** : A11Y-06
- **Problème** : Il y a deux `<h1>` (lignes 33 et 40) et les titres `<h3>` puis `<h5>` sautent des niveaux après le `<h1>`.
- **Extrait** : `<h3>Prochains matchs</h3>`
- **Correction** : Garder un seul `<h1>` et utiliser `<h2>` pour « Prochains matchs » et « Nos sections », puis `<h3>` pour les cartes de sections.

### F023 · mineure · `index.html:60`

- **Règle** : A11Y-17
- **Problème** : Le tableau `.matchs` utilise des `<td><b>` au lieu de `<th>` pour les en-têtes de colonnes.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : Remplacer ces cellules par `<th scope="col">` (dans un `<thead>`) et ajouter un `<caption>`.

### F024 · mineure · `index.html:76`

- **Règle** : A11Y-11
- **Problème** : Les trois liens « En savoir plus » (lignes 76, 81, 86) ont un texte non explicite hors contexte.
- **Extrait** : `<a href="contact.html">En savoir plus</a>`
- **Correction** : Préciser le texte ou ajouter un `aria-label`, par exemple « En savoir plus sur le Basket ».

### F025 · mineure · `inscription.html:28`

- **Règle** : A11Y-13
- **Problème** : Le caractère obligatoire des champs (classe obligatoire) n'est indiqué que par la couleur rouge, sans attribut required ni marqueur textuel, donc invisible pour les utilisateurs daltoniens et lecteurs d'écran.
- **Extrait** : `<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>`
- **Correction** : Ajouter l'attribut required (et aria-required) sur les champs obligatoires et un astérisque ou « (obligatoire) » dans leur label, puis adapter la phrase d'intro.

### F026 · mineure · `inscription.html:62`

- **Règle** : LEARNED-01
- **Problème** : Le paragraphe #message-formulaire est rempli par js/inscription.js après l'envoi mais n'a ni role="status"/"alert" ni aria-live, donc le résultat n'est pas annoncé.
- **Extrait** : `<p id="message-formulaire"></p>`
- **Correction** : Ajouter role="status" (ou role="alert" pour les erreurs) et aria-live="polite" sur <p id="message-formulaire">.


## Sécurité

### F027 · critique · `admin.html:19`

- **Règle** : SEC-10
- **Problème** : Le tableau de bord admin n'est masqué que par l'attribut `hidden` côté client (basculé par js/admin.js après saisie du mot de passe), et les liens d'export des adhérents et des certificats médicaux pointent vers des URLs directes sans contrôle d'authentification visible côté serveur.
- **Extrait** : `<section id="tableau-bord" hidden>`
- **Correction** : Faire vérifier l'authentification côté serveur (session/jeton) pour `section#tableau-bord` et pour les endpoints /export/inscriptions.csv et /export/certificats.zip, au lieu de se fier à `hidden`.

### F028 · critique · `contact.html:33`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `src="https://www.google.com/maps/embed/v1/place?key=AIza***&q=Montreuil"`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F029 · critique · `js/admin.js:6`

- **Règle** : SEC-10
- **Problème** : L'authentification de l'espace bénévoles est entièrement côté client : le mot de passe est comparé à CONFIG.motDePasseBenevoles, exposé dans js/config.js, donc lisible par tout visiteur, et le tableau de bord n'est protégé que par l'attribut hidden.
- **Extrait** : `if (saisie === CONFIG.motDePasseBenevoles) {`
- **Correction** : Déplacer la vérification du mot de passe et la protection du contenu du tableau de bord côté serveur (session authentifiée), et retirer le mot de passe de config.js.

### F030 · critique · `js/config.js:4`

- **Règle** : SEC-01
- **Problème** : Clé Google API en dur dans le code.
- **Extrait** : `googleMapsKey: "AIza***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F031 · critique · `js/config.js:5`

- **Règle** : SEC-01
- **Problème** : Secret en dur en dur dans le code.
- **Extrait** : `brevoApiKey: "xkey***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F032 · critique · `js/config.js:9`

- **Règle** : SEC-01
- **Problème** : Le mot de passe des bénévoles (motDePasseBenevoles) est en clair dans un fichier JS public, ce qui permet à n'importe qui de l'obtenir et de s'authentifier.
- **Extrait** : `motDePasseBenevoles: "Tilleuls93!"`
- **Correction** : Changer ce mot de passe, supprimer motDePasseBenevoles du code client et faire l'authentification côté serveur avec un mot de passe haché.

### F033 · critique · `js/main.js:28`

- **Règle** : SEC-06
- **Problème** : Dans afficherRecherche, le paramètre d'URL `q` est injecté tel quel dans innerHTML, ce qui permet une XSS réfléchie via index.html?q=<payload>.
- **Extrait** : `trouvees.length + " résultat(s) pour <strong>" + q + "</strong>";`
- **Correction** : Construire le nœud avec createElement('strong') et textContent = q (ou échapper `q` avec _.escape) au lieu de concaténer dans innerHTML.

### F034 · majeure · `contact.html:37`

- **Règle** : SEC-15
- **Problème** : Le formulaire #form-contact envoie nom, e-mail et message en HTTP clair vers l'API, ce qui permet l'interception ou la modification des données personnelles.
- **Extrait** : `action="http://api.club-tilleuls.example/contact"`
- **Correction** : Utiliser une URL en https:// pour l'attribut action du formulaire et activer HTTPS sur l'API.

### F035 · majeure · `index.html:11`

- **Règle** : SEC-16
- **Problème** : jQuery 3.4.1 et Bootstrap 3.3.7 sont des versions anciennes avec des failles XSS connues (CVE-2020-11022/11023 pour jQuery < 3.5.0, CVE-2019-8331 et autres pour Bootstrap 3.3.7).
- **Extrait** : `jquery/3.4.1/jquery.js`
- **Correction** : Mettre à jour jQuery vers 3.5.0 ou plus récent et migrer Bootstrap vers une version maintenue (3.4.1 au minimum, idéalement 5.x).

### F036 · majeure · `inscription.html:10`

- **Règle** : SEC-16
- **Problème** : jQuery 3.4.1 est une version ancienne affectée par des vulnérabilités connues (prototype pollution CVE-2019-11358 corrigée en 3.4.0 mais XSS CVE-2020-11022/11023 corrigées seulement en 3.5.0), et Bootstrap 3.3.7 est abandonné avec des failles XSS connues.
- **Extrait** : `jquery/3.4.1/jquery.js`
- **Correction** : Mettre à jour jQuery vers une version ≥ 3.5.0 (idéalement 3.7.x) et migrer Bootstrap 3.3.7 vers une version maintenue.

### F037 · majeure · `inscription.html:55`

- **Règle** : SEC-08
- **Problème** : Le certificat médical (une donnée de santé) est envoyé sans restriction `accept`, sans limite de taille côté client et vers une API en HTTP clair (CONFIG.apiUrl). Toutes les données de santé partent en clair.
- **Extrait** : `<input type="file" id="certificat" name="certificat">`
- **Correction** : Ajouter accept="application/pdf", limiter la taille, servir l'API en HTTPS et valider le fichier côté serveur.

### F038 · majeure · `js/admin.js:14`

- **Règle** : SEC-10
- **Problème** : L'accès est accordé sur la simple présence de localStorage « benevole = oui », qu'un utilisateur peut créer lui-même dans la console pour contourner la connexion.
- **Extrait** : `if (localStorage.getItem("benevole") === "oui") {`
- **Correction** : Remplacer ce drapeau par un jeton de session émis et vérifié par le serveur (cookie HttpOnly), sans se fier à une valeur modifiable côté client.

### F039 · majeure · `js/config.js:3`

- **Règle** : SEC-15
- **Problème** : L'URL de l'API (apiUrl) utilise HTTP en clair, ce qui expose les échanges à l'interception et à la modification.
- **Extrait** : `apiUrl: "http://api.club-tilleuls.example"`
- **Correction** : Utiliser https://api.club-tilleuls.example et configurer TLS sur l'API.

### F040 · majeure · `js/main.js:68`

- **Règle** : SEC-06
- **Problème** : Dans afficherCarrousel, `a.image` et `a.titre` provenant de l'API sont concaténés dans du HTML passé à $.html(), d'où un risque de XSS stockée si l'API renvoie des données non fiables.
- **Extrait** : `'<img src="' + a.image + '" alt="">' +`
- **Correction** : Créer les éléments avec $('<img>').attr('src', a.image) et $('<p>').text(...) au lieu de concaténer du HTML, ou échapper les valeurs avec _.escape.

### F041 · majeure · `nginx.conf:2`

- **Règle** : SEC-15
- **Problème** : Le serveur écoute uniquement en HTTP clair sur le port 80, sans TLS ni redirection vers HTTPS, ce qui expose les formulaires d'inscription, de contact et d'admin à l'interception.
- **Extrait** : `listen 80;`
- **Correction** : Ajouter un bloc `listen 443 ssl;` avec certificat et rediriger le port 80 vers HTTPS via `return 301 https://$host$request_uri;`.

### F042 · majeure · `nginx.conf:9`

- **Règle** : LEARNED-05
- **Problème** : Le listage des répertoires est activé (`autoindex on`) et aucune règle ne bloque les fichiers cachés (/.git, /.env) ni les fichiers de projet (package.json, README.md) alors que la racine web sert le dépôt.
- **Extrait** : `autoindex on;`
- **Correction** : Passer `autoindex off;` et ajouter `location ~ /\. { deny all; }` ainsi qu'un refus pour `package.json` et les fichiers de projet.

### F043 · majeure · `package.json:9`

- **Règle** : SEC-16
- **Problème** : Bootstrap 3.3.7 est abandonné et affecte des failles XSS connues (CVE-2018-14040/14041/14042, CVE-2019-8331) dans les composants collapse, scrollspy, tooltip et popover.
- **Extrait** : `"bootstrap": "3.3.7"`
- **Correction** : Migrer vers Bootstrap 5.x (ou au minimum 3.4.1) dans la dépendance `bootstrap`.

### F044 · majeure · `package.json:10`

- **Règle** : SEC-16
- **Problème** : jQuery 3.4.1 est vulnérable à des XSS via `htmlPrefilter` et `.html()` (CVE-2020-11022/11023), corrigées en 3.5.0.
- **Extrait** : `"jquery": "3.4.1"`
- **Correction** : Mettre à jour `jquery` vers la dernière version 3.x (≥ 3.5.0).

### F045 · majeure · `package.json:11`

- **Règle** : SEC-16
- **Problème** : Lodash 4.17.15 est affecté par des pollutions de prototype et injections de commande (CVE-2020-8203, CVE-2021-23337) corrigées en 4.17.21.
- **Extrait** : `"lodash": "4.17.15"`
- **Correction** : Mettre à jour `lodash` vers 4.17.21 ou plus.

### F046 · mineure · `galerie.html:38`

- **Règle** : OTHER
- **Problème** : Le lien externe s'ouvre avec target="_blank" sans rel="noopener noreferrer" (risque de reverse tabnabbing sur les anciens navigateurs, et fuite du Referer).
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : Ajouter rel="noopener noreferrer".

### F047 · mineure · `index.html:4`

- **Règle** : LEARNED-04
- **Problème** : La page charge des scripts tiers (cdnjs) sans Content-Security-Policy (aucune balise meta http-equiv), donc rien ne limite l'impact d'une XSS ou d'un CDN compromis.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter une balise `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src https://fonts.gstatic.com">` ou l'en-tête serveur équivalent.

### F048 · mineure · `index.html:11`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F049 · mineure · `index.html:12`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F050 · mineure · `index.html:13`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F051 · mineure · `index.html:14`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F052 · mineure · `inscription.html:4`

- **Règle** : LEARNED-04
- **Problème** : La page charge plusieurs scripts tiers (jQuery, moment.js depuis cdnjs) sans Content-Security-Policy, rien ne limite donc l'impact d'une XSS ou d'un CDN compromis sur ce formulaire de données de santé.
- **Extrait** : `<meta charset="utf-8">`
- **Correction** : Ajouter une balise `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src https://fonts.gstatic.com">` dans le `<head>`.

### F053 · mineure · `inscription.html:10`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F054 · mineure · `inscription.html:11`

- **Règle** : SEC-18
- **Problème** : Script tiers chargé depuis un CDN sans `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js">`
- **Correction** : Ajouter `integrity` + `crossorigin`, ou héberger le script localement.

### F055 · mineure · `js/inscription.js:23`

- **Règle** : OTHER
- **Problème** : Le gestionnaire de soumission écrit dans la console du navigateur toutes les données personnelles saisies (nom, date de naissance, etc.) via Object.fromEntries(donnees), ce qui les expose aux extensions, aux outils de support et aux captures d'écran.
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : Supprimer ce console.log de debug dans le gestionnaire de #form-inscription, ou ne jamais y inclure les champs du formulaire.

### F056 · mineure · `nginx.conf:8`

- **Règle** : OTHER
- **Problème** : `server_tokens on` divulgue la version de nginx dans les en-têtes et pages d'erreur, ce qui facilite le ciblage de failles connues.
- **Extrait** : `server_tokens on;`
- **Correction** : Remplacer par `server_tokens off;`.

### F057 · mineure · `nginx.conf:11`

- **Règle** : LEARNED-06
- **Problème** : Aucun en-tête de sécurité de base n'est défini (X-Frame-Options/frame-ancestors, X-Content-Type-Options nosniff, Referrer-Policy, Content-Security-Policy).
- **Extrait** : `location / {`
- **Correction** : Ajouter dans le bloc `server` des `add_header` pour X-Frame-Options "DENY", X-Content-Type-Options "nosniff", Referrer-Policy et Content-Security-Policy, puis Strict-Transport-Security une fois TLS en place.

### F058 · mineure · `package.json:8`

- **Règle** : SEC-17
- **Problème** : Il n'y a aucun lockfile (package-lock.json ou yarn.lock) dans le dépôt, et http-server est déclaré en `^14.1.1`. Les installations ne sont donc pas reproductibles.
- **Extrait** : `"dependencies": {`
- **Correction** : Commiter un package-lock.json et installer avec `npm ci`.

### F059 · mineure · `package.json:12`

- **Règle** : SEC-16
- **Problème** : Moment 2.29.1 est vulnérable à un path traversal (CVE-2022-24785) et à un ReDoS (CVE-2022-31129), corrigés en 2.29.4, et la bibliothèque est en mode maintenance.
- **Extrait** : `"moment": "2.29.1"`
- **Correction** : Mettre à jour `moment` vers ≥ 2.29.4 ou migrer vers date-fns/dayjs.


## Green IT

### F060 · majeure · `galerie.html:28`

- **Règle** : GREEN-02
- **Problème** : Les photos de la galerie (galerie-1 à galerie-4) sont servies en PNG alors que des photos conviennent bien mieux à WebP/AVIF.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : Convertir les images galerie-*.png en WebP ou AVIF et mettre à jour les `src` (ou utiliser `<picture>` avec fallback).

### F061 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01
- **Problème** : Image de 2.2 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F062 · majeure · `img/galerie-2.png`

- **Règle** : GREEN-01
- **Problème** : Image de 2.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F063 · majeure · `img/galerie-3.png`

- **Règle** : GREEN-01
- **Problème** : Image de 2.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F064 · majeure · `img/galerie-4.png`

- **Règle** : GREEN-01
- **Problème** : Image de 2.5 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F065 · majeure · `index.html:9`

- **Règle** : GREEN-09
- **Problème** : La page dépend de plusieurs hôtes tiers (fonts.googleapis.com, cdnjs.cloudflare.com, media.club-tilleuls.example), multipliant les connexions DNS/TLS, avec un Bootstrap CSS complet non minifié.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Correction** : Auto-héberger le strict nécessaire (CSS Bootstrap minifié ou remplacé par css/style.css) pour réduire le nombre de domaines tiers.

### F066 · majeure · `index.html:13`

- **Règle** : GREEN-05
- **Problème** : Lodash, jQuery, Bootstrap JS et moment-with-locales (non minifiés, toutes locales) sont chargés en entier sur la page d'accueil, alors que la page ne contient qu'un menu burger, un carrousel et une recherche.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>`
- **Correction** : Supprimer lodash, moment et jQuery/Bootstrap JS s'ils ne sont pas réellement utilisés dans js/main.js, ou les remplacer par du JS natif (Intl.DateTimeFormat, Array natifs).

### F067 · majeure · `index.html:31`

- **Règle** : GREEN-04
- **Problème** : La vidéo hero en 4K est lancée en autoplay et en boucle dès le chargement, ce qui consomme énormément de bande passante et d'énergie.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Remplacer par une image statique (poster) ou une vidéo courte compressée en 720p avec `preload="none"` et lecture déclenchée par l'utilisateur.

### F068 · majeure · `inscription.html:8`

- **Règle** : GREEN-09
- **Problème** : La page dépend de plusieurs origines tierces (fonts.googleapis.com et cdnjs.cloudflare.com) pour le CSS et les scripts, ce qui multiplie les connexions DNS/TLS et les requêtes bloquantes.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Correction** : Auto-héberger les ressources réellement nécessaires (polices, CSS) depuis le même domaine et supprimer le CDN cdnjs.

### F069 · majeure · `inscription.html:8`

- **Règle** : GREEN-05
- **Problème** : Le framework Bootstrap 3.3.7 complet est chargé alors que la page n'utilise que `container` et ses propres classes (`btn-principal`, `entete`, etc.) définies dans `css/style.css`.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Correction** : Supprimer la feuille Bootstrap et reprendre dans `css/style.css` les quelques règles de grille/conteneur nécessaires.

### F070 · majeure · `inscription.html:10`

- **Règle** : GREEN-05
- **Problème** : jQuery 3.4.1 est chargé de façon bloquante dans le `<head>` pour une page dont le formulaire simple peut se gérer en JavaScript natif.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Correction** : Remplacer les usages jQuery de `js/inscription.js` par `document.querySelector`/`fetch` et retirer cette balise (sinon ajouter `defer`).

### F071 · majeure · `inscription.html:11`

- **Règle** : GREEN-05
- **Problème** : Moment.js avec toutes les locales est chargé de façon bloquante dans le `<head>` alors que la page ne sert qu'à valider un champ date (`naissance`) au format JJ/MM/AAAA.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>`
- **Correction** : Supprimer moment et valider la date avec `Date`/une regex dans `js/inscription.js`, ou à défaut utiliser une alternative légère (dayjs) sans locales.

### F072 · majeure · `js/config.js:7`

- **Règle** : GREEN-12
- **Problème** : La valeur `rafraichissementScores` fixe un rafraîchissement des scores toutes les 2 secondes, ce qui impose un polling réseau très court et constant.
- **Extrait** : `rafraichissementScores: 2000,`
- **Correction** : Augmenter fortement `rafraichissementScores` (ex. 30 à 60 s) ou remplacer le polling par un évènement serveur (SSE/WebSocket) et suspendre le rafraîchissement quand l'onglet est masqué.

### F073 · majeure · `js/inscription.js:31`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque moment (obèse) est utilisée uniquement pour parser et formater une date de naissance dans le handler de soumission, alors que jQuery est lui aussi chargé pour quelques sélecteurs.
- **Extrait** : `var naissance = moment(donnees.get("naissance"), "DD/MM/YYYY");`
- **Correction** : Remplacer moment par du code natif (Date/Intl.DateTimeFormat ou la fonction formaterDate existante) et retirer la dépendance.

### F074 · majeure · `js/main.js:3`

- **Règle** : GREEN-05
- **Problème** : La bibliothèque moment (lourde) n'est utilisée que pour un seul formatage de date dans afficherActualites, alors que formaterDate existe déjà.
- **Extrait** : `moment.locale("fr");`
- **Correction** : Supprimer moment et utiliser formaterDate ou Intl.DateTimeFormat("fr") pour le formatage.

### F075 · majeure · `js/main.js:24`

- **Règle** : GREEN-05
- **Problème** : Lodash est chargé pour quelques appels (_.filter, _.flatten, _.sortBy) dans afficherRecherche, chargerActualites et afficherActualites, tous remplaçables par du JS natif.
- **Extrait** : `var trouvees = _.filter(actualites, function (a) {`
- **Correction** : Remplacer par Array.prototype.filter, flat() et sort() natifs et retirer lodash.

### F076 · majeure · `js/main.js:34`

- **Règle** : GREEN-11
- **Problème** : Dans chargerActualites, le même endpoint /actualites est appelé une fois par catégorie de CONFIG.categories puis filtré côté client, ce qui répète la même requête.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Faire un seul fetch de /actualites dans chargerActualites puis filtrer/grouper par catégorie localement.

### F077 · majeure · `js/main.js:67`

- **Règle** : GREEN-05
- **Problème** : jQuery est utilisé uniquement dans afficherCarrousel pour un simple .html(), alors que le reste du fichier utilise le DOM natif.
- **Extrait** : `$("#carrousel-contenu").html(`
- **Correction** : Utiliser document.getElementById("carrousel-contenu").innerHTML (ou mieux, createElement) et retirer jQuery.

### F078 · majeure · `js/main.js:105`

- **Règle** : GREEN-12
- **Problème** : rafraichirScores est rappelée par polling via setInterval + fetch, sans pause quand l'onglet est caché, alors qu'un flux SSE/WebSocket serait plus sobre.
- **Extrait** : `setInterval(rafraichirScores, CONFIG.rafraichissementScores);`
- **Correction** : Utiliser Server-Sent Events/WebSocket pour les scores, ou au moins suspendre le polling quand document.hidden est vrai.

### F079 · majeure · `nginx.conf:17`

- **Règle** : GREEN-16
- **Problème** : Le `location /img/` interdit tout cache avec `no-store`, alors que les images très lourdes sont retéléchargées à chaque visite.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : Utiliser `add_header Cache-Control "public, max-age=31536000, immutable";` ou `expires 1y;` pour `/img/`.

### F080 · majeure · `package.json:10`

- **Règle** : GREEN-05
- **Problème** : La dépendance `jquery` (environ 85 Ko minifiée) est chargée en entier, alors que les usages d'un site vitrine (sélecteurs, évènements) sont couverts par le DOM natif.
- **Extrait** : `"jquery": "3.4.1"`
- **Correction** : Remplacer les appels `$()` par `querySelector`/`addEventListener` puis retirer `jquery`, et `bootstrap` 3 qui en dépend, si seul le CSS est utilisé.

### F081 · majeure · `package.json:11`

- **Règle** : GREEN-05
- **Problème** : La dépendance `lodash` (bibliothèque complète, environ 70 Ko minifiée) est embarquée alors qu'un site vitrine statique n'en utilise normalement que quelques fonctions.
- **Extrait** : `"lodash": "4.17.15"`
- **Correction** : Remplacer les appels `_.xxx` par du JavaScript natif, ou n'importer que les fonctions utilisées (`lodash-es` ou `lodash.xxx`), puis retirer `lodash` de `dependencies`.

### F082 · majeure · `package.json:12`

- **Règle** : GREEN-05
- **Problème** : La dépendance `moment` est lourde (locales incluses, environ 70 Ko minifiée), est en mode maintenance et n'est probablement utilisée que pour du formatage de dates simple.
- **Extrait** : `"moment": "2.29.1"`
- **Correction** : Remplacer `moment` par `Intl.DateTimeFormat`/`Date` natifs, ou par `dayjs` (environ 2 Ko) si une bibliothèque est nécessaire.

### F083 · mineure · `contact.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F084 · mineure · `contact.html:12`

- **Règle** : GREEN-03
- **Problème** : L'image `.logo` n'a ni attributs `width`/`height`, ce qui provoque un décalage de mise en page au chargement.
- **Extrait** : `<img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo">`
- **Correction** : Ajouter `width` et `height` correspondant à la taille d'affichage du logo.

### F085 · mineure · `contact.html:12`

- **Règle** : GREEN-02
- **Problème** : Le logo est servi en PNG alors qu'un format SVG ou WebP serait bien plus léger pour un logo.
- **Extrait** : `src="img/logo.png"`
- **Correction** : Convertir `img/logo.png` en SVG (ou WebP/AVIF) et mettre à jour le `src`.

### F086 · mineure · `contact.html:32`

- **Règle** : GREEN-03
- **Problème** : L'iframe Google Maps est chargée immédiatement alors qu'elle est sous la ligne de flottaison, sans `loading="lazy"`, ce qui déclenche de nombreuses requêtes tierces dès l'ouverture.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter `loading="lazy"` à l'iframe `.carte` (ou la remplacer par une image statique cliquable vers la carte).

### F087 · mineure · `galerie.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F088 · mineure · `galerie.html:28`

- **Règle** : GREEN-03
- **Problème** : Les quatre images de la galerie (lignes 28 à 31) n'ont ni `width`/`height` ni `loading="lazy"` alors que les dernières sont sous la ligne de flottaison, donc toutes sont téléchargées immédiatement.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : Ajouter `width`, `height` et `loading="lazy"` sur les `<img>` de `.galerie` (au moins galerie-2 à galerie-4).

### F089 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : Image de 0.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko).

### F090 · mineure · `index.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="preconnect" href="https://fonts.googleapis.com">`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F091 · mineure · `index.html:8`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F092 · mineure · `index.html:18`

- **Règle** : GREEN-03
- **Problème** : L'image du logo n'a ni `width`/`height` ni `alt`, ce qui provoque des décalages de mise en page et empêche la réservation d'espace.
- **Extrait** : `<img src="img/logo.png" class="logo">`
- **Correction** : Ajouter `width` et `height` à l'`<img>` du logo et utiliser un format SVG ou WebP.

### F093 · mineure · `index.html:97`

- **Règle** : LEARNED-07
- **Problème** : Le script ancien-carrousel.js est chargé alors que la page utilise `carrouselPrecedent`/`carrouselSuivant` probablement fournis par main.js, ce qui en fait vraisemblablement du code mort chargé inutilement.
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Vérifier que les symboles de ancien-carrousel.js ne sont pas utilisés par la page ou main.js puis retirer cette balise `<script>` et supprimer le fichier.

### F094 · mineure · `inscription.html:7`

- **Règle** : GREEN-08
- **Problème** : Police chargée depuis Google Fonts (requêtes tierces, RGPD).
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Correction** : Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système.

### F095 · mineure · `inscription.html:10`

- **Règle** : GREEN-10
- **Problème** : jQuery, moment-with-locales et bootstrap sont servis dans leur version non minifiée (`.js`/`.css` au lieu de `.min.js`/`.min.css`), ce qui alourdit inutilement les transferts.
- **Extrait** : `jquery/3.4.1/jquery.js`
- **Correction** : Utiliser les versions `.min` (`jquery.min.js`, `moment-with-locales.min.js`, `bootstrap.min.css`) si elles sont conservées.

### F096 · mineure · `inscription.html:15`

- **Règle** : GREEN-02
- **Problème** : Le logo est un PNG, format peu adapté à un logo qui conviendrait mieux en SVG ou WebP.
- **Extrait** : `<img src="img/logo.png" alt="Club Omnisport des Tilleuls, accueil" class="logo">`
- **Correction** : Convertir `img/logo.png` en SVG (ou WebP/AVIF) et ajouter `width`/`height` à la balise `<img>`.

### F097 · mineure · `js/main.js:96`

- **Règle** : GREEN-14
- **Problème** : Le handler de scroll interroge le DOM (querySelectorAll) et lit getBoundingClientRect pour chaque carte à chaque évènement de défilement, sans throttling, ce qui provoque des reflows répétés.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : Remplacer par un IntersectionObserver sur les .section-carte, ou au minimum mettre en cache la liste et throttler via requestAnimationFrame.

### F098 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16
- **Problème** : La compression gzip est explicitement désactivée, donc HTML, CSS et JS sont servis non compressés.
- **Extrait** : `gzip off;`
- **Correction** : Remplacer `gzip off;` par `gzip on;` avec `gzip_types text/css application/javascript image/svg+xml` (ou activer brotli).

### F099 · mineure · `package.json:9`

- **Règle** : GREEN-06
- **Problème** : bootstrap, jquery, lodash et moment sont déclarés en dépendances npm, mais aucune page ne les importe depuis node_modules : tout est chargé depuis cdnjs. Les dépendances npm sont donc mortes et en double avec le CDN.
- **Extrait** : `"bootstrap": "3.3.7",`
- **Correction** : Choisir une seule source : soit bundler depuis node_modules, soit supprimer ces dépendances de package.json.


## Méthode

- Inventaire : 21 fichiers. Scanners déterministes (tailles, secrets, HTML) + 31 appels LLM (un fichier × un axe par appel).
- 0 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par un agent critique (exploration autonome du dépôt) : 5 faux positifs retirés, 6 oublis ajoutés (vérifiés dans le code). Détail : `improvement-log.md`.
