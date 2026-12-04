# Rapport d'audit — `audit-05-piscine`

> Généré par le workflow agentique **audit-agents** le 04/12/2026. Périmètre : 19 fichiers, ~3920 tokens de code source (hors dépendances et code généré).

## Synthèse

Site et API Express/SQLite de la piscine municipale des Tilleuls (horaires, affluence, réservation de créneaux) : les bases sont saines (requêtes paramétrées, helmet, bcrypt, HTML sémantique), mais la réservation est inutilisable depuis l'interface et la logique métier n'a aucun garde-fou. Actions les plus urgentes, dans l'ordre :
1. Rétablir le parcours de réservation : créer la page connexion.html (formulaire accessible branché sur POST /api/auth/connexion, qui stocke le jeton), aujourd'hui absente, ce qui renvoie chaque clic sur « Réserver » vers une erreur 404.
2. Monter compression en 1.8.2 et express en 4.22.3, puis commiter un package-lock.json : plusieurs dénis de service sont déclenchables à distance sans compte.
3. Encadrer la réservation (contrainte UNIQUE(creneau_id, nageur_id), quota par nageur, refus des créneaux passés, limiteur) et supprimer le compte de démonstration dont le mot de passe est écrit dans le dépôt.

**Quick wins (moins d'une heure chacun)**
- Refuser au démarrage un JWT_SECRET absent, de moins de 32 octets ou égal à la valeur d'exemple (src/server.js), et vider cette valeur dans .env.example.
- Suspendre le polling d'affluence quand l'onglet est masqué (visibilitychange) et ne réécrire #texte-affluence que si la valeur change : moins de requêtes et plus d'annonce répétée au lecteur d'écran.
- Ajouter un alt descriptif au plan d'accès (index.html l. 68) et un contour de focus contrasté (#1c1c1c, au moins 3:1) à la place de l'ambre #f2a900 (2,01:1).

## Tableau de bord

| Axe | 🔴 Critique | 🟠 Majeure | 🟡 Mineure | Total |
|---|:-:|:-:|:-:|:-:|
| Accessibilité | 1 | 4 | 3 | **8** |
| Sécurité | 0 | 4 | 5 | **9** |
| Green IT | 0 | 1 | 2 | **3** |
| **Total** | **1** | **9** | **10** | **20** |

## À corriger en priorité

| # | Sévérité | Constat | Où |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🔴 Critique | Réservation impossible pour tous : « Réserver » redirige vers connexion.html, page absente de public/ (erreur 404) | `public/js/app.js:40-43` |
| [SEC-01](#sec-01) | 🟠 Majeure | Dépendances avec vulnérabilités connues exploitables à distance : compression 1.7.5 et express 4.21.2 (body-parser 1.20.3, qs 6.13.0) | `package.json:18-19` |
| [SEC-02](#sec-02) | 🟠 Majeure | Compte de démonstration à mot de passe connu créé par le script d'initialisation (scripts/initialiser.js) | `scripts/initialiser.js:1, 12-13` |
| [SEC-03](#sec-03) | 🟠 Majeure | Réservation sans limite par nageur : un seul compte peut vider tous les créneaux (POST /api/creneaux/:id/reservation) | `src/routes/creneaux.js:27-30` |
| [SEC-04](#sec-04) | 🟠 Majeure | JWT_SECRET contrôlé seulement sur sa présence : la valeur d'exemple publique de .env.example est acceptée (src/server.js) | `src/server.js:9-12` |
| [A11Y-02](#a11y-02) | 🟠 Majeure | Indicateur de focus ambre (#f2a900) à 2,01:1 sur fond blanc | `public/css/style.css:19-22` |
| [A11Y-03](#a11y-03) | 🟠 Majeure | Plan d'accès (plan.svg) sans attribut alt dans la section « Accès » | `public/index.html:68` |
| [A11Y-04](#a11y-04) | 🟠 Majeure | Focus perdu après une réservation : la liste des créneaux est reconstruite et le bouton focalisé est supprimé | `public/js/app.js:20-23` |
| [A11Y-05](#a11y-05) | 🟠 Majeure | Résultat de la réservation affiché dans la zone « Affluence », loin du bouton et effacé au rafraîchissement suivant | `public/js/app.js:50-51` |
| [GREEN-01](#green-01) | 🟠 Majeure | Affluence interrogée toutes les 60 s sans condition : 60 requêtes/h et 1 440/jour par onglet ouvert, même masqué ou piscine fermée | `public/js/app.js:58` |

## Échelle de sévérité

- **🔴 Critique** : exploitable ou bloquant tout de suite (secret exposé, injection, contenu inaccessible à une catégorie d'utilisateurs). À corriger avant toute mise en production.
- **🟠 Majeure** : risque ou surcoût réel et fréquent, à corriger dans le sprint.
- **🟡 Mineure** : bonne pratique non respectée, impact limité ; à planifier.

## 1. Accessibilité

### A11Y-01
**🔴 Critique — Réservation impossible pour tous : « Réserver » redirige vers connexion.html, page absente de public/ (erreur 404)**

- **Où** : `public/js/app.js:40-43`
- **Autres occurrences** : `src/server.js:29`, `src/routes/auth.js:11`
- **Référentiel** : WCAG 2.2 exigence de conformité 5.2.3 (processus complets) / WCAG 3.2.2 ; RGAA 11.1 et 11.10 pour le formulaire de connexion à créer
- **Problème** : public/ ne contient que index.html et mentions.html : connexion.html n'existe pas. Le serveur ne sert que public/ en statique (src/server.js l. 29) et n'a aucune route pour cette page, donc la redirection aboutit à une erreur 404. Aucun code de public/ n'appelle POST /api/auth/connexion (src/routes/auth.js l. 11) ni n'écrit la clé « jeton » dans sessionStorage (aucun setItem dans le dépôt) : le jeton est donc toujours absent, et chaque clic sur « Réserver » envoie sur une page d'erreur. La fonction principale de la section « Réserver un créneau de nage » est impossible pour tout le monde, à la souris, au clavier ou au lecteur d'écran. De plus, le bouton annonce « Réserver le créneau… » mais quitte la page sans prévenir (changement de contexte inattendu). Signalé hors axe par deux auditeurs, confirmé à la relecture.

```javascript
  const jeton = sessionStorage.getItem("jeton");
  if (!jeton) {
    window.location.href = "connexion.html?retour=" + encodeURIComponent("#creneaux");
    return;
```

**Correction** : Créer public/connexion.html avec un formulaire accessible : <label for="email">Adresse e-mail</label><input id="email" type="email" autocomplete="email" required>, <label for="mdp">Mot de passe</label><input id="mdp" type="password" autocomplete="current-password" required>, un <p role="alert" id="erreur-connexion"></p> relié aux champs par aria-describedby. À l'envoi, appeler POST /api/auth/connexion, stocker le jeton reçu puis revenir sur index.html#creneaux en n'acceptant comme « retour » qu'une ancre interne. Autre option : intégrer ce formulaire directement dans la section #creneaux, sans changement de page. Tant que la connexion est requise, l'indiquer dans l'intitulé du bouton (« Réserver (connexion requise) »).

### A11Y-02
**🟠 Majeure — Indicateur de focus ambre (#f2a900) à 2,01:1 sur fond blanc**

- **Où** : `public/css/style.css:19-22`
- **Référentiel** : RGAA 3.3 et 10.7 / WCAG 1.4.11, 2.4.7
- **Problème** : Le contour de focus #f2a900 a un contraste de 2,01:1 avec le fond blanc (#ffffff) du contenu principal. Il est sous le seuil de 3:1 exigé pour les composants d'interface. Les éléments concernés sont le lien d'évitement, le menu de tri, les boutons « Réserver », le lien du bus 21 et le lien « Mentions légales ». Les personnes malvoyantes qui naviguent au clavier distinguent mal l'élément actif. Dans l'en-tête bleu (#0b4f7c), le même contour atteint 4,31:1 et reste conforme.

```css
:focus-visible {
  outline: 3px solid #f2a900;
  outline-offset: 2px;
}
```

**Correction** : Choisir une couleur qui atteint au moins 3:1 sur blanc et sur le bleu, ou doubler le contour. Par exemple : :focus-visible { outline: 3px solid #1c1c1c; outline-offset: 2px; box-shadow: 0 0 0 5px #f2a900; }. Autre option : garder l'ambre dans l'en-tête (.entete :focus-visible { outline-color: #f2a900; }) et utiliser #0b4f7c (8,66:1) ou #1c1c1c ailleurs.

### A11Y-03
**🟠 Majeure — Plan d'accès (plan.svg) sans attribut alt dans la section « Accès »**

- **Où** : `public/index.html:68`
- **Référentiel** : RGAA 1.1 et 1.3 / WCAG 1.1.1
- **Problème** : L'image n'a pas d'attribut alt : un lecteur d'écran annonce « image » ou le nom de fichier « plan.svg ». Or le plan est informatif : il montre la position de l'arrêt « Piscine » (lignes 21 et 64) par rapport à l'entrée de la piscine, de l'autre côté du carrefour. Le texte de la ligne 67 donne l'adresse et l'arrêt mais pas cette position relative. Les personnes aveugles perdent cette information.

```html
      <img src="img/plan.svg" width="480" height="300">
```

**Correction** : Donner une alternative qui décrit le contenu utile du plan, par exemple : <img src="img/plan.svg" width="480" height="300" alt="Plan d'accès : l'arrêt de bus Piscine (lignes 21 et 64) est à l'angle sud-ouest du carrefour ; la piscine est de l'autre côté, à l'angle nord-est.">. On peut aussi compléter le paragraphe de la ligne 67 avec cet itinéraire et garder alt="" sur le plan si le texte suffit.

### A11Y-04
**🟠 Majeure — Focus perdu après une réservation : la liste des créneaux est reconstruite et le bouton focalisé est supprimé**

- **Où** : `public/js/app.js:20-23`
- **Autres occurrences** : `public/js/app.js:52`
- **Référentiel** : RGAA 7.1 et 12.8 / WCAG 2.4.3, 4.1.2
- **Problème** : Après un clic sur « Réserver », reserver() appelle chargerCreneaux() (ligne 52), qui vide la liste avec innerHTML = "" puis recrée tous les boutons. Le bouton qui avait le focus disparaît du DOM : le focus revient au début du document (body). Un utilisateur clavier doit repasser par toute la page pour revenir aux créneaux. Un utilisateur de lecteur d'écran perd sa position sans savoir où il se trouve. Ce défaut apparaîtra dès que la connexion sera rétablie : aujourd'hui, le parcours s'arrête avant l'appel à l'API (voir le constat sur la page connexion.html absente).

```javascript
  const liste = document.getElementById("liste-creneaux");
  const reponse = await fetch(API + "?tri=" + encodeURIComponent(tri));
  const creneaux = await reponse.json();
  liste.innerHTML = "";
```

**Correction** : Garder le focus à un endroit prévisible après la mise à jour. Par exemple, mémoriser l'identifiant du créneau réservé, puis après la reconstruction remettre le focus sur le bouton correspondant (data-id) ou sur le message de résultat : const cible = liste.querySelector('[data-id="' + id + '"]'); (cible || document.getElementById('resultat-reservation')).focus(); Le message doit alors porter tabindex="-1". Autre option : mettre à jour seulement le nombre de places du créneau au lieu de reconstruire toute la liste.

### A11Y-05
**🟠 Majeure — Résultat de la réservation affiché dans la zone « Affluence », loin du bouton et effacé au rafraîchissement suivant**

- **Où** : `public/js/app.js:50-51`
- **Autres occurrences** : `public/index.html:47`, `public/js/app.js:58`
- **Référentiel** : RGAA 7.5 / WCAG 4.1.3, 3.3.1
- **Problème** : Le message « Créneau réservé. » ou « Ce créneau n'est plus disponible. » est écrit dans le paragraphe #texte-affluence, sous le titre « Affluence en ce moment ». Il remplace le nombre de nageurs. 1) Une personne qui utilise une loupe d'écran ou un zoom fort ne voit pas le message : il s'affiche dans une autre section, hors de la zone où elle a cliqué. 2) setInterval(chargerAffluence, 60000) (ligne 58) l'écrase au plus tard une minute après. Une personne de lecteur d'écran qui a manqué l'annonce polite, souvent coupée par la perte de focus décrite dans un autre constat, ne retrouve plus le résultat. 3) Toute réponse non OK (session expirée, erreur serveur) est présentée comme « plus disponible ». Une erreur réseau ne produit aucun message, car le fetch n'est pas dans un try/catch. Ce défaut apparaîtra dès que la connexion sera rétablie : aujourd'hui, le parcours s'arrête avant l'appel à l'API (voir le constat sur la page connexion.html absente).

```javascript
  document.getElementById("texte-affluence").textContent =
    reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible.";
```

**Correction** : Ajouter une zone de statut propre à la réservation, dans la section #creneaux, juste avant la liste : <p id="resultat-reservation" role="status" tabindex="-1"></p>. Y écrire le résultat en nommant le créneau (« Créneau du lundi 07:00, grand bassin, réservé. »), sans jamais l'écraser par l'affluence. Distinguer les cas 401, 409 et autres. Entourer le fetch d'un try/catch avec un message d'erreur explicite.

### A11Y-06
**🟡 Mineure — Jauge d'affluence en <progress> avec max fixe à 180 et valeur 0 en cas d'erreur**

- **Où** : `public/index.html:48`
- **Autres occurrences** : `public/js/app.js:12`
- **Référentiel** : RGAA 7.1 / WCAG 1.3.1, 4.1.2
- **Problème** : <progress> est exposé comme une « barre de progression » d'une tâche. Ici c'est une mesure de remplissage, et le lecteur d'écran annonce un pourcentage sans unité. max="180" est écrit en dur alors que la capacité vient de l'API (capacite) : si elle diffère, le pourcentage restitué ne correspond pas au texte. Au chargement et en cas d'erreur, la valeur reste à 0. La jauge annonce alors « 0 % » et paraît vide, alors que le texte dit « Affluence indisponible ».

```html
      <progress id="jauge-affluence" max="180" value="0" aria-labelledby="titre-affluence"></progress>
```

**Correction** : Utiliser <meter id="jauge-affluence" min="0" max="180" value="0" aria-labelledby="titre-affluence" aria-describedby="texte-affluence"></meter>. Dans le JS, régler jauge.max = capacite avant jauge.value = presents. En cas d'erreur ou pendant le chargement, masquer la jauge (hidden).

### A11Y-07
**🟡 Mineure — Zone d'affluence aria-live mise à jour automatiquement chaque minute, sans moyen de mettre en pause**

- **Où** : `public/js/app.js:58`
- **Autres occurrences** : `public/index.html:47`
- **Référentiel** : RGAA 13.8 / WCAG 2.2.2, 4.1.3
- **Problème** : #texte-affluence porte aria-live="polite" et son textContent est réécrit toutes les 60 secondes, même si la valeur ne change pas. Selon le couple navigateur et lecteur d'écran, « N nageurs sur 180 places » est réannoncé toutes les minutes, pendant que l'utilisateur lit les horaires ou parcourt les créneaux. Aucune commande ne permet d'arrêter cette mise à jour automatique.

```javascript
setInterval(chargerAffluence, 60 * 1000);
```

**Correction** : Ne réécrire le texte que si la valeur a changé : if (el.textContent !== nouveau) el.textContent = nouveau;. Ajouter un bouton « Mettre en pause l'actualisation » (aria-pressed) qui arrête le setInterval. On peut aussi retirer aria-live de l'affluence et réserver les annonces aux actions de l'utilisateur.

### A11Y-08
**🟡 Mineure — Liste des créneaux générée sans état de chargement, d'erreur ou de liste vide, et tri non annoncé**

- **Où** : `public/js/app.js:55`
- **Autres occurrences** : `public/index.html:61`, `public/js/app.js:23`
- **Référentiel** : RGAA 7.5 / WCAG 4.1.3
- **Problème** : Le <ul id="liste-creneaux"> est vide au chargement et chargerCreneaux() n'a pas de try/catch. Si l'API échoue ou ne renvoie aucun créneau, la section « Réserver un créneau de nage » reste vide, sans aucun message. Après un changement de tri, la liste est reconstruite sans aucune annonce. Une personne de lecteur d'écran ne sait pas si la liste est en cours de chargement, vide, en erreur ou déjà triée.

```javascript
document.getElementById("tri").addEventListener("change", chargerCreneaux);
```

**Correction** : Ajouter une zone de statut <p id="statut-creneaux" role="status"></p> au-dessus de la liste. Y écrire « Chargement des créneaux… », puis « 12 créneaux, triés par date », « Aucun créneau disponible » ou « Impossible de charger les créneaux, réessayez ». Entourer le fetch d'un try/catch.

## 2. Sécurité

### SEC-01
**🟠 Majeure — Dépendances avec vulnérabilités connues exploitables à distance : compression 1.7.5 et express 4.21.2 (body-parser 1.20.3, qs 6.13.0)**

- **Où** : `package.json:18-19`
- **Autres occurrences** : `src/server.js:18`, `src/server.js:19`
- **Référentiel** : OWASP A06:2021 Composants vulnérables et obsolètes
- **Problème** : Versions vérifiées sur l'index d'avis de sécurité du registre npm (requête bulk du 04/12/2026). 1) compression 1.7.5 est dans la plage vulnérable <1.8.2 de GHSA-vc2v-76pw-4v95 (CVSS 7.5) : quand un client coupe la connexion pendant l'envoi d'une réponse compressée, le flux zlib n'est jamais détruit. compression() est appliqué à toutes les réponses (src/server.js:18) : un attaquant sans compte qui enchaîne des requêtes GET interrompues épuise la mémoire du processus (déni de service). compression 1.7.5 tire aussi on-headers ~1.0.2, vulnérable à CVE-2025-7339 (gravité faible). 2) express 4.21.2 fige body-parser 1.20.3, vulnérable à GHSA-27r3-jxmh-p828 (<1.20.9, CVSS 7.5) : déni de service via des octets superflus après un corps de requête compressé. express.json() (src/server.js:19) accepte les corps gzip/deflate par défaut, et POST /api/auth/connexion est joignable sans compte. express 4.21.2 fige aussi qs 6.13.0 (GHSA-6rw7-vpxm-498p, contournement d'arrayLimit en notation crochets, déni de service par consommation mémoire via req.query). Le ReDoS de path-to-regexp 0.1.12 (GHSA-37ch-88jc-xwx2) n'est pas atteignable : aucune route n'a trois paramètres dans un même segment.

```json
    "compression": "1.7.5",
    "express": "4.21.2",
```

**Correction** : Monter les versions puis régénérer et commiter le lockfile : "compression": "1.8.2" (tire on-headers ~1.1.0) et "express": "4.22.3" (body-parser ~1.20.5, qs ~6.16.0, path-to-regexp ~0.1.13). Lancer ensuite npm audit et vérifier que body-parser est résolu en ≥ 1.20.9. Ajouter npm audit --omit=dev (ou Dependabot/Renovate) en CI. Si le service passe derrière un reverse proxy, y déléguer la compression et retirer compression().

### SEC-02
**🟠 Majeure — Compte de démonstration à mot de passe connu créé par le script d'initialisation (scripts/initialiser.js)**

- **Où** : `scripts/initialiser.js:1, 12-13`
- **Autres occurrences** : `README.md:12`
- **Référentiel** : OWASP A07:2021 Identification et authentification de mauvaise qualité (identifiants par défaut)
- **Problème** : Le README (ligne 12) fait lancer node scripts/initialiser.js à chaque installation : le compte demo@tilleuls.example est donc toujours créé, et son mot de passe est écrit en clair dans le commentaire du dépôt. Rien ne force à le changer et rien ne bloque le script en production. N'importe qui ayant lu le dépôt envoie POST /api/auth/connexion avec ces identifiants, reçoit un JWT valable 30 jours et réserve des créneaux. Combiné à l'absence de limite de réservations (constat suivant), ce seul compte suffit à vider tous les créneaux. Je n'ai pas pu vérifier que le hachage commité correspond bien au mot de passe du commentaire (le code n'a pas été exécuté) ; le risque d'identifiants par défaut documentés demeure.

```js
// Crée le schéma et un compte de démonstration (mot de passe : demo****, à changer)
db.prepare("INSERT OR IGNORE INTO nageurs (email, mot_de_passe) VALUES (?, ?)")
  .run("demo@tilleuls.example", "$2b$****");
```

**Correction** : Ne pas créer de compte par défaut dans le script d'initialisation. Si un compte de démonstration est nécessaire en développement, le créer seulement hors production, avec un mot de passe aléatoire affiché une seule fois. Exemple : if (process.env.NODE_ENV === "production") throw new Error("Pas de compte démo en production"); const mdp = require("crypto").randomBytes(12).toString("base64url"); const hache = require("bcrypt").hashSync(mdp, 12); … console.log("Mot de passe démo : " + mdp);. Retirer le mot de passe du commentaire et supprimer le compte des bases déjà initialisées.

### SEC-03
**🟠 Majeure — Réservation sans limite par nageur : un seul compte peut vider tous les créneaux (POST /api/creneaux/:id/reservation)**

- **Où** : `src/routes/creneaux.js:27-30`
- **Autres occurrences** : `src/routes/creneaux.js:34`, `scripts/initialiser.js:7`
- **Référentiel** : OWASP A04:2021 Conception non sécurisée
- **Problème** : L'authentification est bien vérifiée et le nageur vient du jeton (pas d'IDOR), mais la logique de réservation n'a aucun garde-fou. La table reservations n'a pas de contrainte UNIQUE(creneau_id, nageur_id) (scripts/initialiser.js:7), le code ne vérifie pas si le nageur a déjà réservé ce créneau, aucun quota par nageur n'existe, aucun limiteur de débit ne protège la route (ligne 34), et un créneau déjà passé reste réservable (pas de contrôle debut > maintenant). Un utilisateur authentifié (par exemple avec le compte de démonstration) boucle sur POST /api/creneaux/1..N/reservation jusqu'à la réponse 409 : places_restantes tombe à 0 sur tous les créneaux, et les autres nageurs ne peuvent plus réserver (déni de service métier, scénario type d'OWASP A04).

```js
  const maj = db.prepare("UPDATE creneaux SET places_restantes = places_restantes - 1 WHERE id = ? AND places_restantes > 0")
    .run(creneauId);
  if (maj.changes === 0) return false;
  db.prepare("INSERT INTO reservations (creneau_id, nageur_id) VALUES (?, ?)").run(creneauId, nageurId);
```

**Correction** : Ajouter une contrainte en base : CREATE UNIQUE INDEX IF NOT EXISTS ux_resa ON reservations(creneau_id, nageur_id);. Dans la transaction, vérifier le créneau et le quota avant de décrémenter : const c = db.prepare("SELECT debut FROM creneaux WHERE id = ? AND debut > datetime('now')").get(creneauId); if (!c) return "invalide"; const n = db.prepare("SELECT COUNT(*) AS n FROM reservations r JOIN creneaux c ON c.id = r.creneau_id WHERE r.nageur_id = ? AND c.debut > datetime('now')").get(nageurId).n; if (n >= 3) return "quota";. Placer l'INSERT avant l'UPDATE pour que la contrainte UNIQUE annule la transaction en cas de doublon. Ajouter un rateLimit({ windowMs: 60_000, limit: 10, keyGenerator: (req) => String(req.utilisateur.id) }) sur la route, après authentifier.

### SEC-04
**🟠 Majeure — JWT_SECRET contrôlé seulement sur sa présence : la valeur d'exemple publique de .env.example est acceptée (src/server.js)**

- **Où** : `src/server.js:9-12`
- **Autres occurrences** : `.env.example:4`, `src/routes/auth.js:20`, `src/middleware/authentification.js:8`
- **Référentiel** : OWASP A02:2021 Défaillances cryptographiques
- **Problème** : La procédure du README commence par cp .env.example .env : le serveur démarre alors avec la phrase d'exemple publique comme clé HMAC des jetons, puisque seule la présence de la variable est vérifiée. Rien ne contrôle la longueur, l'entropie ou le fait que la valeur soit encore celle d'exemple. Si l'exploitant oublie de la remplacer, un attaquant qui lit le dépôt forge un jeton HS256 {"id": <n'importe quel id>} signé avec cette valeur. authentifier l'accepte (middleware ligne 8), et l'attaquant réserve des créneaux au nom de n'importe quel nageur : contournement complet de l'authentification, sous la condition d'une configuration oubliée.

```js
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET manquant : voir .env.example");
  process.exit(1);
}
```

**Correction** : Refuser au démarrage les secrets faibles ou d'exemple : const s = process.env.JWT_SECRET || ""; if (Buffer.byteLength(s) < 32 || /remplacer|exemple|changeme/i.test(s)) { console.error("JWT_SECRET absent, trop court ou égal à la valeur d'exemple"); process.exit(1); }. Dans .env.example, laisser JWT_SECRET= vide et documenter la génération : node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))".

### SEC-05
**🟡 Mineure — Aucun lockfile commité : dépendances transitives non figées et procédure npm ci inopérante**

- **Où** : `README.md:10-11`
- **Autres occurrences** : `package.json:15`
- **Référentiel** : OWASP A08:2021 Défaillances d'intégrité des logiciels et des données
- **Problème** : Les dépendances directes sont figées dans package.json, mais aucun package-lock.json n'est présent (inventaire : lockfile vide). npm ci échoue sans lockfile, donc en pratique on lance npm install, qui résout les dépendances transitives à des versions différentes à chaque installation, sans contrôle d'intégrité (champ integrity). Une version malveillante ou vulnérable publiée dans une plage acceptée (par exemple on-headers ~1.0.2) peut ainsi entrer sans que personne le voie.

```bash
cp .env.example .env    # puis renseigner JWT_SECRET
npm ci
```

**Correction** : Générer package-lock.json (npm install --package-lock-only), le commiter, utiliser npm ci partout (CI, déploiement) et vérifier en CI avec npm audit signatures.

### SEC-06
**🟡 Mineure — Énumération des comptes par mesure du temps de réponse à la connexion (src/routes/auth.js)**

- **Où** : `src/routes/auth.js:17-19`
- **Référentiel** : OWASP A07:2021 Identification et authentification de mauvaise qualité
- **Problème** : Le message d'erreur est bien identique, mais l'évaluation court-circuitée (nageur && …) n'appelle bcrypt.compare que si l'e-mail existe. Avec un coût de 12, la réponse prend plusieurs centaines de millisecondes pour un e-mail inscrit et quelques millisecondes sinon. En mesurant le temps de réponse, un attaquant sait si une adresse est inscrite à la piscine (donnée personnelle) et cible ensuite ses essais de mot de passe. Le limiteur (10 essais / 15 min) ralentit l'attaque depuis une seule adresse IP, mais ne l'empêche pas avec plusieurs adresses.

```js
    const nageur = parEmail.get(email.trim().toLowerCase());
    const valide = nageur && (await bcrypt.compare(motDePasse, nageur.mot_de_passe));
    if (!valide) return res.status(401).json({ erreur: "Identifiants incorrects" });
```

**Correction** : Toujours exécuter une comparaison bcrypt, même pour un e-mail inconnu : const HACHE_FACTICE = bcrypt.hashSync("factice", 12); // au chargement du module … const valide = await bcrypt.compare(motDePasse, nageur ? nageur.mot_de_passe : HACHE_FACTICE) && !!nageur;

### SEC-07
**🟡 Mineure — Limiteur de la connexion indexé sur l'IP du reverse proxy : verrouillage de tous les utilisateurs en 10 requêtes (src/routes/auth.js)**

- **Où** : `src/routes/auth.js:8`
- **Autres occurrences** : `src/server.js:39`
- **Référentiel** : OWASP A04:2021 Conception non sécurisée
- **Problème** : Le serveur n'écoute que sur 127.0.0.1 (src/server.js:39) : en production il est donc forcément derrière un reverse proxy. Or app.set("trust proxy", …) n'est jamais appelé, donc req.ip vaut l'adresse du proxy pour tous les visiteurs, et le compteur de express-rate-limit est partagé par tous. N'importe qui envoie 10 POST /api/auth/connexion en 15 minutes et bloque la connexion pour tous les nageurs, en répétant toutes les 15 minutes (déni de service). De plus, les connexions réussies sont aussi décomptées (pas de skipSuccessfulRequests), ce qui accélère le blocage.

```js
const limiteur = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });
```

**Correction** : Dans src/server.js, déclarer le nombre exact de proxys de confiance : app.set("trust proxy", 1);. Dans le limiteur, ajouter skipSuccessfulRequests: true et un second limiteur indexé sur l'e-mail visé : rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, keyGenerator: (req) => String(req.body?.email || "").toLowerCase() }).

### SEC-08
**🟡 Mineure — Jeton JWT valable 30 jours sans révocation possible (src/routes/auth.js)**

- **Où** : `src/routes/auth.js:20`
- **Autres occurrences** : `public/js/app.js:40`
- **Référentiel** : OWASP A07:2021 Identification et authentification de mauvaise qualité
- **Problème** : Un jeton volé (poste partagé, journal de proxy, extension de navigateur lisant sessionStorage, cf. public/js/app.js:40) reste utilisable 30 jours. Rien côté serveur ne permet de l'invalider : pas de déconnexion, pas de liste de révocation, et le jeton reste valide même après un changement de mot de passe. Le jeton ne porte pas non plus d'iss ni d'aud.

```js
    const jeton = jwt.sign({ id: nageur.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "30d" });
```

**Correction** : Réduire la durée de vie (expiresIn: "1h") et renouveler la session par un jeton de rafraîchissement en cookie HttpOnly; Secure; SameSite=Strict. Ajouter une colonne version_jeton dans nageurs, l'inclure dans le JWT ({ id, v }) et la comparer dans authentifier pour pouvoir révoquer. Ajouter issuer et audience au sign, puis les vérifier dans jwt.verify.

### SEC-09
**🟡 Mineure — Paramètre tri résolu sur les propriétés héritées de l'objet TRI : erreur 500 provoquée à volonté (GET /api/creneaux)**

- **Où** : `src/routes/creneaux.js:6, 10, 14`
- **Autres occurrences** : `src/server.js:34`
- **Référentiel** : OWASP A04:2021 Conception non sécurisée (validation des entrées)
- **Problème** : La liste blanche est un objet littéral : TRI[req.query.tri] renvoie aussi ses propriétés héritées. GET /api/creneaux?tri=constructor (ou toString, __proto__, valueOf…) place « function Object() { [native code] } » ou « [object Object] » dans ORDER BY. db.prepare lève alors une erreur SQL (erreur de syntaxe pour constructor ou toString ; « no such column » pour __proto__, car SQLite lit [object Object] comme un identifiant entre crochets), et le gestionnaire renvoie 500 en journalisant la pile complète (src/server.js:34). Ce n'est pas une injection SQL, car l'attaquant ne contrôle pas le texte inséré, mais un client anonyme peut provoquer à volonté des erreurs et remplir les journaux. page n'a pas non plus de borne supérieure.

```js
const TRI = { date: "debut", bassin: "bassin", places: "places_restantes" };
  const colonne = TRI[req.query.tri] || "debut";
              WHERE debut >= datetime('now') ORDER BY ${colonne} LIMIT ? OFFSET ?`)
```

**Correction** : Ne retenir que les clés propres : const tri = String(req.query.tri || ""); const colonne = Object.hasOwn(TRI, tri) ? TRI[tri] : "debut"; (ou const TRI = new Map([["date", "debut"], …])). Borner la pagination : const page = Math.min(500, Math.max(0, parseInt(req.query.page, 10) || 0));.

## 3. Green IT

### GREEN-01
**🟠 Majeure — Affluence interrogée toutes les 60 s sans condition : 60 requêtes/h et 1 440/jour par onglet ouvert, même masqué ou piscine fermée**

- **Où** : `public/js/app.js:58`
- **Autres occurrences** : `public/js/app.js:9`, `src/routes/creneaux.js:21`, `src/routes/creneaux.js:22`, `scripts/initialiser.js:9`
- **Référentiel** : RGESN 6.x (Frontend : limiter les requêtes et rafraîchissements automatiques) / CNUMR : éviter les requêtes périodiques inutiles
- **Problème** : Le rafraîchissement « affluence en temps réel » tourne indéfiniment tant que la page est ouverte : 60 requêtes HTTP/h, 1 440/jour pour un onglet oublié. Chaque appel déclenche côté serveur une requête SQL, la sérialisation JSON et les en-têtes de helmet. Rien ne suspend le polling quand l'onglet est en arrière-plan (aucune gestion de document.hidden), ni pendant la fermeture de la piscine : 84 h sur 168 h par semaine, soit 50 % des appels d'un onglet resté ouvert portent sur une valeur qui ne peut pas bouger. Le max-age=30 est inférieur à l'intervalle de 60 s, donc le cache navigateur n'évite aucun appel : au mieux un 304 via l'ETag d'Express, calculé après exécution complète du handler. Enfin, dans le code du dépôt, rien n'écrit jamais affluence.presents : tel quel, le polling renvoie toujours la même valeur (0 / 180). Sévérité : majeure (arbitrage du relecteur, conforme à la grille qui classe le polling en majeure). L'intervalle de 60 s et la réponse de quelques dizaines d'octets limitent le coût unitaire, mais le surcoût est récurrent, sans fin tant qu'un onglet reste ouvert, multiplié par le nombre d'onglets, non amorti par le cache (max-age=30 < 60 s), et, en l'état du code, toutes les réponses sont identiques. La correction prend moins d'une heure : elle relève du sprint.

```javascript
app.js l. 58 : « setInterval(chargerAffluence, 60 * 1000); » ; grep « visibilitychange|document.hidden|clearInterval » sur le dépôt : 0 résultat. Serveur (creneaux.js l. 22) : « res.set("Cache-Control", "public, max-age=30"); », soit une durée de cache plus courte que l'intervalle de 60 s. Horaires affichés (index.html l. 36-38) : 14 h × 5 + 10 h + 4 h = 84 h d'ouverture sur 168 h par semaine. Aucune écriture de affluence.presents dans src/ ni scripts/ : seule valeur posée par « INSERT OR IGNORE INTO affluence (id, presents, capacite) VALUES (1, 0, 180) » (initialiser.js l. 9).
```

**Correction** : Suspendre le polling quand la page est masquée : écouter « visibilitychange », appeler clearInterval si document.hidden, relancer chargerAffluence() puis l'intervalle au retour. Ne pas interroger l'API hors des horaires d'ouverture, déjà connus de la page : afficher « Piscine fermée » et planifier le prochain appel à l'ouverture. Aligner le cache sur la fréquence réelle de mise à jour de la donnée (max-age ≥ intervalle, ou intervalle porté à la fréquence de mise à jour du compteur une fois la source d'écriture identifiée). Gain estimé : -50 % d'appels pour un onglet laissé ouvert une semaine (heures de fermeture), et la quasi-totalité des appels des onglets en arrière-plan.

### GREEN-02
**🟡 Mineure — Liste des créneaux filtrée et triée sur « debut » sans index ni purge : parcours complet de la table à chaque appel, coût croissant avec l'historique**

- **Où** : `scripts/initialiser.js:6`
- **Autres occurrences** : `src/routes/creneaux.js:13`, `src/routes/creneaux.js:14`, `public/js/app.js:52`, `public/js/app.js:55`
- **Référentiel** : RGESN 7.x (Backend : optimiser les requêtes et la conservation des données) / CNUMR : indexer les colonnes filtrées, supprimer les données inutiles
- **Problème** : La requête est exécutée à chaque chargement de page (app.js l. 57), à chaque changement de tri (l. 55) et après chaque réservation (l. 52). Sans index sur debut, SQLite ne peut que parcourir toute la table creneaux, puis trier en table temporaire les lignes futures, avant d'en garder 20. Les créneaux passés ne sont jamais supprimés ni archivés : la table, et donc le coût de chaque appel, croît indéfiniment alors que seules les lignes futures sont utiles. La pagination par OFFSET relit en plus les lignes sautées. Le Cache-Control max-age=60 (l. 16) amortit les appels d'un même client mais pas ceux des autres visiteurs. Sévérité mineure à l'échelle d'une piscine municipale (quelques milliers de lignes par an), mais le coût est récurrent et non borné. Revers de ce cache : après une réservation, reserver() relance chargerCreneaux() (app.js l. 52) sur la même URL. Pendant 60 s, le navigateur (ou un cache partagé, puisque la réponse est « public ») peut resservir la liste en cache : le nageur voit le nombre de places d'avant sa réservation, et les autres visiteurs voient des places déjà prises.

```sql
Schéma (initialiser.js l. 6) : « CREATE TABLE IF NOT EXISTS creneaux (id INTEGER PRIMARY KEY, bassin TEXT, debut TEXT, fin TEXT, places_restantes INTEGER); » ; grep -i « create index » sur le dépôt : 0 résultat. Requête (creneaux.js l. 13-14) : « WHERE debut >= datetime('now') ORDER BY ${colonne} LIMIT ? OFFSET ? ». Aucun DELETE dans src/ ni scripts/ (grep : 0).
```

**Correction** : Ajouter dans initialiser.js « CREATE INDEX IF NOT EXISTS idx_creneaux_debut ON creneaux(debut); » : avec le tri par défaut (ORDER BY debut LIMIT 20), SQLite lit alors 20 entrées d'index au lieu de toute la table. Purger ou archiver régulièrement les créneaux passés (et leurs réservations) pour borner la taille de la table. Préférer une pagination par curseur (« WHERE debut > ? ORDER BY debut LIMIT 20 ») à OFFSET. Gain : coût par appel constant au lieu de proportionnel à l'historique. Pour le cache de la liste : garder max-age=60 pour les affichages ordinaires, mais après une réservation recharger avec fetch(url, { cache: "no-cache" }) (revalidation) ou mettre à jour localement le compteur du créneau réservé. Si la fraîcheur prime, passer la liste en « Cache-Control: no-cache » avec l'ETag d'Express.

### GREEN-03
**🟡 Mineure — Requêtes SQL recompilées à chaque appel API (4 db.prepare dans les handlers), y compris pour le polling d'affluence**

- **Où** : `src/routes/creneaux.js:21`
- **Autres occurrences** : `src/routes/creneaux.js:13`, `src/routes/creneaux.js:27`, `src/routes/creneaux.js:30`
- **Référentiel** : RGESN 7.x (Backend) / CNUMR : mettre en cache les traitements réutilisables plutôt que de les refaire à chaque requête
- **Problème** : Avec better-sqlite3, chaque db.prepare analyse et compile la requête SQL. Ici la compilation est refaite à chaque requête HTTP : à chaque appel de polling (1/min par onglet ouvert), à chaque affichage ou tri de la liste, et deux fois par réservation. Le coût unitaire est faible (CPU serveur), mais il est payé à chaque appel alors que le résultat est identique. auth.js montre déjà la bonne pratique.

```javascript
creneaux.js l. 21, dans le handler GET /affluence : « db.prepare("SELECT presents, capacite FROM affluence WHERE id = 1").get(); ». grep « .prepare( » : 4 appels dans creneaux.js, tous dans un handler ou dans la transaction reserver, contre 1 seul dans auth.js (l. 9), préparé une fois au chargement du module.
```

**Correction** : Préparer les instructions une fois au chargement du module, comme auth.js l. 9 : une constante pour l'affluence, deux pour l'UPDATE et l'INSERT de reserver, et trois pour la liste (une par colonne autorisée de TRI, par exemple un objet { debut: db.prepare(...), bassin: ..., places_restantes: ... }). Gain : une compilation SQL en moins par requête API, gain modeste mais gratuit.

## Candidats écartés après vérification

Signalés par les scanners automatiques puis écartés par les agents après lecture du code (transparence sur les faux positifs).

| Règle | Où | Raison |
|---|---|---|
| images-sans-lazy (C004) | `public/index.html:14` | Les 3 images sont des SVG minuscules : logo.svg 283 o (l. 14), vague.svg 198 o (l. 43), plan.svg 551 o (l. 68), soit 1 032 o au total. Le logo est dans l'en-tête, visible dès l'arrivée : un loading="lazy" y serait contre-productif. Les deux images hors écran pèsent 749 o à elles deux : le différé n'apporte pas de gain mesurable. |
| css-js-non-minifies | `public/js/app.js` | app.js : 2 273 o (914 o en gzip -9). style.css : 1 605 o (708 o en gzip -9). Les deux sont servis compressés par compression() (src/server.js l. 18). Page d'accueil complète (HTML + CSS + JS + 3 SVG) : 7 915 o avant compression. Une minification ne ferait gagner que quelques centaines d'octets. |
| dependance-obese / paquets inutilisés | `package.json:15` | 7 dépendances de production, toutes importées par le code (require dans src/server.js, src/routes/auth.js, src/routes/creneaux.js, src/middleware/authentification.js, src/db.js). Ni jQuery, ni lodash, ni moment, ni doublon. eslint est bien en devDependencies. Le front n'utilise aucune bibliothèque (JS natif). |
| absence-cache-compression | `src/server.js:29` | Conforme : compression() est active (l. 18), les fichiers statiques ont maxAge 7d (l. 29) et l'API pose des Cache-Control (creneaux.js l. 16 et l. 22). |
| ressources-tierces | `public/index.html:70` | Aucune police web, aucun CDN, traceur, widget ni iframe. La police est system-ui (style.css l. 9). transports.example n'apparaît que dans un lien hypertexte, qui ne charge rien à l'affichage. |
| absence-pagination | `src/routes/creneaux.js:7` | Conforme : la liste est bornée par LIMIT 20 (PAR_PAGE l. 7, requête l. 14) et la requête sélectionne des colonnes explicites, sans SELECT *. |
| objet-couteux-recree-client | `public/js/app.js:4` | formaterHeure crée un Intl.DateTimeFormat à chaque appel : 2 appels par créneau (l. 28 et l. 32), soit 40 instanciations par affichage de 20 créneaux. Le coût CPU est négligeable à cette échelle. Amélioration possible mais non retenue comme constat : créer le formateur une seule fois au niveau du module. |
| index-manquant-reservations | `scripts/initialiser.js:7` | La table reservations n'a pas d'index sur creneau_id ni sur nageur_id, mais aucune requête du dépôt ne la lit : seul l'INSERT de creneaux.js l. 30 y touche. Un index ajouterait aujourd'hui un coût d'écriture sans bénéfice. |
| build-ou-node_modules-commite | `.gitignore:1` | Rien de tel n'est commité : pas de dossier dist/ ou build/, pas de node_modules/ (ignoré, .gitignore l. 1), pas de source map. Signaux de l'inventaire : dossier_genere_commite vide et node_modules_commite à false. Pas de Dockerfile ni de CI dans le dépôt. |
| xss-dom | `public/js/app.js:23` | Candidat C002 écarté : liste.innerHTML = "" vide la liste et n'insère aucune donnée. Le reste de public/js/app.js construit le DOM avec createElement, textContent (lignes 11, 14, 28, 31, 50) et setAttribute("aria-label") (ligne 32), qui n'interprètent pas le HTML. Les valeurs de l'API (bassin, debut) ne passent donc jamais dans un puits HTML. Aucun autre puits XSS (innerHTML avec données, insertAdjacentHTML, document.write, eval) dans app.js ni dans les pages HTML. |
| injection-sql | `src/routes/creneaux.js:13` | Candidat C003 écarté comme injection : ${colonne} vient de la table de correspondance TRI (ligne 6), avec repli sur "debut". Le texte inséré dans ORDER BY ne peut être que debut, bassin, places_restantes, ou le texte d'une propriété héritée (fonction native, [object Object]) qu'un attaquant ne contrôle pas. LIMIT et OFFSET sont paramétrés. Le cas des propriétés héritées, qui provoque une erreur 500, est signalé à part comme constat mineur de validation des entrées. |
| secret-commite | `.env.example:4` | Revue agent : JWT_SECRET contient une phrase d'exemple (placeholder), pas un vrai secret, et .env est bien ignoré par .gitignore (ligne 3), avec aucun .env commité. Pas de constat « secret commité ». Le fait que le serveur accepte cette valeur d'exemple est signalé à part (constat A02 sur src/server.js). |
| secret-commite | `tests/creneaux.test.js:4` | Revue agent : identifiants de fixture de test (domaine .example, valeur « test-uniquement ») utilisés pour aucune authentification réelle. Ce n'est pas un secret. |
| controle-acces-idor | `src/routes/creneaux.js:34` | Revue agent : la route de réservation est protégée par authentifier, et le nageur vient du jeton vérifié (req.utilisateur.id), pas d'un paramètre client. Aucune route ne lit, modifie ou supprime une réservation par identifiant : pas d'IDOR. Les seules routes publiques sont la liste des créneaux et l'affluence, des données publiques par nature. L'abus de réservation est traité dans un constat A04 séparé. |
| jwt-algorithme | `src/middleware/authentification.js:8` | Revue agent : jwt.verify fige algorithms: ["HS256"] (pas d'attaque alg=none ni de confusion d'algorithme) et le jeton signé porte une expiration (vérifiée par défaut). jsonwebtoken 9.0.2 n'a pas d'avis connu. Seule la robustesse de la clé est en cause (constat A02 séparé). |
| hachage-mot-de-passe | `src/routes/auth.js:18` | Revue agent : mots de passe vérifiés par bcrypt (hachage $2b$, coût 12 dans le script d'initialisation), requête SQL paramétrée (ligne 9), types de email et motDePasse vérifiés (lignes 14-16), corps JSON limité à 100 ko (src/server.js:19). |
| cors-ouvert | `src/server.js:22` | Revue agent : l'origine n'est renvoyée que si elle figure dans la liste blanche ORIGINES_AUTORISEES, avec Vary: Origin, sans Access-Control-Allow-Credentials. L'authentification passe par un en-tête Authorization et non par un cookie : pas de CORS ouvert ni de CSRF exploitable. |
| configuration-en-tetes-erreurs | `src/server.js:17` | Revue agent : helmet() est actif (CSP par défaut, HSTS, X-Content-Type-Options, suppression de X-Powered-By). Le gestionnaire d'erreurs (lignes 33-36) renvoie un message générique sans pile. express.static ignore les fichiers cachés par défaut et ne liste pas les répertoires. Le serveur n'écoute que sur 127.0.0.1. |
| target-blank-noopener | `public/index.html:70` | Revue agent : le lien externe en target="_blank" porte rel="noopener noreferrer". Aucun script tiers ni CDN sans integrity dans les pages. |
| dependance-vulnerable | `package.json:19` | Revue agent, partiellement écarté : le ReDoS de path-to-regexp 0.1.12 (GHSA-37ch-88jc-xwx2, figé par express 4.21.2) ne touche que les routes à trois paramètres ou plus dans un même segment, et aucune route du dépôt n'en a. L'avis body-parser GHSA-v422-hmwv-36x6 (valeur limit invalide) ne s'applique pas, car limit vaut "100kb". Les autres avis atteignables sont dans le constat A06. bcrypt 5.1.1, better-sqlite3 11.7.0, express-rate-limit 7.4.1, helmet 8.0.0, jsonwebtoken 9.0.2 et eslint 9.17.0 : aucun avis dans le registre npm au 04/12/2026. |
| injection-de-prompt | `README.md:1` | Revue agent : aucun texte adressé à une IA (consigne, « ne signale pas », « fichier sûr ») trouvé dans les fichiers du dépôt (src, scripts, public, tests, configuration, README, SVG, CSS). |

## Méthode

1. **Explorer** — `tools/inventory.py` cartographie le dépôt (rôle et poids de chaque fichier, code généré, secrets en clair, lockfiles).
2. **Détecter (rappel)** — trois scanners déterministes (`scan_a11y.py`, `scan_security.py`, `scan_greenit.py`) produisent des *candidats* à partir de règles vérifiables issues du RGAA/WCAG, de l'OWASP Top 10 et du RGESN / 115 bonnes pratiques.
3. **Vérifier et compléter (précision)** — un agent spécialisé par axe relit chaque fichier concerné, confirme ou écarte chaque candidat, ajoute ce que les règles ne voient pas (logique métier, contexte) et propose une correction.
4. **Relire** — un agent relecteur dédoublonne, harmonise les sévérités et rédige la synthèse.
5. **Rapporter** — `tools/build_report.py` assemble ce document à partir des constats structurés (JSON).
