# Rapport d'audit — `finale`

> **Note globale : E** (17/100) · accessibilité · sécurité · green IT

| | |
|---|---|
| Dépôt | `https://github.com/RoxaneGall/audit-finale` @ `b2d17d7` |
| Périmètre | 20 fichiers, 6.7 Mo |
| Technologies | javascript, node (express) |
| Généré le | 04/12/2026 09:54 par un workflow agentique (pré-scan + 3 agents Claude Code `sonnet`) |

## Synthèse

| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |
|---|---|---|---|---|
| ♿ Accessibilité | 42/100 | 1 | 9 | 5 |
| 🔒 Sécurité | 3/100 | 5 | 6 | 3 |
| 🌱 Green IT | 5/100 | 3 | 4 | 5 |
| **Total** | **17/100** | **9** | **19** | **13** |

- ♿ **Accessibilité** : Le site a de bonnes bases (main/header/footer, labels des formulaires, alt de la bannière) mais cumule des défauts bloquants : focus clavier supprimé partout, bouton « Réserver » qui est un lien href="#" avec onclick, état des places uniquement visuel (couleur), icônes de navigation sans nom accessible. Plusieurs contrastes sont sous 4.5:1 et le message d'erreur est vide.
- 🔒 **Sécurité** : Le dépôt présente plusieurs failles critiques exploitables sans authentification : exécution de code à distance via eval sur un paramètre d'URL, injection SQL, XSS stocké, et exposition HTTP de tout le dépôt (.env, base SQLite, code) via express.static(__dirname). Les secrets (clé d'API, secret de session) sont commités et la gestion des comptes est faible (SHA1 sans sel, IDOR, cookies non durcis, pas de CSRF, dépendances obsolètes avec CVE).
- 🌱 **Green IT** : Le site est pénalisé par ~6,5 Mo d'images PNG non optimisées (dont une de 3,3 Mo chargée sur la page d'accueil), un polling toutes les 2 s et un appel de géocodage externe séquentiel par trajet à chaque affichage de la liste. Aucun cache, aucune compression et tout le dépôt est servi en statique ; plusieurs bibliothèques sont chargées pour un usage trivial.

## Plan d'action prioritaire

