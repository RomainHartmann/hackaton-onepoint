# Rapport d'audit — `vitrine`

> **Note globale : E** (3/100) · accessibilité · sécurité · green IT

| | |
|---|---|
| Dépôt | `https://github.com/RoxaneGall/audit-01-vitrine` @ `a56095f` |
| Périmètre | 21 fichiers, 11.5 Mo |
| Technologies | html, javascript, node |
| Généré le | 04/12/2026 09:59 par un workflow agentique (pré-scan + 3 agents Claude Code `sonnet`) |

## Synthèse

| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |
|---|---|---|---|---|
| ♿ Accessibilité | 10/100 | 2 | 8 | 5 |
| 🔒 Sécurité | 0/100 | 4 | 3 | 5 |
| 🌱 Green IT | 0/100 | 2 | 5 | 4 |
| **Total** | **3/100** | **8** | **16** | **14** |

- ♿ **Accessibilité** : Accessibilité très insuffisante : le menu mobile et le carrousel reposent sur des <div onclick> inutilisables au clavier, le focus est supprimé globalement, et le formulaire d'inscription n'a aucun label. S'ajoutent des images sans alt, un zoom bloqué, des langues erronées/absentes, plusieurs contrastes très faibles, une vidéo autoplay sans contrôle et une carte sans titre.
- 🔒 **Sécurité** : Site statique avec des défauts de sécurité graves : secrets serveur (clé Brevo, mot de passe bénévoles) commités et servis au navigateur, contrôle d'accès de l'espace bénévoles uniquement côté client donnant accès à des données de santé, et XSS DOM via l'URL. Les données personnelles et médicales transitent en HTTP clair, et la config nginx et les dépendances sont durcies insuffisamment.
- 🌱 **Green IT** : Le site est très lourd pour une vitrine : 5 PNG non optimisés (~11 Mo, dont 4 photos > 2 Mo), ~1,3 Mo de JS/CSS non minifiés chargés depuis des CDN pour des usages triviaux (lodash, moment, bootstrap, jQuery), une vidéo 4K en autoplay, un polling toutes les 2 s et un N+1 réseau au chargement. Le serveur nginx désactive gzip et le cache, ce qui amplifie chaque défaut.

## Plan d'action prioritaire

