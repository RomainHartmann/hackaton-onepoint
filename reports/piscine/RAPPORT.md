# Rapport d'audit — `piscine`

> **Note globale : A** (93/100) · accessibilité · sécurité · green IT

| | |
|---|---|
| Dépôt | `https://github.com/RoxaneGall/audit-05-piscine` @ `27b258a` |
| Périmètre | 19 fichiers, 0.0 Mo |
| Technologies | html, javascript, node (express) |
| Généré le | 04/12/2026 09:53 par un workflow agentique (pré-scan + 3 agents Claude Code `sonnet`) |

## Synthèse

| Axe | Score | 🔴 Critique | 🟠 Majeure | 🟡 Mineure |
|---|---|---|---|---|
| ♿ Accessibilité | 92/100 | 0 | 1 | 2 |
| 🔒 Sécurité | 94/100 | 0 | 0 | 6 |
| 🌱 Green IT | 92/100 | 0 | 1 | 1 |
| **Total** | **93/100** | **0** | **2** | **9** |

- ♿ **Accessibilité** : Le site est globalement bien construit : lang, titres, landmarks, lien d'évitement, tableau avec th/caption, focus-visible, reduced-motion, contrastes conformes et boutons nommés. Il reste une image porteuse de sens sans alternative (plan d'accès) et un retour d'information de réservation peu accessible au clavier et lecteur d'écran.
- 🔒 **Sécurité** : Le code est globalement sain : requêtes SQL paramétrées, ORDER BY en liste blanche, JWT vérifié avec algorithme imposé, bcrypt, helmet, rate-limit sur la connexion, DOM construit via textContent, aucun secret commité. Il reste uniquement des points de durcissement (absence de lockfile, secret JWT non contraint, jeton de longue durée, compte de démo, lookup de tri sur prototype).
- 🌱 **Green IT** : Dépôt très sobre : 15 Ko au total, 8 dépendances utiles, compression gzip, cache HTTP (7 j statique, 30-60 s API), pagination SQL, requêtes préparées sans N+1, polices système, SVG de quelques centaines d'octets, aucun script tiers. Le seul point réel est un polling de l'affluence toutes les 60 s qui continue même onglet masqué ; le reste est marginal.

## Plan d'action prioritaire

