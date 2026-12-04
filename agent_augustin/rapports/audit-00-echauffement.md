# Rapport d'audit — audit-00-echauffement (Au Fournil des Lilas)

## Synthèse
Site vitrine statique (HTML, CSS, JS, jQuery 3.7.1 via CDN, Google Fonts, Google Maps) servi par `python -m http.server`. Le dépôt n'a ni `package.json`, ni Docker, ni CI. Les problèmes les plus urgents sont une clé Google Maps commitée, un XSS par `?prenom=` et un « bouton » `div` inutilisable au clavier. Le polling de `horaires.json` toutes les secondes est le point Green IT le plus gênant. Je n'ai pas pu mesurer le poids des images : le shell m'a été refusé, donc les tailles de `img/*.png` ne sont pas vérifiées.

| Axe | Critique | Majeure | Mineure |
|---|---|---|---|
| Accessibilité | 1 | 5 | 2 |
| Sécurité | 2 | 2 | 3 |
| Green IT | 0 | 3 | 3 |

## Accessibilité
### [CRITIQUE] Bouton « Commander » inutilisable au clavier et au lecteur d'écran
- **Fichier** : `index.html:40`, `style.css:49-56`
- **Constat** : `<div class="bouton" onclick="ouvrirCommande()">Commander</div>`. Ce `div` n'a ni rôle, ni `tabindex`, ni gestion du clavier.
- **Impact** : le seul appel à l'action du site est inaccessible aux utilisateurs clavier et aux lecteurs d'écran. Le panneau de commande ne peut pas être ouvert.
- **Correction** : utiliser `<button type="button" class="bouton" aria-controls="panneau-commande" aria-expanded="false">`, et mettre à jour `aria-expanded` à l'ouverture.

### [MAJEURE] Focus visible supprimé
- **Fichier** : `style.css:63-65`
- **Constat** : `input:focus, button:focus { outline: none; }`, sans style de remplacement.
- **Impact** : les utilisateurs clavier ne voient plus où ils sont dans le formulaire.
- **Correction** : supprimer la règle, ou la remplacer par un `:focus-visible` explicite (par exemple `outline: 3px solid #8b4513; outline-offset: 2px`).

### [MAJEURE] Champ e-mail sans `<label>`
- **Fichier** : `index.html:49`
- **Constat** : `<input type="email" name="email" placeholder="Votre e-mail">`. Le placeholder est le seul libellé.
- **Impact** : pas de nom accessible fiable, et le libellé disparaît à la saisie.
- **Correction** : ajouter `<label for="email">Votre e-mail</label>` avec `id="email"` et `autocomplete="email"`.

### [MAJEURE] Slogan avec un contraste insuffisant
- **Fichier** : `style.css:27-30`
- **Constat** : `#c9bfb3` sur `#fffaf2`, soit un ratio d'environ 1,7:1 (minimum de 4,5:1 requis).
- **Impact** : texte quasi illisible pour les personnes malvoyantes.
- **Correction** : utiliser une teinte plus foncée, par exemple `#6b5a48` (supérieure à 5:1).

### [MAJEURE] Mentions légales avec un contraste insuffisant
- **Fichier** : `style.css:77-80`
- **Constat** : `#d8d0c6` sur `#fffaf2`, soit un ratio d'environ 1,5:1, avec un texte de 0,8rem.
- **Impact** : adresse et copyright illisibles.
- **Correction** : utiliser une couleur de texte à 4,5:1 ou plus (par exemple `#6b5a48`).

### [MAJEURE] Logo sans attribut `alt`
- **Fichier** : `index.html:13`
- **Constat** : `<img src="img/logo.png" class="logo">`. Les lecteurs d'écran lisent le nom du fichier.
- **Impact** : information de marque absente ou bruitée.
- **Correction** : `alt="Au Fournil des Lilas"`, ou `alt=""` si le logo est purement décoratif (le `h1` suivant porte déjà le nom).

### [MAJEURE] Statut d'ouverture et panneau de commande non annoncés
- **Fichier** : `index.html:33`, `index.html:41-43`, `script.js:31`
- **Constat** : le texte de `#statut-ouverture` change sans région live. Le panneau de commande apparaît sans que le focus ni l'état ne soient signalés.
- **Impact** : les lecteurs d'écran ne perçoivent pas ces changements.
- **Correction** : ajouter `role="status"` (ou `aria-live="polite"`) sur le statut, et utiliser `aria-expanded` sur le bouton de commande.

