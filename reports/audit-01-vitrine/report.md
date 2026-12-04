# Rapport d'audit : `audit-01-vitrine`

> **Note globale : E** (23/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 0/100 | 2 | 17 | 5 | 24 |
| Sécurité | 26/100 | 4 | 1 | 9 | 14 |
| Green IT | 43/100 | 0 | 9 | 12 | 21 |
| **Total** | **23/100** | 6 | 27 | 26 | **59** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `css/style.css:15` | La règle `*:focus { outline: none; }` supprime l'indicateur de focus sur tous les liens, boutons et champs sans aucun style `:focus` de remplacement dans la feuille, ce qui rend la navigation au clavier impraticable. |
| 2 | F002 | Accessibilité | critique | `index.html:19` | Le bouton burger (index.html:19) et les flèches du carrousel (index.html:50) sont des `<div onclick>` sans rôle, sans focus et sans nom accessible. Comme `#menu` est masqué sous 700 px (css/style.css:71), la navigation devient inaccessible au clavier dès qu'on zoome. |
| 3 | F025 | Sécurité | critique | `admin.html:19` | L'espace bénévoles n'est protégé que côté client. Le mot de passe est en clair dans js/config.js:9, la comparaison se fait dans js/admin.js:6, le drapeau localStorage « benevole » suffit (js/admin.js:14) et l'attribut `hidden` de admin.html:19 est retirable. Les exports d'adhérents et de certificats médicaux sont ainsi accessibles sans aucun contrôle serveur. |
| 4 | F026 | Sécurité | critique | `js/config.js:5` | Secret (mot de passe, clé, token) en dur dans le code. |
| 5 | F027 | Sécurité | critique | `js/main.js:28` | Le paramètre d'URL `q` lu dans `afficherRecherche` est injecté tel quel dans `innerHTML` : un lien `index.html?q=<img src=x onerror=...>` exécute du JavaScript chez la victime (XSS réfléchi). |
| 6 | F028 | Sécurité | critique | `nginx.conf:9` | La racine du dépôt est servie avec le listage des répertoires actif, par nginx (`autoindex on`, nginx.conf:9) comme par `http-server .` (package.json:6). `.git/`, la configuration et le code source sont donc énumérables et téléchargeables publiquement. |
| 7 | F003 | Accessibilité | majeure | `css/style.css:93` | Le texte du bandeau (.hero-texte : h1, paragraphe en police Pacifico) est blanc et posé en position absolue directement sur une vidéo en lecture. Aucun voile ni fond semi-opaque ne garantit le contraste. Sur les images claires de la vidéo, le texte passe sous 4.5:1 (WCAG 1.4.3). |
| 8 | F004 | Accessibilité | majeure | `css/style.css:101` | Contraste insuffisant, calculé : `.btn-secondaire` : #fff sur #f5a623 = 2.03:1 (minimum 4.5:1). |
| 9 | F005 | Accessibilité | majeure | `css/style.css:143` | Le texte `.scores` en #aaa sur le fond blanc de la page a un contraste d'environ 2.3:1, inférieur au minimum de 4.5:1. |
| 10 | F006 | Accessibilité | majeure | `css/style.css:181` | Le texte des `input::placeholder` en #ccc sur fond blanc a un contraste d'environ 1.6:1, quasi illisible. |

_23 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `css/style.css:15`

- **Règle** : A11Y-09
- **Problème** : La règle `*:focus { outline: none; }` supprime l'indicateur de focus sur tous les liens, boutons et champs sans aucun style `:focus` de remplacement dans la feuille, ce qui rend la navigation au clavier impraticable.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer cette règle, ou la remplacer par `*:focus-visible { outline: 3px solid var(--vert); outline-offset: 2px; }` avec un contraste d'au moins 3:1.

### F002 · critique · `index.html:19`

- **Règle** : A11Y-07
- **Problème** : Le bouton burger (index.html:19) et les flèches du carrousel (index.html:50) sont des `<div onclick>` sans rôle, sans focus et sans nom accessible. Comme `#menu` est masqué sous 700 px (css/style.css:71), la navigation devient inaccessible au clavier dès qu'on zoome.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Autres emplacements** : `index.html:50`, `css/style.css:71`
- **Correction** : Remplacer ces `<div>` par des `<button type="button">` natifs avec un `aria-label` (« Ouvrir le menu », « Actualité précédente », « Actualité suivante ») et ajouter `aria-expanded`/`aria-controls` sur le burger.

### F003 · majeure · `css/style.css:93`

- **Règle** : A11Y-12
- **Problème** : Le texte du bandeau (.hero-texte : h1, paragraphe en police Pacifico) est blanc et posé en position absolue directement sur une vidéo en lecture. Aucun voile ni fond semi-opaque ne garantit le contraste. Sur les images claires de la vidéo, le texte passe sous 4.5:1 (WCAG 1.4.3).
- **Extrait** : `color: #fff;`
- **Correction** : Ajouter un fond semi-opaque à .hero-texte (par ex. background: rgba(0,0,0,.6)) ou un dégradé sombre sur la vidéo.

### F004 · majeure · `css/style.css:101`

- **Règle** : A11Y-12
- **Problème** : Contraste insuffisant, calculé : `.btn-secondaire` : #fff sur #f5a623 = 2.03:1 (minimum 4.5:1).
- **Extrait** : `color: #fff;`
- **Correction** : Assombrir le texte ou éclaircir le fond pour atteindre le ratio WCAG 1.4.3.

### F005 · majeure · `css/style.css:143`

- **Règle** : A11Y-12
- **Problème** : Le texte `.scores` en #aaa sur le fond blanc de la page a un contraste d'environ 2.3:1, inférieur au minimum de 4.5:1.
- **Extrait** : `color: #aaa;`
- **Correction** : Foncer la couleur de `.scores` (par exemple #595959 ou plus sombre) pour atteindre au moins 4.5:1.

### F006 · majeure · `css/style.css:181`

- **Règle** : A11Y-12
- **Problème** : Le texte des `input::placeholder` en #ccc sur fond blanc a un contraste d'environ 1.6:1, quasi illisible.
- **Extrait** : `color: #ccc;`
- **Correction** : Utiliser une couleur de placeholder d'au moins 4.5:1 sur blanc, par exemple #6b6b6b.

### F007 · majeure · `css/style.css:239`

- **Règle** : LEARNED-08
- **Problème** : Les `.mentions` (#555) et leurs liens `.mentions a` (#666) sont probablement placés dans `.pied` au fond #333, avec un contraste d'environ 1.7:1 et 2.2:1, très en dessous de 4.5:1.
- **Extrait** : `color: #555;`
- **Correction** : Éclaircir `.mentions` et `.mentions a` (par exemple #ddd ou #fff) pour dépasser 4.5:1 sur le fond #333 du pied de page.

### F008 · majeure · `galerie.html:28`

- **Règle** : A11Y-01
- **Problème** : Les quatre photos de galerie.html (lignes 28 à 31) n'ont pas d'attribut `alt`. Les lecteurs d'écran ne peuvent donc pas restituer leur contenu.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Autres emplacements** : `galerie.html:29`, `galerie.html:30`, `galerie.html:31`
- **Correction** : Ajouter à chaque `<img>` de la galerie un `alt` qui décrit la photo, par exemple `alt="Équipe U13 lors du tournoi de printemps"`.

### F009 · majeure · `index.html:2`

- **Règle** : A11Y-04
- **Problème** : `<html>` sans attribut `lang`.
- **Extrait** : `<html>`
- **Correction** : Ajouter `lang="fr"`.

### F010 · majeure · `index.html:5`

- **Règle** : A11Y-16
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`.

### F011 · majeure · `index.html:18`

- **Règle** : A11Y-01
- **Problème** : Le logo de index.html:18 n'a pas d'`alt`. Le lien vers l'accueil qui l'entoure n'a donc aucun nom accessible.
- **Extrait** : `<a href="index.html"><img src="img/logo.png" class="logo"></a>`
- **Correction** : Ajouter `alt="Club des Tilleuls – accueil"` à l'image du logo pour nommer à la fois l'image et le lien.

### F012 · majeure · `index.html:31`

- **Règle** : A11Y-15
- **Problème** : La vidéo du hero démarre en autoplay et boucle sans contrôle de pause ni piste <track> de sous-titres.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Ajouter l'attribut controls (ou un bouton pause), retirer autoplay/loop ou offrir un arrêt, et ajouter <track kind="captions"> ou marquer la vidéo comme décorative.

### F013 · majeure · `index.html:69`

- **Règle** : LEARNED-70
- **Problème** : La zone #scores-direct est réécrite périodiquement par un script de récupération de scores, sans contrôle pour mettre en pause la mise à jour ni aria-live.
- **Extrait** : `<p id="scores-direct" class="scores"></p>`
- **Correction** : Ajouter un bouton natif « Suspendre la mise à jour » qui fait clearInterval, et role="status" sur #scores-direct.

### F014 · majeure · `index.html:76`

- **Règle** : LEARNED-63
- **Problème** : index.html charge Bootstrap 3.3.7, dont la couleur de lien par défaut est #337ab7. `.section-carte` a un fond #f4f4f4 et aucune couleur de lien n'est redéfinie. Le contraste est d'environ 4.1:1, sous le minimum de 4.5:1, pour les liens des trois cartes (lignes 76, 81 et 86) (WCAG 1.4.3).
- **Extrait** : `<a href="contact.html">En savoir plus</a>`
- **Correction** : Définir `.section-carte a { color: #1f5f8b; }` ou une autre couleur qui atteint au moins 4.5:1 sur #f4f4f4.

### F015 · majeure · `inscription.html:2`

- **Règle** : A11Y-04
- **Problème** : La page est en français mais déclare lang="en", ce qui fait lire le contenu avec la mauvaise voix de synthèse.
- **Extrait** : `<html lang="en">`
- **Correction** : Remplacer par <html lang="fr">.

### F016 · majeure · `inscription.html:28`

- **Règle** : A11Y-13
- **Problème** : Le caractère obligatoire des champs n'est indiqué que par la couleur rouge (classe obligatoire) et n'est exposé ni par texte ni par l'attribut required/aria-required.
- **Extrait** : `<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>`
- **Correction** : Ajouter required (ou aria-required="true") et un astérisque ou la mention « (obligatoire) » dans les labels de nom, prénom, naissance et email, et reformuler la phrase d'introduction.

### F017 · majeure · `inscription.html:33`

- **Règle** : A11Y-02
- **Problème** : Les champs nom, prénom, date de naissance, e-mail, téléphone et adresse n'ont ni <label for> ni aria-label : le placeholder disparaît à la saisie et n'est pas un label fiable.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : Ajouter un id et un <label for> visible à chacun de ces champs (nom, prenom, naissance, email, telephone, adresse) et conserver le placeholder uniquement comme exemple de format.

### F018 · majeure · `inscription.html:62`

- **Règle** : LEARNED-33
- **Problème** : Le paragraphe message-formulaire, rempli par JS après l'envoi, n'a ni role="status"/"alert" ni aria-live : le résultat ou l'erreur n'est pas annoncé aux lecteurs d'écran.
- **Extrait** : `<p id="message-formulaire"></p>`
- **Correction** : Ajouter role="status" (ou role="alert" pour les erreurs) à <p id="message-formulaire"> et y écrire un texte explicite.

### F019 · majeure · `js/inscription.js:19`

- **Règle** : LEARNED-71
- **Problème** : Si des champs obligatoires sont vides, la seule réaction est de colorer la bordure en #d0021b, puis `return`. Or la classe `.obligatoire` impose déjà `border: 2px solid #d0021b` au chargement (css/style.css:189) : rien ne change à l'écran. Il n'y a ni texte d'erreur, ni aria-invalid, ni déplacement du focus. L'utilisateur clique sur « Envoyer » et rien ne se passe, ni à l'écran ni au lecteur d'écran (WCAG 3.3.1, 4.1.3).
- **Extrait** : `$(".obligatoire").css("border-color", "#d0021b");`
- **Correction** : Écrire un message texte dans #message-formulaire avec role="alert", mettre aria-invalid="true" sur chaque champ vide, relier le message au champ par aria-describedby et placer le focus sur le premier champ en erreur.

### F020 · mineure · `contact.html:32`

- **Règle** : A11Y-14
- **Problème** : L'iframe de la carte Google Maps n'a pas d'attribut title ni d'alternative textuelle à côté (lien direct), donc son nom accessible est absent.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter title="Plan d'accès au club à Montreuil" sur l'iframe `.carte` et un lien vers l'adresse ou l'itinéraire juste après.

### F021 · mineure · `contact.html:39`

- **Règle** : LEARNED-46
- **Problème** : Les champs de données personnelles de contact.html (nom, e-mail) et d'inscription.html (nom, prénom, e-mail, téléphone, adresse) n'ont pas d'attribut `autocomplete` (WCAG 1.3.5).
- **Extrait** : `<input type="text" id="contact-nom" name="nom">`
- **Autres emplacements** : `inscription.html:33`
- **Correction** : Ajouter les jetons appropriés : `autocomplete="family-name"`, `"given-name"`, `"email"`, `"tel"`, `"street-address"`, `"bday"`, `"name"`.

### F022 · mineure · `index.html:47`

- **Règle** : LEARNED-01
- **Problème** : La zone #resultat-recherche est remplie par JS après la recherche sans role="status" ni aria-live, le résultat n'est donc pas annoncé.
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Correction** : Ajouter role="status" (ou aria-live="polite") sur #resultat-recherche.

### F023 · mineure · `index.html:57`

- **Règle** : A11Y-06
- **Problème** : La hiérarchie des titres est cassée : deux <h1> (lignes 33 et 40), saut h1 → h3 puis h3 → h5 (ligne 74).
- **Extrait** : `<h3>Prochains matchs</h3>`
- **Correction** : Garder un seul <h1>, utiliser <h2> pour « Prochains matchs » et « Nos sections », et <h3> pour les titres de sections sportives.

### F024 · mineure · `index.html:60`

- **Règle** : A11Y-17
- **Problème** : Le tableau des matchs n'a aucune cellule <th> : les en-têtes sont de simples <td><b> non reconnus comme en-têtes.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : Remplacer ces <td><b> par <th scope="col"> dans une ligne d'en-tête et ajouter un <caption>.

<details><summary>6 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:44` (A11Y-03) : Le champ de recherche a un <label for> lié : conforme, le constat A11Y-03 listé à tort ci-dessus est à ignorer.
- `inscription.html:35` (form-field-no-label) : Même problème que l.33 (champ sans label) : regroupé dans un seul constat A11Y-02.
- `inscription.html:47` (form-field-no-label) : Regroupé dans le constat A11Y-02 de la ligne 33.
- `inscription.html:48` (form-field-no-label) : Regroupé dans le constat A11Y-02 de la ligne 33.
- `inscription.html:49` (form-field-no-label) : Regroupé dans le constat A11Y-02 de la ligne 33.
- `inscription.html:34` (form-field-no-label) : Regroupé dans le constat A11Y-02 de la ligne 33.

</details>

## Sécurité

### F025 · critique · `admin.html:19`

- **Règle** : SEC-10
- **Problème** : L'espace bénévoles n'est protégé que côté client. Le mot de passe est en clair dans js/config.js:9, la comparaison se fait dans js/admin.js:6, le drapeau localStorage « benevole » suffit (js/admin.js:14) et l'attribut `hidden` de admin.html:19 est retirable. Les exports d'adhérents et de certificats médicaux sont ainsi accessibles sans aucun contrôle serveur.
- **Extrait** : `<section id="tableau-bord" hidden>`
- **Autres emplacements** : `js/admin.js:6`, `js/admin.js:14`, `js/config.js:9`
- **Correction** : Supprimer le mot de passe et la logique d'accès du JS client, changer le mot de passe exposé et protéger admin.html ainsi que les routes d'export côté serveur (session authentifiée, vérification du rôle à chaque requête d'API).

### F026 · critique · `js/config.js:5`

- **Règle** : SEC-01
- **Problème** : Secret (mot de passe, clé, token) en dur dans le code.
- **Extrait** : `brevoApiKey: "xkey***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre.

### F027 · critique · `js/main.js:28`

- **Règle** : SEC-06
- **Problème** : Le paramètre d'URL `q` lu dans `afficherRecherche` est injecté tel quel dans `innerHTML` : un lien `index.html?q=<img src=x onerror=...>` exécute du JavaScript chez la victime (XSS réfléchi).
- **Extrait** : `trouvees.length + " résultat(s) pour <strong>" + q + "</strong>";`
- **Correction** : Construire le message avec `textContent` (et un `<strong>` créé via `createElement` dont on fixe `textContent = q`) au lieu de concaténer `q` dans `innerHTML`.

### F028 · critique · `nginx.conf:9`

- **Règle** : LEARNED-05
- **Problème** : La racine du dépôt est servie avec le listage des répertoires actif, par nginx (`autoindex on`, nginx.conf:9) comme par `http-server .` (package.json:6). `.git/`, la configuration et le code source sont donc énumérables et téléchargeables publiquement.
- **Extrait** : `autoindex on;`
- **Autres emplacements** : `package.json:6`
- **Correction** : Servir uniquement un dossier public dédié, désactiver `autoindex` (`http-server -d false`) et refuser les fichiers cachés et de projet (`location ~ /\. { deny all; }`).

### F029 · majeure · `contact.html:37`

- **Règle** : SEC-15
- **Problème** : Les données personnelles transitent en HTTP en clair vers l'API, aussi bien depuis le formulaire de contact (contact.html:37) que pour les inscriptions et les actualités (`CONFIG.apiUrl`, js/config.js:3). Elles sont interceptables et modifiables sur le réseau.
- **Extrait** : `action="http://api.club-tilleuls.example/contact"`
- **Autres emplacements** : `js/config.js:3`
- **Correction** : Passer l'API et le formulaire en `https://` et rediriger HTTP vers HTTPS côté serveur avec HSTS.

### F030 · mineure · `admin.html:4`

- **Règle** : LEARNED-04
- **Problème** : admin.html, index.html et inscription.html ne définissent aucune Content-Security-Policy, alors qu'elles chargent des scripts tiers et traitent des données personnelles.
- **Extrait** : `<meta charset="utf-8">`
- **Autres emplacements** : `index.html:4`, `inscription.html:10`
- **Correction** : Définir une CSP dans nginx (`add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; …"`) puis retirer les `onclick` inline.

### F031 · mineure · `contact.html:32`

- **Règle** : LEARNED-47
- **Problème** : L'iframe Google Maps et les polices Google se chargent automatiquement à l'ouverture de la page, ce qui transmet l'IP du visiteur à Google sans consentement.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Charger l'iframe de la carte seulement après un clic ou un consentement (loading="lazy" ne suffit pas) et héberger les polices en local.

### F032 · mineure · `galerie.html:38`

- **Règle** : LEARNED-10
- **Problème** : Le lien externe vers Facebook utilise target="_blank" sans rel="noopener noreferrer", ce qui laisse la page ouverte accéder à window.opener et reçoit le référent.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : Ajouter rel="noopener noreferrer" au lien <a> vers https://www.facebook.com/.

### F033 · mineure · `index.html:11`

- **Règle** : SEC-18
- **Problème** : Les scripts tiers chargés depuis cdnjs dans index.html (lignes 11 à 14) et inscription.html (lignes 10 et 11) n'ont pas d'attribut `integrity` (SRI).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `index.html:12`, `index.html:13`, `index.html:14`, `inscription.html:10`, `inscription.html:11`
- **Correction** : Ajouter `integrity="sha384-…"` et `crossorigin="anonymous"` à chaque `<script>` CDN, ou héberger les fichiers localement.

### F034 · mineure · `js/main.js:68`

- **Règle** : SEC-06
- **Problème** : Dans `afficherCarrousel`, `a.image` et `a.titre` provenant de l'API sont concaténés dans du HTML passé à `$.html()`, ce qui permet un XSS stocké si une actualité contient du balisage ; aucun déclencheur contrôlé par un attaquant n'est visible dans ce fichier.
- **Extrait** : `'<img src="' + a.image + '" alt="">' +`
- **Correction** : Créer l'`img` et le `p` avec `document.createElement`, en affectant `src` et `textContent`, comme c'est déjà fait dans `afficherActualites`.

### F035 · mineure · `nginx.conf:8`

- **Règle** : LEARNED-06
- **Problème** : `server_tokens on` divulgue la version de nginx, et la configuration ne définit aucun en-tête de sécurité (X-Frame-Options/frame-ancestors, X-Content-Type-Options nosniff, Referrer-Policy, Content-Security-Policy). Le serveur écoute aussi uniquement en HTTP sur le port 80, sans TLS ni HSTS.
- **Extrait** : `server_tokens on;`
- **Correction** : Mettre `server_tokens off;` et ajouter `add_header X-Frame-Options DENY always; add_header X-Content-Type-Options nosniff always; add_header Referrer-Policy strict-origin-when-cross-origin always;`, puis activer TLS avec HSTS.

### F036 · mineure · `nginx.conf:12`

- **Règle** : LEARNED-54
- **Problème** : `Access-Control-Allow-Origin *` est appliqué globalement dans `location /`, ce qui rend lisibles depuis n'importe quelle origine tous les fichiers servis, dont `js/config.js` et les listings générés par `autoindex`.
- **Extrait** : `add_header Access-Control-Allow-Origin *;`
- **Correction** : Supprimer cet en-tête de `location /` ou le limiter à l'origine nécessaire et aux seules ressources qui doivent être partagées.

### F037 · mineure · `package.json`

- **Règle** : SEC-17
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F038 · mineure · `package.json:11`

- **Règle** : SEC-16
- **Problème** : Des versions anciennes de lodash 4.17.15, moment 2.29.1, bootstrap 3.3.7 et jQuery 3.4.1 sont déclarées dans package.json:11 et chargées par index.html:11 et inscription.html:11. Les fonctions vulnérables à fort impact (_.template, moment.locale avec une entrée) ne sont pas appelées avec une donnée externe. Seul le ReDoS de moment sur les dates de l'API (js/main.js:56) est atteignable, et il suppose de contrôler l'API ou le réseau, pour un impact limité au client.
- **Extrait** : `"lodash": "4.17.15",`
- **Autres emplacements** : `index.html:11`, `inscription.html:11`, `js/main.js:56`
- **Correction** : Mettre à jour vers lodash ≥ 4.17.21, moment ≥ 2.29.4, jQuery ≥ 3.5 et Bootstrap 5 (ou retirer ces bibliothèques) et parser les dates avec un format strict.

<details><summary>9 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:37` (insecure-http) : Retenue comme constat SEC-15 (formulaire envoyé en HTTP), pas écartée.
- `galerie.html:38` (target-blank-no-noopener) : Retenu comme constat mineur LEARNED-10 : le lien externe n'a pas de rel="noopener".
- `index.html:9` (stylesheet-cdn-no-sri) : Feuille de style CDN sans SRI : la règle SRI vise les scripts tiers, et le risque d'une feuille CSS seule est faible ; pas de constat concret.
- `inscription.html:8` (stylesheet-cdn-no-sri) : Une feuille de style Bootstrap depuis cdnjs sans SRI est un risque faible et ne correspond pas à la règle SRI sur les scripts ; aucun constat concret supplémentaire.
- `js/ancien-carrousel.js:18` (SEC-06) : conteneur.innerHTML = "" affecte une chaîne vide constante pour vider le conteneur : aucune donnée externe n'atteint ce sink. Les images sont ajoutées via appendChild, pas via du HTML.
- `js/config.js:6` (SEC-01) : analyticsId (G-…) est un identifiant de mesure public par conception, pas un secret.
- `js/main.js:27` (xss-sink) : Piste confirmée : c'est le constat XSS réfléchi signalé (ligne 28 pour le contenu injecté).
- `js/main.js:92` (SEC-20) : `catch` vide sur le rafraîchissement des scores : chemin non sensible, aucun impact sécurité.
- `js/main.js:56` (LEARNED-75) : `moment(a.date)` reçoit une date de l'API, pas du client dans un handler serveur ; la version de moment n'est pas visible ici.

</details>

## Green IT

### F039 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01
- **Problème** : Les quatre photos de la galerie (img/galerie-1 à 4.png, de 2,2 à 2,9 Mo chacune) sont servies en PNG, un format sans perte inadapté aux photographies.
- **Autres emplacements** : `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html:28`
- **Correction** : Convertir en WebP ou AVIF, redimensionner à la taille d'affichage (autour de 1600 px maximum) et fournir un `srcset`, pour viser moins de 200 Ko par image.

### F040 · majeure · `index.html:9`

- **Règle** : LEARNED-74
- **Problème** : La feuille Bootstrap 3.3.7 complète et non minifiée est chargée sur index.html:9 et inscription.html:8, alors que le balisage n'utilise au plus que la classe `container`.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Autres emplacements** : `inscription.html:8`
- **Correction** : Retirer bootstrap.css et définir `.container` dans css/style.css.

### F041 · majeure · `index.html:11`

- **Règle** : GREEN-05
- **Problème** : jQuery non minifié est chargé de façon bloquante sur index.html:11 et inscription.html:10 pour un seul usage trivial (`$(...).html()` dans js/main.js:67).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `inscription.html:10`, `js/main.js:67`
- **Correction** : Remplacer cet usage par `document.getElementById(...)` en JS natif et retirer jQuery (et bootstrap.js qui en dépend).

### F042 · majeure · `index.html:12`

- **Règle** : GREEN-05
- **Problème** : Le fichier bootstrap.js complet et non minifié est chargé de façon bloquante dans le <head> de l'accueil, alors que la page n'utilise aucun composant JS de Bootstrap : on ne trouve dans le dépôt ni attribut data-*, ni modal, collapse ou tooltip. C'est aussi lui qui oblige à charger jQuery.
- **Extrait** : `twitter-bootstrap/3.3.7/js/bootstrap.js`
- **Correction** : Retirer bootstrap.js (et jQuery, qui n'est utilisé qu'une fois dans main.js) de index.html.

### F043 · majeure · `index.html:13`

- **Règle** : GREEN-05
- **Problème** : Lodash complet et non minifié est chargé de façon bloquante (index.html:13) pour trois appels (`_.filter`, `_.flatten`, `_.sortBy`, js/main.js:24) qui ont un équivalent natif.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>`
- **Autres emplacements** : `js/main.js:24`
- **Correction** : Utiliser `Array.prototype.filter`, `flat` et `sort` puis supprimer le script lodash.

### F044 · majeure · `index.html:14`

- **Règle** : GREEN-05
- **Problème** : moment-with-locales, non minifié et avec toutes les langues, est chargé de façon bloquante sur index.html:14 et inscription.html:11. Il ne sert qu'à formater une date d'actualité (js/main.js) et la date de naissance (js/inscription.js:31).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>`
- **Autres emplacements** : `inscription.html:11`, `js/inscription.js:31`, `js/main.js:3`
- **Correction** : Utiliser `Intl.DateTimeFormat('fr-FR', …)` ou la fonction `formaterDate()` existante et retirer moment.

### F045 · majeure · `index.html:31`

- **Règle** : GREEN-04
- **Problème** : La vidéo 4K du hero démarre automatiquement en boucle sans `preload` ni `poster`, ce qui télécharge et décode un flux très lourd à chaque visite de l'accueil.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Remplacer l'autoplay par une image `poster` légère avec lecture au clic (`preload="none"`), ou servir une version 720p compressée en WebM/MP4.

### F046 · majeure · `js/config.js:7`

- **Règle** : GREEN-12
- **Problème** : Les scores sont interrogés toutes les 2 s (`rafraichissementScores: 2000`, js/config.js:7) par un `setInterval` (js/main.js:105) qui continue de tourner quand l'onglet est masqué.
- **Extrait** : `rafraichissementScores: 2000,`
- **Autres emplacements** : `js/main.js:105`
- **Correction** : Porter l'intervalle à 30–60 s (ou utiliser SSE) et suspendre le polling sur `document.visibilitychange` quand `document.hidden` vaut vrai.

### F047 · majeure · `js/main.js:34`

- **Règle** : GREEN-11
- **Problème** : chargerActualites() appelle le même endpoint /actualites une fois par catégorie de CONFIG.categories, puis filtre côté client, ce qui répète la même requête N fois.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Faire un seul fetch de /actualites dans chargerActualites() puis filtrer par catégorie localement (ou passer la catégorie en paramètre de l'API).

### F048 · mineure · `contact.html:7`

- **Règle** : GREEN-08
- **Problème** : Toutes les pages (index.html, contact.html, galerie.html, inscription.html) chargent depuis Google Fonts quatre familles, dont Montserrat 100..900 et Open Sans 300..800, utilisées par css/style.css. Cela ajoute des requêtes tierces et de nombreux fichiers de police, et transmet l'IP des visiteurs à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&`
- **Autres emplacements** : `galerie.html:7`, `index.html:7`, `index.html:8`, `inscription.html:7`, `css/style.css:20`
- **Correction** : Auto-héberger uniquement les graisses réellement utilisées en WOFF2 avec `font-display: swap`, ou réduire à une ou deux familles et recourir aux polices système.

### F049 · mineure · `contact.html:32`

- **Règle** : LEARNED-50
- **Problème** : L'iframe Google Maps, placée sous la ligne de flottaison, est chargée immédiatement sans loading="lazy" et télécharge le SDK de cartes dès l'ouverture de la page.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter loading="lazy" à l'iframe .carte (ou la charger au clic/via IntersectionObserver).

### F050 · mineure · `galerie.html:29`

- **Règle** : GREEN-03
- **Problème** : Les images de la galerie n'ont ni width/height ni loading="lazy", si bien que galerie-2, 3 et 4, hors écran au chargement, sont téléchargées immédiatement.
- **Extrait** : `<img src="img/galerie-2.png">`
- **Correction** : Ajouter width, height et loading="lazy" sur les <img> de galerie-2 à galerie-4, en gardant la première chargée normalement.

### F051 · mineure · `img/logo.png`

- **Règle** : GREEN-01
- **Problème** : img/logo.png pèse environ 0,9 Mo alors qu'il est affiché à 56 px de haut (css/style.css:46).
- **Autres emplacements** : `css/style.css:46`
- **Correction** : Remplacer le logo par un SVG ou par un PNG ou WebP redimensionné à 112 px de haut (2x), de quelques Ko.

### F052 · mineure · `index.html:42`

- **Règle** : LEARNED-56
- **Problème** : Le formulaire de recherche n'a ni action ni gestionnaire submit avec preventDefault. Chaque recherche recharge donc toute l'accueil (vidéo 4K, Bootstrap, jQuery, lodash, moment, 5 appels /actualites) pour filtrer côté client des actualités déjà en mémoire (afficherRecherche lit ?q=).
- **Extrait** : `<form id="recherche" class="recherche" role="search">`
- **Correction** : Intercepter l'évènement submit, appeler preventDefault et filtrer le tableau actualites déjà chargé, en mettant éventuellement l'URL à jour avec history.replaceState.

### F053 · mineure · `index.html:97`

- **Règle** : LEARNED-07
- **Problème** : js/ancien-carrousel.js (le carrousel de la saison 2022) est chargé sur l'accueil, mais CarrouselEquipes.demarrer n'est jamais appelé : aucune autre référence à CarrouselEquipes n'existe dans le dépôt. C'est du code mort téléchargé et analysé à chaque visite.
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Supprimer la balise script et le fichier js/ancien-carrousel.js.

### F054 · mineure · `js/inscription.js:23`

- **Règle** : OTHER
- **Problème** : Un `console.log` sérialise tout le formulaire d'inscription à chaque soumission, travail inutile en production (et données personnelles exposées en console).
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : Supprimer le `console.log` du handler submit du formulaire d'inscription.

### F055 · mineure · `js/main.js:68`

- **Règle** : GREEN-03
- **Problème** : L'image du carrousel des actualités est injectée sans width/height. Elle vient de l'API, son poids et son format ne sont pas maîtrisés, et rien n'est prévu (srcset, dimensions) pour la redimensionner selon sa taille d'affichage.
- **Extrait** : `'<img src="' + a.image + '" alt="">' +`
- **Correction** : Ajouter les attributs width/height et servir une vignette redimensionnée (srcset) depuis l'API.

### F056 · mineure · `js/main.js:96`

- **Règle** : GREEN-14
- **Problème** : Le handler de scroll exécute à chaque évènement querySelectorAll et getBoundingClientRect sur toutes les cartes, sans throttle, forçant des recalculs de layout.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : Utiliser un IntersectionObserver sur les .section-carte au lieu d'un écouteur scroll.

### F057 · mineure · `nginx.conf:17`

- **Règle** : GREEN-16
- **Problème** : Le bloc `location /img/` impose `no-store` : les images, très lourdes, sont retéléchargées intégralement à chaque page vue et à chaque visite.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : Remplacer par `expires 30d;` ou `add_header Cache-Control "public, max-age=2592000, immutable";` pour le dossier /img/.

### F058 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16
- **Problème** : La compression gzip est explicitement désactivée, donc HTML, CSS et JS sont envoyés non compressés à chaque visite.
- **Extrait** : `gzip off;`
- **Correction** : Remplacer `gzip off;` par `gzip on;` avec `gzip_types text/css application/javascript application/json image/svg+xml;` (ou activer brotli).

### F059 · mineure · `package.json:10`

- **Règle** : GREEN-05
- **Problème** : Quatre bibliothèques lourdes (jquery, bootstrap, lodash, moment) sont déclarées alors que le site est une vitrine dont les scripts JS font quelques Ko au total et que package.json n'a aucun bundler, donc leur usage réel est très probablement trivial voire nul.
- **Extrait** : `"jquery": "3.4.1",`
- **Correction** : Compter les usages de $, _ et moment dans js/*.js, puis retirer de `dependencies` celles qui ne sont pas importées et remplacer les autres par du DOM natif, Intl.DateTimeFormat et des méthodes Array natives.

<details><summary>11 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.
- `galerie.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.
- `index.html:11` (GREEN-09) : Les 4 scripts externes sont des bibliothèques (jQuery, Bootstrap, lodash, moment), pas des analytics ou trackers ; traité sous GREEN-05.
- `index.html:18` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger. Son poids est déjà couvert par le scanner.
- `index.html:42` (LEARNED-56) : Le formulaire de recherche n'a pas d'action, mais le gestionnaire submit éventuel est dans main.js, non visible ici ; pas de preuve dans ce fichier.
- `index.html:97` (LEARNED-07) : Le contenu de ancien-carrousel.js n'est pas visible et la page appelle carrouselPrecedent/carrouselSuivant ; impossible de prouver du code mort depuis index.html seul.
- `inscription.html:15` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.
- `package.json:9` (GREEN-05) : Même problème que le constat sur jquery (dépendances lourdes pour un usage probablement trivial) : regroupé en un seul constat, pas de doublon.
- `package.json:11` (GREEN-05) : Regroupé dans le constat unique sur les dépendances lourdes ; l'usage réel de lodash n'est pas vérifiable dans ce seul fichier.
- `package.json:12` (GREEN-05) : Regroupé dans le constat unique sur les dépendances lourdes ; l'usage réel de moment n'est pas vérifiable dans ce seul fichier.
- `package.json:15` (GREEN-07) : http-server est correctement placé dans devDependencies, ce n'est pas un problème.

</details>

## Méthode

- Inventaire : 21 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 36 pistes soumises aux appels LLM, qui les confirment ou les écartent (26 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 18 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 1 constats écartés car exclus par le barème.
- Coût LLM : 2.67 $, durée : 183 s.
- Secrets masqués (4 premiers caractères + `***`).
- Relecture par 3 agents critiques, un par axe, qui explorent le dépôt seuls (lecture seule) : 8 faux positifs retirés, 0 constats changés d'axe, 8 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>8 constats retirés par la relecture</summary>

- `index.html:51` (LEARNED-22) Le carrousel d'actualités (js/ancien-carrousel.js) défile automatiquement et n'offre aucun contrôle pause/arrêt, ce qui contrevient à WCAG 2.2.2. — **raison** : js/ancien-carrousel.js ne fait que définir CarrouselEquipes. Sa fonction demarrer() n'est appelée nulle part (vérifié par grep). Le carrousel de index.html est piloté uniquement par les flèches (carrouselPrecedent/carrouselSuivant dans main.js) et ne défile pas tout seul. WCAG 2.2.2 n'est donc pas en échec.
- `index.html:44` (A11Y-03) Piste écartée comme vraie anomalie : le champ de recherche a bien un label lié, mais aucune action n'est requise. — **raison** : Ce n'est pas un constat : le rapport reconnaît lui-même que le champ de recherche a un label lié (<label for="champ-recherche">) et qu'aucune action n'est requise.
- `index.html:76` (A11Y-11) Les trois liens « En savoir plus » (lignes 76, 81, 86) sont génériques, mais le titre de la carte voisine fournit le contexte, ce qui limite l'impact. — **raison** : Chaque lien « En savoir plus » est précédé, dans la même carte, d'un titre <h5> (Basket, Handball, Volley-ball). Le contexte de lien déterminé par le programme via le titre précédent (technique H80) satisfait WCAG 2.4.4. Aucun critère A/AA n'est en échec.
- `js/config.js:4` (SEC-01) Clé Google API en dur dans le code. — **raison** : La clé AIza… sert à l'iframe Google Maps Embed (contact.html:33) : elle est publique par conception et donc visible de toute façon. La gravité doit être mineure (la restreindre par référent HTTP et par API), pas critique.
- `contact.html:33` (SEC-01) Clé Google API en dur dans le code. — **raison** : Même clé Google Maps Embed que `js/config.js:4`, publique par conception dans l'URL de l'iframe. C'est un doublon, et sa sévérité est surévaluée : mineure au plus.
- `admin.html:15` (SEC-10) L'accès à l'espace bénévoles repose sur un unique mot de passe partagé saisi dans le formulaire `form-connexion`, sans identifiant individuel, vraisemblablement vérifié côté client par js/admin.js, ce qui permet de contourner la connexion. — **raison** : Doublon de `js/admin.js:6` : même cause racine (mot de passe unique comparé côté client dans admin.js:6). De plus, il reste au conditionnel (« vraisemblablement ») alors que admin.js le confirme.
- `js/ancien-carrousel.js:11` (GREEN-03) La fonction `precharger` instancie et télécharge immédiatement toutes les images de `liste`, alors qu'une seule est affichée à la fois dans le carrousel. — **raison** : La fonction precharger n'est appelée que depuis CarrouselEquipes.demarrer, qui n'est jamais invoquée dans le dépôt (seule occurrence de CarrouselEquipes : sa définition). Aucune image n'est donc téléchargée à l'exécution. Le vrai problème est le fichier mort chargé par index.html (règle LEARNED-55).
- `js/ancien-carrousel.js:27` (OTHER) Le minuteur de `demarrer` change d'image toutes les 4 s sans jamais s'interrompre quand l'onglet est masqué, ce qui réaffiche et manipule le DOM pour rien. — **raison** : Le setInterval de demarrer() ne tourne jamais, car demarrer n'est appelé nulle part. Il n'y a donc pas de manipulation du DOM toutes les 4 s, seulement un fichier mort chargé (règle LEARNED-55).

</details>

<details><summary>1 constats écartés par la consolidation (exclus par le barème)</summary>

- `inscription.html:11` (LEARNED-41) Moment est chargé avec les locales, mais rien ne garantit une locale française explicite ; non vérifiable dans ce fichier. — **raison** : Le choix de locale de moment n'est lié à aucun critère WCAG A/AA en échec, et le constat se dit lui-même non vérifiable. Ce n'est pas un constat d'accessibilité.

</details>
