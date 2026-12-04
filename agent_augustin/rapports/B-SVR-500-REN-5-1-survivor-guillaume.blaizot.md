# Rapport d'audit — B-SVR-500-REN-5-1-survivor-guillaume.blaizot

## Synthèse
Application « Soul Connection » : front Next.js 14 / React 18 / Tailwind (`frontend/`), API FastAPI + MongoDB (`backend/`), service d'analyse vidéo LLaVA (`llava_api.py`), le tout en Docker Compose. Aucun `dist/` ni `build/` n'est commité.
Les points les plus urgents sont les suivants :
- L'authentification est contournable : `/verify` délivre un token valide sans vérifier le code.
- Des identifiants réels sont en clair : `data_fetcher.py` et `.env.example`, modifié mais pas encore commité.
- Tous les routeurs utilisent un `DummyDB` à la place de MongoDB.
- Côté accessibilité, l'écran garde-robe est inutilisable au clavier et le contraste de la couleur primaire est insuffisant.

Limites : le shell a été bloqué en cours d'audit. Je n'ai donc pas pu vérifier si les secrets sont déjà dans l'historique git, ni peser les assets avec `ls -l`.

| Axe | Critique | Majeure | Mineure |
|---|---|---|---|
| Accessibilité | 1 | 4 | 2 |
| Sécurité | 2 | 9 | 3 |
| Green IT | 0 | 3 | 4 |

## Accessibilité
### [CRITIQUE] Garde-robe : images cliquables sans clavier ni nom utile
- **Fichier** : `frontend/app/wardrobe/page.tsx:169-178`
- **Constat** : `<img alt='clothing item preview' onClick={() => handleSelectClothing(type, item)} />` : une image sert de bouton. Elle n'a ni `role`, ni `tabIndex`, ni gestion du clavier, et tous les articles ont le même alt.
- **Impact** : le choix d'une tenue, fonction centrale de la page, est impossible au clavier et au lecteur d'écran.
- **Correction** : entourer chaque image d'un `<button aria-pressed={selected}>` avec un alt propre à l'article (type, couleur). Même remarque pour l'alt `'image preview'` de la ligne 247.