| # | Axe | Problème | Sévérité | Emplacements |
|---|---|---|---|---|
| 1 | ♿ | [Plan d'accès sans attribut alt](#a11y-01) | 🟠 majeure | 1 |
| 2 | 🌱 | [Polling de l'affluence toutes les 60 s, y compris onglet en arrière-plan](#green-01) | 🟠 majeure | 1 |

## ♿ Accessibilité

**Score : 92/100** — Le site est globalement bien construit : lang, titres, landmarks, lien d'évitement, tableau avec th/caption, focus-visible, reduced-motion, contrastes conformes et boutons nommés. Il reste une image porteuse de sens sans alternative (plan d'accès) et un retour d'information de réservation peu accessible au clavier et lecteur d'écran.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [A11Y-01](#a11y-01) | 🟠 majeure | Plan d'accès sans attribut alt | `public/index.html`:68 |
| [A11Y-02](#a11y-02) | 🟡 mineure | Perte du focus et retour de réservation dans une zone sans rapport | `public/js/app.js`:50, `public/js/app.js`:23 |
| [A11Y-03](#a11y-03) | 🟡 mineure | Page des mentions légales sans en-tête, navigation ni lien d'évitement | `public/mentions.html`:9 |

<a id="a11y-01"></a>
### A11Y-01 — Plan d'accès sans attribut alt

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `public/index.html`:68
- **Référence** : WCAG 1.1.1 / RGAA 1.1
- **Impact** : Le plan (arrêt de bus, position de la piscine) est une image porteuse de sens : sans alt, un lecteur d'écran lit le nom de fichier ou ignore l'image, l'information n'est pas disponible. Le texte adjacent ne reprend pas tout le contenu du plan.

```
<img src="img/plan.svg" width="480" height="300">
```

**Correction** : <img src="img/plan.svg" alt="Plan d'accès : la piscine est au nord-est du carrefour, l'arrêt de bus « Piscine » (lignes 21 et 64) est juste à l'ouest du carrefour" width="480" height="300"> (ou alt court + description textuelle adjacente).

<a id="a11y-02"></a>
### A11Y-02 — Perte du focus et retour de réservation dans une zone sans rapport

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `public/js/app.js`:50, `public/js/app.js`:23
- **Référence** : WCAG 4.1.3 / 2.4.3 / RGAA 7.5, 12.8
- **Impact** : Après un clic sur « Réserver », la liste est vidée et reconstruite : le bouton focalisé disparaît et le focus retombe sur le body, l'utilisateur clavier doit retraverser la page. Le message de réservation écrase le texte d'affluence (région aria-live partagée), ce qui prête à confusion.

```
document.getElementById("texte-affluence").textContent = reponse.ok ? "Créneau réservé." : "Ce créneau n'est plus disponible."; chargerCreneaux(); // liste.innerHTML = ""
```

**Correction** : Ajouter une région dédiée <p id="statut-reservation" role="status"></p> dans la section créneaux pour le message, et après rechargement redonner le focus (ex. sur le nouveau bouton du même créneau ou sur ce message avec tabindex="-1").

<a id="a11y-03"></a>
### A11Y-03 — Page des mentions légales sans en-tête, navigation ni lien d'évitement

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `public/mentions.html`:9
- **Référence** : WCAG 3.2.3 / 1.3.1 / RGAA 12.1, 12.6
- **Impact** : Navigation incohérente d'une page à l'autre et landmarks incomplets ; seul un lien « Retour à l'accueil » permet de repartir.

```
<body>
  <main id="contenu"> ... (pas de header, nav, footer)
```

**Correction** : Reprendre le <header> avec <nav> et le <footer> de index.html, ou au minimum un <header> contenant le lien de retour.

<details><summary>3 faux positifs du pré-scan écartés par l'agent</summary>

- `public/index.html` (img-no-alt) : Piste du pré-scan confirmée (ligne 68) : retenue en A11Y-01.
- `public/css/style.css` (contrast) : Couleurs vérifiées : #0b4f7c sur blanc ≈ 8.9:1, blanc sur #0b4f7c ≈ 8.9:1, #4a4a4a sur blanc ≈ 8.9:1, aucun problème.
- `public/index.html` (img-decorative) : img/vague.svg (ligne 43) a bien alt="" ; logo.svg a un alt pertinent.

</details>

## 🔒 Sécurité

**Score : 94/100** — Le code est globalement sain : requêtes SQL paramétrées, ORDER BY en liste blanche, JWT vérifié avec algorithme imposé, bcrypt, helmet, rate-limit sur la connexion, DOM construit via textContent, aucun secret commité. Il reste uniquement des points de durcissement (absence de lockfile, secret JWT non contraint, jeton de longue durée, compte de démo, lookup de tri sur prototype).

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [SEC-01](#sec-01) | 🟡 mineure | Pas de lockfile : installations non reproductibles (et `npm ci` du README impossible) | `package.json`, `README.md`:12 |
| [SEC-02](#sec-02) | 🟡 mineure | Jeton JWT valable 30 jours, non révocable, stocké dans sessionStorage | `src/routes/auth.js`:22, `public/js/app.js`:42 |
| [SEC-03](#sec-03) | 🟡 mineure | Pas de limitation de débit sur la réservation ni de contrôle de doublon | `src/routes/creneaux.js`:36, `scripts/initialiser.js`:8 |
| [SEC-04](#sec-04) | 🟡 mineure | Aucune contrainte sur la force de JWT_SECRET | `src/server.js`:9 |
| [SEC-05](#sec-05) | 🟡 mineure | Compte de démonstration à mot de passe connu inséré par le script d'initialisation | `scripts/initialiser.js`:13 |
| [SEC-06](#sec-06) | 🟡 mineure | Résolution du paramètre de tri sur objet à prototype | `src/routes/creneaux.js`:10 |

<a id="sec-01"></a>
### SEC-01 — Pas de lockfile : installations non reproductibles (et `npm ci` du README impossible)

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `package.json`, `README.md`:12
- **Référence** : OWASP A06:2021 / A08:2021 / CWE-1357
- **Impact** : Sans lockfile, les dépendances transitives ne sont ni figées ni vérifiées par intégrité : une version compromise ou vulnérable d'un sous-paquet peut être installée sans que personne ne le voie, et `npm ci` échoue.

```
Aucun package-lock.json dans le dépôt ; README : `npm ci`
```

**Correction** : Exécuter `npm install --package-lock-only`, commiter package-lock.json et lancer `npm audit` en CI.

<a id="sec-02"></a>
### SEC-02 — Jeton JWT valable 30 jours, non révocable, stocké dans sessionStorage

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/routes/auth.js`:22, `public/js/app.js`:42
- **Référence** : OWASP A07:2021 / CWE-613
- **Impact** : Un jeton volé (XSS futur, poste partagé) reste exploitable un mois sans moyen de le révoquer.

```
jwt.sign({ id: nageur.id }, ..., { algorithm: "HS256", expiresIn: "30d" })
```

**Correction** : Réduire à 1–2 h (expiresIn: "2h") avec refresh token, ou cookie HttpOnly; Secure; SameSite=Strict.

<a id="sec-03"></a>
### SEC-03 — Pas de limitation de débit sur la réservation ni de contrôle de doublon

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/routes/creneaux.js`:36, `scripts/initialiser.js`:8
- **Référence** : OWASP A04:2021 / CWE-770
- **Impact** : Un nageur authentifié peut réserver en boucle le même créneau et vider toutes les places (déni de service fonctionnel).

```
router.post("/:id/reservation", authentifier, ...) ; reservations sans contrainte UNIQUE(creneau_id, nageur_id)
```

**Correction** : Ajouter UNIQUE(creneau_id, nageur_id) et un rateLimit sur la route de réservation.

<a id="sec-04"></a>
### SEC-04 — Aucune contrainte sur la force de JWT_SECRET

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/server.js`:9
- **Référence** : OWASP A02:2021 / CWE-798, CWE-521
- **Impact** : Si l'opérateur laisse la valeur d'exemple (publique) ou un secret court, un attaquant peut forger un jeton HS256 valide pour n'importe quel nageur et réserver en son nom.

```
if (!process.env.JWT_SECRET) {...}  /  JWT_SECRET=remplacer-par-une-valeur-aleatoire-de-32-octets
```

**Correction** : Refuser le démarrage si le secret est absent, fait moins de 32 caractères ou égale la valeur d'exemple ; documenter `openssl rand -hex 32`.

<a id="sec-05"></a>
### SEC-05 — Compte de démonstration à mot de passe connu inséré par le script d'initialisation

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `scripts/initialiser.js`:13
- **Référence** : OWASP A07:2021 / CWE-798
- **Impact** : Si le script est exécuté sur un environnement exposé, n'importe qui peut se connecter avec le mot de passe documenté dans le code.

```
// mot de passe : demo-piscine ... .run("demo@tilleuls.example", "$2b$12$Q9Zx...")
```

**Correction** : Ne créer le compte démo que si NODE_ENV !== "production", ou générer un mot de passe aléatoire affiché une seule fois.

<a id="sec-06"></a>
### SEC-06 — Résolution du paramètre de tri sur objet à prototype

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `src/routes/creneaux.js`:10
- **Référence** : OWASP A03:2021 / CWE-1321
- **Impact** : ?tri=constructor (ou toString) renvoie une fonction interpolée dans le SQL : erreur 500 provoquée à volonté. Pas d'injection (la valeur n'est pas contrôlable), mais le motif fragilise la liste blanche.

```
const colonne = TRI[req.query.tri] || "debut";
```

**Correction** : const colonne = Object.hasOwn(TRI, req.query.tri) ? TRI[req.query.tri] : "debut"; (ou Map / Object.create(null)).

<details><summary>5 faux positifs du pré-scan écartés par l'agent</summary>

- `src/routes/creneaux.js` (sql-concat) : L'interpolation ne porte que sur `colonne`, issue d'une liste blanche (TRI) ; LIMIT/OFFSET sont paramétrés. Seul le cas prototype est retenu (SEC-05).
- `public/js/app.js` (xss-innerhtml) : `liste.innerHTML = ""` vide seulement la liste ; le contenu est créé via createElement/textContent.
- `scripts/initialiser.js` (command-injection) : db.exec (SQLite) avec SQL statique, sans entrée utilisateur, script d'administration.
- `public/index.html` (target-blank-noopener) : Le lien contient déjà rel="noopener noreferrer".
- `package.json` (no-lockfile) : Confirmé, repris en SEC-01.

</details>

## 🌱 Green IT

**Score : 92/100** — Dépôt très sobre : 15 Ko au total, 8 dépendances utiles, compression gzip, cache HTTP (7 j statique, 30-60 s API), pagination SQL, requêtes préparées sans N+1, polices système, SVG de quelques centaines d'octets, aucun script tiers. Le seul point réel est un polling de l'affluence toutes les 60 s qui continue même onglet masqué ; le reste est marginal.

| ID | Sévérité | Problème | Emplacement |
|---|---|---|---|
| [GREEN-01](#green-01) | 🟠 majeure | Polling de l'affluence toutes les 60 s, y compris onglet en arrière-plan | `public/js/app.js`:58 |
| [GREEN-02](#green-02) | 🟡 mineure | Image sous la ligne de flottaison sans loading="lazy" | `public/index.html`:68, `public/index.html`:43 |

<a id="green-01"></a>
### GREEN-01 — Polling de l'affluence toutes les 60 s, y compris onglet en arrière-plan

- **Sévérité** : 🟠 majeure
- **Emplacement(s)** : `public/js/app.js`:58
- **Référence** : RGESN 6.2 / GreenIT.fr BP 31 (limiter les requêtes)
- **Impact** : Le scanner annonçait 60 ms, mais l'intervalle est bien de 60 s (60 * 1000) : le cas n'est donc pas critique. Il reste un polling à 60 s sans condition : un onglet laissé ouvert ou masqué émet ~60 requêtes/heure (≈1 440/jour) vers le serveur pour une donnée dont l'utilisateur ne voit rien. Le serveur met la réponse en cache 30 s (creneaux.js:22), ce qui limite le coût côté back mais pas le réseau ni le réveil radio des mobiles.

```
setInterval(chargerAffluence, 60 * 1000);
```

**Correction** : Suspendre le polling quand la page n'est pas visible et allonger l'intervalle :
let minuteur;
function demarrer() { chargerAffluence(); minuteur = setInterval(chargerAffluence, 120 * 1000); }
document.addEventListener('visibilitychange', function () {
  clearInterval(minuteur);
  if (!document.hidden) demarrer();
});
if (!document.hidden) demarrer();
Gain estimé : ~100 % des requêtes onglet masqué, ~50 % en onglet actif avec 120 s.

<a id="green-02"></a>
### GREEN-02 — Image sous la ligne de flottaison sans loading="lazy"

- **Sévérité** : 🟡 mineure
- **Emplacement(s)** : `public/index.html`:68, `public/index.html`:43
- **Référence** : GreenIT.fr BP 28 / RGESN 4.x
- **Impact** : plan.svg (551 o) et vague.svg (198 o) sont chargés immédiatement alors qu'ils sont hors écran au premier affichage. Gain réel très faible (2 requêtes différées, <1 Ko), mais bonne pratique.

```
<img src="img/plan.svg" width="480" height="300">
```

**Correction** : <img src="img/plan.svg" width="480" height="300" loading="lazy" alt="..."> (idem pour vague.svg). Ne pas l'ajouter au logo, qui est au-dessus de la ligne de flottaison.

<details><summary>4 faux positifs du pré-scan écartés par l'agent</summary>

- `public/js/app.js` (polling (sévérité critique)) : Intervalle réel = 60 * 1000 ms = 60 s et non 60 ms ; requalifié en majeure (polling 10-60 s), voir GREEN-01.
- `src/server.js` (console-log) : Message unique au démarrage du serveur, légitime et non verbeux.
- `scripts/initialiser.js` (console-log) : Script CLI d'initialisation exécuté une fois ; sortie console attendue.
- `public/index.html` (img-no-lazy) : Ligne 14 : logo SVG de 283 o dans l'en-tête, au-dessus de la ligne de flottaison ; le lazy-loading y serait contre-productif (LCP).

</details>

## Méthodologie et traçabilité

1. **Pré-scan déterministe** (`tools/prescan.py`) : ~60 règles (regex, contrastes WCAG calculés, poids des assets, dépendances, secrets y compris dans l'historique git).
2. **3 agents Claude Code en parallèle**, un par axe (`prompts/`) : ils confirment ou écartent chaque piste en lisant le code, explorent le dépôt pour trouver le reste, attribuent sévérité, impact et correction.
3. **Validation** (`tools/render.py`) : chaque fichier et ligne cités sont vérifiés dans le dépôt ; repli sur le pré-scan si un agent échoue.

| Axe | Pistes pré-scan | Écartées | Constats | Emplacements vérifiés | Tours | Durée | Coût |
|---|---|---|---|---|---|---|---|
| ♿ Accessibilité | 1 | 3 | 3 | 4/4 | 7 | 28s | $0.16 |
| 🔒 Sécurité | 5 | 5 | 6 | 9/10 | 4 | 33s | $0.18 |
| 🌱 Green IT | 4 | 4 | 2 | 3/3 | 9 | 30s | $0.18 |

Sévérités : 🔴 critique (exploitable / bloquant) · 🟠 majeure (à corriger vite) · 🟡 mineure (bonne pratique).
Score par axe : donné par l'agent (0-100) ; à défaut 100 − 15×critique − 5×majeure − 1×mineure.
