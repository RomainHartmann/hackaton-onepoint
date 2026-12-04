# Journal d'auto-amélioration : `audit-02-api-node`

Boucle jusqu'à épuisement : 3 round(s), arrêt : plus aucune information nouvelle sur aucun axe.

| Round | Axes relus | Oublis ajoutés | Faux positifs retirés | Changements d'axe | Règles apprises | Notes des relecteurs |
|---|---|---|---|---|---|---|
| 1 | Accessibilité, Sécurité, Green IT | 8 | 1 | 1 | 4 | Accessibilité 8/10, Sécurité 8/10, Green IT 8/10 |
| 2 | Accessibilité, Sécurité, Green IT | 1 | 0 | 1 | 1 | Accessibilité 9/10, Sécurité 9/10, Green IT 9/10 |
| 3 | Accessibilité, Sécurité | 0 | 0 | 0 | 0 | Accessibilité 9/10, Sécurité 9/10 |

## Round 1

**Règles apprises :**
- LEARNED-153 [security] (majeure) Dans un handler, tout appel synchrone qui peut lever une exception (fs.*Sync, JSON.parse, accès à une propriété d'une valeur possiblement nulle) placé à l'intérieur d'un callback asynchrone (base de données, exec, timer) et alimenté par une entrée utilisateur doit être entouré d'un try/catch → next(err) ; sinon signaler l'arrêt du processus par une seule requête.
- LEARNED-154 [security] (mineure) Dans un fichier qui compose un e-mail, signaler tout champ en texte libre saisi par un utilisateur (nom, motif, date stockée sans normalisation) concaténé dans le sujet ou le corps d'un message envoyé à une adresse non vérifiée ou à un autre utilisateur : l'expéditeur officiel sert alors de relais d'hameçonnage.
- LEARNED-155 [green] (mineure) Dans un handler ou un job, signaler toute chaîne (CSV, HTML, rapport) construite par `s = s + …` ou `s += …` dans une boucle sur le résultat complet d'une requête : préférer une écriture en flux (createWriteStream, db.each) ou un seul `join`.
- LEARNED-156 [green] (mineure) Dans une configuration de client SMTP ou HTTP sortant (nodemailer.createTransport, agent HTTP), signaler l'absence de réutilisation des connexions (`pool: true`, `keepAlive: true`) si le module envoie des messages depuis une boucle ou un job périodique.

**Faux positifs retirés :**
- `src/routes/auth.js:21` : L'impact décrit n'existe pas dans le code : `mail.bienvenue` (src/utils/mail.js:19-23) ne met que `association` dans le corps de l'e-mail, jamais `motDePasse`. La seule fuite réelle du mot de passe en clair est le `console.log(JSON.stringify(utilisateur))` de mail.js:20, déjà couvert par `src/utils/mail.js:20` : même cause racine, constat en double avec un impact erroné.

**Oublis ajoutés (extrait vérifié) :**
- `src/routes/export.js:23` [security] `fs.writeFileSync` est appelé dans le callback asynchrone de `db.all`, hors de la pile d'Express : son exception n'atteint ni `next` ni le middleware d'erreur. Un `GET /api/export/archive?nom=inexistant/x` (dossier absent → ENOENT) lève une exception non capturée qui arrête le processus Node. Le jeton admin étant forgeable (`jwt.decode`, F011), une seule requête anonyme suffit ; lancé par `nodemon` (Dockerfile), le serveur reste arrêté jusqu'à une modification de fichier. Le rapport ne cite cette ligne que pour l'écriture hors dossier (F014), pas pour l'arrêt du service.
- `src/templates/confirmation.html:4` [a11y] Le &lt;head> de l'e-mail de confirmation (envoyé par src/utils/mail.js:26-29) n'a pas de &lt;title>. Les clients webmail et les lecteurs d'écran n'annoncent donc aucun titre pour le document. Critère en échec : WCAG 2.4.2 (Titre de page, niveau A) / RGAA 8.5.
- `src/routes/reservations.js:43` [security] `PUT /:id` écrit `debut` en texte libre (aucun passage par `moment` ni validation, contrairement au POST) et `utilisateur_id` choisi par le client. Le job de rappels envoie ensuite `resa.debut` tel quel dans un e-mail officiel de la mairie (« Votre réservation commence le … ») au compte désigné par `utilisateur_id`. Un compte (ou un jeton forgé) peut donc faire envoyer un texte ou un lien de son choix à n'importe quelle association inscrite, dès que la valeur reste lisible par `moment` comme une date dans les 24 h (par exemple une date RFC 2822 suivie d'un commentaire entre parenthèses — à confirmer en test). F031 traite le mass assignment, pas ce flux vers l'e-mail.
- `src/routes/reservations.js:30` [security] Le destinataire de l'e-mail de confirmation est lu dans les claims du jeton (`req.utilisateur.email`), jeton dont la signature n'est jamais vérifiée (`jwt.decode`). Un visiteur anonyme forge un jeton avec l'adresse de son choix et fait envoyer, à chaque `POST /api/reservations`, un e-mail officiel de la mairie à une adresse arbitraire, sans limite de débit : relais de spam et risque de mise en liste noire du domaine d'envoi. F030 évoque le volume d'e-mails, pas le destinataire arbitraire.
- `src/utils/mail.js:22` [security] À l'inscription (route publique, sans vérification d'adresse ni limite de débit), l'e-mail de bienvenue est envoyé à `req.body.email` et son corps contient `association`, texte libre sans limite de longueur. Un visiteur anonyme peut donc faire envoyer par l'adresse `noreply` de la mairie un message de son choix (texte d'hameçonnage, lien) à n'importe quelle adresse. F046 ne signale que le volume d'envois, pas le contenu contrôlé par l'attaquant.
- `.gitignore:1` [security] Le `.gitignore` ne contient que `node_modules/` et `data/` : ni `.env*`, ni `*.pem` / `*.key`, ni le contenu de `exports/` ne sont exclus. C'est la cause du `.env` commité (F008) ; les archives CSV/ZIP de réservations générées dans `exports/` seront elles aussi commitées au prochain `git add .`.
- `src/routes/export.js:21` [green] Le CSV de toute la table est construit par concaténation de chaînes dans une boucle : chaque tour recopie la chaîne entière (O(n²) en mémoire et en CPU), puis tout est gardé en mémoire avant writeFileSync. Le coût grossit vite avec l'historique des réservations.
- `src/utils/mail.js:5` [green] Le transport SMTP est créé sans `pool: true`, donc chaque `sendMail` ouvre une nouvelle connexion TCP+TLS et refait l'authentification. Le job de rappels envoie les mails en boucle (un par réservation), ce qui multiplie les poignées de main réseau.

## Round 2

**Règles apprises :**
- LEARNED-157 [a11y] (mineure) Dans un gabarit HTML (y compris d'e-mail), si le conteneur principal a une largeur fixe supérieure à 320px (attribut width="600" ou width en px dans le CSS) sans max-width:100% / width:100% ni media query qui la réduit, signaler un défilement horizontal à 320px CSS (WCAG 1.4.10).

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- `src/templates/confirmation.html:7` [a11y] Le seul gabarit HTML (e-mail de confirmation envoyé par src/utils/mail.js:25-29) fixe la largeur du conteneur à 600 px, sans max-width ni media query. Sur un écran de 320 px CSS ou avec un zoom à 400 % dans un webmail, le message déborde : il faut faire défiler horizontalement pour lire chaque ligne (numéro de réservation, lien de suivi). Critère en échec : WCAG 1.4.10 Redistribution (AA).

## Round 3

**Règles apprises :**
- (aucune)

**Faux positifs retirés :**
- (aucun)

**Oublis ajoutés (extrait vérifié) :**
- (aucun)