### [MAJEURE] Contraste insuffisant de la couleur primaire
- **Fichier** : `frontend/app/globals.css:33-34`, utilisé dans `frontend/app/pagesLayout.tsx:163-164`
- **Constat** : `--primary: 232 100% 74%` (≈ #7A8BFF) avec du blanc donne un ratio d'environ 3,0:1 (calculé). Avec `--primary-foreground` (#F5F6FA), on tombe à environ 2,8:1. Le minimum WCAG AA est de 4,5:1 pour le texte.
- **Impact** : illisible pour les personnes malvoyantes, partout où `bg-primary` porte du texte ou une icône blanche (boutons, avatar).
- **Correction** : assombrir le primaire (luminosité ≈ 55 % ou moins), ou passer le texte en sombre.

### [MAJEURE] Focus clavier supprimé
- **Fichier** : `frontend/app/pagesLayout.tsx:160`
- **Constat** : `<button className='rounded-full p-0 outline-none'>` (menu utilisateur) sans style `focus-visible` de remplacement.
- **Impact** : l'utilisateur au clavier ne voit pas où il se trouve.
- **Correction** : remplacer par `focus-visible:ring-2 focus-visible:ring-ring`.

### [MAJEURE] Labels de filtres masqués sur mobile
- **Fichier** : `frontend/app/employees/page.tsx:461,473` ; `frontend/app/customers/page.tsx:54`
- **Constat** : `<Label htmlFor='name-filter' className='hidden md:block'>`. `display:none` retire aussi le label de l'arbre d'accessibilité en dessous de `md`. Il ne reste que le placeholder.
- **Impact** : les champs de filtre n'ont plus de nom accessible sur mobile.
- **Correction** : utiliser `sr-only md:not-sr-only` au lieu de `hidden md:block`, ou ajouter un `aria-label`.

### [MAJEURE] Hiérarchie de titres incohérente
- **Fichier** : `frontend/app/customers/[...slug]/page.tsx:105,129,135,174,249` ; `frontend/app/login/page.tsx:125,133`
- **Constat** :
  - Deux `<h1>` sur la même page (l.105 et l.129).
  - Puis des `<h6>` (l.135, 174, 249) qui sautent h2 à h5.
  - La page de login n'a que des `<h2>` et aucun `<h1>`.
  - `compatibility/page.tsx:254` met `<h1>Loading...</h1>` comme titre.
- **Impact** : la navigation par titres au lecteur d'écran est faussée.
- **Correction** : un seul `h1` par page, puis h2 → h3 sans saut. Le style se règle par classes, pas par le niveau de balise.

### [MINEURE] Navigation latérale en `<button>` + `router.push`
- **Fichier** : `frontend/app/pagesLayout.tsx:132-148`
- **Constat** : les entrées de menu sont des boutons, sans `aria-current` et sans clic droit ni ouverture dans un nouvel onglet.
- **Impact** : sémantique de navigation perdue.
- **Correction** : utiliser `<Link href>` avec `aria-current='page'`.

### [MINEURE] Aucun `<title>` ni métadonnées de page
- **Fichier** : `frontend/app/layout.tsx:1-19`
- **Constat** : le layout racine est `'use client'` et n'exporte aucun `metadata`. `lang='en'` est fixe.
- **Impact** : l'onglet n'a pas de titre pertinent, et les lecteurs d'écran n'annoncent aucune page.
- **Correction** : rendre le layout serveur avec `export const metadata`, et un titre par page. Aligner `lang` sur la langue réelle de l'UI.

## Sécurité
### [CRITIQUE] Authentification contournable et base factice
- **Fichier** : `backend/routers/employees.py:30-55,132-160`
- **Constat** :
  - `/login` renvoie `"fake_token"` sans rien vérifier.
  - `/verify` ne contrôle pas le code (« On ne vérifie plus le code »). Il prend le premier utilisateur du `DummyDB` (rôle Coach) et signe un JWT valide.
  - `DummyDB` est recopié dans les 8 routeurs (`ai`, `clothes`, `compatibility`, `customers`, `employees`, `encounters`, `events`, `tips`) et remplace la vraie base.
- **Impact** : n'importe qui obtient un token authentifié en appelant `/api/employees/verify` avec un code quelconque. Les données sont fictives.
- **Correction** :
  - Rétablir l'envoi et la vérification du code, avec expiration et limite d'essais.
  - Supprimer les `DummyDB` et utiliser une couche d'accès partagée à Mongo.
  - Si c'est un mode démo, le conditionner à une variable d'environnement et l'interdire en prod.

### [CRITIQUE] Secrets en clair
- **Fichier** : `backend/data_fetcher.py:211-213` ; `.env.example:12-20` ; `docker-compose.yml:9`
- **Constat** :
  - `data_fetcher.py` contient en dur un email, un mot de passe et un token de groupe pour l'API source.
  - `.env.example` (modifié, non commité) contient des valeurs réelles : mot de passe Mongo, `SECRET_KEY` JWT et mot de passe d'application Gmail (`MAIL_PASSWORD`). Elles sont placées après le gabarit vide, lignes 12-20.
  - `docker-compose.yml` contient l'URL Mongo avec identifiants.
- **Impact** : compromission du compte Gmail d'envoi, falsification de JWT, accès à la base. Le secret de `data_fetcher.py` est dans le code suivi par git. Je n'ai pas pu vérifier l'historique, mais il faut le supposer exposé.
- **Correction** :
  - Ne pas commiter `.env.example` dans cet état : ne garder que les clés vides (lignes 1-10).
  - Révoquer et régénérer le mot de passe d'application Gmail, le mot de passe Mongo, la `SECRET_KEY` et les identifiants de `data_fetcher.py`.
  - Les lire via `os.getenv`.
  - Retirer les secrets de l'historique, sans que cela remplace la révocation.
  - Dans `docker-compose.yml`, utiliser `${MONGO_URL}`.

### [MAJEURE] Vérification du mot de passe désactivée et hash faible
- **Fichier** : `backend/authentificationAPI.py:37-38,65-77`
- **Constat** :
  - Le contrôle du mot de passe est commenté (l.70-71).
  - Le hash est un `sha256` sans sel.
  - `insertDataLogin` et `insertDataRegister` passent `expires_delta` à `create_access_token`, qui ne l'accepte pas : `TypeError` si ces fonctions sont appelées.
- **Impact** : pas de contrôle de mot de passe, et des hashs trivialement craquables.
- **Correction** : utiliser `passlib` (déjà en dépendance) avec bcrypt ou argon2, et réactiver le contrôle.

### [MAJEURE] Mauvaise bibliothèque pour intercepter les erreurs JWT
- **Fichier** : `backend/authentificationAPI.py:7,9,97,148`
- **Constat** : le décodage est fait avec PyJWT (`import jwt`) mais l'exception attrapée est `jose.JWTError`.
- **Impact** : un token invalide ou expiré lève une `PyJWTError` non gérée, donc un 500 au lieu d'un 401.
- **Correction** : attraper `jwt.PyJWTError`. Garder une seule bibliothèque (PyJWT ou python-jose), pas les deux.

### [MAJEURE] CORS ouvert à toutes les origines avec credentials
- **Fichier** : `backend/api.py:7-17`
- **Constat** : `allow_origins=["*"]` avec `allow_credentials=True`, méthodes et en-têtes `*`.
- **Impact** : n'importe quel site peut appeler l'API depuis le navigateur d'un utilisateur.
- **Correction** : liste blanche d'origines (via variable d'environnement), méthodes et en-têtes explicites.

