# Journal d'auto-amélioration : `audit-04-spa-react`

| Round | Constats vérifiés | Rejetés (extrait introuvable) | Oublis (critique) | Faux positifs | Score critique | Règles apprises |
|---|---|---|---|---|---|---|
| 1 | 93 | 0 | 10 | 7 | 8/10 | 3 |
| 2 | 91 | 0 | 7 | 7 | 8/10 | 3 |

## Round 1

**Règles apprises :**
- LEARNED-17 [security] (critique) Dans un fichier JS compilé/minifié (bundle de build) commité, rechercher les motifs de secrets (JWT `eyJ…`, clés d'API, tokens) : un secret présent dans un bundle est déjà publié et doit être révoqué, pas seulement retiré du source.
- LEARNED-18 [security] (majeure) Dans un workflow CI, signaler l'absence de bloc `permissions:` restrictif et tout job qui, sur un déclencheur de PR externe (`pull_request_target`), exécute du code de la PR ou accède à des secrets de déploiement.
- LEARNED-19 [security] (majeure) Dans une page HTML, tout script de mesure d'audience, de session replay ou de pixel publicitaire chargé directement dans le <head> sans mécanisme de consentement préalable est à signaler (RGPD/ePrivacy).

**Faux positifs signalés :**
- F030 : jQuery 3.6.0 n'a pas de CVE connue : les XSS htmlPrefilter (CVE-2020-11022/11023) sont corrigées depuis 3.5.0, et la « CVE-2025-1xxx » est inventée. Le seul vrai problème est la dépendance inutile (déjà couverte par F059/F063).
- F016 : Mettre aria-live sur le texte d'un carrousel qui tourne automatiquement toutes les 3 s ferait annoncer le texte en boucle. Les pratiques WAI-ARIA recommandent aria-live="off" pendant la rotation. Le vrai problème est l'absence de pause (F006).
- F077 : Les .ttf Font Awesome ne sont que des repli dans @font-face : les navigateurs modernes téléchargent les .woff2. Le vrai sujet est l'import de all.css (F090).
- F078 : Même raison que F077 : fichier de repli ttf jamais téléchargé quand le woff2 est supporté.
- F079 : Même raison que F077 : fichier de repli ttf jamais téléchargé quand le woff2 est supporté.
- F088 : Doublon de F067 : la constante seule ne déclenche aucune requête, c'est le setInterval de Graphique qui fait le polling.
- F049 : Doublon de F034 (stockage du jeton dans localStorage), sur le même risque.

## Round 2

**Règles apprises :**
- LEARNED-20 [security] (mineure) Dans un manifeste de dépendances npm/pip/composer, vérifier qu'un lockfile est présent à côté (package-lock.json, yarn.lock, poetry.lock…) ; sinon signaler l'absence de lockfile même si les versions sont figées, car les dépendances transitives ne le sont pas.
- LEARNED-21 [green] (mineure) Dans un point d'entrée JS, signaler tout import global d'une bibliothèque complète, par effet de bord (`import "lib"`, `all.css`, `registerables`), dont aucun symbole n'est utilisé par la suite ; préférer des imports nommés à l'unité.
- LEARNED-22 [a11y] (majeure) Tout contenu qui défile ou change automatiquement (setInterval qui fait tourner un carrousel, un bandeau ou un ticker) doit offrir un contrôle pause/arrêt accessible ; sinon le signaler (WCAG 2.2.2).

**Faux positifs signalés :**
- F046 : jQuery 3.6.0 n'est pas concerné par les XSS connues (CVE-2020-11022/11023), corrigées dès 3.5.0 ; aucune CVE notable ne vise 3.6.0. Le problème est le poids de la bibliothèque (déjà couvert par F057/F063), pas une vulnérabilité.
- F077 : Les .ttf de Font Awesome ne sont que des formats de secours : les navigateurs modernes téléchargent le woff2. Le vrai problème est l'import de toutes les familles d'icônes, pas ces fichiers ttf.
- F078 : Même raison que F077 : un ttf de secours n'est pas téléchargé par les navigateurs modernes.
- F079 : Même raison que F077 : un ttf de secours n'est pas téléchargé par les navigateurs modernes.
- F087 : Doublon de F067 : une constante seule n'est pas un problème, c'est le polling dans Graphique qui en est un.
- F058 : Doublon spéculatif (« si elle est importée en entier ») de F068, qui constate l'import réel.
- F024 : Gravité surévaluée : GitHub masque les secrets dans les logs. Ce n'est pas un secret en dur (SEC-01) mais une mauvaise pratique. Le vrai risque, l'exfiltration via pull_request_target, est déjà couvert par F023.

