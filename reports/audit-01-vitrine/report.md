# Rapport d'audit : `audit-01-vitrine`

> **Note globale : E** (24/100) · accessibilité · sécurité · green IT

Généré automatiquement par le workflow d'agents de ce dépôt (`agent/`). Chaque emplacement cité a été vérifié dans le code (extrait présent à la ligne indiquée).

## Synthèse

| Axe | Score | Critique | Majeure | Mineure | Total |
|---|---|---|---|---|---|
| Accessibilité | 6/100 | 2 | 11 | 9 | 22 |
| Sécurité | 26/100 | 3 | 4 | 9 | 16 |
| Green IT | 41/100 | 0 | 9 | 14 | 23 |
| **Total** | **24/100** | 5 | 24 | 32 | **61** |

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
| 1 | F001 | Accessibilité | critique | `css/style.css:15` | Le sélecteur global `*:focus { outline: none; }` supprime l'indicateur de focus de tous les liens, boutons et champs, sans aucun style `:focus`/`:focus-visible` de remplacement dans la feuille. |
| 2 | F002 | Accessibilité | critique | `index.html:19` | Le burger (index.html:19) et les flèches du carrousel (index.html:50-52) sont des <div> avec onclick, sans role, tabindex, gestion clavier ni nom accessible : le menu et le carrousel sont inutilisables au clavier. |
| 3 | F023 | Sécurité | critique | `admin.html:19` | L'espace bénévoles n'est protégé que côté navigateur : le mot de passe est en clair dans js/config.js:9, comparé dans js/admin.js:6 avec un drapeau localStorage contournable, et le tableau de bord (admin.html:19) avec les liens d'export inscriptions.csv et certificats.zip est envoyé à tous, simplement masqué par hidden. |
| 4 | F024 | Sécurité | critique | `js/config.js:4` | Des clés d'API sont commitées dans js/config.js, fichier servi à tout visiteur : clé Google Maps (l.4) et clé Brevo (l.5), cette dernière permettant d'envoyer des e-mails au nom du club. |
| 5 | F025 | Sécurité | critique | `js/main.js:27` | Dans afficherRecherche(), le paramètre d'URL `q` (location.search) est concaténé tel quel dans innerHTML (l.27-28), donc un lien du type index.html?q=<img src=x onerror=…> exécute du script chez le visiteur (XSS DOM réfléchie). |
| 6 | F003 | Accessibilité | majeure | `css/style.css:90` | Le bloc `.hero-texte`, en texte blanc positionné en absolu par-dessus la `<video>` de `.hero`, n'a ni fond semi-opaque ni voile : le contraste dépend de l'image de la vidéo et n'est pas garanti. |
| 7 | F004 | Accessibilité | majeure | `css/style.css:101` | Plusieurs couleurs de texte de css/style.css n'atteignent pas 4,5:1 : .btn-secondaire #fff sur #f5a623 (l.101, 2,03:1), .scores #aaa sur blanc (l.143), liens « En savoir plus » Bootstrap #337ab7 sur #f4f4f4 des .section-carte (l.156, ~4,1:1), placeholder #ccc (l.181) et .mentions #555/#666 sur #333 (l.239). |
| 8 | F005 | Accessibilité | majeure | `galerie.html:13` | galerie.html, contact.html et inscription.html incluent la même nav #menu et la même feuille CSS. Sous 700px, la règle `#menu { display: none; }` la masque, mais ces pages n'ont aucun contrôle de bascule (pas de .burger, pas de basculerMenu). Sur mobile ou avec un zoom fort, la navigation entre pages disparaît complètement, quel que soit le mode de saisie. F004 se contente de demander une vérification et ne cite que index.html (WCAG 1.4.10 Redistribution, 2.4.5 Accès multiples). |
| 9 | F006 | Accessibilité | majeure | `galerie.html:28` | Les images porteuses de sens n'ont pas d'attribut alt : les quatre photos de galerie.html (l.28-31) et le logo d'index.html (l.18), ce qui laisse en plus le lien d'accueil sans nom accessible. |
| 10 | F007 | Accessibilité | majeure | `index.html:2` | La langue du document est mal déclarée : <html> sans lang dans index.html (l.2) et lang="en" sur la page entièrement en français inscription.html (l.2). |

_19 autres constats critiques ou majeurs dans le détail ci-dessous._

## Accessibilité

### F001 · critique · `css/style.css:15`

- **Règle** : A11Y-09 · **Référence** : WCAG 2.4.7 / RGAA 10.7
- **Problème** : Le sélecteur global `*:focus { outline: none; }` supprime l'indicateur de focus de tous les liens, boutons et champs, sans aucun style `:focus`/`:focus-visible` de remplacement dans la feuille.
- **Extrait** : `outline: none;`
- **Correction** : Supprimer cette règle, ou la remplacer par `*:focus-visible { outline: 3px solid var(--vert); outline-offset: 2px; }` avec un contraste d'au moins 3:1.

### F002 · critique · `index.html:19`

- **Règle** : A11Y-07 · **Référence** : RGAA 7.1, WCAG 2.1.1
- **Problème** : Le burger (index.html:19) et les flèches du carrousel (index.html:50-52) sont des <div> avec onclick, sans role, tabindex, gestion clavier ni nom accessible : le menu et le carrousel sont inutilisables au clavier.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Autres emplacements** : `index.html:50`
- **Correction** : Remplacer ces <div> par des <button type="button"> natifs avec un nom accessible (aria-label="Menu", "Actualité précédente", "Actualité suivante") et brancher les gestionnaires en JS (addEventListener) plutôt qu'en onclick.

### F003 · majeure · `css/style.css:90`

- **Règle** : LEARNED-93 · **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Problème** : Le bloc `.hero-texte`, en texte blanc positionné en absolu par-dessus la `<video>` de `.hero`, n'a ni fond semi-opaque ni voile : le contraste dépend de l'image de la vidéo et n'est pas garanti.
- **Extrait** : `position: absolute;`
- **Correction** : Ajouter à `.hero-texte` un fond semi-opaque (par exemple `background: rgba(0,0,0,0.6); padding: 0.5rem 1rem;`) ou un dégradé sombre sur `.hero`.

### F004 · majeure · `css/style.css:101`