### [MAJEURE] Clé JWT faible et configuration sans garde-fou
- **Fichier** : `backend/authentificationAPI.py:17-18` ; `.env.example:16`
- **Constat** : `SECRET_KEY` et `ALGORITHM` viennent de l'environnement sans valeur par défaut ni validation. L'exemple propose `"SecretKey"`. Si la variable est absente, `jwt.encode` plante avec `None`.
- **Impact** : JWT forgeable si la clé reste celle de l'exemple.
- **Correction** : clé aléatoire d'au moins 32 octets, échec au démarrage si elle est absente, algorithme figé dans le code.

### [MAJEURE] Conteneur et déploiement non durcis
- **Fichier** : `backend/Dockerfile:1-24` ; `backend/entrypoint.sh:8` ; `docker-compose.yml`
- **Constat** :
  - Le conteneur tourne en root.
  - Uvicorn est lancé avec `--reload`.
  - Mongo (`mongo:latest`, tag flottant) publie `27017:27017` sur l'hôte.
  - L'API publie `8000`.
- **Impact** : base accessible depuis le réseau, surface d'attaque et instabilité inutiles.
- **Correction** : ajouter un `USER` non-root, retirer `--reload`, supprimer la publication du port Mongo (réseau Docker interne), figer la version de l'image.

### [MAJEURE] La base est supprimée à chaque démarrage
- **Fichier** : `backend/entrypoint.sh:5` ; `backend/data_fetcher.py:223`
- **Constat** : `client.drop_database(MONGO_DB)` est exécuté à chaque démarrage du conteneur, avant le rechargement depuis `localhost:3000`.
- **Impact** : toute donnée créée via l'API est perdue au redémarrage. Si la source est indisponible, la base reste vide.
- **Correction** : script de seed séparé et explicite, hors de l'entrypoint.

### [MAJEURE] Service d'analyse vidéo public et sans authentification
- **Fichier** : `llava_api.py:38-39,124-132`
- **Constat** : l'endpoint `/analyze_video/` n'a aucun contrôle d'accès, écoute en `0.0.0.0` et ouvre un tunnel ngrok public (`ngrok.connect(8000)`).
- **Impact** : usage libre d'un modèle GPU 7B par n'importe qui, avec déni de service et coût à la clé.
- **Correction** : clé d'API partagée avec le backend, retirer ngrok par défaut, limiter la taille et le débit.

### [MAJEURE] Upload vidéo non borné
- **Fichier** : `backend/routers/ai.py:48-54` ; `llava_api.py:42`
- **Constat** : `await file.read()` charge tout le fichier en mémoire, sans limite de taille ni contrôle du type.
- **Impact** : saturation mémoire par un seul utilisateur authentifié.
- **Correction** : limite de taille, vérification du type MIME, lecture en flux.

### [MAJEURE] Next.js 14.2.7 vulnérable
- **Fichier** : `frontend/package.json:47`
- **Constat** : version épinglée de Next. Je ne l'ai pas vérifié en ligne, mais cette version précède plusieurs correctifs de sécurité (dont CVE-2025-29927, contournement de middleware, corrigé dans 14.2.25).
- **Impact** : risque de contournement d'autorisation et d'empoisonnement de cache.
- **Correction** : passer à la dernière 14.2.x corrigée, ou à la majeure supportée. Lancer `npm audit`.

### [MAJEURE] Token stocké dans un cookie lisible par JavaScript
- **Fichier** : `frontend/app/actions.tsx:33-35`
- **Constat** : `Cookies.set('token', ...)` via js-cookie, sans `Secure`, `SameSite` ni `HttpOnly`. Les appels visent `http://localhost:8000` en dur (`frontend/api/*.ts`).
- **Impact** : un XSS vole le token ; durée de vie de 30 jours.
- **Correction** : cookie `HttpOnly; Secure; SameSite=Lax` posé par le serveur. URL de l'API via une variable d'environnement.

### [MINEURE] Détails d'erreur renvoyés au client
- **Fichier** : `backend/routers/employees.py:251,281,324,346` ; `backend/routers/ai.py:62-64`
- **Constat** : `detail=str(e)` et `print(e)`.
- **Impact** : fuite d'informations internes.
- **Correction** : message générique côté client, détail dans les logs.

