# Rapport d'audit — `audit-00-echauffement`

> **Note globale : C** (62/100) · accessibilité · sécurité · green IT

| | |
|---|---|
| Dépôt | `https://github.com/RoxaneGall/audit-00-echauffement` @ `21e195e` |
| Périmètre | 9 fichiers, 4.8 Mo |
| Technologies | html, javascript |
| Généré le | 04/12/2026 09:58 par un workflow agentique (pré-scan + 3 agents Claude Code `sonnet`) |

## Synthèse

| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |
|---|---|---|---|---|
| ♿ Accessibilité | 52/100 | 1 | 5 | 2 |
| 🔒 Sécurité | 78/100 | 1 | 0 | 3 |
| 🌱 Green IT | 55/100 | 2 | 2 | 2 |
| **Total** | **62/100** | **4** | **7** | **7** |

- ♿ **Accessibilité** : Petite page statique avec de nombreux défauts d'accessibilité de base : le bouton « Commander » est une div cliquable inaccessible au clavier, l'attribut lang est absent, le champ e-mail n'a pas de label, le logo n'a pas d'alt, deux textes ont un contraste très insuffisant et le focus est supprimé sur les champs et boutons. Les points positifs : title présent, landmarks header/main/footer, alt correct sur l'image hero, alt vide sur le séparateur décoratif, viewport sans blocage du zoom.
- 🔒 **Sécurité** : Petit site statique sans backend : la surface d'attaque est réduite, mais une XSS DOM exploitable via le paramètre d'URL ?prenom= est présente. Une clé Google Maps est codée en dur côté client, et les ressources tierces (jQuery) sont chargées sans SRI ni CSP.
- 🌱 **Green IT** : Petit site statique dont le poids (~4,8 Mo) est dominé par deux PNG non optimisés (devanture 3,9 Mo, logo 775 Ko). Un polling toutes les secondes sur horaires.json génère ~86 400 requêtes/jour/visiteur ouvert. jQuery non minifié est chargé pour 3 appels triviaux, et les polices et la carte Google sont chargées sans nécessité.

## Plan d'action prioritaire