| # | Axe | Problème | Sévérité | Emplacements |
|---|---|---|---|---|
| 1 | 🌱 | [Photos de galerie PNG de 2,1 à 2,8 Mo, sans lazy-loading ni srcset](#green-01) | 🔴 critique | 5 |
| 2 | 🔒 | [Clé API privée Brevo et mot de passe bénévoles en dur dans un JS public](#sec-01) | 🔴 critique | 4 |
| 3 | ♿ | [Burger et flèches du carrousel : <div onclick> inaccessibles au clavier](#a11y-01) | 🔴 critique | 3 |
| 4 | 🔒 | [Authentification de l'espace bénévoles uniquement côté client](#sec-02) | 🔴 critique | 3 |
| 5 | 🌱 | [Polling des scores toutes les 2 secondes](#green-02) | 🔴 critique | 2 |
| 6 | ♿ | [Indicateur de focus supprimé sur tout le site](#a11y-02) | 🔴 critique | 1 |
| 7 | 🔒 | [XSS DOM via le paramètre ?q= (innerHTML)](#sec-03) | 🔴 critique | 1 |
| 8 | 🔒 | [XSS stockée potentielle dans le carrousel (jQuery .html avec données API)](#sec-04) | 🔴 critique | 1 |
| 9 | 🌱 | [Scripts CDN non minifiés chargés pour des usages triviaux (lodash, moment, jQuery, bootstrap.js)](#green-03) | 🟠 majeure | 7 |
| 10 | ♿ | [Formulaire d'inscription : 6 champs sans <label> (placeholder seul)](#a11y-03) | 🟠 majeure | 6 |

## ♿ Accessibilité

**Score : 10/100** — Accessibilité très insuffisante : le menu mobile et le carrousel reposent sur des <div onclick> inutilisables au clavier, le focus est supprimé globalement, et le formulaire d'inscription n'a aucun label. S'ajoutent des images sans alt, un zoom bloqué, des langues erronées/absentes, plusieurs contrastes très faibles, une vidéo autoplay sans contrôle et une carte sans titre.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🔴 critique | Burger et flèches du carrousel : <div onclick> inaccessibles au clavier | `index.html`:19, `index.html`:50, … (+1) |
| [A11Y-02](#a11y-02) | 🔴 critique | Indicateur de focus supprimé sur tout le site | `css/style.css`:15 |
| [A11Y-03](#a11y-03) | 🟠 majeure | Formulaire d'inscription : 6 champs sans <label> (placeholder seul) | `inscription.html`:33, `inscription.html`:34, … (+4) |
| [A11Y-04](#a11y-04) | 🟠 majeure | Champs obligatoires signalés uniquement par la couleur ; erreurs non annoncées | `inscription.html`:28, `css/style.css`:189, … (+3) |
| [A11Y-05](#a11y-05) | 🟠 majeure | Images porteuses de sens sans attribut alt (galerie et logo accueil) | `galerie.html`:28, `galerie.html`:29, … (+3) |
| [A11Y-06](#a11y-06) | 🟠 majeure | Contrastes de texte insuffisants | `css/style.css`:97, `css/style.css`:141, … (+3) |
| [A11Y-07](#a11y-07) | 🟠 majeure | Langue de page absente (index) ou erronée (inscription) | `index.html`:2, `inscription.html`:2 |
| [A11Y-08](#a11y-08) | 🟠 majeure | Zoom bloqué par la balise viewport | `index.html`:5 |
| [A11Y-09](#a11y-09) | 🟠 majeure | Iframe Google Maps sans titre | `contact.html`:32 |
| [A11Y-10](#a11y-10) | 🟠 majeure | Vidéo d'arrière-plan en lecture automatique sans contrôle ni alternative | `index.html`:31 |
| [A11Y-11](#a11y-11) | 🟡 mineure | Hiérarchie des titres : deux h1 et sauts de niveau | `index.html`:33, `index.html`:40, … (+3) |
| [A11Y-12](#a11y-12) | 🟡 mineure | Pas de lien d'évitement, animations sans prefers-reduced-motion, lien externe sans prévenir | `index.html`:17, `css/style.css`:128, … (+2) |
| [A11Y-13](#a11y-13) | 🟡 mineure | Carrousel et résultats dynamiques non annoncés | `index.html`:41, `index.html`:49, … (+1) |
| [A11Y-14](#a11y-14) | 🟡 mineure | Intitulés de liens génériques « En savoir plus » | `index.html`:76, `index.html`:81, … (+1) |
| [A11Y-15](#a11y-15) | 🟡 mineure | Tableau « Prochains matchs » sans en-têtes <th> | `index.html`:58 |

<a id="a11y-01"></a>
### A11Y-01 — Burger et flèches du carrousel : <div onclick> inaccessibles au clavier

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `index.html`:19, `index.html`:50, `index.html`:52
- **Référence** : WCAG 2.1.1, 4.1.2 / RGAA 7.1, 12.x
- **Impact** : Sans role, tabindex ni gestion clavier, ces contrôles ne sont ni focusables ni annoncés. Sous 700px le menu est masqué (display:none) et seul le burger l'ouvre : au clavier / lecteur d'écran, la navigation mobile est inaccessible. Le carrousel est inutilisable. Le burger n'existe que sur index.html : les autres pages n'ont pas de menu mobile du tout (nav masquée par le CSS partagé, sans burger).

```
<div class="burger" onclick="basculerMenu()">☰</div> ; <div class="fleche gauche" onclick="carrouselPrecedent()">‹</div>
```

**Correction** : Utiliser des <button type="button"> : <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu">☰</button> (mettre à jour aria-expanded dans basculerMenu) ; <button type="button" class="fleche gauche" aria-label="Actualité précédente">‹</button>. Ajouter le burger sur toutes les pages.

<a id="a11y-02"></a>
### A11Y-02 — Indicateur de focus supprimé sur tout le site

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `css/style.css`:15
- **Référence** : WCAG 2.4.7, 2.4.11 / RGAA 10.7
- **Impact** : Aucun élément (liens, boutons, champs) n'a de focus visible : un utilisateur clavier ne sait pas où il se trouve.

```
*:focus { outline: none; }
```

**Correction** : Supprimer la règle, ou : *:focus-visible { outline: 3px solid #1f6f43; outline-offset: 2px; } (et blanc/orange sur fond vert de l'en-tête).

<a id="a11y-03"></a>
### A11Y-03 — Formulaire d'inscription : 6 champs sans <label> (placeholder seul)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `inscription.html`:33, `inscription.html`:34, `inscription.html`:35, `inscription.html`:47, `inscription.html`:48, `inscription.html`:49
- **Référence** : WCAG 1.3.1, 3.3.2, 4.1.2, 1.3.5 / RGAA 11.1
- **Impact** : Le placeholder disparaît à la saisie, n'est pas un nom accessible fiable, et son contraste est trop faible. Pas d'id ni autocomplete non plus. Le formulaire essentiel d'inscription est difficilement utilisable au lecteur d'écran.

```
<input type="text" name="nom" placeholder="Nom" class="obligatoire">
```

**Correction** : <label for="nom">Nom</label><input type="text" id="nom" name="nom" autocomplete="family-name" required> ; idem prénom (given-name), naissance, email (email), tel (tel), adresse (street-address).

<a id="a11y-04"></a>
### A11Y-04 — Champs obligatoires signalés uniquement par la couleur ; erreurs non annoncées

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `inscription.html`:28, `css/style.css`:189, `js/inscription.js`:17, `js/inscription.js`:32, `inscription.html`:59
- **Référence** : WCAG 1.4.1, 3.3.1, 3.3.3, 4.1.3 / RGAA 3.1, 11.10, 11.11
- **Impact** : L'obligation n'est portée que par une bordure rouge (aucun required/aria-required/astérisque). En cas de champ manquant, le seul retour est un changement de couleur : aucun message, aucun focus déplacé. Le message de succès/erreur (#message-formulaire) n'est pas dans une zone live et n'est donc pas annoncé.

```
<p>Les champs en <span class="rouge">rouge</span> sont obligatoires.</p> ; $(".obligatoire").css("border-color", "#d0021b"); return;
```

**Correction** : Ajouter required et un « * » dans le label + « * champs obligatoires ». Afficher un message texte par champ (aria-describedby, aria-invalid="true"), déplacer le focus sur le premier champ en erreur et utiliser <p id="message-formulaire" role="status" aria-live="polite"> (role="alert" pour l'erreur).

<a id="a11y-05"></a>
### A11Y-05 — Images porteuses de sens sans attribut alt (galerie et logo accueil)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `galerie.html`:28, `galerie.html`:29, `galerie.html`:30, `galerie.html`:31, `index.html`:18
- **Référence** : WCAG 1.1.1, 2.4.4 / RGAA 1.1
- **Impact** : Les photos de la galerie sont lues par leur nom de fichier ; le logo seul dans un lien rend ce lien sans nom accessible (les autres pages ont bien l'alt).

```
<img src="img/galerie-1.png"> ; <a href="index.html"><img src="img/logo.png" class="logo"></a>
```

**Correction** : alt descriptif par photo (ex. alt="Équipe de basket U15 célébrant sa victoire") ; logo : alt="Club Omnisport des Tilleuls, accueil" comme sur les autres pages.

<a id="a11y-06"></a>
### A11Y-06 — Contrastes de texte insuffisants

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `css/style.css`:97, `css/style.css`:141, `css/style.css`:180, `css/style.css`:225, `css/style.css`:230
- **Référence** : WCAG 1.4.3 / RGAA 3.2
- **Impact** : Texte illisible pour les personnes à basse vision : bouton d'inscription (CTA principal), scores en direct, placeholders, mentions et lien « Espace bénévoles » du pied de page. Les cartes .section-carte passent aussi à opacity:0.3 au défilement (js/main.js:~100), ce qui dégrade encore leur contraste. Le texte blanc du hero sur la vidéo n'a pas de fond garanti.

```
.btn-secondaire #fff/#f5a623 ≈ 2,0:1 ; .scores #aaa/#fff ≈ 2,3:1 ; input::placeholder #ccc/#fff ≈ 1,6:1 ; .mentions #555/#333 ≈ 1,7:1 ; .mentions a #666/#333 ≈ 2,2:1
```

**Correction** : .btn-secondaire { color: #222 } (ou fond #b36b00 avec texte blanc) ; .scores { color: #595959 } ; ::placeholder { color: #767676 } ; .mentions { color: #ddd } .mentions a { color: #fff } ; retirer l'effet d'opacité ; ajouter un voile sombre sous .hero-texte.

<a id="a11y-07"></a>
### A11Y-07 — Langue de page absente (index) ou erronée (inscription)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:2, `inscription.html`:2
- **Référence** : WCAG 3.1.1 / RGAA 8.3
- **Impact** : Le lecteur d'écran prononce le contenu français avec la mauvaise voix (anglaise ou par défaut), le rendant incompréhensible.

```
<html> ; <html lang="en">
```

**Correction** : <html lang="fr"> sur ces deux pages.

<a id="a11y-08"></a>
### A11Y-08 — Zoom bloqué par la balise viewport

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:5
- **Référence** : WCAG 1.4.4 / RGAA 10.4
- **Impact** : Les malvoyants ne peuvent pas agrandir la page sur mobile.

```
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
```

**Correction** : <meta name="viewport" content="width=device-width, initial-scale=1">

<a id="a11y-09"></a>
### A11Y-09 — Iframe Google Maps sans titre

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `contact.html`:32
- **Référence** : WCAG 4.1.2, 2.4.1 / RGAA 2.1
- **Impact** : Le cadre est annoncé sans intitulé, l'utilisateur ne sait pas ce qu'il contient ni s'il doit l'explorer.

```
<iframe class="carte" src="https://www.google.com/maps/embed/..." width="600" height="400"></iframe>
```

**Correction** : <iframe title="Carte : emplacement du club à Montreuil" ...> et garder l'adresse en texte (déjà dans le pied de page).

<a id="a11y-10"></a>
### A11Y-10 — Vidéo d'arrière-plan en lecture automatique sans contrôle ni alternative

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:31
- **Référence** : WCAG 2.2.2, 2.3.3 / RGAA 4.10, 13.8
- **Impact** : Mouvement en boucle de plus de 5 s impossible à mettre en pause (gêne, troubles de l'attention/vestibulaires), pas de bouton, pas de prefers-reduced-motion, pas de piste de description si la vidéo porte du sens.

```
<video src=".../presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
```

**Correction** : Ajouter un bouton Pause/Lecture accessible, ne pas autoplay si @media (prefers-reduced-motion: reduce) (poster fixe), ajouter aria-hidden="true" si purement décorative.

<a id="a11y-11"></a>
### A11Y-11 — Hiérarchie des titres : deux h1 et sauts de niveau

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:33, `index.html`:40, `index.html`:57, `index.html`:71, `index.html`:74
- **Référence** : WCAG 1.3.1, 2.4.6 / RGAA 9.1
- **Impact** : Navigation par titres brouillée (2 h1, h1→h3, h3→h5, h4 injectés sans h2/h3 parent). Le h5 est utilisé pour son style (Bebas Neue).

```
<h1>Bougez avec le COT</h1> … <h1>Actualités du club</h1> … <h3>Prochains matchs</h3> … <h5>Basket</h5> ; js/main.js crée aussi des <h4> sous un h1
```

**Correction** : Un seul h1 (hero), « Actualités du club » en h2, « Prochains matchs » et « Nos sections » en h2, cartes en h3, articles injectés en h3 ; styler via CSS (.section-carte h3).

<a id="a11y-12"></a>
### A11Y-12 — Pas de lien d'évitement, animations sans prefers-reduced-motion, lien externe sans prévenir

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:17, `css/style.css`:128, `galerie.html`:37, `js/admin.js`:10
- **Référence** : WCAG 2.4.1, 2.3.3, 3.2.5 / RGAA 12.7, 13.2
- **Impact** : Aucun lien « Aller au contenu » avant la navigation répétée ; animations non désactivables ; ouverture dans un nouvel onglet non annoncée ; alert() bloquant pour l'erreur de connexion admin (préférer un message role="alert"). Le lien actif utilise aria-current mais pas de repère visuel dédié.

```
transition: transform 0.2s; .section-carte:hover { transform: translateY(-4px) } ; <a href="https://www.facebook.com/" target="_blank"> ; alert("Mot de passe incorrect")
```

**Correction** : Ajouter <a class="sr-only sr-only-focusable" href="#contenu">Aller au contenu</a> et id="contenu" sur <main> ; @media (prefers-reduced-motion: reduce) { * { transition: none; animation: none } } ; ajouter « (nouvel onglet) » au lien ; remplacer alert par un message inline.

<a id="a11y-13"></a>
### A11Y-13 — Carrousel et résultats dynamiques non annoncés

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:41, `index.html`:49, `js/main.js`:63
- **Référence** : WCAG 4.1.3 / RGAA 7.1
- **Impact** : Le nombre de résultats de recherche et le changement de slide ne sont pas annoncés ; le carrousel n'a ni nom (role="region" aria-roledescription="carrousel") ni aria-live. Le contenu injecté via .html() avec des données d'API est aussi un risque XSS (traité dans l'axe sécurité).

```
<p id="resultat-recherche"></p> ; $("#carrousel-contenu").html('<img src="..." alt="">' + ...)
```

**Correction** : <p id="resultat-recherche" role="status"></p> ; <div class="carrousel" role="region" aria-label="Actualités à la une"> avec <div id="carrousel-contenu" aria-live="polite">.

<a id="a11y-14"></a>
### A11Y-14 — Intitulés de liens génériques « En savoir plus »

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:76, `index.html`:81, `index.html`:86
- **Référence** : WCAG 2.4.4 / RGAA 6.1
- **Impact** : Trois liens identiques vers la même page, indistinguables hors contexte (liste de liens). Ils pointent de plus vers la page contact, pas vers une page de section.

```
<a href="contact.html">En savoir plus</a>
```

**Correction** : <a href="contact.html">En savoir plus<span class="sr-only"> sur la section Basket</span></a> (ou aria-label).

<a id="a11y-15"></a>
### A11Y-15 — Tableau « Prochains matchs » sans en-têtes <th>

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:58
- **Référence** : WCAG 1.3.1 / RGAA 5.4, 5.6
- **Impact** : Les cellules de données ne sont pas associées à leurs colonnes pour les lecteurs d'écran ; pas de caption.

```
<tr><td><b>Date</b></td><td><b>Section</b></td>...
```

**Correction** : <caption>Prochains matchs</caption><thead><tr><th scope="col">Date</th>…</tr></thead><tbody>…</tbody>

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `js/main.js` (img-no-alt (carrousel injecté)) : alt="" volontaire : l'image est accompagnée d'une légende texte (titre — date), donc décorative ; pas un défaut.
- `galerie.html` (img-no-alt (séparateur)) : img/vague.svg a alt="" : correct pour une image décorative.
- `contact.html` (.sr-only (contact.html)) : Utilisation légitime : information d'accessibilité réservée aux lecteurs d'écran, la classe .sr-only est correctement définie.

</details>

## 🔒 Sécurité

**Score : 0/100** — Site statique avec des défauts de sécurité graves : secrets serveur (clé Brevo, mot de passe bénévoles) commités et servis au navigateur, contrôle d'accès de l'espace bénévoles uniquement côté client donnant accès à des données de santé, et XSS DOM via l'URL. Les données personnelles et médicales transitent en HTTP clair, et la config nginx et les dépendances sont durcies insuffisamment.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [SEC-01](#sec-01) | 🔴 critique | Clé API privée Brevo et mot de passe bénévoles en dur dans un JS public | `js/config.js`:5, `js/config.js`:8, … (+2) |
| [SEC-02](#sec-02) | 🔴 critique | Authentification de l'espace bénévoles uniquement côté client | `js/admin.js`:6, `js/admin.js`:14, … (+1) |
| [SEC-03](#sec-03) | 🔴 critique | XSS DOM via le paramètre ?q= (innerHTML) | `js/main.js`:27 |
| [SEC-04](#sec-04) | 🔴 critique | XSS stockée potentielle dans le carrousel (jQuery .html avec données API) | `js/main.js`:71 |
| [SEC-05](#sec-05) | 🟠 majeure | Données personnelles et médicales envoyées en HTTP clair | `js/config.js`:3, `contact.html`:37, … (+2) |
| [SEC-06](#sec-06) | 🟠 majeure | Dépendances front obsolètes avec CVE connues | `package.json`:8, `index.html`:9, … (+1) |
| [SEC-07](#sec-07) | 🟠 majeure | Configuration nginx permissive : autoindex, CORS *, version exposée, pas d'en-têtes de sécurité | `nginx.conf`:8, `nginx.conf`:9, … (+1) |
| [SEC-08](#sec-08) | 🟡 mineure | Ressources CDN chargées sans SRI | `index.html`:9, `index.html`:11, … (+6) |
| [SEC-09](#sec-09) | 🟡 mineure | Clé Google Maps non restreinte visible dans le code | `contact.html`:33, `js/config.js`:4 |
| [SEC-10](#sec-10) | 🟡 mineure | Pas de lockfile et iframe/scripts sans politique | `package.json`, `contact.html`:32 |
| [SEC-11](#sec-11) | 🟡 mineure | Données personnelles du formulaire d'inscription journalisées dans la console | `js/inscription.js`:20 |
| [SEC-12](#sec-12) | 🟡 mineure | Liens target="_blank" sans rel="noopener" | `galerie.html`:38 |

<a id="sec-01"></a>
### SEC-01 — Clé API privée Brevo et mot de passe bénévoles en dur dans un JS public

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `js/config.js`:5, `js/config.js`:8, `admin.html`:24, `index.html`:96
- **Référence** : OWASP A02/A05 / CWE-798 / CWE-200
- **Impact** : N'importe quel visiteur ouvre js/config.js, récupère la clé Brevo (envoi d'e-mails/contacts au nom du club, lecture de la base de contacts) et le mot de passe bénévoles ; ils sont aussi dans l'historique git.

```
brevoApiKey: "xkeysib-4f1c…(masqué)",
  motDePasseBenevoles: "Tilleuls…(masqué)"
```

**Correction** : Révoquer immédiatement la clé Brevo et changer le mot de passe ; ne jamais exposer de clé privée côté navigateur : appeler Brevo depuis le backend (variables d'environnement) et purger l'historique git (git filter-repo). Retirer ces champs de config.js.

<a id="sec-02"></a>
### SEC-02 — Authentification de l'espace bénévoles uniquement côté client

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `js/admin.js`:6, `js/admin.js`:14, `admin.html`:19
- **Référence** : OWASP A01/A07 / CWE-603 / CWE-306
- **Impact** : Le mot de passe est lisible dans config.js, et il suffit d'exécuter localStorage.setItem('benevole','oui') (ou de lire le HTML) pour obtenir les liens de téléchargement du fichier des adhérents et des certificats médicaux (données de santé), sans authentification serveur apparente sur ces URL.

```
if (saisie === CONFIG.motDePasseBenevoles) { localStorage.setItem("benevole", "oui"); … }
if (localStorage.getItem("benevole") === "oui") { tableau-bord.hidden = false }
```

**Correction** : Authentifier côté serveur (session/JWT avec cookie HttpOnly, Secure, SameSite) et protéger les endpoints /export/* par contrôle d'accès serveur ; ne pas mettre les liens dans le HTML servi publiquement.

<a id="sec-03"></a>
### SEC-03 — XSS DOM via le paramètre ?q= (innerHTML)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `js/main.js`:27
- **Référence** : OWASP A03 / CWE-79
- **Impact** : Un attaquant envoie le lien index.html?q=<img src=x onerror=…> ; le script s'exécute dans le site du club (vol du localStorage, redirection, hameçonnage).

```
var q = new URLSearchParams(location.search).get("q");
… .innerHTML = trouvees.length + " résultat(s) pour <strong>" + q + "</strong>";
```

**Correction** : Utiliser textContent : const el = document.getElementById('resultat-recherche'); el.textContent = ''; el.append(trouvees.length + ' résultat(s) pour '); const s = document.createElement('strong'); s.textContent = q; el.append(s);

<a id="sec-04"></a>
### SEC-04 — XSS stockée potentielle dans le carrousel (jQuery .html avec données API)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `js/main.js`:71
- **Référence** : OWASP A03 / CWE-79
- **Impact** : Un titre ou une URL d'image d'actualité contenant du HTML/JS (saisie via le back-office ou API compromise ; l'API est jointe en HTTP donc modifiable par un attaquant réseau) s'exécute chez tous les visiteurs de l'accueil.

```
$("#carrousel-contenu").html('<img src="' + a.image + '" alt="">' + "<p>" + a.titre + …)
```

**Correction** : Construire les nœuds avec createElement/textContent (comme afficherActualites) et valider que a.image est une URL http(s) ou chemin relatif.

<a id="sec-05"></a>
### SEC-05 — Données personnelles et médicales envoyées en HTTP clair

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `js/config.js`:3, `contact.html`:37, `js/inscription.js`:22, `nginx.conf`:2
- **Référence** : OWASP A02 / CWE-319
- **Impact** : L'inscription (nom, naissance, adresse, allergies, certificat médical) et les messages de contact sont interceptables/modifiables par tout attaquant sur le réseau ; absence de HTTPS et HSTS sur le site lui-même.

```
apiUrl: "http://api.club-tilleuls.example"; <form action="http://api.club-tilleuls.example/contact">; nginx: listen 80 uniquement
```

**Correction** : Passer en https:// partout (apiUrl, action du formulaire), configurer nginx avec listen 443 ssl, redirection 301 depuis le port 80 et Strict-Transport-Security.

<a id="sec-06"></a>
### SEC-06 — Dépendances front obsolètes avec CVE connues

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `package.json`:8, `index.html`:9, `inscription.html`:8
- **Référence** : OWASP A06 / CWE-1104
- **Impact** : Les failles XSS de jQuery/Bootstrap et les prototype pollution/ReDoS de lodash/moment sont exploitables avec des données contrôlées par un attaquant (le site passe du HTML via .html()).

```
bootstrap 3.3.7 (abandonné, XSS CVE-2018-14040/14041/14042, CVE-2019-8331) ; jquery 3.4.1 (CVE-2020-11022/11023) ; lodash 4.17.15 (CVE-2020-8203, CVE-2021-23337) ; moment 2.29.1 (CVE-2022-24785 path traversal, CVE-2022-31129 ReDoS)
```

**Correction** : Mettre à jour : jquery >=3.5.0 (idéalement 3.7.x), lodash >=4.17.21, moment >=2.30.1 (ou date-fns/Intl), migrer vers bootstrap 5.3.x.

<a id="sec-07"></a>
### SEC-07 — Configuration nginx permissive : autoindex, CORS *, version exposée, pas d'en-têtes de sécurité

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `nginx.conf`:8, `nginx.conf`:9, `nginx.conf`:13
- **Référence** : OWASP A05 / CWE-548 / CWE-16
- **Impact** : autoindex expose le listing des répertoires (js/config.js, .git si présent dans la racine, fichiers oubliés) ; la version nginx facilite le ciblage ; aucun CSP, X-Content-Type-Options, X-Frame-Options ni HSTS n'atténue les XSS ci-dessus.

```
server_tokens on;
autoindex on;
add_header Access-Control-Allow-Origin *;
```

**Correction** : server_tokens off; autoindex off; supprimer l'en-tête CORS * (ou lister les origines nécessaires) ; ajouter add_header Content-Security-Policy "default-src 'self'; …" always; X-Content-Type-Options nosniff; X-Frame-Options DENY; Referrer-Policy; bloquer location ~ /\.git { deny all; }.

<a id="sec-08"></a>
### SEC-08 — Ressources CDN chargées sans SRI

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:9, `index.html`:11, `index.html`:12, `index.html`:13, `index.html`:14, `inscription.html`:8, `inscription.html`:10, `inscription.html`:11
- **Référence** : OWASP A08 / CWE-353
- **Impact** : Si le CDN est compromis, un script malveillant s'exécute sur toutes les pages, y compris le formulaire d'inscription.

```
<script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js"></script>
```

**Correction** : Ajouter integrity="sha384-…" crossorigin="anonymous" ou, mieux, héberger les bibliothèques localement via npm.

<a id="sec-09"></a>
### SEC-09 — Clé Google Maps non restreinte visible dans le code

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `contact.html`:33, `js/config.js`:4
- **Référence** : OWASP A05 / CWE-798
- **Impact** : Une clé publique non restreinte par référent HTTP peut être réutilisée par un tiers sur son site et générer de la facturation sur le compte du club.

```
src="https://www.google.com/maps/embed/v1/place?key=AIzaSyB7c2Wq…(masqué)&q=Montreuil"
```

**Correction** : Restreindre la clé dans la console Google Cloud (référents HTTP www.club-tilleuls… et API Maps Embed uniquement), plafonner le quota ; supprimer la copie inutilisée de config.js.

<a id="sec-10"></a>
### SEC-10 — Pas de lockfile et iframe/scripts sans politique

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `package.json`, `contact.html`:32
- **Référence** : OWASP A08 / CWE-1357
- **Impact** : Installations non reproductibles (une version compromise ou cassée peut être tirée) ; l'iframe reçoit le referrer complet.

```
package.json sans package-lock.json ; dépendances de dev http-server avec ^ ; iframe Google Maps sans sandbox/referrerpolicy
```

**Correction** : Commiter package-lock.json (npm ci en CI) ; ajouter referrerpolicy="no-referrer-when-downgrade" et loading="lazy" à l'iframe.

<a id="sec-11"></a>
### SEC-11 — Données personnelles du formulaire d'inscription journalisées dans la console

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `js/inscription.js`:20
- **Référence** : OWASP A09 / CWE-532
- **Impact** : Nom, naissance, adresse et allergies de mineurs potentiels apparaissent dans la console (extensions, support à distance, captures).

```
console.log("Inscription :", Object.fromEntries(donnees));
```

**Correction** : Supprimer ce console.log.

<a id="sec-12"></a>
### SEC-12 — Liens target="_blank" sans rel="noopener"

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `galerie.html`:38
- **Référence** : CWE-1022
- **Impact** : Faible : les navigateurs récents appliquent noopener par défaut, mais les anciens permettent window.opener.location (tabnabbing).

```
<a href="https://www.facebook.com/" target="_blank">
```

**Correction** : Ajouter rel="noopener noreferrer".

<details><summary>2 faux positifs du pré-scan écartés par l'agent</summary>

- `js/ancien-carrousel.js` (xss-innerhtml) : innerHTML = "" vide seulement le conteneur, aucune donnée utilisateur injectée.
- `js/config.js` (secret:google-api-key) : Fusionné avec la clé Google Maps du constat SEC-09 (clé publique navigateur, mineure) ; le secret critique est la clé Brevo (SEC-01).

</details>

## 🌱 Green IT

**Score : 0/100** — Le site est très lourd pour une vitrine : 5 PNG non optimisés (~11 Mo, dont 4 photos > 2 Mo), ~1,3 Mo de JS/CSS non minifiés chargés depuis des CDN pour des usages triviaux (lodash, moment, bootstrap, jQuery), une vidéo 4K en autoplay, un polling toutes les 2 s et un N+1 réseau au chargement. Le serveur nginx désactive gzip et le cache, ce qui amplifie chaque défaut.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [GREEN-01](#green-01) | 🔴 critique | Photos de galerie PNG de 2,1 à 2,8 Mo, sans lazy-loading ni srcset | `img/galerie-1.png`, `img/galerie-2.png`, … (+3) |
| [GREEN-02](#green-02) | 🔴 critique | Polling des scores toutes les 2 secondes | `js/main.js`:105, `js/config.js`:6 |
| [GREEN-03](#green-03) | 🟠 majeure | Scripts CDN non minifiés chargés pour des usages triviaux (lodash, moment, jQuery, bootstrap.js) | `index.html`:11, `index.html`:12, … (+5) |
| [GREEN-04](#green-04) | 🟠 majeure | Logo PNG de 858 Ko (800x800) affiché en petit, chargé sur chaque page | `img/logo.png`, `index.html`:18, … (+3) |
| [GREEN-05](#green-05) | 🟠 majeure | Nginx : compression désactivée et cache désactivé sur les images | `nginx.conf`:17, `nginx.conf`:21 |
| [GREEN-06](#green-06) | 🟠 majeure | Vidéo 4K en autoplay en boucle sur la page d'accueil | `index.html`:31 |
| [GREEN-07](#green-07) | 🟠 majeure | Requête N+1 : même endpoint /actualites appelé une fois par catégorie | `js/main.js`:33 |
| [GREEN-08](#green-08) | 🟡 mineure | Quatre familles de polices Google Fonts en variable (100-900) sur toutes les pages | `index.html`:8, `galerie.html`:7, … (+3) |
| [GREEN-09](#green-09) | 🟡 mineure | Absence de lazy-loading et de dimensions sur les images ; code mort chargé | `galerie.html`:25, `index.html`:18, … (+3) |
| [GREEN-10](#green-10) | 🟡 mineure | console.log de données d'inscription et CSS/JS non minifiés | `js/inscription.js`:23, `css/style.css`, … (+1) |
| [GREEN-11](#green-11) | 🟡 mineure | Écouteur de scroll coûteux (lecture de layout pour chaque carte à chaque événement) | `js/main.js`:96 |

<a id="green-01"></a>
### GREEN-01 — Photos de galerie PNG de 2,1 à 2,8 Mo, sans lazy-loading ni srcset

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `img/galerie-1.png`, `img/galerie-2.png`, `img/galerie-3.png`, `img/galerie-4.png`, `galerie.html`:25
- **Référence** : RGESN 4.2 / GreenIT.fr BP 21, 25 (optimiser les images)
- **Impact** : ≈10,3 Mo transférés pour afficher la galerie, tout chargé d'emblée (photos au format PNG sans perte, inadapté aux photographies). Forte consommation de données mobile et d'énergie.

```
galerie-1..4.png : 2156 / 2847 / 2845 / 2485 Ko (1200x900, PNG RGB). <img src="img/galerie-1.png"> sans width/height, loading, srcset
```

**Correction** : Convertir en AVIF/WebP (≈100-200 Ko chacune, soit ~95 % d'économie, ~9,5 Mo), générer plusieurs largeurs : <picture><source type="image/avif" srcset="img/galerie-1-480.avif 480w, img/galerie-1-1200.avif 1200w" sizes="(max-width:600px) 100vw, 50vw"><img src="img/galerie-1-1200.webp" alt="..." width="1200" height="900" loading="lazy" decoding="async"></picture>

<a id="green-02"></a>
### GREEN-02 — Polling des scores toutes les 2 secondes

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `js/main.js`:105, `js/config.js`:6
- **Référence** : RGESN 6.2 / GreenIT.fr BP 33
- **Impact** : 30 requêtes/minute par onglet ouvert, même en arrière-plan ou sans match en cours (1 800 requêtes/heure) ; aucune pause quand l'onglet est caché.

```
setInterval(rafraichirScores, CONFIG.rafraichissementScores); // rafraichissementScores: 2000
```

**Correction** : Passer à ≥ 30-60 s, suspendre si document.hidden, ne poller qu'en période de match, ou utiliser SSE/WebSocket : setInterval(() => { if (!document.hidden) rafraichirScores(); }, 60000);

<a id="green-03"></a>
### GREEN-03 — Scripts CDN non minifiés chargés pour des usages triviaux (lodash, moment, jQuery, bootstrap.js)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:11, `index.html`:12, `index.html`:13, `index.html`:14, `inscription.html`:10, `inscription.html`:11, `js/main.js`:24
- **Référence** : RGESN 5.1 / GreenIT.fr BP 5, 6, 7, 13
- **Impact** : Environ 1,3 Mo de JS non minifié (jquery ~280 Ko, bootstrap.js ~110 Ko, lodash ~540 Ko, moment-with-locales ~410 Ko) pour quelques appels remplaçables par du JS natif. bootstrap.js est chargé alors qu'aucun composant JS Bootstrap n'est utilisé. Bloquant le rendu (scripts dans <head> sans defer). Bootstrap 3 CSS non minifié (~120 Ko) pour quelques classes. Gain estimé : ~1,3 Mo → 0 Ko de dépendances (≈ 4 requêtes + 1 CSS en moins sur l'accueil).

```
jquery.js 3.4.1, bootstrap.js 3.3.7, lodash.js 4.17.15, moment-with-locales.js 2.29.1 (versions non .min). Usage réel : _.filter, _.flatten, _.sortBy ; moment().format() ; moment().locale ; $(...).html/.text/.css/.on
```

**Correction** : Supprimer lodash (Array.filter / flat / sort), moment (Intl.DateTimeFormat('fr-FR', {dateStyle:'full'}) ; la fonction formaterDate existe déjà), bootstrap.js, et remplacer les quelques appels jQuery par du DOM natif. Supprimer bootstrap.css ou le remplacer par les quelques règles utiles dans style.css. Sinon, au minimum utiliser les versions .min.js avec defer.

<a id="green-04"></a>
### GREEN-04 — Logo PNG de 858 Ko (800x800) affiché en petit, chargé sur chaque page

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `img/logo.png`, `index.html`:18, `galerie.html`:12, `contact.html`:12, `inscription.html`:15
- **Référence** : RGESN 4.2 / GreenIT.fr BP 24
- **Impact** : 858 Ko sur chaque page (logo affiché à quelques dizaines de pixels), sans width/height (décalage de mise en page) ; avec no-store, rechargé à chaque navigation.

```
<img src="img/logo.png" class="logo"> — PNG 800x800, 858 Ko
```

**Correction** : Fournir un SVG ou un WebP/PNG 8 bits redimensionné (≈ 120-160 px, quelques Ko) : <img src="img/logo.svg" width="64" height="64" alt="..."> ; gain ≈ 850 Ko par page.

<a id="green-05"></a>
### GREEN-05 — Nginx : compression désactivée et cache désactivé sur les images

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `nginx.conf`:17, `nginx.conf`:21
- **Référence** : RGESN 5.3 / GreenIT.fr BP 1, 2, 3
- **Impact** : HTML/CSS/JS servis non compressés (~60-70 % de perte) et images de ~11 Mo retéléchargées à chaque visite, sans validation ni ETag exploitable.

```
gzip off;  location /img/ { add_header Cache-Control "no-store"; }
```

**Correction** : gzip on; gzip_types text/css application/javascript image/svg+xml application/json; (ou brotli) ; location /img/ { add_header Cache-Control "public, max-age=31536000, immutable"; } avec noms de fichiers versionnés ; idem sur css/ et js/ (max-age + hash).

<a id="green-06"></a>
### GREEN-06 — Vidéo 4K en autoplay en boucle sur la page d'accueil

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:31
- **Référence** : RGESN 4.1 / GreenIT.fr BP 31
- **Impact** : Flux 4K téléchargé et décodé en continu dès l'arrivée, sans action de l'utilisateur, ni poster, ni preload="none" ; pas de possibilité de pause. Probablement plusieurs dizaines de Mo par visite.

```
<video src=".../presentation-saison-4k.mp4" autoplay loop muted playsinline></video>
```

**Correction** : Remplacer par une image poster ; charger la vidéo sur clic : <video controls preload="none" poster="img/hero.avif" src="...-720p.mp4"></video>. Sinon version 720p courte, sans loop, et respect de prefers-reduced-motion/Save-Data.

<a id="green-07"></a>
### GREEN-07 — Requête N+1 : même endpoint /actualites appelé une fois par catégorie

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `js/main.js`:33
- **Référence** : RGESN 6.1 / GreenIT.fr BP 32 (limiter le nombre de requêtes)
- **Impact** : 5 requêtes identiques (5 catégories) téléchargeant toutes les actualités, filtrées ensuite côté client ; 4 requêtes et 4x le volume inutiles à chaque chargement de l'accueil.

```
CONFIG.categories.map(categorie => fetch(CONFIG.apiUrl + "/actualites").then(...filter(a.categorie === categorie)))
```

**Correction** : Un seul fetch, puis filtrage : fetch(CONFIG.apiUrl + '/actualites').then(r => r.json()).then(toutes => { actualites = toutes.filter(a => CONFIG.categories.includes(a.categorie)); ... })

<a id="green-08"></a>
### GREEN-08 — Quatre familles de polices Google Fonts en variable (100-900) sur toutes les pages

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:8, `galerie.html`:7, `contact.html`:7, `inscription.html`:7, `css/style.css`:94
- **Référence** : RGESN 4.3 / GreenIT.fr BP 35, 36
- **Impact** : 4 familles, deux en graisse variable complète : plusieurs centaines de Ko et des requêtes tierces (fonts.googleapis.com + gstatic) ; Pacifico et Bebas Neue sont utilisées à quelques endroits seulement.

```
family=Montserrat:wght@100..900&family=Open+Sans:wght@300..800&family=Bebas+Neue&family=Pacifico
```

**Correction** : Limiter à 1-2 familles et 2 graisses (ex. Open Sans 400;700), auto-héberger en woff2 avec font-display: swap, ou utiliser des polices système.

<a id="green-09"></a>
### GREEN-09 — Absence de lazy-loading et de dimensions sur les images ; code mort chargé

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `galerie.html`:25, `index.html`:18, `js/main.js`:76, `index.html`:69, `js/ancien-carrousel.js`:1
- **Référence** : GreenIT.fr BP 17, 80 (code mort)
- **Impact** : ancien-carrousel.js (≈1 Ko) est chargé sans jamais être utilisé (Grep : aucune occurrence de CarrouselEquipes ailleurs). Images de galerie et du carrousel dynamique sans loading="lazy". La fonction formaterDate est dupliquée dans main.js et inscription.js.

```
<img src="img/galerie-1.png">  /  <script src="js/ancien-carrousel.js"> (CarrouselEquipes jamais appelé, 'carrousel de la saison 2022')  /  $("#carrousel-contenu").html('<img src="' + a.image ...
```

**Correction** : Supprimer ancien-carrousel.js et sa balise ; ajouter loading="lazy" decoding="async" + width/height aux images hors écran (pas au logo en haut de page) ; mutualiser formaterDate.

<a id="green-10"></a>
### GREEN-10 — console.log de données d'inscription et CSS/JS non minifiés

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `js/inscription.js`:23, `css/style.css`, `js/main.js`
- **Référence** : GreenIT.fr BP 4, 5 / RGESN 5.1
- **Impact** : Log verbeux en production (contenant en plus des données personnelles) ; CSS/JS maison servis tels quels (~7 Ko, gain minifié faible mais pas de pipeline de build).

```
console.log("Inscription :", Object.fromEntries(donnees));
```

**Correction** : Supprimer le console.log ; ajouter une étape de minification (esbuild/terser/lightningcss) au déploiement.

<a id="green-11"></a>
### GREEN-11 — Écouteur de scroll coûteux (lecture de layout pour chaque carte à chaque événement)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `js/main.js`:96
- **Référence** : RGESN 5.4 / GreenIT.fr BP 66
- **Impact** : Reflow forcé à chaque événement scroll, sans throttle ni passive ; consomme du CPU/batterie sur mobile.

```
window.addEventListener("scroll", ... querySelectorAll(".section-carte").forEach(carte => getBoundingClientRect() ... style.opacity))
```

**Correction** : Utiliser IntersectionObserver (ou une animation CSS), ou {passive:true} avec requestAnimationFrame.

<details><summary>5 faux positifs du pré-scan écartés par l'agent</summary>

- `index.html` (many-third-party-scripts) : Fusionné dans GREEN-03 (même problème : 4 scripts CDN)
- `package.json` (heavy-dependency) : Fusionné dans GREEN-03 ; les dépendances npm ne sont pas bundlées (le site charge via CDN), donc impact via les balises <script>
- `galerie.html / inscription.html / contact.html / index.html` (img-no-lazy (logo)) : Le logo est dans l'en-tête, visible au premier écran : lazy-loading inapproprié ; le vrai problème est son poids (GREEN-07)
- `index.html` (autoplay-media) : Classé mineur par le scanner, relevé en majeure (vidéo 4K) dans GREEN-02 selon le barème
- `img/vague.svg` (heavy-image) : 199 octets, SVG : non problématique

</details>

## Méthodologie et traçabilité

1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, dépendances, secrets y compris dans l'historique git).
2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.
3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; repli sur le pré-scan si un agent échoue.

| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |
|---|---|---|---|---|---|---|---|
| ♿ Accessibilité | 28 | 3 | 15 | 46/46 | 5 | 59s | $0.27 |
| 🔒 Sécurité | 17 | 2 | 12 | 33/33 | 5 | 45s | $0.22 |
| 🌱 Green IT | 19 | 5 | 11 | 37/37 | 4 | 48s | $0.24 |

Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).
Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.