### [MINEURE] `lang` manquant, hiérarchie de titres incohérente
- **Fichier** : `index.html:2`, `index.html:24`
- **Constat** : `<html>` n'a pas d'attribut `lang`. La page enchaîne `h1`, puis `h4` « Bienvenue », puis des `h2`. Le `h4` saute deux niveaux.
- **Impact** : mauvaise prononciation par la synthèse vocale, et navigation par titres perturbée.
- **Correction** : `<html lang="fr">`, et passer le `h4` en `h2`.

### [MINEURE] Carte sans alternative textuelle
- **Fichier** : `index.html:56`, `script.js:45-50`
- **Constat** : `#carte` est un `div` vide rempli par Google Maps, sans intitulé ni lien alternatif.
- **Impact** : si la clé ou le script échoue, la zone reste vide et rien n'est annoncé. L'adresse n'existe qu'en pied de page.
- **Correction** : ajouter `role="region" aria-label="Plan d'accès"` et mettre l'adresse en clair dans la section « Nous trouver » (avec un lien vers l'itinéraire).

## Sécurité
### [CRITIQUE] XSS réfléchi via `?prenom=`
- **Fichier** : `script.js:9-15`
- **Constat** : `innerHTML = "Bonjour " + prenom + ...` avec `prenom` lu dans l'URL.
- **Impact** : un lien `index.html?prenom=<img src=x onerror=...>` exécute du script dans la page de la victime. Le vol de session, le phishing et la redirection sont possibles.
- **Correction** : utiliser `textContent` à la place de `innerHTML`, et limiter la longueur du prénom.