- **Règle** : A11Y-12 · **Référence** : RGAA 3.2, WCAG 1.4.3
- **Problème** : Plusieurs couleurs de texte de css/style.css n'atteignent pas 4,5:1 : .btn-secondaire #fff sur #f5a623 (l.101, 2,03:1), .scores #aaa sur blanc (l.143), liens « En savoir plus » Bootstrap #337ab7 sur #f4f4f4 des .section-carte (l.156, ~4,1:1), placeholder #ccc (l.181) et .mentions #555/#666 sur #333 (l.239).
- **Extrait** : `color: #fff;`
- **Autres emplacements** : `css/style.css:143`, `css/style.css:156`, `css/style.css:181`, `css/style.css:239`
- **Correction** : Revoir la palette : texte foncé (#1a1a1a) sur le bouton orange ou orange assombri, .scores en #595959 minimum, couleur de lien explicite ≥ 4,5:1 sur #f4f4f4 (ex. #23527c), placeholder en #767676, mentions et leurs liens en #ccc ou plus clair sur #333.

### F005 · majeure · `galerie.html:13`

- **Règle** : LEARNED-52 · **Référence** : WCAG 2.2 — 1.4.10 Reflow (AA) ; RGAA 4.1 critère 10.11
- **Problème** : galerie.html, contact.html et inscription.html incluent la même nav #menu et la même feuille CSS. Sous 700px, la règle `#menu { display: none; }` la masque, mais ces pages n'ont aucun contrôle de bascule (pas de .burger, pas de basculerMenu). Sur mobile ou avec un zoom fort, la navigation entre pages disparaît complètement, quel que soit le mode de saisie. F004 se contente de demander une vérification et ne cite que index.html (WCAG 1.4.10 Redistribution, 2.4.5 Accès multiples).
- **Extrait** : `<nav id="menu">`
- **Correction** : Ajouter sur chaque page un <button type="button" aria-expanded="false" aria-controls="menu">Menu</button> relié à un script de bascule, ou ne plus masquer la nav en mobile et la passer en colonne.

### F006 · majeure · `galerie.html:28`

- **Règle** : A11Y-01 · **Référence** : RGAA 1.1, WCAG 1.1.1
- **Problème** : Les images porteuses de sens n'ont pas d'attribut alt : les quatre photos de galerie.html (l.28-31) et le logo d'index.html (l.18), ce qui laisse en plus le lien d'accueil sans nom accessible.
- **Extrait** : `<img src="img/galerie-1.png">`
- **Autres emplacements** : `galerie.html:29`, `galerie.html:30`, `galerie.html:31`, `index.html:18`
- **Correction** : Ajouter un alt descriptif à chaque photo de la galerie et alt="Club Omnisport des Tilleuls, accueil" au logo d'index.html (comme dans inscription.html).

### F007 · majeure · `index.html:2`

- **Règle** : A11Y-04 · **Référence** : RGAA 8.3, WCAG 3.1.1
- **Problème** : La langue du document est mal déclarée : <html> sans lang dans index.html (l.2) et lang="en" sur la page entièrement en français inscription.html (l.2).
- **Extrait** : `<html>`
- **Autres emplacements** : `inscription.html:2`
- **Correction** : Déclarer <html lang="fr"> sur toutes les pages.

### F008 · majeure · `index.html:5`

- **Règle** : A11Y-16 · **Référence** : WCAG 1.4.4
- **Problème** : Le zoom est bloqué par la balise viewport.
- **Extrait** : `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`
- **Correction** : Retirer `user-scalable=no` / `maximum-scale=1`.

### F009 · majeure · `index.html:31`

- **Règle** : A11Y-15 · **Référence** : RGAA 4.1, 4.10
- **Problème** : La vidéo du hero démarre automatiquement en boucle, sans contrôle de pause ni sous-titres/<track>.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Retirer autoplay ou ajouter un bouton pause/lecture accessible et un <track kind="captions"> (ou un attribut controls).

### F010 · majeure · `index.html:69`

- **Règle** : LEARNED-108
- **Problème** : La zone des scores en direct est réécrite périodiquement par le script (README : scores via l'API) sans contrôle pause/arrêt ni annonce (WCAG 2.2.2).
- **Extrait** : `<p id="scores-direct" class="scores"></p>`
- **Correction** : Ajouter un <button> pour mettre en pause la mise à jour de #scores-direct et un role="status" sur l'élément.

### F011 · majeure · `inscription.html:28`

- **Règle** : A11Y-13 · **Référence** : WCAG 2.2 1.4.1 / 3.3.2 ; RGAA 4.1 3.1
- **Problème** : Le caractère obligatoire des champs n'est indiqué que par la couleur rouge (class="obligatoire"), sans astérisque, texte ni attribut required/aria-required, donc inaccessible aux daltoniens et aux lecteurs d'écran.
- **Extrait** : `<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p>`
- **Correction** : Ajouter l'attribut required sur les champs concernés, un astérisque ou la mention « (obligatoire) » dans leur <label>, et reformuler la phrase d'introduction en conséquence.

### F012 · majeure · `inscription.html:33`

- **Règle** : A11Y-02 · **Référence** : WCAG 2.2 3.3.2 / 1.3.1 / 4.1.2 ; RGAA 4.1 11.1
- **Problème** : Les six champs nom, prénom, naissance (l.33-35), e-mail, téléphone et adresse (l.47-49) n'ont ni <label for>, ni aria-label, ni id : le placeholder est leur seul libellé et disparaît à la saisie.
- **Extrait** : `<input type="text" name="nom" placeholder="Nom" class="obligatoire">`
- **Correction** : Ajouter un id à chaque input et un <label for="..."> visible (Nom, Prénom, Date de naissance, E-mail, Téléphone, Adresse postale) en conservant le placeholder seulement comme exemple de format.

### F013 · majeure · `js/inscription.js:19`

- **Règle** : LEARNED-71 · **Référence** : WCAG 2.2 – 3.3.1 Identification des erreurs ; RGAA 11.10
- **Problème** : En cas de champ obligatoire vide, la branche d'erreur applique seulement une bordure #d0021b, identique à celle que la classe .obligatoire impose déjà au chargement (css/style.css:189), puis fait return. Rien ne change visuellement, aucun texte d'erreur n'est écrit, aria-invalid n'est pas posé et le focus ne bouge pas : l'utilisateur ne sait pas pourquoi l'envoi échoue (WCAG 3.3.1, 4.1.3).
- **Extrait** : `$(".obligatoire").css("border-color", "#d0021b");`
- **Correction** : Écrire un message texte dans #message-formulaire avec role="alert", poser aria-invalid="true" sur chaque champ vide, lier un message par aria-describedby et placer le focus sur le premier champ en erreur.

### F014 · mineure · `admin.html:15`

- **Règle** : LEARNED-46 · **Référence** : WCAG 2.2 — 1.3.5 Identify Input Purpose (AA)
- **Problème** : Les champs de données personnelles n'ont pas d'attribut autocomplete (WCAG 1.3.5) : mot de passe d'admin.html (l.15), nom et e-mail de contact.html (l.39) et les six champs d'inscription.html.
- **Extrait** : `<input type="password" id="mot-de-passe">`
- **Autres emplacements** : `contact.html:39`, `inscription.html:47`
- **Correction** : Ajouter les jetons adaptés : autocomplete="current-password", "name"/"family-name"/"given-name", "bday", "email", "tel", "street-address".

### F015 · mineure · `contact.html:32`

- **Règle** : A11Y-14 · **Référence** : WCAG 4.1.2 / RGAA 2.1
- **Problème** : L'iframe de la carte Google Maps n'a pas d'attribut `title` ni d'alternative textuelle à proximité immédiate (lien direct), son nom accessible est donc absent pour les lecteurs d'écran.
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter `title="Plan d'accès au Club Omnisport des Tilleuls, Montreuil"` sur l'iframe et un lien texte vers la carte ou l'adresse juste à côté.

### F016 · mineure · `css/style.css:57`

- **Règle** : A11Y-REFLOW · **Référence** : WCAG 2.2 – 1.4.10 Redistribution (AA) ; RGAA 4.1 critère 10.11
- **Problème** : Sur index.html, sous 700px, le menu ouvert (#menu.ouvert { display:block }) garde une liste `#menu ul` en flex en ligne, sans flex-wrap, avec un gap de 1.5rem. Le header `.entete` est lui aussi en flex sans retour à la ligne. La largeur minimale des 4 liens en gras (Accueil, Inscriptions, Galerie, Contact) plus les 3 gaps fait environ 360px, à quoi s'ajoutent 48px de padding, le logo et le burger. À 320px de large (zoom 400 %), la navigation déborde et force un défilement horizontal (WCAG 1.4.10 Redistribution).
- **Extrait** : `display: flex;
  gap: 1.5rem;`
- **Correction** : Dans la media query (max-width:700px), ajouter `#menu ul { flex-direction: column; }` ou `flex-wrap: wrap`, et `flex-wrap: wrap` sur `.entete` pour que le menu ouvert passe sous le logo.

### F017 · mineure · `index.html:19`

- **Règle** : LEARNED-109 · **Référence** : WCAG 2.2 – 4.1.2 Nom, rôle et valeur ; RGAA 7.1
- **Problème** : Le burger affiche ou masque #menu (classList.toggle("ouvert") dans js/main.js:9), sans aria-expanded ni aria-controls. L'état ouvert/fermé du menu n'est pas exposé aux lecteurs d'écran (WCAG 4.1.2). Ce constat s'ajoute à F002, qui traite seulement l'élément non natif et l'accès clavier.
- **Extrait** : `<div class="burger" onclick="basculerMenu()">☰</div>`
- **Correction** : Utiliser `<button type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu">` et mettre aria-expanded à jour dans basculerMenu().

### F018 · mineure · `index.html:47`

- **Règle** : LEARNED-01
- **Problème** : Les zones de retour écrites par JS (#resultat-recherche dans index.html:47, #message-formulaire dans inscription.html:62) n'ont ni role="status" ni aria-live : les messages ne sont pas annoncés (WCAG 4.1.3).
- **Extrait** : `<p id="resultat-recherche"></p>`
- **Autres emplacements** : `inscription.html:62`
- **Correction** : Ajouter role="status" (ou aria-live="polite") sur ces paragraphes, et role="alert" pour les messages d'erreur du formulaire.

### F019 · mineure · `index.html:57`

- **Règle** : A11Y-06 · **Référence** : RGAA 9.1
- **Problème** : Saut de niveau h1 → h3 (puis h3 → h5 pour les sections) et deux <h1> dans la page.
- **Extrait** : `<h3>Prochains matchs</h3>`
- **Correction** : Passer l'<h1> de la ligne 40 en <h2>, « Prochains matchs » et « Nos sections » en <h2>, et les <h5> en <h3>.

### F020 · mineure · `index.html:60`

- **Règle** : A11Y-17 · **Référence** : RGAA 5.6
- **Problème** : Le tableau des matchs utilise des <td><b> au lieu de <th> pour ses en-têtes de colonnes.
- **Extrait** : `<td><b>Date</b></td>`
- **Correction** : Remplacer ces cellules par <th scope="col"> et ajouter un <caption> « Prochains matchs ».

### F021 · mineure · `index.html:76`

- **Règle** : A11Y-11 · **Référence** : RGAA 6.1
- **Problème** : Le lien « En savoir plus » est répété trois fois ; le nom du lien n'indique pas la section visée.
- **Extrait** : `<a href="contact.html">En savoir plus</a>`
- **Correction** : Ajouter un texte masqué ou aria-label : « En savoir plus sur le Basket » (idem Handball et Volley-ball).

### F022 · mineure · `js/inscription.js:34`

- **Règle** : LEARNED-41 · **Référence** : WCAG 2.2 – 3.1.2 Langue d'un passage ; RGAA 8.7
- **Problème** : inscription.html charge moment-with-locales, mais ni la page ni js/inscription.js n'appellent moment.locale("fr"). L'appel moment.locale("fr") de js/main.js n'est pas chargé sur cette page. Le mois de naissance apparaît donc en anglais (« March ») au milieu d'un message en français, sans changement de langue indiqué (WCAG 3.1.2).
- **Extrait** : `naissance.format("D MMMM YYYY")`
- **Correction** : Ajouter moment.locale("fr") en tête de js/inscription.js, ou utiliser naissance.locale("fr").format(...).

<details><summary>2 pistes du pré-scan regex écartées après lecture du code</summary>

- `css/style.css:189` (A11Y-13) : Le HTML n'est pas visible : on ne peut pas confirmer que `.obligatoire` est la seule indication de champ requis, donc pas de constat dans ce fichier.
- `css/style.css:127` (A11Y-07) : `cursor: pointer` sur `.fleche` ne prouve pas un élément non natif ; cela dépend du HTML, hors de ce fichier.

</details>

## Sécurité

### F023 · critique · `admin.html:19`

- **Règle** : SEC-10 · **Référence** : OWASP A01:2025 Broken Access Control
- **Problème** : L'espace bénévoles n'est protégé que côté navigateur : le mot de passe est en clair dans js/config.js:9, comparé dans js/admin.js:6 avec un drapeau localStorage contournable, et le tableau de bord (admin.html:19) avec les liens d'export inscriptions.csv et certificats.zip est envoyé à tous, simplement masqué par hidden.
- **Extrait** : `<section id="tableau-bord" hidden>`
- **Autres emplacements** : `js/admin.js:6`, `js/config.js:9`
- **Correction** : Retirer le mot de passe du dépôt et le changer, mettre en place une authentification côté serveur (session ou jeton) et servir le tableau de bord et les exports uniquement après vérification serveur ; bloquer l'accès direct à ces fichiers dans nginx.

### F024 · critique · `js/config.js:4`

- **Règle** : SEC-01 · **Référence** : OWASP A04:2025, OWASP A02:2025
- **Problème** : Des clés d'API sont commitées dans js/config.js, fichier servi à tout visiteur : clé Google Maps (l.4) et clé Brevo (l.5), cette dernière permettant d'envoyer des e-mails au nom du club.
- **Extrait** : `googleMapsKey: "AIza***",`
- **Autres emplacements** : `js/config.js:5`
- **Correction** : Révoquer et régénérer les deux clés, déplacer l'appel Brevo côté serveur avec la clé en variable d'environnement, et restreindre la clé Google Maps par référent HTTP et par API.

### F025 · critique · `js/main.js:27`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention
- **Problème** : Dans afficherRecherche(), le paramètre d'URL `q` (location.search) est concaténé tel quel dans innerHTML (l.27-28), donc un lien du type index.html?q=<img src=x onerror=…> exécute du script chez le visiteur (XSS DOM réfléchie).
- **Extrait** : `document.getElementById("resultat-recherche").innerHTML =`
- **Correction** : Construire le message avec textContent (créer un élément <strong> via createElement puis y affecter `q` en textContent) au lieu de concaténer `q` dans innerHTML.

### F026 · majeure · `contact.html:37`

- **Règle** : SEC-15 · **Référence** : OWASP A04:2025 Cryptographic Failures
- **Problème** : Aucun chiffrement de transport : nginx n'écoute qu'en HTTP (nginx.conf:2), CONFIG.apiUrl pointe vers l'API en http:// (js/config.js:3) et le formulaire de contact poste en http:// (contact.html:37), donc les données personnelles peuvent être lues ou modifiées sur le réseau.
- **Extrait** : `action="http://api.club-tilleuls.example/contact"`
- **Autres emplacements** : `js/config.js:3`, `nginx.conf:2`
- **Correction** : Activer TLS (listen 443 ssl, certificat Let's Encrypt), rediriger le port 80 vers HTTPS, ajouter HSTS et passer toutes les URL d'API et d'action en https://.

### F027 · majeure · `js/main.js:67`

- **Règle** : SEC-06 · **Référence** : OWASP A05:2025 Injection / OWASP Cheat Sheet Cross Site Scripting Prevention
- **Problème** : Dans afficherCarrousel(), les champs `a.image` et `a.titre` renvoyés par l'API des actualités sont concaténés sans échappement dans jQuery .html() (l.67-70), donc une actualité contenant du HTML (ou une valeur d'`image` fermant l'attribut src) exécute du script chez tous les visiteurs de l'accueil (XSS stockée, sous condition de pouvoir écrire ou altérer le contenu de l'API).
- **Extrait** : `$("#carrousel-contenu").html(`
- **Correction** : Créer l'<img> et le <p> avec createElement, affecter `a.image` via la propriété src après validation du schéma d'URL et `a.titre` via textContent, comme le fait déjà afficherActualites().

### F028 · majeure · `nginx.conf:9`

- **Règle** : LEARNED-05 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le listage des répertoires est activé alors que `root /var/www/club-tilleuls` (ligne 5) est la copie du dossier du dépôt et qu'aucune règle `location` ne refuse les fichiers cachés ou de projet : un visiteur peut parcourir l'arborescence et télécharger `/.git/` (s'il est copié), `package.json`, `nginx.conf`, `README.md` ou `js/ancien-carrousel.js`.
- **Extrait** : `autoindex on;`
- **Correction** : Passer à `autoindex off;`, ajouter `location ~ /\.(?!well-known) { deny all; }` et un refus pour `package.json`, `nginx.conf` et `README.md`, ou ne déployer qu'un sous-dossier public.

### F029 · majeure · `package.json:11`

- **Règle** : SEC-16 · **Référence** : OWASP A03:2025
- **Problème** : Les dépendances déclarées dans package.json:11 et chargées par index.html et inscription.html ont des avis connus (jQuery 3.4.1, Bootstrap 3.3.7, lodash 4.17.15, moment 2.29.1) ; le ReDoS de moment est atteignable via moment(a.date) sur une donnée de l'API en HTTP clair (js/main.js:56).
- **Extrait** : `"lodash": "4.17.15",`
- **Autres emplacements** : `index.html:11`, `inscription.html:10`, `inscription.html:11`, `js/main.js:56`
- **Correction** : Monter vers jQuery ≥ 3.5, moment ≥ 2.29.4 (ou le remplacer par Intl.DateTimeFormat), lodash ≥ 4.17.21 (ou le supprimer), quitter Bootstrap 3, et parser les dates de l'API avec un format explicite.

### F030 · mineure · `galerie.html:38`

- **Règle** : LEARNED-10 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le lien externe vers facebook.com s'ouvre avec target="_blank" sans rel="noopener", ce qui laisse à la page ouverte un accès à window.opener sur les navigateurs anciens (tabnabbing) et transmet le référent.
- **Extrait** : `<a href="https://www.facebook.com/" target="_blank">`
- **Correction** : Ajouter rel="noopener noreferrer" sur ce lien <a target="_blank">.

### F031 · mineure · `index.html:4`

- **Règle** : LEARNED-04 · **Référence** : OWASP Cheat Sheet Content Security Policy / OWASP A02:2025 Security Misconfiguration
- **Problème** : Aucun en-tête de sécurité n'est défini : pas de Content-Security-Policy dans index.html (l.4) ni dans le bloc server de nginx.conf (l.1), et pas de X-Frame-Options/frame-ancestors, nosniff ni Referrer-Policy.
- **Extrait** : `<meta charset="utf-8">`
- **Autres emplacements** : `nginx.conf:1`
- **Correction** : Ajouter dans nginx.conf les add_header Content-Security-Policy (script-src 'self' + CDN autorisés), X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin et frame-ancestors 'none'.

### F032 · mineure · `index.html:9`

- **Règle** : SEC-18 · **Référence** : OWASP A08:2025 Software or Data Integrity Failures
- **Problème** : Les feuilles et scripts tiers chargés depuis cdnjs dans index.html (l.9, 11-14) et inscription.html (l.8, 10-11) n'ont ni attribut integrity ni crossorigin.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Autres emplacements** : `index.html:11`, `index.html:12`, `index.html:13`, `index.html:14`, `inscription.html:8`, `inscription.html:10`, `inscription.html:11`
- **Correction** : Ajouter integrity="sha384-…" et crossorigin="anonymous" à chaque ressource CDN, ou héberger ces fichiers localement.

### F033 · mineure · `index.html:19`

- **Règle** : LEARNED-04 · **Référence** : OWASP Cheat Sheet Content Security Policy
- **Problème** : La page utilise des gestionnaires d'événements en ligne (l. 19, 50 et 52). Une Content-Security-Policy efficace (sans `unsafe-inline`) est donc impossible à déployer telle quelle, alors que cette page contient les deux sinks XSS de main.js (`innerHTML` l. 27, `.html()` l. 67). Le rapport signale l'absence de CSP (F048, F063) mais pas cet obstacle à sa mise en place.
- **Extrait** : `onclick="basculerMenu()"`
- **Correction** : Remplacer les attributs `onclick` par des `addEventListener` dans js/main.js, sur de vrais `<button>`, puis déployer une CSP `script-src 'self' https://cdnjs.cloudflare.com` sans `unsafe-inline`.

### F034 · mineure · `inscription.html:30`

- **Règle** : OTHER · **Référence** : OWASP A06:2025
- **Problème** : Le formulaire n'a ni `method` ni `action` : si `js/config.js` ou `js/inscription.js` ne se charge pas, la soumission native part en GET et place nom, e-mail, adresse et le champ `allergies` (donnée de santé) dans l'URL, donc dans l'historique, les journaux nginx et le Referer.
- **Extrait** : `<form id="form-inscription">`
- **Correction** : Déclarer `method="post"` (et une `action` explicite) sur `#form-inscription` pour que le repli sans JavaScript n'expose jamais les champs dans la query string.

### F035 · mineure · `nginx.conf:8`

- **Règle** : OTHER · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : `server_tokens on` publie la version exacte de nginx dans l'en-tête `Server` et dans les pages d'erreur et de listing, ce qui facilite le ciblage de vulnérabilités connues de cette version.
- **Extrait** : `server_tokens on;`
- **Correction** : Remplacer par `server_tokens off;`.

### F036 · mineure · `nginx.conf:12`

- **Règle** : LEARNED-54 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : L'en-tête CORS `*` est appliqué à tout `location /`, ce qui rend lisibles par n'importe quelle origine tous les fichiers servis, y compris `js/config.js` et les listings produits par `autoindex` ; l'impact reste limité car le contenu est statique et sans cookie.
- **Extrait** : `add_header Access-Control-Allow-Origin *;`
- **Correction** : Supprimer cette directive `add_header Access-Control-Allow-Origin`, inutile pour un site statique consommé depuis sa propre origine.

### F037 · mineure · `package.json`

- **Règle** : SEC-17 · **Référence** : OWASP A03:2025
- **Problème** : Aucun lockfile (package-lock.json, yarn.lock…) : les dépendances transitives ne sont pas figées, builds non reproductibles.
- **Correction** : Générer et committer le lockfile, installer avec `npm ci`.

### F038 · mineure · `package.json:6`

- **Règle** : LEARNED-68 · **Référence** : OWASP A02:2025 Security Misconfiguration
- **Problème** : Le script `start` sert la racine du dépôt (`.`) avec `http-server`, qui écoute par défaut sur 0.0.0.0 avec listage des répertoires et dotfiles activés : toute machine du réseau local peut télécharger `.git/`, `package.json`, `nginx.conf` et `README.md`.
- **Extrait** : `"start": "http-server -p 8080 ."`
- **Correction** : Déplacer les fichiers publics dans un dossier dédié et lancer `http-server public -p 8080 -a 127.0.0.1 -d false --no-dotfiles`.

<details><summary>1 pistes du pré-scan regex écartées après lecture du code</summary>

- `js/ancien-carrousel.js:18` (SEC-06) : innerHTML reçoit la chaîne vide littérale "" pour vider le conteneur ; aucune donnée externe n'y est injectée, et l'image est ensuite insérée via appendChild d'un objet Image (img.src ne peut pas exécuter de script).

</details>

## Green IT

### F039 · majeure · `img/galerie-1.png`

- **Règle** : GREEN-01
- **Problème** : Les quatre photos de la galerie (img/galerie-1 à 4.png, 2,2 à 2,9 Mo) sont affichées en PNG dans galerie.html (l.28-31).
- **Autres emplacements** : `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html:28`
- **Correction** : Convertir en WebP/AVIF, redimensionner à la taille d'affichage (moins de 200 Ko chacune) et proposer srcset/sizes.

### F040 · majeure · `index.html:9`

- **Règle** : LEARNED-74 · **Référence** : RGESN 4.1 / CNUMR (limiter les dépendances et ressources bloquantes)
- **Problème** : La feuille Bootstrap 3.3.7 complète et non minifiée est chargée par index.html (l.9) et inscription.html (l.8) alors que le balisage n'utilise au mieux que la classe container.
- **Extrait** : `<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/css/bootstrap.css">`
- **Autres emplacements** : `inscription.html:8`
- **Correction** : Supprimer bootstrap.css et définir .container dans css/style.css.

### F041 · majeure · `index.html:12`

- **Règle** : LEARNED-97 · **Référence** : RGESN 4.1 / CNUMR (supprimer les dépendances inutiles)
- **Problème** : bootstrap.js (et jQuery qui lui est nécessaire) est chargé alors qu'aucun attribut data-toggle/data-* ni plugin Bootstrap n'apparaît dans la page, le menu burger utilisant basculerMenu().
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/3.3.7/js/bootstrap.js"></script>`
- **Correction** : Retirer les balises script bootstrap.js (ligne 12) et jquery.js (ligne 11) si main.js ne les utilise pas.

### F042 · majeure · `index.html:14`

- **Règle** : GREEN-05 · **Référence** : RGESN 4.1 / CNUMR (limiter les bibliothèques)
- **Problème** : moment-with-locales non minifié (toutes les locales) est envoyé au navigateur (index.html:14, inscription.html) pour un seul formatage de date dans js/main.js et un parsing dans js/inscription.js:31, alors que formaterDate() natif existe déjà.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment-with-locales.js"></script>`
- **Autres emplacements** : `js/inscription.js:31`, `js/main.js:3`
- **Correction** : Supprimer moment et utiliser formaterDate() ou Intl.DateTimeFormat('fr-FR') ; parser la date de naissance avec un split simple.

### F043 · majeure · `index.html:31`

- **Règle** : GREEN-04 · **Référence** : RGESN 4.1 / EcoIndex (poids de page)
- **Problème** : Une vidéo 4K en autoplay et en boucle est téléchargée et décodée en permanence dès l'accueil, sans attribut preload ni poster.
- **Extrait** : `<video src="https://media.club-tilleuls.example/video/presentation-saison-4k.mp4" autoplay loop muted playsinline></video>`
- **Correction** : Remplacer la vidéo du hero par une image poster WebP, ou la charger au clic avec preload="none" et une version basse résolution.

### F044 · majeure · `js/config.js:7`

- **Règle** : GREEN-12 · **Référence** : RGESN 6.2 / CNUMR : limiter les requêtes et rafraîchissements automatiques
- **Problème** : Les scores sont rafraîchis toutes les 2 s (rafraichissementScores: 2000 dans js/config.js:7, setInterval dans js/main.js:105), même quand l'onglet est masqué.
- **Extrait** : `rafraichissementScores: 2000,`
- **Autres emplacements** : `js/main.js:105`
- **Correction** : Passer l'intervalle à 30-60 s (ou utiliser SSE), et suspendre le polling sur visibilitychange quand document.hidden est vrai.

### F045 · majeure · `js/main.js:24`

- **Règle** : GREEN-05
- **Problème** : lodash est chargé pour trois usages triviaux (_.filter, _.flatten, _.sortBy) remplaçables par les méthodes natives.
- **Extrait** : `var trouvees = _.filter(actualites, function (a) {`
- **Correction** : Remplacer par actualites.filter, parCategorie.flat() et actualites.slice().sort(...) puis retirer lodash.

### F046 · majeure · `js/main.js:34`

- **Règle** : GREEN-11
- **Problème** : Dans chargerActualites, le même endpoint /actualites est appelé une fois par catégorie de CONFIG.categories alors que la réponse est identique et filtrée côté client.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Faire un seul fetch de /actualites dans chargerActualites puis filtrer par catégorie en mémoire (ou passer la catégorie en paramètre d'une seule requête).

### F047 · majeure · `js/main.js:67`

- **Règle** : GREEN-05
- **Problème** : jQuery est embarqué pour un seul appel dans afficherCarrousel, remplaçable par document.getElementById(...).innerHTML.
- **Extrait** : `$("#carrousel-contenu").html(`
- **Correction** : Utiliser document.getElementById("carrousel-contenu").innerHTML dans afficherCarrousel et retirer jQuery.

### F048 · mineure · `contact.html:7`

- **Règle** : LEARNED-47
- **Problème** : Les polices sont chargées depuis Google Fonts sur toutes les pages (index.html:7-8, contact.html:7, galerie.html:7, inscription.html:7), ce qui ajoute des requêtes tierces et transmet l'IP des visiteurs à Google sans consentement ; contact.html charge aussi l'iframe Maps sans clic.
- **Extrait** : `href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico&display=swap"`
- **Autres emplacements** : `galerie.html:7`, `index.html:8`, `inscription.html:7`, `index.html:7`
- **Correction** : Auto-héberger les polices en WOFF2 (font-display: swap), supprimer le preconnect vers Google, et afficher la carte seulement après un clic (image statique + lien).

### F049 · mineure · `contact.html:7`

- **Règle** : LEARNED-67 · **Référence** : RGESN 4.4 / CNUMR : limiter le nombre de polices et de graisses
- **Problème** : Le site utilise quatre familles de polices (Open Sans, Montserrat, Bebas Neue, Pacifico ; css/style.css:20) et l'URL Google Fonts de contact, galerie et inscription demande les plages de graisses complètes (100..900, 300..800).
- **Extrait** : `family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico`
- **Autres emplacements** : `css/style.css:20`, `galerie.html:7`, `inscription.html:7`
- **Correction** : Se limiter à une ou deux familles et aux seules graisses utilisées (ex. 400 et 700), ou recourir à une pile de polices système.

### F050 · mineure · `contact.html:32`

- **Règle** : LEARNED-50 · **Référence** : RGESN 4.3 / CNUMR : charger les ressources à la demande
- **Problème** : L'iframe Google Maps est chargée immédiatement au chargement de la page alors qu'elle se trouve sous les coordonnées, hors du haut de page, sans attribut loading="lazy".
- **Extrait** : `<iframe class="carte"`
- **Correction** : Ajouter loading="lazy" sur l'iframe .carte, ou ne l'insérer qu'au clic sur un bouton « Afficher le plan ».

### F051 · mineure · `css/style.css:46`

- **Règle** : LEARNED-49 · **Référence** : EcoIndex (pages web) – poids de la page / 115 bonnes pratiques CNUMR – adapter la taille des images à leur affichage
- **Problème** : Le logo img/logo.png pèse 0,9 Mo alors qu'il s'affiche à 56 px de haut (css/style.css:46), en PNG et sans width/height dans index.html:18 et inscription.html:15.
- **Extrait** : `height: 56px;`
- **Autres emplacements** : `img/logo.png`, `index.html:18`, `inscription.html:15`
- **Correction** : Remplacer le logo par un SVG optimisé (ou un WebP de quelques Ko à 2x la taille d'affichage) et renseigner width/height.

### F052 · mineure · `galerie.html:29`

- **Règle** : GREEN-03
- **Problème** : Les images de la galerie (galerie-2 à galerie-4, sous la ligne de flottaison) n'ont ni width/height ni loading="lazy", elles sont donc toutes chargées immédiatement.
- **Extrait** : `<img src="img/galerie-2.png">`
- **Correction** : Ajouter loading="lazy" et des attributs width/height sur les <img> de galerie-2 à galerie-4 (en gardant la première éventuellement en chargement immédiat).

### F053 · mineure · `index.html:11`

- **Règle** : GREEN-09 · **Référence** : EcoIndex (nombre de requêtes) / CNUMR
- **Problème** : Les scripts tiers jQuery, Bootstrap, lodash et moment sont chargés depuis cdnjs dans le <head> sans async/defer (index.html:11-14, inscription.html:10-11), ce qui bloque le rendu et multiplie les domaines tiers.
- **Extrait** : `<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>`
- **Autres emplacements** : `inscription.html:10`
- **Correction** : Supprimer les bibliothèques inutiles, servir le reste localement et ajouter defer.

### F054 · mineure · `index.html:42`

- **Règle** : LEARNED-56 · **Référence** : RGESN 4.1 / CNUMR (limiter les requêtes)
- **Problème** : Le formulaire de recherche n'a ni action ni gestionnaire submit visible dans la page : s'il n'est pas intercepté par preventDefault, chaque soumission recharge toute la page pour filtrer des actualités.
- **Extrait** : `<form id="recherche" class="recherche" role="search">`
- **Correction** : Dans main.js, intercepter l'évènement submit de #recherche avec preventDefault() et filtrer les actualités déjà en mémoire.

### F055 · mineure · `index.html:97`

- **Règle** : LEARNED-07 · **Référence** : RGESN 4.1 / CNUMR (supprimer le code mort)
- **Problème** : Le script ancien-carrousel.js est chargé sur la page alors que son nom indique un code obsolète, probablement remplacé par la logique du carrousel de main.js.
- **Extrait** : `<script src="js/ancien-carrousel.js"></script>`
- **Correction** : Vérifier que carrouselPrecedent/carrouselSuivant ne sont pas redéfinis dans main.js, puis supprimer ancien-carrousel.js et sa balise script.

### F056 · mineure · `js/inscription.js:23`

- **Règle** : OTHER · **Référence** : RGESN 4.1
- **Problème** : Le gestionnaire de soumission journalise à chaque envoi tout le contenu du formulaire via Object.fromEntries(donnees), ce qui est un traitement inutile en production.
- **Extrait** : `console.log("Inscription :", Object.fromEntries(donnees));`
- **Correction** : Supprimer ce console.log du gestionnaire de soumission.

### F057 · mineure · `js/main.js:34`

- **Règle** : GREEN-15 · **Référence** : 115 bonnes pratiques CNUMR
- **Problème** : L'endpoint /actualites est appelé sans paramètre de pagination ni de limite : toute l'histoire des actualités du club est rapatriée (5 fois, cf. F085), puis afficherActualites() crée un <article> pour chacune dans le DOM. La quantité de données et le poids du DOM grossissent à chaque saison alors que l'accueil n'a besoin que des dernières actualités.
- **Extrait** : `return fetch(CONFIG.apiUrl + "/actualites")`
- **Correction** : Demander seulement les N dernières actualités (?limit=10&page=1, tri par date côté API) en un seul appel, puis ajouter un bouton « Plus d'actualités » qui charge la suite à la demande.

### F058 · mineure · `js/main.js:96`

- **Règle** : GREEN-14
- **Problème** : Le handler de scroll relance querySelectorAll et getBoundingClientRect pour chaque carte à chaque évènement de défilement, sans throttling, ce qui force des recalculs de layout.
- **Extrait** : `window.addEventListener("scroll", function () {`
- **Correction** : Remplacer par un IntersectionObserver sur les .section-carte qui bascule l'opacité.

### F059 · mineure · `nginx.conf:17`

- **Règle** : GREEN-16 · **Référence** : RGESN 4.2 / CNUMR : utiliser le cache HTTP côté client
- **Problème** : Le bloc `location /img/` impose `no-store`, ce qui force le retéléchargement complet des images (galerie, logo) à chaque visite et empêche tout cache navigateur.
- **Extrait** : `add_header Cache-Control "no-store";`
- **Correction** : Remplacer par `add_header Cache-Control "public, max-age=31536000, immutable";` pour les images versionnées, ou `expires 30d;`.

### F060 · mineure · `nginx.conf:20`

- **Règle** : GREEN-16 · **Référence** : RGESN 4.1 / CNUMR : compresser les ressources servies
- **Problème** : La compression gzip est explicitement désactivée, donc HTML, CSS et JS sont servis non compressés à chaque requête.
- **Extrait** : `gzip off;`
- **Correction** : Remplacer `gzip off;` par `gzip on;` avec `gzip_types text/css application/javascript application/json image/svg+xml;` (ou activer brotli).

### F061 · mineure · `package.json:9`

- **Règle** : LEARNED-09 · **Référence** : RGESN 4.1 / CNUMR : limiter les dépendances et bibliothèques embarquées
- **Problème** : Le package.json n'a ni bundler ni script de build (seul `start` lance http-server) : bootstrap, jquery, lodash et moment dans `dependencies` ne sont lus par aucun import depuis node_modules. Ils sont soit inutilisés, soit servis en entier au navigateur, pour un site dont le JS local totalise quelques Ko.
- **Extrait** : `"bootstrap": "3.3.7",`
- **Correction** : Retirer de `dependencies` les paquets non importés (en particulier `moment` et `lodash`), ou les remplacer par `Intl.DateTimeFormat` et des méthodes natives, et ne garder que ce qu'un bundler importe réellement.

<details><summary>9 pistes du pré-scan regex écartées après lecture du code</summary>

- `contact.html:12` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : lazy-loading inutile voire contre-productif ; son poids est déjà couvert par le scanner.
- `galerie.html:12` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger (son poids est géré par le scanner).
- `index.html:18` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de lazy-loading à exiger, seuls les attributs width/height sont signalés.
- `index.html:11` (many-third-party-scripts) : Piste retenue, mais fusionnée en un constat GREEN-09 ; il s'agit de bibliothèques sur un CDN et non de trackers.
- `inscription.html:15` (img-no-lazy) : Le logo est dans l'en-tête, au-dessus de la ligne de flottaison : pas de loading="lazy" à exiger.
- `package.json:10` (heavy-dependency) : Intégré au constat unique sur les dépendances inutilisées (l.9) pour éviter un doublon ; l'usage réel de jquery ne peut pas être vérifié depuis ce seul fichier.
- `package.json:11` (heavy-dependency) : Même problème que l.9 ; nombre d'appels à lodash non vérifiable ici, donc pas de constat distinct.
- `package.json:12` (heavy-dependency) : Même problème que l.9 ; usage de moment non vérifiable ici, couvert par le constat unique.
- `package.json:15` (GREEN-07) : http-server est correctement placé dans devDependencies, ce n'est pas un problème.

</details>

## Méthode

- Inventaire : 21 fichiers. Scanners déterministes : poids des assets, secrets (y compris dans les bundles et l'historique git), HTML, contrastes WCAG calculés, lockfile, Dockerfile, avis de sécurité `npm audit`.
- Modèles : auditeur `sonnet` (accessibilité, green IT, cohérence), sécurité `claude-mythos-5-2` (Mythos 5.2, auditeur et relecteur), relecteurs accessibilité et green IT et consolidation `opus`.
- 32 appels LLM : un fichier × un axe par appel, plus un contrôle de cohérence entre fichiers (chaque URL appelée par le front doit exister côté serveur).
- Pré-scan regex : 36 pistes soumises aux appels LLM, qui les confirment ou les écartent (12 écartées, listées sous chaque axe).
- 1 constats LLM rejetés car l'extrait cité n'existait pas dans le fichier.
- Consolidation : 20 regroupements par cause racine, 0 sévérités recalibrées sur le barème, 0 constats écartés car exclus par le barème.
- Coût LLM : 7.71 $, durée : 374 s.
- Secrets masqués (4 premiers caractères + `***`).
- Boucle d'auto-amélioration : un relecteur par axe explore le dépôt seul (lecture seule) et repasse tant que son axe apporte de l'information nouvelle. 4 round(s), arrêt : plus aucune information nouvelle sur aucun axe. Total : 6 faux positifs retirés, 0 constats changés d'axe, 10 oublis ajoutés (extrait vérifié dans le code). Détail : `improvement-log.md`.

<details><summary>6 constats retirés par la relecture</summary>

- `contact.html:33` (SEC-01) Clé Google API en dur dans le code. — **raison** : Doublon de `js/config.js:4` : c'est la même clé `AIza…` que `googleMapsKey` dans js/config.js. De plus, elle est placée dans l'URL d'un iframe Google Maps Embed (contact.html:33), donc publique par conception. Elle relève d'une mineure (restriction par référent HTTP et par API), pas d'une critique SEC-01. `js/config.js:4` devrait lui aussi être ramené à mineure et citer cette occurrence.
- `js/ancien-carrousel.js:27` (LEARNED-105) Le setInterval de demarrer() change l'image affichée toutes les 4 s sans jamais se mettre en pause quand l'onglet est masqué (aucun visibilitychange) ni quand le carrousel sort de l'écran, d'où un travail CPU/GPU permanent. — **raison** : CarrouselEquipes.demarrer() n'est appelé nulle part dans le dépôt (seule occurrence : sa définition dans js/ancien-carrousel.js). Le setInterval ne tourne donc jamais. Le vrai problème, un fichier mort chargé pour rien, est déjà couvert par `index.html:97` (cf. LEARNED-55).
- `inscription.html:11` (GREEN-05) moment-with-locales.js non minifié (toutes les locales embarquées) est chargé de façon bloquante pour une page dont le seul champ date est un texte libre, sans usage de `moment` dans le balisage. — **raison** : Le constat affirme que moment n'est pas utilisé, mais js/inscription.js:31 l'appelle bien (moment(donnees.get("naissance"), "DD/MM/YYYY")). Le vrai problème, une bibliothèque lourde pour un seul formatage, est déjà relevé par `js/inscription.js:31` : c'est un doublon avec une justification fausse.
- `inscription.html:10` (GREEN-05) jQuery complet non minifié et bloquant est chargé dans le `<head>` alors que la page ne contient aucun usage visible de jQuery (le formulaire est géré par js/inscription.js, et jQuery ne servirait qu'à Bootstrap, lui-même inutilisé). — **raison** : Le constat affirme que la page n'utilise pas jQuery et que jQuery « ne servirait qu'à Bootstrap ». C'est faux : js/inscription.js, inclus par la page, appelle $ aux lignes 10, 15, 19, 32 et 38 ($('#form-inscription').on, .each, .css, .text). De plus, inscription.html ne charge pas bootstrap.js. Il s'agit au mieux d'un usage trivial (GREEN-05), pas d'une inclusion inutile. Le blocage du rendu par jQuery et moment est déjà relevé par `inscription.html:10`.
- `index.html:32` (LEARNED-93) Le bloc de texte du hero est superposé à la vidéo ; sans voile ni fond semi-opaque garanti, le contraste du texte n'est pas assuré. — **raison** : Doublon de `css/style.css:90`. C'est le même défaut (`.hero-texte` en absolu sur la vidéo, sans voile, css/style.css:89-95), compté une fois dans le CSS et une fois dans index.html:32. Il faut garder un seul constat.
- `css/style.css:71` (LEARNED-52) Sous 700px, la media query masque `#menu` et ne le réaffiche que via `.ouvert` ; le contrôle `.burger` est stylé avec `cursor: pointer` comme un élément non natif, donc il faut vérifier que chaque page fournit un `<button>` natif de bascule, sinon la navigation disparaît sur mobile ou au zoom 200 %. — **raison** : Sur index.html, un contrôle de bascule existe bien (div.burger + basculerMenu dans js/main.js:8-10) et marche à la souris et au toucher. Son défaut clavier/rôle est déjà `index.html:19`, son état non exposé `index.html:19`, et l'absence réelle de bascule sur les autres pages est `galerie.html:13`. `css/style.css:71` ne fait que demander une vérification, sans défaut supplémentaire.

</details>