### [MINEURE] Dépendances backend non figées
- **Fichier** : `backend/requirements.txt:1-12`
- **Constat** :
  - Aucune version n'est épinglée.
  - `asyncio` est un paquet PyPI obsolète, alors que le module est déjà dans la bibliothèque standard.
  - Les deux bibliothèques JWT sont installées.
- **Impact** : builds non reproductibles et risque de régression.
- **Correction** : épingler les versions, retirer `asyncio`, garder une seule bibliothèque JWT.

### [MINEURE] Autorisations et identifiants fragiles
- **Fichier** : `backend/routers/employees.py:190-199,269-273`
- **Constat** :
  - `/{employee_id}/stats` est accessible à tout utilisateur authentifié, sans contrôle de propriété ni de rôle.
  - L'identifiant d'un nouvel employé est `len(list(collection.find())) + 1`, ce qui crée des doublons après une suppression ou en cas de concurrence.
- **Impact** : lecture des statistiques d'un autre coach, collisions d'identifiants.
- **Correction** : contrôler le rôle ou la propriété, utiliser un compteur atomique ou un `ObjectId`.

## Green IT
### [MAJEURE] Rechargement complet des données à chaque démarrage
- **Fichier** : `backend/entrypoint.sh:5` ; `backend/data_fetcher.py:209-247`
- **Constat** : à chaque démarrage, le conteneur supprime la base puis retélécharge employés, clients, rencontres, événements, astuces, images clients, images employés et vêtements par lots de 100. Il fait aussi un appel d'historique de paiement par client.
- **Impact** : des centaines de requêtes réseau et d'écritures répétées à chaque redémarrage, ce qui est aggravé par `--reload`.
- **Correction** : seed une seule fois, ou seulement si la base est vide.

### [MAJEURE] Images stockées en binaire puis transférées en base64
- **Fichier** : `backend/routers/employees.py:186` ; `backend/data_fetcher.py:82-107,141,169`
- **Constat** : les images sont lues dans Mongo en bytes, encodées en base64 (`"data:image/png;base64," + ...`) dans le JSON, sans redimensionnement.
- **Impact** : environ 33 % de volume en plus, aucune mise en cache navigateur, et décodage côté client. Je n'ai pas pu mesurer le poids réel des images.
- **Correction** : servir les images via des endpoints binaires avec `Cache-Control`, les redimensionner et les convertir en WebP.

### [MAJEURE] Requêtes N+1 sur les statistiques
- **Fichier** : `backend/routers/employees.py:211-231`
- **Constat** : pour chaque client du coach, un `find_one` puis un `find` sur les rencontres. Les clients sont parcourus deux fois.
- **Impact** : 2 à 3 requêtes Mongo par client à chaque affichage de la page statistiques.
- **Correction** : un seul `find({"id": {"$in": ids}})`, ou une agrégation Mongo pour les sommes et moyennes.

### [MINEURE] Dépendances front décoratives et nombreuses
- **Fichier** : `frontend/package.json:12-17,33-35,37,42,45,55`
- **Constat** : six paquets `@fullcalendar`, trois paquets `@tsparticles`, `canvas-confetti`, `framer-motion`, `leaflet` et `react-leaflet`, pour des effets visuels et quelques écrans.
- **Impact** : bundle JS plus lourd ; énergie côté client.
- **Correction** : vérifier l'usage réel, supprimer les effets non essentiels, charger les gros composants en `dynamic()`.

### [MINEURE] Balises `<img>` brutes
- **Fichier** : `frontend/app/wardrobe/page.tsx:169-178`
- **Constat** : pas de `next/image`, pas de `loading='lazy'`, ni de dimensions explicites.
- **Impact** : toutes les images de vêtements sont chargées d'un coup.
- **Correction** : `loading='lazy'` et dimensions, ou `next/image`.

### [MINEURE] Lecture complète d'une collection pour compter
- **Fichier** : `backend/routers/employees.py:269`
- **Constat** : `len(list(collection.find()))` charge tous les employés en mémoire.
- **Impact** : coût qui croît avec la taille de la collection.
- **Correction** : `count_documents({})`, ou mieux un compteur atomique (voir Sécurité).

### [MINEURE] Fichiers parasites à la racine
- **Fichier** : `package-lock.json` (racine, sans `package.json`) ; `tes.py` (non suivi) ; `llava_api.py` (hors `backend/`)
- **Constat** : lockfile orphelin, script de test oublié, service ML posé à la racine.
- **Impact** : bruit dans le dépôt, risque de commit accidentel.
- **Correction** : supprimer `package-lock.json` et `tes.py`, ranger `llava_api.py` dans son propre dossier avec son `requirements`.