| # | Axe | Problème | Sévérité | Emplacements |
|---|---|---|---|---|
| 1 | 🌱 | [Avatars PNG de 0,8 à 1,2 Mo affichés en petites vignettes](#green-01) | 🔴 critique | 5 |
| 2 | 🔒 | [Exécution de code à distance via eval() sur le paramètre ?filtre](#sec-01) | 🔴 critique | 2 |
| 3 | 🔒 | [XSS stocké dans les commentaires (sortie EJS non échappée)](#sec-02) | 🔴 critique | 2 |
| 4 | 🌱 | [Image d'accroche campus.png de 3,3 Mo](#green-02) | 🔴 critique | 2 |
| 5 | ♿ | [Indicateur de focus supprimé sur tous les liens et boutons](#a11y-01) | 🔴 critique | 1 |
| 6 | 🔒 | [Injection SQL par concaténation du paramètre ?ville](#sec-03) | 🔴 critique | 1 |
| 7 | 🔒 | [Tout le dépôt servi statiquement (.env, covoit.db, code source)](#sec-04) | 🔴 critique | 1 |
| 8 | 🔒 | [Secrets commités : .env versionné, clé d'API et secret de session en dur](#sec-05) | 🔴 critique | 1 |
| 9 | 🌱 | [Polling fetch toutes les 2 secondes](#green-03) | 🔴 critique | 1 |
| 10 | ♿ | [Places disponibles indiquées uniquement par la couleur, sans alternative textuelle](#a11y-02) | 🟠 majeure | 3 |

## ♿ Accessibilité

**Score : 42/100** — Le site a de bonnes bases (main/header/footer, labels des formulaires, alt de la bannière) mais cumule des défauts bloquants : focus clavier supprimé partout, bouton « Réserver » qui est un lien href="#" avec onclick, état des places uniquement visuel (couleur), icônes de navigation sans nom accessible. Plusieurs contrastes sont sous 4.5:1 et le message d'erreur est vide.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🔴 critique | Indicateur de focus supprimé sur tous les liens et boutons | `public/css/style.css`:73 |
| [A11Y-02](#a11y-02) | 🟠 majeure | Places disponibles indiquées uniquement par la couleur, sans alternative textuelle | `views/trajet.ejs`:8, `public/css/style.css`:57, … (+1) |
| [A11Y-03](#a11y-03) | 🟠 majeure | Bouton « Réserver » : lien href="#" avec onclick et return false | `views/trajet.ejs`:14, `public/js/carte.js`:17 |
| [A11Y-04](#a11y-04) | 🟠 majeure | Icônes de navigation sans nom accessible | `views/partials/entete.ejs`:16, `views/partials/entete.ejs`:17 |
| [A11Y-05](#a11y-05) | 🟠 majeure | Champs de recherche sans label (ville et filtre) | `views/index.ejs`:9, `views/index.ejs`:10 |
| [A11Y-06](#a11y-06) | 🟠 majeure | Message d'erreur vide, non annoncé et purement visuel | `views/index.ejs`:19, `public/css/style.css`:79 |
| [A11Y-07](#a11y-07) | 🟠 majeure | Contraste insuffisant : texte secondaire gris clair | `public/css/style.css`:44 |
| [A11Y-08](#a11y-08) | 🟠 majeure | Contraste insuffisant : bouton blanc sur vert clair | `public/css/style.css`:65 |
| [A11Y-09](#a11y-09) | 🟠 majeure | <html> sans attribut lang | `views/partials/entete.ejs`:2 |
| [A11Y-10](#a11y-10) | 🟠 majeure | iframe OpenStreetMap sans titre | `views/trajet.ejs`:16 |
| [A11Y-11](#a11y-11) | 🟡 mineure | Hiérarchie des titres : saut h1 → h3 et h2 hors contexte | `views/index.ejs`:27, `views/index.ejs`:35 |
| [A11Y-12](#a11y-12) | 🟡 mineure | Titre de page identique sur toutes les pages et liens « Voir » génériques | `views/partials/entete.ejs`:6, `views/index.ejs`:29 |
| [A11Y-13](#a11y-13) | 🟡 mineure | Formulaire de commentaire : pas de lien de retour sur les erreurs, champs sans required ; carte Leaflet de fond vide | `views/trajet.ejs`:28, `views/partials/entete.ejs`:20 |
| [A11Y-14](#a11y-14) | 🟡 mineure | Pas de prefers-reduced-motion ni de lien d'évitement ; police 0.75-0.8rem | `public/css/style.css`:87, `views/partials/entete.ejs`:13 |
| [A11Y-15](#a11y-15) | 🟡 mineure | Avatars des trajets sans attribut alt | `views/index.ejs`:25 |

<a id="a11y-01"></a>
### A11Y-01 — Indicateur de focus supprimé sur tous les liens et boutons

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `public/css/style.css`:73
- **Référence** : WCAG 2.4.7 / 1.4.11 ; RGAA 10.7
- **Impact** : Aucun style :focus-visible de remplacement : un utilisateur au clavier ne voit plus où il se trouve sur toute la navigation, la recherche, la connexion et la réservation.

```
button:focus,
.bouton:focus,
a:focus {
  outline: 0;
}
```

**Correction** : Supprimer la règle, ou la remplacer par :
button:focus-visible, .bouton:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid #1a237e; outline-offset: 2px; }

<a id="a11y-02"></a>
### A11Y-02 — Places disponibles indiquées uniquement par la couleur, sans alternative textuelle

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/trajet.ejs`:8, `public/css/style.css`:57, `public/js/carte.js`:12
- **Référence** : WCAG 1.4.1 / 1.1.1 / 4.1.3 ; RGAA 3.1, 1.1
- **Impact** : Des <span> vides distinguent libre (vert #4caf50) et prise (rouge #e53935) : invisible pour les lecteurs d'écran, indiscernable pour les daltoniens (rouge/vert). Les mises à jour dynamiques ne sont pas annoncées.

```
<span class="<%= i < trajet.places ? 'place libre' : 'place prise' %>"></span>
```

**Correction** : Ajouter un texte : <p id="places-texte" role="status"><%= trajet.places %> place(s) libre(s) sur 4</p>, marquer les pastilles aria-hidden="true", et différencier par forme/icône en plus de la couleur. Mettre à jour le texte dans carte.js.

<a id="a11y-03"></a>
### A11Y-03 — Bouton « Réserver » : lien href="#" avec onclick et return false

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/trajet.ejs`:14, `public/js/carte.js`:17
- **Référence** : WCAG 4.1.2 / 2.1.1 / 4.1.3 ; RGAA 7.1, 7.3
- **Impact** : Action déclenchée par un lien : rôle sémantique erroné pour les lecteurs d'écran (lien annoncé, pas bouton), pas d'activation à la barre d'espace. Le résultat est un location.reload() sans annonce du succès ou de l'échec. Reste utilisable au Entrée, d'où la sévérité majeure et non critique.

```
<a href="#" class="bouton" onclick="reserver(<%= trajet.id %>); return false;">Réserver</a>
```

**Correction** : <button type="button" class="bouton" data-reserver="<%= trajet.id %>">Réserver</button>
Puis addEventListener dans carte.js, et annoncer le résultat dans une zone <div role="status" aria-live="polite">.

<a id="a11y-04"></a>
### A11Y-04 — Icônes de navigation sans nom accessible

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/partials/entete.ejs`:16, `views/partials/entete.ejs`:17
- **Référence** : WCAG 2.4.4 / 4.1.2 ; RGAA 6.1, 6.2
- **Impact** : Liens vides pour les technologies d'assistance : impossible de savoir où ils mènent.

```
<a href="/"><i class="fa-solid fa-car"></i></a>
<a href="/compte"><i class="fa-solid fa-user"></i></a>
```

**Correction** : <a href="/" aria-label="Trajets"><i class="fa-solid fa-car" aria-hidden="true"></i></a>
<a href="/compte" aria-label="Mon compte"><i class="fa-solid fa-user" aria-hidden="true"></i></a>

<a id="a11y-05"></a>
### A11Y-05 — Champs de recherche sans label (ville et filtre)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/index.ejs`:9, `views/index.ejs`:10
- **Référence** : WCAG 1.3.1 / 3.3.2 / 4.1.2 ; RGAA 11.1
- **Impact** : Le placeholder disparaît à la saisie et n'est pas un label fiable ; le select n'a aucun nom accessible.

```
<input type="text" name="ville" value="<%= ville %>" placeholder="Ville de départ">
<select name="filtre">
```

**Correction** : <label for="ville">Ville de départ</label><input type="text" id="ville" name="ville" autocomplete="address-level2">
<label for="filtre">Filtrer</label><select id="filtre" name="filtre">

<a id="a11y-06"></a>
### A11Y-06 — Message d'erreur vide, non annoncé et purement visuel

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/index.ejs`:19, `public/css/style.css`:79
- **Référence** : WCAG 3.3.1 / 4.1.3 ; RGAA 11.10, 11.11
- **Impact** : L'erreur n'est qu'un trait rouge de 4 px sans texte ni role="alert" : invisible pour les lecteurs d'écran, incompréhensible pour les autres.

```
<p class="message-erreur"></p>   /* height: 4px; background: #e53935 */
```

**Correction** : <p class="message-erreur" role="alert"><%= erreur %></p> avec un texte explicite, un style lisible (couleur de texte contrastée, pas seulement une barre).

<a id="a11y-07"></a>
### A11Y-07 — Contraste insuffisant : texte secondaire gris clair

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `public/css/style.css`:44
- **Référence** : WCAG 1.4.3 ; RGAA 3.2
- **Impact** : Ratio ≈ 2.38:1 (min 4.5:1) sur du petit texte portant date, prix, conducteur et téléphone.

```
.details { color: #a8a8a8; font-size: 0.8rem; } /* sur fond blanc */
```

**Correction** : color: #595959; (≈ 7:1 sur blanc)

<a id="a11y-08"></a>
### A11Y-08 — Contraste insuffisant : bouton blanc sur vert clair

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `public/css/style.css`:65
- **Référence** : WCAG 1.4.3 ; RGAA 3.2
- **Impact** : Ratio ≈ 2.10:1 (min 4.5:1) sur le bouton d'action principal « Réserver ».

```
.bouton { background: #8bc34a; color: #fff; }
```

**Correction** : background: #2e7d32; color: #fff; (≈ 5.1:1)

<a id="a11y-09"></a>
### A11Y-09 — <html> sans attribut lang

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/partials/entete.ejs`:2
- **Référence** : WCAG 3.1.1 ; RGAA 8.3
- **Impact** : Les lecteurs d'écran ne savent pas que le contenu est en français (prononciation incorrecte).

```
<html>
```

**Correction** : <html lang="fr">

<a id="a11y-10"></a>
### A11Y-10 — iframe OpenStreetMap sans titre

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/trajet.ejs`:16
- **Référence** : WCAG 4.1.2 / 2.4.1 ; RGAA 2.1, 2.2
- **Impact** : Cadre sans nom accessible, annoncé comme « frame » sans contexte.

```
<iframe src="https://www.openstreetmap.org/export/embed.html?bbox=..." width="100%" height="300"></iframe>
```

**Correction** : <iframe title="Carte du lieu de rendez-vous" ...></iframe>

<a id="a11y-11"></a>
### A11Y-11 — Hiérarchie des titres : saut h1 → h3 et h2 hors contexte

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/index.ejs`:27, `views/index.ejs`:35
- **Référence** : WCAG 1.3.1 / 2.4.6 ; RGAA 9.1
- **Impact** : Les titres de trajets sont en h3 sans h2 parent ; la liste des trajets n'a pas de titre de section.

```
<h1>Partagez la route…</h1> … <h3><%= t.depart %> → … </h3> … <h2>Se connecter</h2>
```

**Correction** : Ajouter <h2>Trajets disponibles</h2> avant la liste (ou passer les trajets en h2) ; conserver h2 pour « Se connecter ».

<a id="a11y-12"></a>
### A11Y-12 — Titre de page identique sur toutes les pages et liens « Voir » génériques

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/partials/entete.ejs`:6, `views/index.ejs`:29
- **Référence** : WCAG 2.4.2 / 2.4.4 ; RGAA 8.5, 6.1
- **Impact** : Le titre ne distingue pas les pages (accueil, trajet) ; vingt liens « Voir » identiques n'ont pas d'intitulé contextuel.

```
<title>Covoit'Campus</title> ; <a href="/trajet/<%= t.id %>">Voir</a>
```

**Correction** : Passer le titre en variable (<title><%= titre %> – Covoit'Campus</title>) ; lien : <a href="...">Voir<span class="sr-only"> le trajet <%= t.depart %> → <%= t.arrivee %></span></a>

<a id="a11y-13"></a>
### A11Y-13 — Formulaire de commentaire : pas de lien de retour sur les erreurs, champs sans required ; carte Leaflet de fond vide

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/trajet.ejs`:28, `views/partials/entete.ejs`:20
- **Référence** : WCAG 3.3.2 ; RGAA 11.10
- **Impact** : Champs obligatoires non signalés (required/aria-required) ; conteneur de carte vide ajouté à chaque page (masqué en CSS par display:none, donc sans impact lecteur d'écran mais inutile).

```
<input type="text" id="auteur" name="auteur">  /  <div id="carte-fond" class="carte-fond"></div>
```

**Correction** : Ajouter required et une mention « champ obligatoire » ; supprimer #carte-fond s'il est inutilisé.

<a id="a11y-14"></a>
### A11Y-14 — Pas de prefers-reduced-motion ni de lien d'évitement ; police 0.75-0.8rem

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `public/css/style.css`:87, `views/partials/entete.ejs`:13
- **Référence** : WCAG 2.4.1 / 1.4.4 ; RGAA 12.7
- **Impact** : Pas de lien d'évitement avant la navigation ; texte très petit (12 px). Aucune animation détectée, donc reduced-motion sans effet actuel.

```
.pied { font-size: 0.75rem; }  /  <header class="entete"> sans lien « Aller au contenu »
```

**Correction** : Ajouter <a class="skip" href="#contenu">Aller au contenu</a> en début de body et id="contenu" sur <main> ; relever les tailles à ≥ 0.875rem.

<a id="a11y-15"></a>
### A11Y-15 — Avatars des trajets sans attribut alt

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/index.ejs`:25
- **Référence** : WCAG 1.1.1 ; RGAA 1.2
- **Impact** : Sans alt, certains lecteurs d'écran annoncent le nom du fichier. L'image est décorative (le prénom est dans le texte adjacent) ; elle devrait porter alt="". Classée mineure car l'information n'est pas perdue.

```
<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
```

**Correction** : <img src="..." class="avatar" alt="">

<details><summary>5 faux positifs du pré-scan écartés par l'agent</summary>

- `public/css/style.css` (outline-none) : Piste confirmée (A11Y-01), pas un faux positif.
- `views/index.ejs` (alt-bannière) : L'image campus.png a un alt pertinent.
- `views/trajet.ejs` (alt-avatar-grand) : alt="" correct : image décorative.
- `views/partials/entete.ejs` (zoom) : Viewport sans user-scalable=no : zoom non bloqué.
- `views/index.ejs` (labels-connexion/commentaire) : Les champs e-mail, mot de passe, auteur et texte ont un label for/id correct.

</details>

## 🔒 Sécurité

**Score : 3/100** — Le dépôt présente plusieurs failles critiques exploitables sans authentification : exécution de code à distance via eval sur un paramètre d'URL, injection SQL, XSS stocké, et exposition HTTP de tout le dépôt (.env, base SQLite, code) via express.static(__dirname). Les secrets (clé d'API, secret de session) sont commités et la gestion des comptes est faible (SHA1 sans sel, IDOR, cookies non durcis, pas de CSRF, dépendances obsolètes avec CVE).

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [SEC-01](#sec-01) | 🔴 critique | Exécution de code à distance via eval() sur le paramètre ?filtre | `routes/trajets.js`:23, `views/index.ejs`:10 |
| [SEC-02](#sec-02) | 🔴 critique | XSS stocké dans les commentaires (sortie EJS non échappée) | `views/trajet.ejs`:22, `routes/trajets.js`:44 |
| [SEC-03](#sec-03) | 🔴 critique | Injection SQL par concaténation du paramètre ?ville | `routes/trajets.js`:17 |
| [SEC-04](#sec-04) | 🔴 critique | Tout le dépôt servi statiquement (.env, covoit.db, code source) | `server.js`:12 |
| [SEC-05](#sec-05) | 🔴 critique | Secrets commités : .env versionné, clé d'API et secret de session en dur | `server.js`:14 |
| [SEC-06](#sec-06) | 🟠 majeure | Aucune protection CSRF sur les actions POST | `routes/compte.js`:27, `routes/trajets.js`:44, … (+1) |
| [SEC-07](#sec-07) | 🟠 majeure | Session faible : cookie sans HttpOnly/Secure/SameSite, objet membre complet stocké | `server.js`:13, `routes/compte.js`:16 |
| [SEC-08](#sec-08) | 🟠 majeure | Données personnelles (téléphone) exposées aux anonymes et e-mail sélectionné | `views/index.ejs`:28, `routes/trajets.js`:17 |
| [SEC-09](#sec-09) | 🟠 majeure | IDOR : modification du profil de n'importe quel membre | `routes/compte.js`:27 |
| [SEC-10](#sec-10) | 🟠 majeure | Mots de passe hachés en SHA-1 sans sel | `routes/compte.js`:8 |
| [SEC-11](#sec-11) | 🟠 majeure | Dépendances obsolètes avec vulnérabilités connues | `package.json`:10 |
| [SEC-12](#sec-12) | 🟡 mineure | En-têtes de sécurité absents et ressources CDN sans SRI | `server.js`:8, `views/partials/entete.ejs`:7, … (+2) |
| [SEC-13](#sec-13) | 🟡 mineure | Réinitialisation de mot de passe avec jeton prévisible, sans limitation de débit | `routes/compte.js`:22, `routes/compte.js`:11 |
| [SEC-14](#sec-14) | 🟡 mineure | Pas de lockfile | `package.json` |

<a id="sec-01"></a>
### SEC-01 — Exécution de code à distance via eval() sur le paramètre ?filtre

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `routes/trajets.js`:23, `views/index.ejs`:10
- **Référence** : OWASP A03 / CWE-95
- **Impact** : Un attaquant anonyme envoie GET /?filtre=require('child_process').execSync('...') (ou process.mainModule.require) et exécute des commandes arbitraires sur le serveur, lit .env et la base.

```
liste = lignes.filter(function (trajet) { return eval(req.query.filtre); });
```

**Correction** : Supprimer eval ; mapper des filtres nommés côté serveur : const FILTRES = { 'prix3': t => t.prix <= 3, 'places2': t => t.places >= 2 }; const f = FILTRES[req.query.filtre]; if (f) liste = lignes.filter(f); et mettre ces clés dans les <option value> du formulaire.

<a id="sec-02"></a>
### SEC-02 — XSS stocké dans les commentaires (sortie EJS non échappée)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `views/trajet.ejs`:22, `routes/trajets.js`:44
- **Référence** : OWASP A03 / CWE-79
- **Impact** : Un attaquant poste <script>…</script> en commentaire ; il s'exécute chez tous les visiteurs du trajet et, les cookies de session n'étant pas HttpOnly, vole leur session.

```
<p><%- c.texte %></p>  (texte issu de req.body.texte, inséré sans filtrage, sans authentification)
```

**Correction** : Utiliser l'échappement : <p><%= c.texte %></p> ; limiter la longueur et exiger une session pour poster.

<a id="sec-03"></a>
### SEC-03 — Injection SQL par concaténation du paramètre ?ville

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `routes/trajets.js`:17
- **Référence** : OWASP A03 / CWE-89
- **Impact** : GET /?ville=' UNION SELECT id,email,mot_de_passe,jeton_reinit,... FROM membres-- permet d'extraire les hachés de mots de passe, jetons de réinitialisation et toutes les données de la base, sans authentification.

```
"WHERE t.depart LIKE '%" + ville + "%' ORDER BY t.date"  (ville = req.query.ville)
```

**Correction** : db.all("SELECT t.*, m.prenom, m.telephone, m.avatar FROM trajets t JOIN membres m ON m.id = t.conducteur_id WHERE t.depart LIKE ? ORDER BY t.date", ['%' + ville + '%'], cb);

<a id="sec-04"></a>
### SEC-04 — Tout le dépôt servi statiquement (.env, covoit.db, code source)

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `server.js`:12
- **Référence** : OWASP A05 / CWE-538, CWE-552
- **Impact** : Un visiteur télécharge http://hote:8080/.env (clé d'API, secret de session), /covoit.db (tous les membres et hachés) et /server.js sans prérequis ; le secret de session permet ensuite de forger des cookies.

```
app.use(express.static(__dirname));
```

**Correction** : Ne servir que le dossier public : app.use('/public', express.static(path.join(__dirname, 'public'))); et déplacer covoit.db hors de la racine web.

<a id="sec-05"></a>
### SEC-05 — Secrets commités : .env versionné, clé d'API et secret de session en dur

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `server.js`:14
- **Référence** : OWASP A02 / CWE-798, CWE-540
- **Impact** : Toute personne ayant accès au dépôt (ou à l'historique git) réutilise la clé de géocodage live et forge des cookies de session signés pour usurper n'importe quel membre.

```
GEOCODAGE_CLE=gk_live_7Hq2…(masqué) ; SESSION_SECRET=covoit-b…(masqué), repris en valeur par défaut dans server.js ; .gitignore ne contient que node_modules/
```

**Correction** : Révoquer/régénérer la clé et le secret, ajouter .env au .gitignore, retirer le fichier de l'historique (git filter-repo), fournir un .env.example, et faire échouer le démarrage si SESSION_SECRET est absent (supprimer le fallback).

<a id="sec-06"></a>
### SEC-06 — Aucune protection CSRF sur les actions POST

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `routes/compte.js`:27, `routes/trajets.js`:44, `server.js`:13
- **Référence** : OWASP A01 / CWE-352
- **Impact** : Un site tiers fait soumettre au navigateur d'un membre connecté un formulaire modifiant son profil ou postant des commentaires malveillants.

```
Routes POST (profil, commentaire, mot-de-passe-oublie) sans jeton CSRF et cookie sans SameSite
```

**Correction** : Cookie SameSite=Lax/Strict au minimum, et jeton CSRF (csrf-csrf ou équivalent) dans chaque formulaire.

<a id="sec-07"></a>
### SEC-07 — Session faible : cookie sans HttpOnly/Secure/SameSite, objet membre complet stocké

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `server.js`:13, `routes/compte.js`:16
- **Référence** : OWASP A07 / CWE-1004, CWE-614, CWE-384
- **Impact** : Le cookie est lisible par un script (exploitation du XSS SEC-04) et transmis en clair ; la session contient le haché du mot de passe et le jeton de réinitialisation ; pas de régénération d'ID à la connexion (fixation de session).

```
cookie: { secure: false, httpOnly: false }, saveUninitialized: true ; req.session.membre = membre (ligne SELECT * incluant mot_de_passe et jeton_reinit)
```

**Correction** : cookie: { httpOnly: true, secure: true, sameSite: 'lax' }, saveUninitialized: false, resave: false ; req.session.regenerate(...) puis ne stocker que { id, prenom } ; activer app.set('trust proxy', 1) derrière un proxy.

<a id="sec-08"></a>
### SEC-08 — Données personnelles (téléphone) exposées aux anonymes et e-mail sélectionné

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/index.ejs`:28, `routes/trajets.js`:17
- **Référence** : OWASP A01 / CWE-359 / RGPD art. 5
- **Impact** : N'importe quel visiteur non connecté moissonne les numéros de téléphone des conducteurs (scraping, démarchage, harcèlement) ; RGPD non respecté.

```
<%= t.prenom %> · <%= t.telephone %> ; SELECT ... m.telephone, m.email ...
```

**Correction** : N'afficher le téléphone qu'aux membres connectés (ou sur demande de réservation) et ne pas sélectionner l'e-mail inutilement.

<a id="sec-09"></a>
### SEC-09 — IDOR : modification du profil de n'importe quel membre

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `routes/compte.js`:27
- **Référence** : OWASP A01 / CWE-639
- **Impact** : Un membre connecté POST /compte/<autre id>/profil et modifie nom et téléphone d'un autre utilisateur (usurpation, harcèlement).

```
if (!req.session.membre) return res.redirect("/"); db.run("UPDATE membres SET prenom = ?, telephone = ? WHERE id = ?", [..., req.params.id])
```

**Correction** : Ignorer req.params.id et utiliser req.session.membre.id dans la clause WHERE.

<a id="sec-10"></a>
### SEC-10 — Mots de passe hachés en SHA-1 sans sel

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `routes/compte.js`:8
- **Référence** : OWASP A02 / CWE-916, CWE-328
- **Impact** : Combiné à SEC-02/SEC-03, les hachés fuités sont cassés en quelques secondes par rainbow tables ou GPU, exposant les comptes (et mots de passe réutilisés).

```
return crypto.createHash("sha1").update(mdp).digest("hex");
```

**Correction** : Utiliser bcrypt/argon2 : const hash = await bcrypt.hash(mdp, 12); bcrypt.compare(mdp, hash). Migrer les hachés existants à la prochaine connexion.

<a id="sec-11"></a>
### SEC-11 — Dépendances obsolètes avec vulnérabilités connues

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `package.json`:10
- **Référence** : OWASP A06 / CWE-1104
- **Impact** : ejs 3.1.6 : CVE-2022-29078 (injection de template/RCE via options), moment 2.29.3 : CVE-2022-31129 (ReDoS), axios 0.27.2 : CVE-2023-45857 (fuite XSRF), express 4.17.1 et express-session anciens (CVE de dépendances transitives type qs/body-parser/cookie) ; npm audit à confirmer.

```
axios 0.27.2, ejs 3.1.6, express 4.17.1, express-session 1.17.0, moment 2.29.3, sqlite3 5.0.2, dotenv 16.0.0
```

**Correction** : Mettre à jour (ejs ≥3.1.10, axios ≥1.7, express 4.21+, moment ≥2.30.1, express-session ≥1.18, sqlite3 récent), commiter le lockfile et lancer npm audit en CI.

<a id="sec-12"></a>
### SEC-12 — En-têtes de sécurité absents et ressources CDN sans SRI

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `server.js`:8, `views/partials/entete.ejs`:7, `views/partials/entete.ejs`:8, `views/partials/entete.ejs`:10
- **Référence** : OWASP A05 / CWE-693, CWE-829
- **Impact** : Sans CSP, un XSS s'exécute sans frein ; un CDN compromis injecte du script sans détection ; X-Powered-By expose Express.

```
Pas de helmet/CSP/HSTS ; <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"> sans integrity ; iframe OSM sans sandbox
```

**Correction** : app.use(helmet()) avec CSP adaptée ; ajouter integrity="sha384-…" crossorigin sur leaflet/font-awesome ; app.disable('x-powered-by').

<a id="sec-13"></a>
### SEC-13 — Réinitialisation de mot de passe avec jeton prévisible, sans limitation de débit

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `routes/compte.js`:22, `routes/compte.js`:11
- **Référence** : OWASP A07 / CWE-338, CWE-307
- **Impact** : Jeton de 8 caractères issu d'un PRNG non cryptographique, sans expiration ; si le flux est complété, il est devinable. Login et reset sans rate limiting : force brute possible.

```
const jeton = Math.random().toString(36).slice(2, 10);
```

**Correction** : crypto.randomBytes(32).toString('hex'), stocker son haché avec une date d'expiration, ajouter express-rate-limit sur /compte/connexion et /mot-de-passe-oublie.

<a id="sec-14"></a>
### SEC-14 — Pas de lockfile

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `package.json`
- **Référence** : OWASP A06 / CWE-1104
- **Impact** : Les dépendances transitives ne sont pas figées : build non reproductible et risque d'installer une version compromise.

```
Aucun package-lock.json dans le dépôt
```

**Correction** : Commiter package-lock.json et utiliser npm ci en déploiement.

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `routes/trajets.js` (ssrf (axios.get process.env.GEOCODAGE_URL)) : URL issue de la configuration serveur, le paramètre utilisateur ne va que dans les params de requête vers un hôte fixe.
- `views/index.ejs` (xss (<%= %> dans index.ejs / trajet.ejs)) : Les sorties <%= %> sont échappées par EJS ; seul <%- c.texte %> est vulnérable (SEC-04).
- `routes/compte.js` (sql-injection (requêtes avec ?)) : Requêtes paramétrées ; seule la concaténation de trajets.js:17 est vulnérable.

</details>

## 🌱 Green IT

**Score : 5/100** — Le site est pénalisé par ~6,5 Mo d'images PNG non optimisées (dont une de 3,3 Mo chargée sur la page d'accueil), un polling toutes les 2 s et un appel de géocodage externe séquentiel par trajet à chaque affichage de la liste. Aucun cache, aucune compression et tout le dépôt est servi en statique ; plusieurs bibliothèques sont chargées pour un usage trivial.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [GREEN-01](#green-01) | 🔴 critique | Avatars PNG de 0,8 à 1,2 Mo affichés en petites vignettes | `public/img/avatars/membre-1.png`, `public/img/avatars/membre-2.png`, … (+3) |
| [GREEN-02](#green-02) | 🔴 critique | Image d'accroche campus.png de 3,3 Mo | `public/img/campus.png`, `views/index.ejs`:4 |
| [GREEN-03](#green-03) | 🔴 critique | Polling fetch toutes les 2 secondes | `public/js/carte.js`:7 |
| [GREEN-04](#green-04) | 🟠 majeure | Moment.js utilisé pour un seul formatage de date | `routes/trajets.js`:3, `routes/trajets.js`:27, … (+1) |
| [GREEN-05](#green-05) | 🟠 majeure | Géocodage externe séquentiel par trajet à chaque affichage de la liste (N+1 réseau) | `routes/trajets.js`:25, `routes/trajets.js`:8 |
| [GREEN-06](#green-06) | 🟠 majeure | Aucune compression ni cache HTTP, et tout le dépôt servi en statique | `server.js`:12 |
| [GREEN-07](#green-07) | 🟠 majeure | Font Awesome complet chargé pour 2 icônes | `views/partials/entete.ejs`:8 |
| [GREEN-08](#green-08) | 🟡 mineure | Leaflet, carte de tuiles OSM et iframe chargés sur toutes les pages | `views/partials/entete.ejs`:7, `views/partials/entete.ejs`:10, … (+2) |
| [GREEN-09](#green-09) | 🟡 mineure | SELECT * sur membres et commentaires | `routes/compte.js`:12, `routes/trajets.js`:38, … (+1) |
| [GREEN-10](#green-10) | 🟡 mineure | Axios pour un unique GET (fetch natif disponible) | `routes/trajets.js`:2, `package.json`:10 |
| [GREEN-11](#green-11) | 🟡 mineure | Lazy-loading et dimensions absents sur les images | `views/index.ejs`:25, `views/trajet.ejs`:4 |
| [GREEN-12](#green-12) | 🟡 mineure | console.log de démarrage | `server.js`:29 |

<a id="green-01"></a>
### GREEN-01 — Avatars PNG de 0,8 à 1,2 Mo affichés en petites vignettes

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `public/img/avatars/membre-1.png`, `public/img/avatars/membre-2.png`, `public/img/avatars/membre-3.png`, `views/index.ejs`:25, `views/trajet.ejs`:4
- **Référence** : RGESN 4.1 / GreenIT BP 29-31
- **Impact** : Deux avatars dépassent 1 Mo, le troisième 840 Ko ; ~3,2 Mo au total pour des vignettes de quelques dizaines de pixels, rechargés pour chaque trajet listé.

```
membre-1.png 1079 Ko, membre-2.png 1249 Ko, membre-3.png 840 Ko ; <img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
```

**Correction** : Générer des versions 96x96 / 192x192 en WebP/AVIF (~3-10 Ko chacune, gain ≈ 3,1 Mo), ajouter width/height, loading="lazy" et srcset ; stocker le nom du fichier optimisé en base.

<a id="green-02"></a>
### GREEN-02 — Image d'accroche campus.png de 3,3 Mo

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `public/img/campus.png`, `views/index.ejs`:4
- **Référence** : RGESN 4.1 / GreenIT BP 29-31
- **Impact** : Image > 1 Mo chargée à chaque visite de la page d'accueil : ~3,3 Mo de transfert par page vue, très pénalisant sur mobile.

```
<img src="/public/img/campus.png" ...> — 3329 Ko, PNG, sans width/height, srcset ni lazy
```

**Correction** : Redimensionner (≤ 1600 px) et convertir en AVIF/WebP (~100-200 Ko, gain ≈ 3,1 Mo, -95 %) : <picture><source srcset="/public/img/campus.avif" type="image/avif"><source srcset="/public/img/campus.webp" type="image/webp"><img src="/public/img/campus.jpg" width="1600" height="600" alt="..."></picture>

<a id="green-03"></a>
### GREEN-03 — Polling fetch toutes les 2 secondes

- **Sévérité** : 🔴 critique
- **Emplacement(s)** : `public/js/carte.js`:7
- **Référence** : RGESN 6.2 / GreenIT BP 3
- **Impact** : Polling < 10 s : 30 requêtes HTTP + 30 requêtes SQL par minute et par onglet ouvert, sans arrêt même onglet masqué (1800 requêtes/heure/utilisateur).

```
setInterval(function () { fetch("/api/places/" + zonePlaces.dataset.trajet) ... }, 2000);
```

**Correction** : Supprimer le polling (le nombre de places ne change qu'à la réservation, déjà suivie d'un reload) ou passer en SSE/WebSocket ; à défaut intervalle ≥ 60 s et pause via document.visibilityState : if (document.hidden) return;

<a id="green-04"></a>
### GREEN-04 — Moment.js utilisé pour un seul formatage de date

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `routes/trajets.js`:3, `routes/trajets.js`:27, `package.json`:15
- **Référence** : RGESN 4.3 / GreenIT BP 56
- **Impact** : Bibliothèque lourde (~290 Ko installée avec locales, en maintenance) pour une seule utilisation que l'API native couvre.

```
moment(trajet.date).format("dddd D MMMM [à] HH[h]mm")
```

**Correction** : new Intl.DateTimeFormat('fr-FR', { weekday:'long', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }).format(new Date(trajet.date)) puis npm uninstall moment.

<a id="green-05"></a>
### GREEN-05 — Géocodage externe séquentiel par trajet à chaque affichage de la liste (N+1 réseau)

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `routes/trajets.js`:25, `routes/trajets.js`:8
- **Référence** : RGESN 6.1 / GreenIT BP 35
- **Impact** : N appels HTTP sortants séquentiels par page vue, sans cache, pour des adresses identiques répétées ; latence et consommation serveur/réseau proportionnelles au nombre de trajets. De plus la position calculée n'est pas utilisée dans index.ejs.

```
for (const trajet of liste) { trajet.position = await coordonnees(trajet.depart); ... }
```

**Correction** : Supprimer l'appel s'il est inutile, sinon géocoder une fois à la création du trajet et stocker lat/lon en base, ou mettre en cache (Map/LRU par adresse) ; au minimum dédoublonner les adresses et utiliser Promise.all.

<a id="green-06"></a>
### GREEN-06 — Aucune compression ni cache HTTP, et tout le dépôt servi en statique

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `server.js`:12
- **Référence** : RGESN 4.4 / GreenIT BP 17-19
- **Impact** : Le middleware compression est absent (HTML/CSS/JS/SVG transmis bruts) et aucun Cache-Control long n'est défini : les images lourdes sont revalidées/retéléchargées. Servir __dirname expose aussi node_modules, .env, la base et le code (impact sécurité et poids).

```
app.use(express.static(__dirname));  // pas de compression(), pas de maxAge/etag explicite
```

**Correction** : npm i compression ; app.use(compression()); app.use('/public', express.static(path.join(__dirname,'public'), { maxAge: '30d', immutable: true })); ne plus servir __dirname.

<a id="green-07"></a>
### GREEN-07 — Font Awesome complet chargé pour 2 icônes

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `views/partials/entete.ejs`:8
- **Référence** : RGESN 4.3 / GreenIT BP 24, 67
- **Impact** : all.css (~100 Ko) plus les webfonts associées (solid/regular/brands, plusieurs dizaines de Ko chacune) pour seulement 2 icônes, et requêtes tierces supplémentaires (DNS/TLS) sur chaque page.

```
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.css"> ; usage : fa-car, fa-user
```

**Correction** : Remplacer par 2 SVG inline (≈ 1 Ko) dans entete.ejs.

<a id="green-08"></a>
### GREEN-08 — Leaflet, carte de tuiles OSM et iframe chargés sur toutes les pages

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/partials/entete.ejs`:7, `views/partials/entete.ejs`:10, `public/js/carte.js`:2, `views/trajet.ejs`:22
- **Référence** : RGESN 4.2 / GreenIT BP 28, 36
- **Impact** : Une carte décorative (fond) est chargée sur chaque page (~150 Ko de JS/CSS + tuiles), script bloquant sans defer, et la page trajet charge en plus une seconde carte via iframe non lazy.

```
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script> ; L.tileLayer("https://tile.openstreetmap.org/...") ; <iframe src="https://www.openstreetmap.org/export/embed.html..."> sans loading="lazy"
```

**Correction** : Charger Leaflet seulement là où une carte est utile, ajouter defer, supprimer la carte de fond décorative ; ajouter loading="lazy" à l'iframe.

<a id="green-09"></a>
### GREEN-09 — SELECT * sur membres et commentaires

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `routes/compte.js`:12, `routes/trajets.js`:38, `routes/trajets.js`:17
- **Référence** : RGESN 6.1 / GreenIT BP 59
- **Impact** : Colonnes inutiles lues et transférées (ex. hash du mot de passe, téléphone) ; t.* dans la liste.

```
SELECT * FROM commentaires WHERE trajet_id = ? ; SELECT * FROM membres WHERE email = ? AND ...
```

**Correction** : Lister les colonnes nécessaires : SELECT auteur, texte FROM commentaires WHERE trajet_id = ?

<a id="green-10"></a>
### GREEN-10 — Axios pour un unique GET (fetch natif disponible)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `routes/trajets.js`:2, `package.json`:10
- **Référence** : RGESN 4.3
- **Impact** : Dépendance supplémentaire (et ancienne, 0.27.2) pour une seule requête ; gain modeste côté serveur.

```
const { data } = await axios.get(process.env.GEOCODAGE_URL, { params: ... })
```

**Correction** : const r = await fetch(url + '?' + new URLSearchParams({ q: adresse, key })); const data = await r.json(); puis retirer axios.

<a id="green-11"></a>
### GREEN-11 — Lazy-loading et dimensions absents sur les images

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `views/index.ejs`:25, `views/trajet.ejs`:4
- **Référence** : GreenIT BP 36
- **Impact** : Toutes les vignettes de la liste sont chargées d'emblée, même hors écran ; pas de width/height (décalages de mise en page).

```
<img src="/public/img/avatars/<%= t.avatar %>" class="avatar">
```

**Correction** : Ajouter loading="lazy" decoding="async" width="48" height="48" aux avatars.

<a id="green-12"></a>
### GREEN-12 — console.log de démarrage

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `server.js`:29
- **Référence** : GreenIT BP 83
- **Impact** : Un seul log de démarrage, sans effet réel ; à remplacer par un logger à niveaux en production.

```
console.log("Covoit'Campus démarré");
```

**Correction** : Utiliser un logger configurable (niveau via LOG_LEVEL).

<details><summary>1 faux positifs du pré-scan écartés par l'agent</summary>

- `server.js` (console-log) : Conservé en mineur seulement : log unique au démarrage, non verbeux (GREEN-12).

</details>

## Méthodologie et traçabilité

1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, dépendances, secrets y compris dans l'historique git).
2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.
3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; repli sur le pré-scan si un agent échoue.

| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |
|---|---|---|---|---|---|---|---|
| ♿ Accessibilité | 3 | 5 | 15 | 25/25 | 10 | 49s | $0.22 |
| 🔒 Sécurité | 5 | 3 | 14 | 24/27 | 16 | 57s | $0.25 |
| 🌱 Green IT | 10 | 1 | 12 | 27/27 | 8 | 40s | $0.20 |

Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).
Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.
