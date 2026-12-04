# Rapport d'audit : `audit-01-vitrine`

> **Note globale : E** (26/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 0/100 | 2 | 18 | 5 | 25 |
| Sécurité | 29/100 | 3 | 3 | 11 | 17 |
| Green IT | 48/100 | 0 | 8 | 12 | 20 |
| **Total** | **26/100** | 5 | 29 | 28 | **62** |

Score par axe : 100 − 15 × critique − 5 × majeure − 1 × mineure (minimum 0). Note : A ≥ 85, B ≥ 70, C ≥ 50, D ≥ 30, sinon E.

### Profil du dépôt et référentiels appliqués

Détectés par le pré-scan, sans LLM, et donnés à chaque agent. Seules les sources du sujet du hackathon sont citées.

- **Stack** : CSS, HTML, JavaScript
- **Protections déjà en place** : aucune détectée
- **Conventions déclarées** : `nginx.conf`
- **Langue du site** : en, fr ; README : pédagogique / démo, ne pas déployer, production
- **Accessibilité** : [RGAA 4.1](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2 (A/AA)](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- **Sécurité** : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [gitleaks (secrets)](https://github.com/gitleaks/gitleaks), [Semgrep (règles du langage)](https://semgrep.dev/docs/), [OWASP Cheat Sheet Nodejs Security](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [OWASP Cheat Sheet NPM Security](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html), [OWASP Cheat Sheet Cross Site Scripting Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP Cheat Sheet Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Cheat Sheet Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- **Green IT** : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex (pages web)](https://www.ecoindex.fr/)

### Plan d'action prioritaire

| # | Constat | Axe | Sévérité | Emplacement | Problème |
|---|---|---|---|---|---|
| 1 | F001 | Accessibilité | critique | `css/style.css:14` | La règle `*:focus { outline: none; }` supprime l'indicateur de focus de tous les éléments (liens, boutons, champs) sans style de remplacement : un utilisateur au clavier ne voit plus où il se trouve. |
| 2 | F002 | Accessibilité | critique | `index.html:19` | Le burger (index.html:19) et les flèches du carrousel (index.html:50-52) sont des &lt;div> cliquables. Ils ne sont pas focusables, ne s'activent pas au clavier et n'ont ni rôle ni nom accessible : le menu et le carrousel sont inutilisables sans souris. |
| 3 | F026 | Sécurité | critique | `admin.html:19` | L'espace bénévoles n'est protégé que côté client. Le mot de passe est en clair dans js/config.js:9, l'accès est décidé par `localStorage.getItem("benevole")` (admin.js:14), et le tableau de bord n'est masqué que par `hidden`, ses liens vers export/inscriptions.csv et export/certificats.zip restant lisibles dans le source (admin.html:19-22). Tout visiteur accède aux données des adhérents et à leurs certificats médicaux. |
| 4 | F027 | Sécurité | critique | `js/config.js:5` | Secret (mot de passe, clé, token) en dur dans le code. |
| 5 | F028 | Sécurité | critique | `js/main.js:27` | Dans `afficherRecherche()`, le paramètre d'URL `q` (lu par `URLSearchParams(location.search)` ligne 21) est concaténé sans échappement dans `innerHTML` (lignes 27-28) : un lien `index.html?q=<img src=x onerror=...>` envoyé à un visiteur exécute du JavaScript arbitraire dans son navigateur sur le site du club (XSS réfléchie par le DOM, sans prérequis). |
| 6 | F003 | Accessibilité | majeure | `css/style.css:71` | Sous 700px, la règle `#menu { display: none; }` (style.css:71) masque la navigation sur toutes les pages. Or inscription.html, contact.html et galerie.html n'ont aucun bouton de bascule : sur mobile ou avec un zoom à 200-400 %, la navigation disparaît sans moyen de la réafficher. |
| 7 | F004 | Accessibilité | majeure | `css/style.css:80` | Le bandeau `.hero` a une hauteur fixe en viewport (`height: 70vh`, l.79) et `overflow: hidden`. Le texte `.hero-texte` y est en `position:absolute; bottom:2rem` et grandit vers le haut. À 200 % de zoom texte, ou à 400 % de zoom (viewport de 320×256 px CSS, bandeau de ~180 px), le h1, le paragraphe et le bouton « Je m'inscris » ne tiennent plus dans le bandeau. Le haut du texte est rogné et invisible, sans défilement possible. WCAG 1.4.4 (Redimensionnement du texte) et 1.4.10 (Redistribution) en échec, RGAA 10.4 / 10.11. |
| 8 | F005 | Accessibilité | majeure | `css/style.css:89` | Le bloc `.hero-texte` est en `position:absolute` avec du texte blanc par-dessus la vidéo `.hero video` sans fond semi-opaque ni voile : le contraste varie selon l'image et n'est pas garanti. |
| 9 | F006 | Accessibilité | majeure | `css/style.css:101` | Contraste insuffisant, calculé : `.btn-secondaire` : #fff sur #f5a623 = 2.03:1 (minimum 4.5:1). |
| 10 | F007 | Accessibilité | majeure | `css/style.css:143` | Le texte `.scores` (0,9rem, taille normale) est en #aaa sur fond blanc, soit environ 2,32:1 : les scores sont illisibles pour les personnes malvoyantes. |

_24 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `css/style.css:14`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : La règle `*:focus { outline: none; }` supprime l'indicateur de focus de tous les éléments (liens, boutons, champs) sans style de remplacement : un utilisateur au clavier ne voit plus où il se trouve.
- **Extrait** : `*:focus {`
- **Correction** : Remplacer `*:focus { outline: none; }` par `:focus-visible { outline: 3px solid #1a4fd6; outline-offset: 2px; }` ; vérifier en parcourant la page à la touche Tab (indicateur visible, contraste ≥ 3:1).

### F002 · critique · `index.html:19`

- **Règle** : A11Y-07 · **Référence** : WCAG 2.1.1, 4.1.2 / RGAA 7.1, 7.3
- **Problème** : Le burger (index.html:19) et les flèches du carrousel (index.html:50-52) sont des &lt;div> cliquables. Ils ne sont pas focusables, ne s'activent pas au clavier et n'ont ni rôle ni nom accessible : le menu et le carrousel sont inutilisables sans souris.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Autres emplacements** : `index.html:50`
- **Correction** : &lt;div class="burger" onclick="basculerMenu()">☰&lt;/div> / &lt;div class="fleche gauche" onclick="carrouselPrecedent()">‹&lt;/div> → &lt;button type="button" class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu">☰&lt;/button> / &lt;button type="button" class="fleche gauche" aria-label="Actualité précédente">‹&lt;/button>, avec les écouteurs attachés en JS

### F003 · majeure · `css/style.css:71`

- **Règle** : LEARNED-52 · **Référence** : WCAG 1.4.10 / RGAA 10.11
- **Problème** : Sous 700px, la règle `#menu { display: none; }` (style.css:71) masque la navigation sur toutes les pages. Or inscription.html, contact.html et galerie.html n'ont aucun bouton de bascule : sur mobile ou avec un zoom à 200-400 %, la navigation disparaît sans moyen de la réafficher.
- **Extrait** : `#menu { display: none; }`
- **Autres emplacements** : `inscription.html:16`
- **Correction** : style.css : `#menu { display: none; }` → `#menu:not(.ouvert) { display: none; }`, et ajout sur chaque page de `<button type="button" class="burger" aria-expanded="false" aria-controls="menu">Menu</button>` avant `<nav id="menu">`

### F004 · majeure · `css/style.css:80`

- **Règle** : A11Y-16 · **Référence** : RGAA 4.1 critère 10.4 ; WCAG 2.2 1.4.4, 1.4.10
- **Problème** : Le bandeau `.hero` a une hauteur fixe en viewport (`height: 70vh`, l.79) et `overflow: hidden`. Le texte `.hero-texte` y est en `position:absolute; bottom:2rem` et grandit vers le haut. À 200 % de zoom texte, ou à 400 % de zoom (viewport de 320×256 px CSS, bandeau de ~180 px), le h1, le paragraphe et le bouton « Je m'inscris » ne tiennent plus dans le bandeau. Le haut du texte est rogné et invisible, sans défilement possible. WCAG 1.4.4 (Redimensionnement du texte) et 1.4.10 (Redistribution) en échec, RGAA 10.4 / 10.11.
- **Extrait** : `overflow: hidden;`
- **Correction** : `.hero { position: relative; height: 70vh; overflow: hidden; }` → `.hero { position: relative; min-height: 70vh; }` et placer `.hero-texte` dans le flux (ou `.hero video { position:absolute; inset:0 }` avec le texte en flux normal) pour que le bandeau s'agrandisse avec le texte. Vérifier : test RGAA 10.4.1 (zoom texte à 200 %) et affichage en 320 px de large / zoom 400 % : le titre, le texte et le bouton restent entièrement visibles.

### F005 · majeure · `css/style.css:89`

- **Règle** : LEARNED-93 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le bloc `.hero-texte` est en `position:absolute` avec du texte blanc par-dessus la vidéo `.hero video` sans fond semi-opaque ni voile : le contraste varie selon l'image et n'est pas garanti.
- **Extrait** : `.hero-texte {`
- **Correction** : Ajouter `background: rgba(0,0,0,0.6); padding: 0.5rem 1rem;` à `.hero-texte` (ou un voile sur `.hero`) ; vérifier le contraste ≥ 4,5:1 sur les images les plus claires de la vidéo.

### F006 · majeure · `css/style.css:101`

- **Règle** : A11Y-12 · **Référence** : RGAA 3.2, WCAG 1.4.3
- **Problème** : Contraste insuffisant, calculé : `.btn-secondaire` : #fff sur #f5a623 = 2.03:1 (minimum 4.5:1).
- **Extrait** : `color: #fff;`
- **Correction** : Assombrir le texte ou éclaircir le fond pour atteindre le ratio WCAG 1.4.3. Méthode de référence : Foncer le texte ou éclaircir le fond jusqu'au seuil en gardant la teinte : `color: #999` sur `#fff` (2,8:1) → `color: #767676` (4,5:1) ou plus foncé. Penser aux états `:hover`/`:focus`, au texte sur image (fond plein ou voile) et aux placeholders ; texte désactivé exempté. Ratio calculé en code (luminance relative WCAG) ou au Colour Contrast Analyser. Vérifier : tests RGAA 3.2.1 à 3.2.4

### F007 · majeure · `css/style.css:143`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le texte `.scores` (0,9rem, taille normale) est en #aaa sur fond blanc, soit environ 2,32:1 : les scores sont illisibles pour les personnes malvoyantes.
- **Extrait** : `color: #aaa;`
- **Correction** : `color: #aaa` → `color: #595959` (≈7:1 sur blanc, au minimum #767676 pour 4,5:1) ; vérifier au Colour Contrast Analyser.

### F008 · majeure · `css/style.css:156`

- **Règle** : LEARNED-63 · **Référence** : RGAA 4.1 critère 3.2 ; WCAG 2.2 SC 1.4.3
- **Problème** : Les cartes .section-carte ont un fond #f4f4f4 mais aucune couleur n'est définie pour leurs liens « En savoir plus ». Ces liens prennent donc la couleur par défaut de Bootstrap 3.3.7 (#337ab7), chargé par index.html, soit environ 4,14:1 sur #f4f4f4, sous le seuil de 4,5:1. WCAG 1.4.3 en échec.
- **Extrait** : `background: var(--gris-clair);`
- **Correction** : Ajouter `.section-carte a { color: #23527c; }` (environ 7:1 sur #f4f4f4) ou un fond de carte #fff. Vérifier : test RGAA 3.2.1 avec Colour Contrast Analyser sur le lien dans la carte.

### F009 · majeure · `css/style.css:181`

- **Règle** : A11Y-12 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le style `input::placeholder` en #ccc sur fond blanc donne environ 1,61:1 : le texte d'aide des champs est quasi invisible.
- **Extrait** : `color: #ccc;`
- **Correction** : `color: #ccc` → `color: #6b6b6b` (≥ 4,5:1 sur blanc) ; vérifier le ratio sur les champs affichés.

### F010 · majeure · `css/style.css:239`

- **Règle** : LEARNED-08 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Les `.mentions` (#555) et leurs liens `.mentions a` (#666, l.244) sont destinés au pied de page au fond sombre #333 : contraste d'environ 1,7:1 et 2,2:1, très inférieur à 4,5:1, mentions illisibles.
- **Extrait** : `color: #555;`
- **Correction** : `.mentions { color: #555 }` → `color: #ddd` et `.mentions a { color: #666 }` → `color: #fff` (≥ 4,5:1 sur #333) ; vérifier le ratio sur le fond réel du conteneur.

### F011 · majeure · `galerie.html:28`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Les quatre photos de la galerie (galerie.html:28-31) n'ont pas d'attribut alt : leur contenu n'est pas restitué aux lecteurs d'écran.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Autres emplacements** : `galerie.html:29`, `galerie.html:30`, `galerie.html:31`
- **Correction** : &lt;img src="img/galerie-1.png"> → &lt;img src="img/galerie-1.png" alt="Description de la photo"> (idem pour galerie-2 à galerie-4) Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F012 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, 8.4, WCAG 3.1.1
- **Problème** : La langue de la page est absente (index.html:2) ou fausse (inscription.html:2, `lang="en"`) alors que le contenu est en français : la synthèse vocale prononce mal le texte.
- **Extrait** : `<html>`
- **Autres emplacements** : `inscription.html:2`
- **Correction** : &lt;html> / &lt;html lang="en"> → &lt;html lang="fr"> Méthode de référence : `<html>` → `<html lang="fr">` ; dans un framework, le poser dans le gabarit racine (`index.html`, `_document`, `app.html`). Code valide et pertinent (pas `lang="en"` sur un site français). Passage dans une autre langue : `<span lang="en">`. Vérifier : tests RGAA 8.3.1, 8.4.1

### F013 · majeure · `index.html:5`

- **Règle** : A11Y-16 · **Référence** : RGAA 10.4, WCAG 1.4.4
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`. Méthode de référence : Ne jamais bloquer le zoom : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">` → `<meta name="viewport" content="width=device-width, initial-scale=1">`. Le texte doit rester lisible à 200 % (unités `rem`, pas de hauteur fixe qui coupe le texte). Vérifier : test RGAA 10.4.1 (zoom texte et graphique à 200 %), pincement possible sur mobile

### F014 · majeure · `index.html:18`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, 1.2, 1.3, WCAG 1.1.1
- **Problème** : Le logo d'index.html:18 n'a pas d'alt. Comme c'est le seul contenu du lien vers l'accueil, ce lien n'a pas de nom accessible.
- **Extrait** : `<a href="index.html"><img src="img/logo.png" class="logo"></a>`
- **Correction** : &lt;a href="index.html">&lt;img src="img/logo.png" class="logo">&lt;/a> → &lt;a href="index.html">&lt;img src="img/logo.png" class="logo" alt="Club des Tilleuls – accueil">&lt;/a> Méthode de référence : Choisir l'alt selon la fonction : informative = l'info portée (`<img src="ventes.png">` → `alt="Ventes 2024 : +12 %"`) ; décorative = `alt=""` sans `title` ; image-lien ou image-bouton = destination ou action (`alt="Accueil"`, pas « logo ») ; `<svg>` informatif = `role="img"` + `aria-label`. Vérifier : tests RGAA 1.1.1, 1.1.5, 1.2.1, 1.3.1

### F015 · majeure · `index.html:31`

- **Règle** : A11Y-15 · **Référence** : WCAG 2.2.2 / RGAA 4.10, 13.8
- **Problème** : La vidéo hero 4K d'index.html:31 démarre seule et tourne en boucle sans contrôle. Le mouvement ne peut pas être arrêté (WCAG 2.2.2), et des dizaines de Mo sont téléchargés et décodés à chaque visite.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : &lt;video src="…presentation-saison-4k.mp4" autoplay loop muted> → &lt;video src="…presentation-saison-1080p.mp4" controls muted preload="none" poster="img/hero.webp">

### F016 · majeure · `inscription.html:28`

- **Règle** : A11Y-13 · **Référence** : WCAG 1.4.1 / RGAA 3.1
- **Problème** : Les champs obligatoires ne sont signalés que par la couleur rouge (classe obligatoire), sans attribut required ni mention textuelle : l'information essentielle est perdue pour les personnes daltoniennes ou utilisant un lecteur d'écran.
- **Extrait** : `<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>`
- **Correction** : `<input ... class="obligatoire">` → `<input ... required>` avec « (obligatoire) » dans chaque label, et `<p>Les champs marqués (obligatoire) sont requis.</p>` ; vérifier en niveaux de gris (RGAA 3.1.1).

### F017 · majeure · `inscription.html:33`

- **Règle** : A11Y-03 · **Référence** : WCAG 1.3.1, 3.3.2 / RGAA 11.1
- **Problème** : Les champs nom, prénom, naissance (l.33-35), e-mail, téléphone et adresse (l.47-49) n'ont que le placeholder comme libellé : il disparaît à la saisie et n'est pas une étiquette fiable pour le lecteur d'écran.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">` → `<label for="nom">Nom (obligatoire)</label><input type="text" id="nom" name="nom" required>` ; idem pour prenom, naissance (placeholder « JJ/MM/AAAA » en exemple), email, telephone, adresse ; vérifier que le clic sur le label donne le focus (RGAA 11.1.1).

### F018 · majeure · `js/admin.js:10`

- **Règle** : A11Y-21 · **Référence** : RGAA 4.1 critère 11.10 ; WCAG 2.2 SC 3.3.1
- **Problème** : L'erreur de connexion est signalée par un alert() modal, sans lien avec le champ mot de passe. Il n'y a ni aria-invalid ni message persistant près du champ, et le focus n'est pas replacé sur le champ. WCAG 3.3.1 en échec au sens du test RGAA 11.10.
- **Extrait** : `alert("Mot de passe incorrect");`
- **Correction** : `alert("Mot de passe incorrect")` → `champ.setAttribute("aria-invalid","true"); msg.textContent = "Erreur : mot de passe incorrect"; champ.focus();`, avec `<p id="mdp-err" role="alert"></p>` présent dans le DOM et `aria-describedby="mdp-err"` sur l'input. Vérifier : tests RGAA 11.10.1 et 11.10.2.

### F019 · majeure · `js/inscription.js:19`

- **Règle** : LEARNED-71 · **Référence** : RGAA 4.1 critère 11.10 ; WCAG 2.2 SC 3.3.1
- **Problème** : En cas de champ manquant, la seule réaction est de fixer la bordure à #d0021b, la couleur que la classe .obligatoire applique déjà au chargement (style.css:189), puis return. Rien ne change à l'écran : pas de texte d'erreur, pas d'aria-invalid, pas de déplacement du focus. L'utilisateur ne sait pas pourquoi l'envoi échoue. WCAG 3.3.1 (Identification des erreurs) en échec.
- **Extrait** : `$(".obligatoire").css("border-color", "#d0021b");`
- **Correction** : `$(".obligatoire").css("border-color", "#d0021b"); return;` → pour chaque champ vide : `champ.setAttribute("aria-invalid","true"); champ.setAttribute("aria-describedby", id+"-err")`, avec un `<p id="nom-err">Erreur : le nom est obligatoire</p>`, puis `premierChampVide.focus()`. Vérifier : tests RGAA 11.10.1 et 11.10.2, envoi à vide au lecteur d'écran.

### F020 · majeure · `js/main.js:105`

- **Règle** : LEARNED-70 · **Référence** : RGAA 4.1 critère 13.8 ; WCAG 2.2 SC 2.2.2
- **Problème** : Les scores en direct (#scores-direct) sont réécrits toutes les 2 s (CONFIG.rafraichissementScores = 2000) sans fin et sans aucun contrôle pour mettre en pause ou arrêter la mise à jour. WCAG 2.2.2 (Pause, arrêt, masquage) en échec. F028 ne traite que l'absence d'aria-live, pas l'absence de pause.
- **Extrait** : `setInterval(rafraichirScores, CONFIG.rafraichissementScores);`
- **Correction** : `setInterval(rafraichirScores, …)` → `var minuteurScores = setInterval(rafraichirScores, …)` + `<button type="button" id="pause-scores">Mettre en pause les scores</button>` placé avant #scores-direct, qui appelle `clearInterval(minuteurScores)` puis relance, avec un libellé qui bascule entre Pause et Reprendre. Vérifier : test RGAA 13.8.2, au clavier le bouton stoppe la mise à jour.

### F021 · mineure · `contact.html:32`

- **Règle** : A11Y-14 · **Référence** : WCAG 4.1.2 / RGAA 2.1
- **Problème** : L'iframe de la carte Google Maps n'a pas d'attribut `title` : les lecteurs d'écran l'annoncent sans nom et l'utilisateur ne sait pas ce qu'elle contient.
- **Extrait** : `<iframe class="carte"`
- **Correction** : `<iframe class="carte" src="…">` → `<iframe class="carte" title="Plan d'accès au club à Montreuil" src="…">` ; vérifier dans l'arbre d'accessibilité que le cadre est nommé (RGAA 2.1.1).

### F022 · mineure · `contact.html:39`

- **Règle** : A11Y-20 · **Référence** : WCAG 1.3.5 / RGAA 11.13
- **Problème** : Les champs de données personnelles de contact.html (contact-nom, contact-email, l.39-41) et d'inscription.html (nom, prénom, naissance, e-mail, téléphone, adresse) n'ont pas d'attribut autocomplete (WCAG 1.3.5).
- **Extrait** : `<input type="text" id="contact-nom" name="nom">`
- **Autres emplacements** : `inscription.html:33`
- **Correction** : &lt;input type="text" name="nom" …> → &lt;input type="text" name="nom" autocomplete="family-name" …> (given-name, bday, email, tel, street-address selon le champ)

### F023 · mineure · `index.html:47`

- **Règle** : LEARNED-01 · **Référence** : WCAG 4.1.3 / RGAA 7.5
- **Problème** : Trois zones mises à jour par script n'ont aucune région live : #resultat-recherche et #scores-direct (index.html:47 et 69), #message-formulaire (inscription.html:62). Les changements ne sont pas annoncés (WCAG 4.1.3).
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Autres emplacements** : `index.html:69`, `inscription.html:62`
- **Correction** : &lt;p id="resultat-recherche">&lt;/p> / &lt;p id="scores-direct" class="scores">&lt;/p> / &lt;p id="message-formulaire">&lt;/p> → ajouter role="status" (aria-live="polite") à chacun

### F024 · mineure · `index.html:60`

- **Règle** : A11Y-17 · **Référence** : WCAG 1.3.1 / RGAA 5.6
- **Problème** : Le tableau des matchs est un tableau de données dont les en-têtes sont des &lt;td>&lt;b> : colonnes non associées aux cellules pour les lecteurs d'écran, et pas de caption.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : `<tr><td><b>Date</b></td>…` → `<caption>Prochains matchs</caption><thead><tr><th scope="col">Date</th><th scope="col">Section</th><th scope="col">Adversaire</th><th scope="col">Lieu</th></tr></thead>` ; vérifier dans l'arbre d'accessibilité.

### F025 · mineure · `js/inscription.js:34`

- **Règle** : LEARNED-110 · **Référence** : RGAA 4.1 critère 8.7 ; WCAG 2.2 SC 3.1.2
- **Problème** : moment est appelé avec des noms de mois (MMMM) sans locale fixée dans ce fichier. La page inscription ne charge pas main.js, où se trouve moment.locale("fr"). Le message de confirmation affiche donc « 12 March 2010 » en anglais au milieu d'un texte français. WCAG 3.1.2 en échec.
- **Extrait** : `naissance.format("D MMMM YYYY")`
- **Correction** : `naissance.format("D MMMM YYYY")` → `naissance.locale("fr").format("D MMMM YYYY")` ou `moment.locale("fr")` en tête du fichier. Vérifier : soumettre le formulaire et lire le mois affiché en français.

<details><summary>14 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:58` (?) : Piste table-no-th retenue sous A11Y-17 (ligne 60), pas de doublon.
- `index.html:74` (?) : h3→h5 regroupé avec le constat de hiérarchie A11Y-06 (ligne 57).
- `index.html:52` (?) : Même problème que la ligne 50, regroupé en un seul constat.
- `index.html:81` (?) : Regroupé avec le constat sur les liens « En savoir plus » (ligne 76).
- `index.html:86` (?) : Regroupé avec le constat sur les liens « En savoir plus » (ligne 76).
- `inscription.html:33` (form-field-no-label) : Regroupé dans le constat A11Y-03 (même problème sur les 6 champs).
- `inscription.html:34` (form-field-no-label) : Regroupé dans A11Y-03.
- `inscription.html:35` (form-field-no-label) : Regroupé dans A11Y-03.
- `inscription.html:47` (form-field-no-label) : Regroupé dans A11Y-03.
- `inscription.html:48` (form-field-no-label) : Regroupé dans A11Y-03.
- `inscription.html:49` (form-field-no-label) : Regroupé dans A11Y-03.
- `css/style.css:15` (outline-none) : Vrai problème, signalé en constat A11Y-09 (ligne 14, le sélecteur).
- `css/style.css:143` (low-contrast-inherited-bg) : Confirmé : fond du body blanc, constat signalé.
- `css/style.css:181` (low-contrast-inherited-bg) : Confirmé : fond blanc, constat signalé.

</details>

## Sécurité

### F026 · critique · `admin.html:19`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : L'espace bénévoles n'est protégé que côté client. Le mot de passe est en clair dans js/config.js:9, l'accès est décidé par `localStorage.getItem("benevole")` (admin.js:14), et le tableau de bord n'est masqué que par `hidden`, ses liens vers export/inscriptions.csv et export/certificats.zip restant lisibles dans le source (admin.html:19-22). Tout visiteur accède aux données des adhérents et à leurs certificats médicaux.
- **Extrait** : `<section id="tableau-bord" hidden>`
- **Autres emplacements** : `js/admin.js:14`, `js/config.js:9`
- **Correction** : Supprimer `motDePasseBenevoles` de config.js et le test `localStorage.getItem("benevole") === "oui"`, retirer les liens d'export du HTML et protéger /admin et /export côté serveur (nginx `auth_basic` ou authentification API), en déplaçant les exports hors de la racine web

### F027 · critique · `js/config.js:5`

- **Règle** : SEC-01 · **Référence** : OWASP A07:2025, OWASP A04:2025, OWASP A02:2025
- **Problème** : Secret (mot de passe, clé, token) en dur dans le code.
- **Extrait** : `brevoApiKey: "xkey***",`
- **Correction** : Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre. Méthode de référence : Secrets Management CS : révoquer et régénérer la clé d'abord (elle est compromise), puis la lire depuis l'environnement ou un coffre : `const key = "sk-…"` → `const key = process.env.API_KEY`, avec un `.env.example` sans valeur. Vérifier : `gitleaks dir .` ne remonte plus rien et l'app démarre avec la variable injectée.

### F028 · critique · `js/main.js:27`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (encodage en sortie, sinks sûrs : textContent)
- **Problème** : Dans `afficherRecherche()`, le paramètre d'URL `q` (lu par `URLSearchParams(location.search)` ligne 21) est concaténé sans échappement dans `innerHTML` (lignes 27-28) : un lien `index.html?q=<img src=x onerror=...>` envoyé à un visiteur exécute du JavaScript arbitraire dans son navigateur sur le site du club (XSS réfléchie par le DOM, sans prérequis).
- **Extrait** : `document.getElementById("resultat-recherche").innerHTML =`
- **Correction** : Construire le DOM sans HTML : `el.innerHTML = trouvees.length + " résultat(s) pour <strong>" + q + "</strong>"` → `var el = document.getElementById("resultat-recherche"); var fort = document.createElement("strong"); fort.textContent = q; el.textContent = trouvees.length + " résultat(s) pour "; el.appendChild(fort);` — Vérifier : ouvrir `index.html?q=<img src=x onerror=alert(1)>` affiche la charge en texte, sans alerte.

### F029 · majeure · `contact.html:37`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : Tout transite en HTTP clair : nginx n'écoute que sur `listen 80` sans TLS, `CONFIG.apiUrl` vaut `http://api.club-tilleuls.example` et le formulaire de contact poste vers `http://…/contact`. Un attaquant sur le réseau peut lire ou modifier les pages, les scripts et les données personnelles envoyées.
- **Extrait** : `action="http://api.club-tilleuls.example/contact"`
- **Autres emplacements** : `js/config.js:3`, `nginx.conf:2`
- **Correction** : nginx : `listen 80;` → `listen 443 ssl http2;` + bloc `listen 80; return 301 https://$host$request_uri;` ; `apiUrl: "http://api.club-tilleuls.example"` → `"https://api.club-tilleuls.example"` ; `action="http://api…/contact"` → `action="https://api…/contact"`

### F030 · majeure · `js/main.js:67`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention (sinks jQuery .html() à éviter, textContent et validation du schéma d'URL)
- **Problème** : Dans `afficherCarrousel()`, les champs `a.image` et `a.titre` reçus de l'API (`CONFIG.apiUrl + "/actualites"`) sont concaténés dans du HTML passé à jQuery `.html()` (lignes 67-70) : une actualité dont le titre ou l'URL d'image contient `"><img src=x onerror=...>` exécute du script chez tous les visiteurs de l'accueil (XSS stockée, sous condition de pouvoir publier ou altérer une actualité côté API), alors que `afficherActualites()` utilise correctement `textContent`.
- **Extrait** : `$("#carrousel-contenu").html(`
- **Correction** : Remplacer la concaténation par des nœuds DOM : `$("#carrousel-contenu").html('<img src="' + a.image + '" alt="">' + "<p>" + a.titre + ...)` → `var img = document.createElement("img"); img.alt = ""; if (/^https?:\/\//.test(a.image) || a.image.indexOf("img/") === 0) img.src = a.image; var p = document.createElement("p"); p.textContent = a.titre + " — " + formaterDate(a.date); $("#carrousel-contenu").empty().append(img, p);` — Vérifier : une actualité de test avec le titre `<img src=x onerror=alert(1)>` s'affiche en texte dans le carrousel, sans alerte.

### F031 · majeure · `nginx.conf:9`

- **Règle** : LEARNED-05 · **Référence** : OWASP A02:2025 Security Misconfiguration / OWASP A01:2025 Broken Access Control
- **Problème** : `autoindex on` s'applique à tout le `root /var/www/club-tilleuls`, qui est la copie du dossier du dépôt, et aucune règle ne refuse les fichiers cachés ni les fichiers de projet : un visiteur peut lister `/js/` et `/img/` (dont `js/ancien-carrousel.js` et `js/admin.js`) et télécharger `/.git/config`, `/package.json`, `/nginx.conf` ou `/README.md`, donc reconstituer le code source et son historique si `.git/` a été copié.
- **Extrait** : `autoindex on;`
- **Correction** : `autoindex on;` → `autoindex off;` et ajouter dans le bloc `server` : `location ~ /\.(?!well-known) { deny all; }` et `location ~* ^/(package(-lock)?\.json|nginx\.conf|README\.md)$ { return 404; }` ; mieux, ne déployer que les fichiers du site, sans `.git/`. Vérifier : `curl -I http://www.club-tilleuls.example/.git/config` renvoie 403, `/package.json` renvoie 404 et `/js/` ne renvoie plus de listing (403).

### F032 · mineure · `README.md:20`

- **Règle** : LEARNED-15 · **Référence** : OWASP Cheat Sheet Secrets Management
- **Problème** : Le dépôt n'a aucun `.gitignore` alors que le README demande `npm install` puis de « copier le dossier sur le serveur ». `node_modules/`, un éventuel `.env` ou des clés `*.pem`/`*.key` peuvent donc être commités par un simple `git add .`, puis copiés dans la racine web où `autoindex on` les rend listables. C'est d'autant plus probable que la correction de F036 consiste à sortir la clé Brevo du code vers un fichier d'environnement.
- **Extrait** : `npm install`
- **Correction** : Créer un `.gitignore` contenant `node_modules/`, `.env*`, `!.env.example`, `*.pem`, `*.key` (aucun → fichier présent à la racine). Vérifier : `git status` après `npm install` ne liste pas `node_modules/` et `git check-ignore .env` renvoie `.env`.

### F033 · mineure · `galerie.html:38`

- **Règle** : LEARNED-10 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le lien externe vers Facebook s'ouvre avec `target="_blank"` sans `rel="noopener"` : sur un navigateur ancien, la page ouverte peut rediriger l'onglet du club via `window.opener` (tabnabbing), et le référent est transmis au tiers.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : `<a href="https://www.facebook.com/" target="_blank">` → `<a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">` ; vérifier : dans l'onglet ouvert, `window.opener` vaut `null` dans la console.

### F034 · mineure · `index.html:4`

- **Règle** : LEARNED-72 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : Aucune Content-Security-Policy ni aucun en-tête de durcissement (X-Content-Type-Options, frame-ancestors, Referrer-Policy) : ni nginx (location /, l.11) ni les pages index.html et inscription.html n'en posent. Rien ne limite une XSS, le clickjacking ou le MIME sniffing.
- **Extrait** : `<meta charset="utf-8">`
- **Autres emplacements** : `inscription.html:4`, `nginx.conf:11`
- **Correction** : nginx `location / { add_header Access-Control-Allow-Origin *; }` → au niveau `server` : `add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; frame-ancestors 'none'" always; add_header X-Content-Type-Options nosniff always; add_header Referrer-Policy strict-origin-when-cross-origin always;` (repris dans location /img/)

### F035 · mineure · `index.html:9`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025
- **Problème** : Les feuilles et scripts chargés depuis cdnjs (Bootstrap CSS/JS, jQuery, lodash, moment) n'ont pas d'attribut integrity, dans index.html:9-14 comme dans inscription.html:10-11.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Autres emplacements** : `index.html:11`, `index.html:12`, `index.html:13`, `index.html:14`, `inscription.html:10`, `inscription.html:11`
- **Correction** : &lt;script src="https://cdnjs.cloudflare.com/…/jquery.js">&lt;/script> → &lt;script src="https://cdnjs.cloudflare.com/…/jquery.min.js" integrity="sha384-…" crossorigin="anonymous">&lt;/script> (idem pour chaque ressource CDN), ou auto-hébergement Méthode de référence : Third Party JavaScript Management CS : héberger le script localement ou figer la version et ajouter SRI : `<script src="https://cdn…/lib@3.7.1/lib.min.js">` → `<script src="https://cdn…/lib@3.7.1/lib.min.js" integrity="sha384-…" crossorigin="anonymous">` (hash SHA-384 du fichier exact, en base64). Vérifier : chaque script externe porte `integrity` et `crossorigin`, et un hash altéré bloque le chargement.

### F036 · mineure · `index.html:19`

- **Règle** : LEARNED-112 · **Référence** : OWASP A02:2025 / OWASP Cheat Sheet Content Security Policy
- **Problème** : Les gestionnaires en ligne `onclick="basculerMenu()"` (l.19), `onclick="carrouselPrecedent()"` (l.50) et `onclick="carrouselSuivant()"` (l.52) imposent `'unsafe-inline'` dans `script-src`, ce qui empêche de déployer une CSP qui bloque réellement une XSS.
- **Extrait** : `onclick="basculerMenu()"`
- **Correction** : `<div class="burger" onclick="basculerMenu()">` → `<button type="button" class="burger" id="burger">` puis dans `js/main.js` : `document.getElementById("burger").addEventListener("click", basculerMenu)` ; même traitement pour les deux flèches du carrousel. Vérifier : `grep -n "onclick=" index.html` ne renvoie rien et le menu et le carrousel fonctionnent avec une CSP `script-src 'self' https://cdnjs.cloudflare.com` sans `'unsafe-inline'`.

### F037 · mineure · `inscription.html:30`

- **Règle** : OTHER · **Référence** : OWASP A06:2025 Insecure Design
- **Problème** : Le formulaire n'a ni `method` ni `action` : si `js/inscription.js` ne s'attache pas (jQuery bloqué sur le CDN, erreur de script), le navigateur soumet en GET sur la page et place nom, e-mail, adresse et `allergies` (donnée de santé) dans l'URL, donc dans l'historique du navigateur et les journaux d'accès nginx.
- **Extrait** : `<form id="form-inscription">`
- **Correction** : `<form id="form-inscription">` → `<form id="form-inscription" method="post" action="<URL HTTPS d'inscription de l'API du club>" enctype="multipart/form-data">`, le script continuant d'intercepter `submit`. Vérifier : JavaScript désactivé, l'envoi ne fait apparaître aucun paramètre dans la barre d'adresse ni dans le journal d'accès.

### F038 · mineure · `nginx.conf:8`

- **Règle** : OTHER · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : `server_tokens on` publie la version exacte de nginx dans l'en-tête `Server` et sur les pages d'erreur et de listing, ce qui permet à un attaquant de cibler directement les vulnérabilités connues de cette version.
- **Extrait** : `server_tokens on;`
- **Correction** : `server_tokens on;` → `server_tokens off;`. Vérifier : `curl -I http://www.club-tilleuls.example/` renvoie `Server: nginx` sans numéro de version.

### F039 · mineure · `nginx.conf:12`

- **Règle** : LEARNED-54 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : `Access-Control-Allow-Origin *` est posé sur `location /`, donc sur tout le site : n'importe quelle origine peut lire par `fetch` `js/config.js`, `admin.html` et les listings produits par `autoindex`, alors qu'un site vitrine statique n'a aucun besoin de CORS (pas de credentials, d'où la sévérité mineure).
- **Extrait** : `add_header Access-Control-Allow-Origin *;`
- **Correction** : Supprimer la ligne `add_header Access-Control-Allow-Origin *;` du bloc `location /` (ou la limiter à une origine exacte si un besoin réel existe). Vérifier : `curl -I -H "Origin: https://evil.test" http://www.club-tilleuls.example/js/config.js` ne renvoie plus d'en-tête `Access-Control-Allow-Origin`.

### F040 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`. Méthode de référence : Vulnerable Dependency Management CS : commiter le lockfile (`package-lock.json`), installer en CI avec `npm ci`, remplacer `*` ou `latest` par une version bornée (`^4.21.2`) ; Python : versions `==` générées par `pip-compile`. Vérifier : `npm ci` réussit sur un clone propre et reproduit le même arbre.

### F041 · mineure · `package.json:6`

- **Règle** : LEARNED-68 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le script `start` sert la racine du dépôt (`.`) avec `http-server`, qui écoute par défaut sur 0.0.0.0, liste les répertoires et sert les fichiers cachés : toute machine du réseau local peut télécharger `/.git/`, `package.json`, `nginx.conf` et `README.md`, donc reconstituer le code et son historique.
- **Extrait** : `"start": "http-server -p 8080 ."`
- **Correction** : Déplacer les fichiers publics dans un dossier dédié et limiter l'écoute à la boucle locale : `"start": "http-server -p 8080 ."` → `"start": "http-server public -a 127.0.0.1 -p 8080 -d false --no-dotfiles"` (après avoir déplacé les `*.html`, `css/`, `js/` et `img/` dans `public/`). Vérifier : `curl -i http://localhost:8080/.git/config` et `curl -i http://localhost:8080/package.json` renvoient 404, et le site ne répond pas depuis une autre machine du réseau.

### F042 · mineure · `package.json:11`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : Des versions anciennes avec des avis connus sont déclarées dans package.json:11 et chargées par index.html:11-14 et inscription.html:10 : jQuery 3.4.1, Bootstrap 3.3.7, lodash 4.17.15 et moment 2.29.1, ce dernier étant exposé au ReDoS via `moment(a.date)` dans main.js:56. Aucun composant vulnérable n'est atteint par une entrée attaquante : _.template, tooltip et moment.locale côté Node ne sont pas utilisés, et le ReDoS reste limité à l'onglet.
- **Extrait** : `"lodash": "4.17.15",`
- **Autres emplacements** : `index.html:11`, `inscription.html:10`, `js/main.js:56`
- **Correction** : "jquery": "3.4.1", "bootstrap": "3.3.7", "lodash": "4.17.15", "moment": "2.29.1" → "jquery": "^3.7.1", "bootstrap": "^3.4.1" (ou 5.x), "lodash": "^4.17.21", "moment": "^2.30.1", URLs CDN alignées ; `moment(a.date)` → `moment(a.date, moment.ISO_8601, true)` Méthode de référence : Vulnerable Dependency Management CS : monter à la version corrigée indiquée par l'avis (`npm audit fix` ou `npm install pkg@x.y.z`), remplacer une dépendance abandonnée par une alternative maintenue, retirer celles inutilisées, activer Dependabot ou Renovate. Vérifier : `npm audit --omit=dev --audit-level=high` sort en code 0, ou `pip-audit` sans avis.

<details><summary>3 pistes du pré-scan regex écartées après lecture du code</summary>

- `index.html:9` (stylesheet-cdn-no-sri) : Piste confirmée et non écartée : feuille de style CDN sans `integrity`, reprise en constat SEC-18 (mineure).
- `inscription.html:8` (stylesheet-cdn-no-sri) : SEC-18 vise les scripts tiers : une feuille CSS n'exécute pas de code, et l'absence de SRI sur les ressources cdnjs de cette page est déjà signalée par le scanner aux lignes 10 et 11 (même cause racine). Ajouter `integrity` et `crossorigin` sur ce lien dans le même correctif reste souhaitable.
- `js/ancien-carrousel.js:18` (SEC-06) : `conteneur.innerHTML = ""` affecte une chaîne vide littérale pour vider le conteneur : aucune donnée externe n'atteint le sink, et les images sont insérées via `appendChild` d'objets `Image` (pas de HTML interprété). Pas de XSS.

</details>

## Green IT

### F043 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : Les quatre photos de la galerie (img/galerie-1 à 4.png, de 2,2 à 2,9 Mo) sont en PNG sans perte, format inadapté à des photographies, et sont affichées telles quelles.
- **Autres emplacements** : `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html:28`
- **Correction** : img/galerie-N.png (2-3 Mo) → img/galerie-N.webp (ou AVIF) redimensionnée à la taille d'affichage (< 200 Ko), &lt;img src="img/galerie-N.webp" …> Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F044 · majeure · `index.html:9`

- **Règle** : LEARNED-74 · **Référence** : RGESN 6.5 / CNUMR BP 4018
- **Problème** : La feuille Bootstrap 3.3.7 complète et non minifiée est chargée en bloquant le rendu sur index.html:9 et inscription.html:8, alors que quasiment aucune de ses classes n'est utilisée.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Autres emplacements** : `inscription.html:8`
- **Correction** : &lt;link rel="stylesheet" href="https://cdnjs.cloudflare.com/…/bootstrap.css"> → supprimer la balise et ajouter dans css/style.css les quelques règles utiles (.container)

### F045 · majeure · `index.html:12`

- **Règle** : LEARNED-97 · **Référence** : RGESN 6.5 / CNUMR BP 040
- **Problème** : bootstrap.js (et la dépendance jQuery de la ligne 11) est chargé en bloquant le rendu alors qu'index.html ne contient aucun attribut `data-toggle`/`data-*` ni appel à un plugin (modal, collapse, carousel) ; le menu burger passe par `basculerMenu()`.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js"></script>`
- **Correction** : `<script …jquery.js></script><script …bootstrap.js></script>` → supprimer ces deux lignes (après avoir vérifié par recherche de `$`/`jQuery` que js/main.js et js/ancien-carrousel.js ne les utilisent pas, sinon passer à l'API native) ; vérifier : 2 requêtes JS tierces en moins, aucune erreur console.

### F046 · majeure · `index.html:13`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : lodash complet, moment-with-locales et jQuery sont envoyés en scripts bloquants sur l'accueil (index.html:11-14) pour quelques usages triviaux dans main.js : moment().format, _.filter, _.flatten, _.sortBy et un seul $().html.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.15/lodash.js"></script>`
- **Autres emplacements** : `js/main.js:3`
- **Correction** : `moment.locale("fr"); moment(a.date).format(…)` / `_.sortBy(actualites, "date")` / `$("#carrousel-contenu").html(…)` → `new Intl.DateTimeFormat("fr", {dateStyle:"full"}).format(new Date(a.date))` / `actualites.slice().sort((x,y)=>x.date.localeCompare(y.date))` / DOM natif, puis retirer les &lt;script> lodash, moment et jQuery

### F047 · majeure · `inscription.html:10`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : jQuery 3.4.1 non minifié est chargé de façon bloquante dans le `<head>` (sans `defer`) depuis un CDN tiers ; le balisage n'en a pas besoin et le formulaire d'inscription se traite avec des API natives (`js/inscription.js` à vérifier pour d'éventuels appels `$`).
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Correction** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>` → supprimer la ligne et remplacer les `$('#x').on('click', f)` éventuels de js/inscription.js par `document.querySelector('#x').addEventListener('click', f)` ; vérifier le poids JS transféré dans l'onglet Réseau.

### F048 · majeure · `inscription.html:11`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.5 / CNUMR BP 040
- **Problème** : moment-with-locales (toutes les locales, non minifié, bloquant) est chargé sur inscription.html:11 pour un seul parsing/formatage de la date de naissance dans inscription.js:31.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>`
- **Autres emplacements** : `js/inscription.js:31`
- **Correction** : `var naissance = moment(donnees.get("naissance"), "DD/MM/YYYY")` → `var [j,m,a] = donnees.get("naissance").split("/"); var naissance = new Date(a, m-1, j);` formaté avec `Intl.DateTimeFormat("fr", {dateStyle:"long"})`, et suppression du &lt;script> moment

### F049 · majeure · `js/config.js:7`

- **Règle** : GREEN-12 · **Référence** : RGESN 6.1 / CNUMR BP 4022
- **Problème** : Les scores sont interrogés toutes les 2 s (`rafraichissementScores: 2000`, config.js:7, setInterval dans main.js:105), soit environ 30 requêtes par minute et par onglet, y compris quand l'onglet est masqué.
- **Extrait** : `rafraichissementScores: 2000,`
- **Autres emplacements** : `js/main.js:105`
- **Correction** : `rafraichissementScores: 2000` → `30000`, et `setInterval(rafraichirScores, …)` → intervalle démarré/arrêté sur `document.addEventListener("visibilitychange", …)` selon `document.hidden`

### F050 · majeure · `js/main.js:34`

- **Règle** : GREEN-11 · **Référence** : RGESN 6.1 / CNUMR BP 4022
- **Problème** : chargerActualites() appelle la même URL /actualites une fois par catégorie (CONFIG.categories.map), puis filtre côté client : N requêtes identiques et N téléchargements de la liste complète à chaque chargement de l'accueil.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Un seul appel : `CONFIG.categories.map(c => fetch(API+'/actualites'))` → `fetch(CONFIG.apiUrl + "/actualites").then(r => r.json()).then(t => t.filter(a => CONFIG.categories.includes(a.categorie)))` (ou `/actualites?categories=...&limit=20` côté serveur). Vérifier dans l'onglet Réseau : 1 requête /actualites au lieu de N.

### F051 · mineure · `css/style.css:20`

- **Règle** : GREEN-08 · **Référence** : RGESN 4.8
- **Problème** : La feuille déclare quatre familles de polices distinctes (Open Sans pour `body`, Montserrat pour les titres h1-h3, Bebas Neue pour `h5`, Pacifico pour `.hero-texte`), soit autant de fichiers de police à télécharger avant l'affichage du texte.
- **Extrait** : `font-family: "Open Sans", sans-serif;`
- **Correction** : Garder une seule famille système : `font-family: "Open Sans", sans-serif;` + `font-family: "Montserrat", sans-serif;` + `"Bebas Neue"` + `"Pacifico", cursive` → `font-family: system-ui, sans-serif;` sur `body` (et retirer les 3 autres déclarations dont `h1, h2, h3`, `h5` et `.hero-texte`), puis supprimer le lien Google Fonts des pages HTML. Si une police de marque est indispensable, une seule en WOFF2 latin auto-hébergée : `@font-face { font-family: Montserrat; src: url(/f/montserrat-latin.woff2) format('woff2'); font-display: swap; }`. Vérifier dans l'onglet Réseau, filtre Police : 0 ou 1 fichier chargé.

### F052 · mineure · `galerie.html:7`

- **Règle** : OTHER · **Référence** : OWASP A08:2025 Software or Data Integrity Failures
- **Problème** : Les polices sont chargées depuis Google Fonts, avec preconnect, sur index.html:7-8, inscription.html:7, contact.html:7 et galerie.html:7. Cela fait des requêtes tierces à chaque page, et l'IP des visiteurs est transmise à Google sans consentement.
- **Extrait** : `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap">`
- **Autres emplacements** : `index.html:8`, `inscription.html:7`, `contact.html:7`, `index.html:7`
- **Correction** : &lt;link rel="preconnect" href="https://fonts.googleapis.com">&lt;link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat…"> → polices WOFF2 auto-hébergées déclarées en @font-face (font-display: swap) dans css/style.css, ou pile système

### F053 · mineure · `galerie.html:28`

- **Règle** : GREEN-03 · **Référence** : RGESN 6.4
- **Problème** : Les quatre images de la galerie (galerie-1 à galerie-4.png, plusieurs Mo chacune) n'ont ni `width`/`height` ni `loading="lazy"` alors qu'elles sont sous le titre et hors écran en grande partie : elles sont toutes téléchargées au chargement et provoquent des décalages de mise en page.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Correction** : `<img src="img/galerie-1.png">` → `<img src="img/galerie-1.webp" width="800" height="600" loading="lazy" decoding="async" alt="…">` (idem pour les images 2 à 4, la 1re peut rester sans lazy si visible d'emblée) ; vérifier dans l'onglet Réseau que seules les images visibles sont requises au chargement.

### F054 · mineure · `img/logo.png`

- **Règle** : GREEN-01 · **Référence** : RGESN 5.2, RGESN 6.4, CNUMR BP 080, CNUMR BP 034
- **Problème** : Image de 0.9 Mo en PNG.
- **Correction** : Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko). Méthode de référence : Redimensionner à la taille d'affichage réelle (x2 max pour Retina), recompresser (qualité ~75), servir `<picture><source srcset="hero.avif" type="image/avif"><img src="hero.webp" width="1200" height="600" alt="…"></picture>`. WebP ~30 % plus léger que JPEG, AVIF jusqu'à 50 %. Mesurer : poids transféré (onglet Réseau), EcoIndex.

### F055 · mineure · `index.html:42`

- **Règle** : LEARNED-56 · **Référence** : CNUMR BP 009
- **Problème** : Le formulaire de recherche n'a ni action ni gestionnaire submit (aucun addEventListener sur #recherche dans main.js) : chaque recherche recharge toute la page d'accueil (vidéo 4K, Bootstrap, jQuery, lodash, moment, polices, 5 appels /actualites) pour que afficherRecherche() filtre en JS des actualités déjà présentes en mémoire, à partir de location.search.
- **Extrait** : `<form id="recherche" class="recherche" role="search">`
- **Correction** : `<form id="recherche">` sans handler → `document.getElementById('recherche').addEventListener('submit', e => { e.preventDefault(); history.replaceState(null, '', '?q=' + encodeURIComponent(champ.value)); afficherRecherche(); })`. Vérifier : onglet Réseau, une recherche ne doit déclencher aucune requête.

### F056 · mineure · `index.html:97`

- **Règle** : LEARNED-07 · **Référence** : CNUMR BP 4018
- **Problème** : ancien-carrousel.js (carrousel de la saison 2022) est inclus sur l'accueil mais CarrouselEquipes n'est appelé nulle part (grep : seule sa définition existe). C'est une requête et du JS à analyser pour rien à chaque visite.
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Supprimer la ligne `<script src="js/ancien-carrousel.js"></script>` et le fichier `js/ancien-carrousel.js`. Vérifier : `grep -r CarrouselEquipes` ne renvoie plus rien et l'accueil fait une requête JS de moins.

### F057 · mineure · `js/inscription.js:23`

- **Règle** : GREEN-22 · **Référence** : CNUMR BP 103
- **Problème** : Le `console.log` de debug affiche en production tout le payload du formulaire d'inscription (`donnees`), ce qui est du log verbeux inutile et expose des données personnelles.
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : `console.log("Inscription :", Object.fromEntries(donnees));` → supprimer la ligne (et activer la règle ESLint `no-console`) ; vérifier que la console reste vide lors d'une soumission.

### F058 · mineure · `js/main.js:51`

- **Règle** : LEARNED-113 · **Référence** : RGESN 4.2
- **Problème** : Toutes les actualités renvoyées par /actualites (aucun paramètre limit/page) sont triées côté client puis toutes insérées dans le DOM de l'accueil. Le poids de la réponse et le DOM grossissent avec l'historique du club, en plus d'être téléchargés 5 fois (F083).
- **Extrait** : `_.sortBy(actualites, "date").reverse().forEach(function (a) {`
- **Correction** : `fetch(CONFIG.apiUrl + "/actualites")` → `fetch(CONFIG.apiUrl + "/actualites?limit=10&tri=-date")` (tri et limite côté API), puis supprimer `_.sortBy(...).reverse()`. Vérifier : taille de la réponse JSON (onglet Réseau) constante.

### F059 · mineure · `js/main.js:96`

- **Règle** : GREEN-26 · **Référence** : CNUMR BP 004
- **Problème** : L'écouteur scroll non passif parcourt .section-carte et lit getBoundingClientRect à chaque événement, provoquant des recalculs de mise en page coûteux pendant le défilement.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : `window.addEventListener('scroll', f)` → un `IntersectionObserver` sur chaque `.section-carte` qui règle `opacity` selon `isIntersecting` (ou à défaut `{passive:true}` + `requestAnimationFrame`). Vérifier dans l'onglet Performance : plus de tâches longues au scroll.

### F060 · mineure · `nginx.conf:17`

- **Règle** : GREEN-16 · **Référence** : RGESN 6.3 / CNUMR BP 101
- **Problème** : Le bloc `location /img/` impose `Cache-Control: no-store` : les images, déjà les ressources les plus lourdes du site, sont retéléchargées en entier à chaque page vue et à chaque visite, sans cache navigateur ni revalidation ETag.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : `add_header Cache-Control "no-store";` → `add_header Cache-Control "public, max-age=31536000, immutable";` (ou `max-age=86400` si les noms de fichiers ne sont pas hachés) ; vérifier avec `curl -sI http://www.club-tilleuls.example/img/logo.png` puis un rechargement qui doit venir du cache (onglet Réseau).

### F061 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16 · **Référence** : RGESN 6.2 / CNUMR BP 078
- **Problème** : La compression est explicitement désactivée (`gzip off`) : HTML, CSS et JS sont transférés non compressés à chaque visite, ce qui augmente le poids des pages et la consommation réseau.
- **Extrait** : `gzip off;`
- **Correction** : `gzip off;` → `gzip on; gzip_types text/css application/javascript application/json image/svg+xml;` (+ `brotli on;` si ngx_brotli) ; vérifier avec `curl -sI -H 'Accept-Encoding: br, gzip' http://www.club-tilleuls.example/css/style.css` (présence de `Content-Encoding`).

### F062 · mineure · `package.json:9`

- **Règle** : GREEN-06 · **Référence** : CNUMR BP 4018
- **Problème** : Les quatre bibliothèques lourdes (bootstrap, jquery, lodash, moment) sont déclarées en `dependencies`, alors que le seul script est `http-server` et qu'aucun bundler n'existe pour les importer depuis node_modules : elles sont soit inutilisées, soit chargées par CDN, et alourdissent `npm install` pour rien.
- **Extrait** : `"bootstrap": "3.3.7",`
- **Correction** : Lancer `npx depcheck` ; pour chaque paquet sans import réel : `npm uninstall bootstrap jquery lodash moment` (avant : 4 dépendances → après : `"dependencies": {}`), remplacer par `querySelector`/`fetch`/`Intl.DateTimeFormat('fr-FR')` si besoin, puis vérifier avec `npm ls --prod` et la taille de `node_modules`.

<details><summary>8 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:12` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger. Son poids est déjà couvert par le scanner.
- `galerie.html:12` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger.
- `galerie.html:7` (GREEN-08) : Déjà signalé par le scanner déterministe (Google Fonts).
- `index.html:18` (GREEN-03) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger ; son poids est déjà couvert par le scanner.
- `index.html:11` (GREEN-09) : Les 4 scripts externes sont des bibliothèques sur cdnjs (pas d'analytics ni de tracker) ; le problème réel est leur inutilité, signalé via LEARNED-97 et GREEN-05.
- `package.json:10` (GREEN-05) : Même problème que l.9 (dépendances déclarées sans import visible) ; usage réel non vérifiable dans ce seul fichier, regroupé en un constat.
- `package.json:11` (GREEN-05) : Doublon du constat l.9 ; aucun appel à `_` visible dans ce fichier.
- `package.json:12` (GREEN-05) : Doublon du constat l.9 ; usage de `moment` non vérifiable ici.

</details>

## Méthode

- Inventaire : 21 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 36 pistes soumises aux appels LLM, qui les confirment ou les écartent (25 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 19 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 1 constats écartés car exclus par le barème.
- Coût LLM : 10.74 $, durée : 340 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 7 faux positifs retirés, 0 constats changés d'axe, 12 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>7 constats retirés par la relecture</summary>

- `index.html:57` (A11Y-06) Hiérarchie incohérente : h3 directement sous le h1 et h5 pour les cartes sections sous un h3, le niveau ne reflète pas la structure. — **raison** : Dans index.html, le h1 « Actualités du club » est suivi de h3, puis de h5 pour les cartes. Ce sont de simples sauts de niveau : chaque sous-section a un niveau inférieur à sa section. Selon A11Y-06 et le glossaire RGAA « Titre », un saut de niveau n'invalide pas le critère 9.1. Aucune hiérarchie incohérente.
- `index.html:76` (A11Y-11) Trois liens « En savoir plus » identiques mènent au même href mais le contexte ne distingue pas la section pour la liste des liens (le titre h5 voisin donne un contexte partiel). — **raison** : Chaque lien « En savoir plus » (index.html:76, 81, 86) est dans une div .section-carte avec son titre h5 (Basket, Handball, Volley-ball) et un paragraphe. Ce contexte de titre associé suffit pour WCAG 2.4.4 (test RGAA 6.1.1). Le constat le reconnaît lui-même (« le titre h5 voisin donne un contexte »).
- `contact.html:33` (SEC-01) Clé Google API en dur dans le code. — **raison** : Doublon de `js/config.js:4` : c'est la même clé `AIza…` que `js/config.js:4`. Elle est placée dans l'URL d'un iframe Google Maps Embed (`maps/embed/v1/place?key=`), donc publique par conception (LEARNED-48/69). À fusionner avec `js/config.js:4` et classer en mineure avec restriction par référent, pas en critique SEC-01.
- `js/config.js:4` (SEC-01) Clé Google API en dur dans le code. — **raison** : Constat réel mais sévérité fausse : `googleMapsKey` est une clé navigateur Maps Embed, utilisée telle quelle dans `contact.html:33`. LEARNED-48/69 imposent mineure (restreindre par référent HTTP et par API), jamais critique. Le seul secret critique du fichier est la clé Brevo `xkey***…` (`js/config.js:5`).
- `inscription.html:11` (SEC-16) moment 2.29.1 est vulnérable au ReDoS du parsing RFC 2822 (CVE-2022-31129, corrigé en 2.29.4) : si `js/inscription.js` passe le champ `naissance` à `moment(valeur)` sans format strict, une chaîne très longue fige l'onglet ; l'appel n'est pas visible dans ce fichier et l'impact reste dans le navigateur de la personne qui saisit, d'où la sévérité mineure. — **raison** : Hypothèse démentie par le code : `js/inscription.js:31` appelle `moment(donnees.get("naissance"), "DD/MM/YYYY")` avec un format explicite, donc le parseur RFC 2822 vulnérable (CVE-2022-31129) n'est pas atteint. De plus la valeur est saisie par l'utilisateur lui-même dans son propre onglet. Le seul appel sans format est `moment(a.date)` dans `main.js:56`, déjà couvert par `js/main.js:56`.
- `js/ancien-carrousel.js:27` (GREEN-23) Le carrousel `CarrouselEquipes.demarrer` lance un `setInterval` sans fin qui remplace l'image toutes les 4 s, sans pause quand l'onglet est masqué ni quand le carrousel sort de l'écran, et `precharger` télécharge d'emblée toutes les slides : CPU et réseau consommés en permanence pour un contenu décoratif. — **raison** : CarrouselEquipes.demarrer n'est jamais appelé (main.js ne l'utilise pas, et aucun autre script non plus). Le setInterval et le préchargement ne s'exécutent donc jamais. Le vrai problème est le fichier mort chargé par index.html:97 (LEARNED-55).
- `contact.html:32` (GREEN-24) L'iframe Google Maps est chargée dès l'ouverture de la page Contact, sans attribut loading="lazy" : elle télécharge le SDK et les tuiles de carte même si l'utilisateur ne descend pas jusqu'à elle (elle est sous les coordonnées, hors écran ou presque). — **raison** : La carte n'est chargée que sur contact.html, la page qui s'en sert : ce n'est pas un widget du layout commun (GREEN-24). L'iframe de 400 px suit directement le h1 et trois courts paragraphes, donc elle est en grande partie au-dessus de la ligne de flottaison. Au plus, ajouter loading="lazy" serait une remarque mineure, pas un constat majeur.

</details>

<details><summary>1 constats écartés par la consolidation (exclus par le barème)</summary>

- `admin.html:15` (LEARNED-115) Le champ mot de passe du formulaire #form-connexion n'a pas d'attribut autocomplete : le navigateur et les aides à la saisie ne peuvent pas identifier ni pré-remplir cette donnée, ce qui pénalise les personnes avec troubles moteurs ou cognitifs. — **raison** : Le mot de passe ne fait pas partie de la liste des finalités de saisie du critère WCAG 1.3.5 : l'absence d'autocomplete sur ce champ est une bonne pratique sans critère A/AA en échec.

</details>