### [CRITIQUE] Clé d'API Google Maps commitée
- **Fichier** : `script.js:1`
- **Constat** : `const MAPS_API_KEY = "AIzaSy…"`. La clé est en clair dans le dépôt, donc dans l'historique git, et servie à tous les visiteurs.
- **Impact** : n'importe qui peut réutiliser la clé et consommer le quota ou la facture.
- **Correction** : révoquer et régénérer la clé (la retirer de l'historique ne suffit pas). Pour une clé navigateur, la restreindre par référent HTTP et par API dans la console Google Cloud.

### [MAJEURE] Script et feuilles tierces chargés sans SRI
- **Fichier** : `index.html:7`, `index.html:9`
- **Constat** : jQuery depuis `code.jquery.com` et les polices depuis `fonts.googleapis.com`, sans `integrity` ni `crossorigin`.
- **Impact** : si le CDN est compromis, du code arbitraire s'exécute sur le site.
- **Correction** : ajouter `integrity` et `crossorigin="anonymous"`, ou mieux, retirer jQuery (voir Green IT) et héberger les polices.

### [MAJEURE] Aucune politique de sécurité (CSP) ni en-têtes de sécurité
- **Fichier** : `index.html:3-10` (pas de `<meta http-equiv="Content-Security-Policy">`)
- **Constat** : le site charge des scripts de trois origines tierces sans CSP. Le serveur de dev ne pose aucun en-tête.
- **Impact** : aucune limite à l'impact du XSS ci-dessus.
- **Correction** : définir une CSP (`script-src 'self' https://maps.googleapis.com`), plus `X-Content-Type-Options` et `Referrer-Policy`, côté serveur de production.

### [MINEURE] jQuery 3.7.1 pour trois usages
- **Fichier** : `index.html:9`, `script.js:31`, `script.js:36`, `script.js:52`
- **Constat** : jQuery n'est utilisé que pour `.text()`, `.removeAttr()` et `.on()`.
- **Impact** : surface d'attaque et dépendance externe inutiles.
- **Correction** : remplacer par du DOM natif (voir Green IT).

### [MINEURE] Formulaire newsletter factice
- **Fichier** : `script.js:52-55`, `index.html:48`
- **Constat** : la soumission est interceptée et seul un `alert` s'affiche. Aucun e-mail n'est collecté, aucune validation ni consentement RGPD n'existe.
- **Impact** : si le formulaire est branché plus tard, il faudra la validation côté serveur, le consentement et une mention RGPD. Aujourd'hui l'utilisateur croit s'être inscrit.
- **Correction** : le signaler à l'utilisateur, ou implémenter l'envoi avec mention légale et validation.

### [MINEURE] Aucune mention légale ni politique de confidentialité
- **Fichier** : `index.html:60-62`
- **Constat** : le pied de page n'a que le copyright. Pourtant le site envoie l'IP des visiteurs à Google (polices et Maps).
- **Impact** : risque RGPD (transfert de données à Google sans information).
- **Correction** : ajouter une page de mentions et de confidentialité, et héberger les polices.

## Green IT
### [MAJEURE] Polling de `horaires.json` toutes les secondes
- **Fichier** : `script.js:59`, `script.js:27-33`
- **Constat** : `setInterval(rafraichirStatut, 1000)` déclenche un `fetch` par seconde, sans arrêt quand l'onglet est caché. Le fichier est statique (`{ "ouvert": true }`).
- **Impact** : 3 600 requêtes par heure et par visiteur, pour une donnée qui change rarement.
- **Correction** : calculer le statut côté client à partir de `HORAIRES`, ou au minimum passer à 5 minutes, en s'arrêtant quand l'onglet est caché (`visibilitychange`).

### [MAJEURE] Trois familles de polices Google, toutes graisses
- **Fichier** : `index.html:7`
- **Constat** : Playfair Display (axe 100..900), Lobster et Roboto (6 graisses), pour trois usages (titres, h1, texte). Elles sont servies par un tiers, sans `preconnect`.
- **Impact** : poids réseau et requêtes inutiles, plus transfert de données à Google.
- **Correction** : ne garder que les graisses utilisées (probablement Roboto 400 et 700), ajouter `preconnect`, ou héberger les polices en `woff2` avec un sous-ensemble latin.

### [MAJEURE] jQuery chargé en entier (≈ 85 ko minifié) pour trois appels
- **Fichier** : `index.html:9`, `script.js:31`, `script.js:36`, `script.js:52`
- **Constat** : trois usages jQuery qui existent en natif : `textContent`, `removeAttribute("hidden")` et `addEventListener`. Le script est en plus bloquant dans le `<head>` et chargé avant le contenu.
- **Impact** : téléchargement et exécution gaspillés à chaque visite.
- **Correction** : supprimer jQuery et passer au JavaScript natif.

### [MINEURE] Images sans dimensions, sans chargement différé
- **Fichier** : `index.html:13`, `index.html:20`, `style.css:32-35`
- **Constat** : `devanture.png` est étirée à `width: 100%`, au format PNG, sans `width`/`height`, `loading` ni `srcset`. Je n'ai pas pu en mesurer la taille (shell refusé), donc le poids réel est à vérifier.
- **Impact** : décalage de mise en page, et risque d'une image trop lourde pour un affichage mobile.
- **Correction** : convertir en WebP ou AVIF, fournir plusieurs tailles avec `srcset`, ajouter `width`/`height`. Pour une image sous la ligne de flottaison, ajouter `loading="lazy"`.

### [MINEURE] Google Maps chargé même hors de l'écran
- **Fichier** : `script.js:60`, `script.js:39-43`
- **Constat** : `chargerCarte()` s'exécute au chargement, alors que la carte est en bas de page. Le script ne passe pas non plus par `async`/`loading=async`.
- **Impact** : plusieurs centaines de ko téléchargés pour une zone que beaucoup de visiteurs ne verront pas.
- **Correction** : charger la carte à l'approche de la section (`IntersectionObserver`), ou la remplacer par une image statique avec un lien vers l'itinéraire.

### [MINEURE] Pas de cache ni de compression configurés
- **Fichier** : `README.md:9-11`
- **Constat** : le serveur de dev (`python -m http.server`) n'envoie ni en-têtes de cache ni compression. Aucune configuration de production n'existe dans le dépôt.
- **Impact** : toutes les ressources sont retéléchargées à chaque visite en production, si le site est déployé tel quel.
- **Correction** : à la mise en ligne, activer gzip ou brotli et des en-têtes `Cache-Control` sur `img/`, `style.css` et `script.js`.