| # | Axe | Problème | Sévérité | Emplacements |
|---|---|---|---|---|
| 1 | ♿ | [Bouton « Commander » = div cliquable, inutilisable au clavier](#a11y-01) | 🔴 critique | 2 |
| 2 | 🔒 | [XSS DOM via le paramètre d'URL « prenom » injecté dans innerHTML](#sec-01) | 🔴 critique | 2 |
| 3 | 🌱 | [Polling toutes les secondes sur horaires.json](#green-01) | 🔴 critique | 2 |
| 4 | 🌱 | [Image hero de 3,9 Mo en PNG non optimisé](#green-02) | 🔴 critique | 2 |
| 5 | 🌱 | [jQuery 3.7.1 non minifié (~280 Ko) pour 3 usages triviaux](#green-03) | 🟠 majeure | 4 |
| 6 | 🌱 | [Logo PNG de 775 Ko affiché à 120 px](#green-04) | 🟠 majeure | 3 |
| 7 | ♿ | [Contrastes insuffisants (slogan et mentions légales)](#a11y-02) | 🟠 majeure | 2 |
| 8 | ♿ | [Indicateur de focus supprimé sur champs et boutons](#a11y-03) | 🟠 majeure | 2 |
| 9 | ♿ | [Champ e-mail de la newsletter sans label](#a11y-04) | 🟠 majeure | 1 |
| 10 | ♿ | [Attribut lang absent sur <html>](#a11y-05) | 🟠 majeure | 1 |

## ♿ Accessibilité

**Score : 52/100** — Petite page statique avec de nombreux défauts d'accessibilité de base : le bouton « Commander » est une div cliquable inaccessible au clavier, l'attribut lang est absent, le champ e-mail n'a pas de label, le logo n'a pas d'alt, deux textes ont un contraste très insuffisant et le focus est supprimé sur les champs et boutons. Les points positifs : title présent, landmarks header/main/footer, alt correct sur l'image hero, alt vide sur le séparateur décoratif, viewport sans blocage du zoom.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🔴 critique | Bouton « Commander » = div cliquable, inutilisable au clavier | `index.html`:40, `style.css`:49 |
| [A11Y-02](#a11y-02) | 🟠 majeure | Contrastes insuffisants (slogan et mentions légales) | `style.css`:28, `style.css`:78 |
| [A11Y-03](#a11y-03) | 🟠 majeure | Indicateur de focus supprimé sur champs et boutons | `style.css`:63, `style.css`:64 |
| [A11Y-04](#a11y-04) | 🟠 majeure | Champ e-mail de la newsletter sans label | `index.html`:49 |
| [A11Y-05](#a11y-05) | 🟠 majeure | Attribut lang absent sur <html> | `index.html`:2 |
| [A11Y-06](#a11y-06) | 🟠 majeure | Image du logo sans attribut alt | `index.html`:13 |
| [A11Y-07](#a11y-07) | 🟡 mineure | Statut d'ouverture, retour du formulaire et carte non annoncés/nommés | `index.html`:33, `script.js`:31, … (+2) |
| [A11Y-08](#a11y-08) | 🟡 mineure | Hiérarchie de titres incohérente (h1 → h4 → h2) | `index.html`:24, `style.css`:19 |

<a id="a11y-01"></a>
### A11Y-01 — Bouton « Commander » = div cliquable, inutilisable au clavier

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `index.html`:40, `style.css`:49
- **Référence** : WCAG 2.1.1 Clavier, 4.1.2 Nom, rôle, valeur / RGAA 7.1, 7.3
- **Impact** : Une div n'est ni focalisable ni activable au clavier (Tab/Entrée/Espace) et n'a pas de rôle bouton pour les lecteurs d'écran : la fonctionnalité de commande (affichage du numéro de téléphone) est inaccessible aux utilisateurs clavier et aux technologies d'assistance. Le panneau révélé n'est en outre pas lié au bouton (pas d'aria-expanded/aria-controls).

```
<div class="bouton" onclick="ouvrirCommande()">Commander</div>
```

**Correction** : Utiliser un vrai bouton : <button type="button" class="bouton" id="btn-commande" aria-expanded="false" aria-controls="panneau-commande">Commander</button> ; dans ouvrirCommande(), mettre aria-expanded="true" sur le bouton. Ajouter dans le CSS : border:0; font:inherit; et un style :focus-visible.

<a id="a11y-02"></a>
### A11Y-02 — Contrastes insuffisants (slogan et mentions légales)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `style.css`:28, `style.css`:78
- **Référence** : WCAG 1.4.3 Contraste minimum / RGAA 3.2
- **Impact** : Ratios estimés : slogan ≈ 1,74:1 ; mentions ≈ 1,47:1, très en dessous des 4,5:1 requis pour du texte courant. Texte quasi illisible pour les personnes malvoyantes ou en plein soleil ; mentions en petit corps (0,8rem), donc pire encore.

```
.slogan { color: #c9bfb3 } et .mentions { color: #d8d0c6; font-size: 0.8rem } sur fond #fffaf2
```

**Correction** : .slogan { color: #6b5a48; } /* ≈ 6,3:1 sur #fffaf2 */ .mentions { color: #6b5a48; }

<a id="a11y-03"></a>
### A11Y-03 — Indicateur de focus supprimé sur champs et boutons

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `style.css`:63, `style.css`:64
- **Référence** : WCAG 2.4.7 Focus visible, 2.4.11 / RGAA 10.7
- **Impact** : Aucun style de remplacement : les utilisateurs clavier ne voient plus où se trouve le focus sur le champ e-mail et le bouton « S'inscrire ».

```
input:focus, button:focus { outline: none; }
```

**Correction** : Supprimer la règle, ou : input:focus-visible, button:focus-visible, .bouton:focus-visible { outline: 3px solid #8b4513; outline-offset: 2px; }

<a id="a11y-04"></a>
### A11Y-04 — Champ e-mail de la newsletter sans label

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:49
- **Référence** : WCAG 1.3.1, 3.3.2, 4.1.2 / RGAA 11.1
- **Impact** : Le placeholder n'est pas un label : il disparaît à la saisie, a un contraste faible et n'est pas fiable comme nom accessible. Pas non plus d'autocomplete ni de required. Le retour d'erreur est absent.

```
<input type="email" name="email" placeholder="Votre e-mail">
```

**Correction** : <label for="email">Votre e-mail</label>
<input type="email" id="email" name="email" autocomplete="email" required placeholder="nom@exemple.fr">

<a id="a11y-05"></a>
### A11Y-05 — Attribut lang absent sur <html>

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:2
- **Référence** : WCAG 3.1.1 / RGAA 8.3
- **Impact** : Les lecteurs d'écran ne savent pas dans quelle langue prononcer le contenu (risque de lecture avec une voix/prononciation anglaise d'un texte français).

```
<html>
```

**Correction** : <html lang="fr">

<a id="a11y-06"></a>
### A11Y-06 — Image du logo sans attribut alt

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:13
- **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Impact** : Sans alt, les lecteurs d'écran annoncent le nom de fichier. Le logo porte la marque ; il est de plus suivi du h1 au texte identique.

```
<img src="img/logo.png" class="logo">
```

**Correction** : <img src="img/logo.png" class="logo" alt="Logo Au Fournil des Lilas"> (ou alt="" si l'on juge qu'il est redondant avec le h1)

<a id="a11y-07"></a>
### A11Y-07 — Statut d'ouverture, retour du formulaire et carte non annoncés/nommés

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:33, `script.js`:31, `script.js`:54, `index.html`:56
- **Référence** : WCAG 4.1.3 Messages d'état, 3.3.1, 1.1.1 / RGAA 7.5, 11.10
- **Impact** : Le statut est réécrit chaque seconde sans région live adaptée ; la confirmation d'inscription passe par alert() (bloquant, aucune validation ni erreur annoncée) ; la carte Google Maps n'a ni nom accessible ni alternative textuelle (l'adresse n'est donnée qu'en pied de page).

```
<p id="statut-ouverture">Chargement…</p> ; alert("Merci, à bientôt dans la gazette !") ; <div id="carte"></div>
```

**Correction** : Ajouter role="status" sur un conteneur de message de formulaire et y écrire la confirmation/les erreurs à la place de alert() ; ne mettre à jour le statut que s'il change (et avec aria-live="polite") ; <div id="carte" role="region" aria-label="Carte : 12 rue des Lilas, 75019 Paris"> et reprendre l'adresse en texte dans la section.

<a id="a11y-08"></a>
### A11Y-08 — Hiérarchie de titres incohérente (h1 → h4 → h2)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:24, `style.css`:19
- **Référence** : WCAG 1.3.1, 2.4.6 / RGAA 9.1
- **Impact** : Saut de niveau h1 → h4 : la structure de navigation par titres est faussée ; le niveau a probablement été choisi pour le style.

```
<h4>Bienvenue</h4> placé entre le h1 et des h2
```

**Correction** : <h2>Bienvenue</h2> et gérer l'apparence par CSS (retirer h4 du sélecteur « h2, h4 » si besoin).

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `index.html` (img-no-alt) : Ligne 20 (hero) a un alt pertinent et ligne 28 (séparateur) un alt="" correct car décoratif : seul le logo (ligne 13) est retenu.
- `style.css` (low-contrast (sévérité scanner critique)) : Constat confirmé mais reclassé en majeure selon le barème (contraste < 4.5:1 sur texte courant).
- `style.css` (prefers-reduced-motion / zoom) : Aucune animation/transition ; viewport sans user-scalable=no ni maximum-scale : rien à signaler.

</details>

## 🔒 Sécurité

**Score : 78/100** — Petit site statique sans backend : la surface d'attaque est réduite, mais une XSS DOM exploitable via le paramètre d'URL ?prenom= est présente. Une clé Google Maps est codée en dur côté client, et les ressources tierces (jQuery) sont chargées sans SRI ni CSP.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [SEC-01](#sec-01) | 🔴 critique | XSS DOM via le paramètre d'URL « prenom » injecté dans innerHTML | `script.js`:11, `script.js`:13 |
| [SEC-02](#sec-02) | 🟡 mineure | Clé d'API Google Maps codée en dur dans le JavaScript client | `script.js`:1, `script.js`:41 |
| [SEC-03](#sec-03) | 🟡 mineure | jQuery chargé depuis un CDN sans SRI (et sans crossorigin) | `index.html`:9 |
| [SEC-04](#sec-04) | 🟡 mineure | Aucune politique de sécurité de contenu (CSP) ni en-têtes de sécurité | `index.html`:3 |

<a id="sec-01"></a>
### SEC-01 — XSS DOM via le paramètre d'URL « prenom » injecté dans innerHTML

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `script.js`:11, `script.js`:13
- **Référence** : OWASP A03:2021 / CWE-79
- **Impact** : Un attaquant envoie un lien du type index.html?prenom=<img src=x onerror=...> ; le script s'exécute dans le navigateur de la victime, qui peut être redirigée vers un faux site ou voir son contenu altéré.

```
const prenom = params.get("prenom");
if (prenom) {
  document.getElementById("message-accueil").innerHTML =
    "Bonjour " + prenom + ", ravi de vous revoir !";
```

**Correction** : Utiliser textContent au lieu de innerHTML :
document.getElementById("message-accueil").textContent = "Bonjour " + prenom + ", ravi de vous revoir !";

<a id="sec-02"></a>
### SEC-02 — Clé d'API Google Maps codée en dur dans le JavaScript client

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `script.js`:1, `script.js`:41
- **Référence** : OWASP A05:2021 / CWE-798
- **Impact** : La clé est visible de tous et dans l'historique git ; si elle n'est pas restreinte (référents HTTP, API autorisées), un tiers peut la réutiliser et générer des coûts de quota sur le compte de la boulangerie.

```
const MAPS_API_KEY = "AIzaSyD4…(masqué)";
```

**Correction** : Restreindre la clé dans la console Google Cloud (référents HTTP du domaine + uniquement l'API Maps JavaScript) et définir un quota/budget d'alerte. Régénérer la clé si elle n'était pas restreinte.

<a id="sec-03"></a>
### SEC-03 — jQuery chargé depuis un CDN sans SRI (et sans crossorigin)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:9
- **Référence** : OWASP A08:2021 / CWE-353
- **Impact** : Si le CDN est compromis, un script malveillant s'exécute sur toutes les pages du site avec les mêmes droits que le code du site.

```
<script src="https://code.jquery.com/jquery-3.7.1.js"></script>
```

**Correction** : Ajouter integrity="sha384-…" crossorigin="anonymous" (hash publié sur jquery.com), ou héberger la bibliothèque localement. À l'usage trivial qu'en fait le site, on peut aussi s'en passer.

<a id="sec-04"></a>
### SEC-04 — Aucune politique de sécurité de contenu (CSP) ni en-têtes de sécurité

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:3
- **Référence** : OWASP A05:2021 / CWE-693
- **Impact** : Sans CSP, la XSS de SEC-01 n'est pas atténuée : un script injecté peut charger n'importe quelle ressource externe et exfiltrer des données.

```
Aucune balise <meta http-equiv="Content-Security-Policy"> ; scripts de jquery.com et maps.googleapis.com, polices Google, autorisés sans restriction.
```

**Correction** : Définir une CSP côté serveur (ou meta) : default-src 'self'; script-src 'self' https://code.jquery.com https://maps.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://maps.gstatic.com https://maps.googleapis.com. Ajouter aussi X-Content-Type-Options et HSTS au niveau du serveur.

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `script.js` (secret:hardcoded-credential) : Doublon de secret:google-api-key : même ligne, même clé Maps, regroupé dans SEC-02.
- `script.js` (secret:google-api-key (criticité critique)) : Clé Maps JavaScript destinée au navigateur (publique par conception), rétrogradée en mineure ; aucun secret serveur trouvé.
- `script.js` (fetch horaires.json) : Fichier local de même origine, contenu rendu via .text() de jQuery (échappé) : pas d'injection.

</details>

## 🌱 Green IT

**Score : 55/100** — Petit site statique dont le poids (~4,8 Mo) est dominé par deux PNG non optimisés (devanture 3,9 Mo, logo 775 Ko). Un polling toutes les secondes sur horaires.json génère ~86 400 requêtes/jour/visiteur ouvert. jQuery non minifié est chargé pour 3 appels triviaux, et les polices et la carte Google sont chargées sans nécessité.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [GREEN-01](#green-01) | 🔴 critique | Polling toutes les secondes sur horaires.json | `script.js`:59, `script.js`:27 |
| [GREEN-02](#green-02) | 🔴 critique | Image hero de 3,9 Mo en PNG non optimisé | `img/devanture.png`, `index.html`:20 |
| [GREEN-03](#green-03) | 🟠 majeure | jQuery 3.7.1 non minifié (~280 Ko) pour 3 usages triviaux | `index.html`:9, `script.js`:31, … (+2) |
| [GREEN-04](#green-04) | 🟠 majeure | Logo PNG de 775 Ko affiché à 120 px | `img/logo.png`, `index.html`:13, … (+1) |
| [GREEN-05](#green-05) | 🟡 mineure | Carte Google Maps chargée immédiatement et images sans lazy-loading/dimensions | `script.js`:60, `script.js`:39, … (+2) |
| [GREEN-06](#green-06) | 🟡 mineure | Trois familles de polices, graisses 100-900 chargées | `index.html`:7, `style.css`:14, … (+1) |

<a id="green-01"></a>
### GREEN-01 — Polling toutes les secondes sur horaires.json

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `script.js`:59, `script.js`:27
- **Référence** : RGESN 4.x (limiter les requêtes) / GreenIT BP 'Limiter le nombre de requêtes HTTP'
- **Impact** : Une requête par seconde et par onglet ouvert (3 600 requêtes/h, ~86 400/jour), sans pause quand l'onglet est caché. Pour un statut ouvert/fermé qui change au plus deux fois par jour, c'est un gaspillage réseau, serveur et batterie.

```
setInterval(rafraichirStatut, 1000); // rafraichirStatut() -> fetch("horaires.json")
```

**Correction** : Supprimer le polling : calculer le statut côté client à partir de HORAIRES (déjà présent dans script.js), ou au pire interroger toutes les 5 à 10 min et seulement si document.visibilityState === 'visible'. Ex. : setInterval(() => { if (!document.hidden) rafraichirStatut(); }, 300000); avec en-têtes Cache-Control sur horaires.json.

<a id="green-02"></a>
### GREEN-02 — Image hero de 3,9 Mo en PNG non optimisé

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `img/devanture.png`, `index.html`:20
- **Référence** : RGESN 3.x / GreenIT BP 'Optimiser les images'
- **Impact** : Représente ~81 % du poids total de la page (4,8 Mo). Un équivalent WebP/AVIF redimensionné (≤ 1600 px) pèse typiquement 100-200 Ko, soit ~3,7 Mo économisés par visite.

```
img/devanture.png = 3920 Ko ; <img src="img/devanture.png" alt="La devanture…"> (pas de width/height, pas de srcset)
```

**Correction** : Redimensionner et convertir : cwebp -q 78 -resize 1600 0 img/devanture.png -o img/devanture-1600.webp (et AVIF). Servir via <picture><source type="image/avif" srcset="devanture-800.avif 800w, devanture-1600.avif 1600w" sizes="100vw"><source type="image/webp" srcset="…"><img src="devanture-1600.jpg" width="1600" height="900" alt="…"></picture>.

<a id="green-03"></a>
### GREEN-03 — jQuery 3.7.1 non minifié (~280 Ko) pour 3 usages triviaux

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `index.html`:9, `script.js`:31, `script.js`:36, `script.js`:52
- **Référence** : GreenIT BP 'Éviter les frameworks/bibliothèques inutiles' / RGESN 4.x
- **Impact** : Version non minifiée (~280 Ko contre ~87 Ko minifiée, ~30 Ko gzip) chargée en <head> sans defer (bloque le rendu) pour trois appels remplaçables par du JS natif. Gain : ~280 Ko et une requête tierce en moins.

```
<script src="https://code.jquery.com/jquery-3.7.1.js"></script> ; $("#statut-ouverture").text(...) ; $("#panneau-commande").removeAttr("hidden") ; $("#form-newsletter").on("submit", ...)
```

**Correction** : Supprimer jQuery : document.getElementById('statut-ouverture').textContent = …; document.getElementById('panneau-commande').hidden = false; document.getElementById('form-newsletter').addEventListener('submit', …). À défaut, utiliser jquery-3.7.1.min.js avec defer et SRI.

<a id="green-04"></a>
### GREEN-04 — Logo PNG de 775 Ko affiché à 120 px

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `img/logo.png`, `index.html`:13, `style.css`:24
- **Référence** : GreenIT BP 'Dimensionner les images' / RGESN 3.x
- **Impact** : Image de 200 Ko-1 Mo affichée en 120 px de large : ~750 Ko inutiles à chaque chargement. Un logo en SVG ou un WebP 240 px pèserait < 15 Ko. Pas d'attributs width/height ni d'alt (décalage de mise en page).

```
<img src="img/logo.png" class="logo"> ; .logo { width: 120px; }
```

**Correction** : Vectoriser en SVG ou exporter un WebP/PNG 240×240 (2x) : <img src="img/logo.svg" width="120" height="120" alt="Au Fournil des Lilas" class="logo">.

<a id="green-05"></a>
### GREEN-05 — Carte Google Maps chargée immédiatement et images sans lazy-loading/dimensions

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `script.js`:60, `script.js`:39, `index.html`:28, `index.html`:56
- **Référence** : GreenIT BP 'Lazy loading' / RGESN 4.x
- **Impact** : Le SDK Google Maps (plusieurs centaines de Ko + tuiles) est téléchargé même si le visiteur ne descend jamais jusqu'à « Nous trouver ». Les images hors écran (séparateur) n'ont pas loading="lazy".

```
chargerCarte(); // exécuté au chargement, alors que <div id="carte"> est en bas de page
```

**Correction** : Charger la carte à l'entrée dans le viewport : new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { chargerCarte(); o.disconnect(); } }).observe(document.getElementById('carte')); et ajouter loading="lazy" aux images hors écran (garder le hero sans lazy).

<a id="green-06"></a>
### GREEN-06 — Trois familles de polices, graisses 100-900 chargées

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `index.html`:7, `style.css`:14, `style.css`:20
- **Référence** : GreenIT BP 'Limiter le nombre de polices' / RGESN 3.x
- **Impact** : Trois familles, Roboto en 6 graisses et Playfair en police variable complète, alors que seules la graisse normale de Roboto, Lobster (h1) et Playfair (h2/h4) sont utilisées. Dizaines de Ko et requêtes superflues vers un tiers.

```
family=Playfair+Display:wght@100..900&family=Lobster&family=Roboto:wght@100;300;400;500;700;900
```

**Correction** : Ne demander que le nécessaire : family=Roboto:wght@400&family=Lobster&family=Playfair+Display:wght@400 (voire polices système ou fichiers woff2 auto-hébergés, subset latin).

<details><summary>1 faux positifs du pré-scan écartés par l'agent</summary>

- `index.html` (img-no-lazy) : Ligne 13 : le logo est au-dessus de la ligne de flottaison, le lazy-loading serait contre-productif ; le vrai problème est son poids (GREEN-03).

</details>

## Méthodologie et traçabilité

1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, dépendances, secrets y compris dans l'historique git).
2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.
3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; repli sur le pré-scan si un agent échoue.

| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |
|---|---|---|---|---|---|---|---|
| ♿ Accessibilité | 8 | 3 | 8 | 15/15 | 5 | 39s | $0.18 |
| 🔒 Sécurité | 4 | 3 | 4 | 6/6 | 5 | 24s | $0.15 |
| 🌱 Green IT | 6 | 1 | 6 | 18/18 | 5 | 33s | $0.17 |

Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).
Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.
