# Comparaison des deux workflows d'audit

Branches comparées :
- **`audit-agents`** (Romain) : 3 scanners Python, puis 3 sous-agents Claude Code (`.claude/agents/`), puis un **agent relecteur**, puis `build_report.py`.
- **`audit-agents-gaulaume`** (Guillaume) : `prescan.py`, puis 3 agents `claude -p` en parallèle, puis `render.py`, qui valide les `fichier:ligne`, calcule les scores et fait un repli sur le pré-scan si un agent échoue.

Les dépôts communs sont **audit-finale** et **audit-05-piscine**. Chaque constat que seul l'un des deux workflows a trouvé a été vérifié à la main dans le code.

## Vue d'ensemble

| | Romain | Guillaume |
|---|---|---|
| Dépôts audités | 2 | 6 (00, 01, 02, 04, 05, finale) |
| finale : constats (🔴/🟠/🟡) | **45** (8/20/17) | 41 (9/19/13) |
| piscine : constats (🔴/🟠/🟡) | **20** (1/9/10) | 11 (0/3/8) |
| Lancement | `/audit <dépôt>` dans Claude Code, interactif | `./audit.sh <url>` ou `./audit_all.sh repos.txt`, sans intervention |
| Durée / coût par dépôt | n/d | environ 40-70 s, environ 0,5-0,9 $ (sonnet) |
| Anti-hallucination | Agent relecteur : vérifie chaque preuve | Code : chaque `fichier:ligne` est vérifié et les emplacements inexistants sont retirés |
| Sévérités | Harmonisées par le relecteur | Barème calibré dans le prompt (tableau de cas types) |
| Rapport | Synthèse, actions urgentes, **quick wins**, tableau de bord | Note A–E, score 0-100 par axe, plan d'action, traçabilité (coût, tours, faux positifs écartés) |
| Prompt injection | Recherchée et signalée explicitement | Non traitée |

## audit-finale

**Trouvés par les deux (environ 35 constats)** : en sécurité, l'injection SQL `?ville`, `eval(req.query.filtre)`, la racine du dépôt servie en statique (`.env`, `covoit.db`), la XSS stockée `<%- c.texte %>`, `.env` commité, l'IDOR sur le profil, SHA-1, le cookie sans HttpOnly et le CSRF, les dépendances vulnérables, les téléphones exposés, le jeton de réinitialisation prévisible et l'absence de SRI et d'en-têtes. En accessibilité, l'absence de `lang`, le focus supprimé, deux contrastes, les icônes sans nom, les avatars sans alt, les champs de recherche sans label, l'erreur de connexion vide, les places signalées par la couleur seule, le lien `#` « Réserver », l'iframe sans titre, h1→h3 et les liens « Voir ». En green IT, campus.png de 3,4 Mo, les avatars d'environ 1 Mo, le géocodage N+1, le polling toutes les 2 s, Leaflet sur toutes les pages, l'absence de compression et de cache, Font Awesome complet, moment et axios, `SELECT *` et le lazy-loading.

**Trouvés seulement par Romain** (tous vérifiés ✅) :
- 🔴 **Réservation impossible** : `carte.js` appelle `POST /api/reserver/:id`, une route qui n'existe pas. C'est l'écart le plus important, une anomalie fonctionnelle que l'on ne détecte qu'en croisant plusieurs fichiers.
- 🟠 Fixation de session (pas de `regenerate`) ; 🟠 liste sans pagination.
- 🟡 Erreur de géocodage non gérée, qui fait planter le processus ; traces d'erreur renvoyées au client ; absence d'index SQL ; `resave` et `saveUninitialized` à `true`.

**Trouvés seulement par Guillaume** : 🟡 absence de lockfile, `console.log`, absence de `prefers-reduced-motion` et de lien d'évitement, police de 0,75 rem.

## audit-05-piscine (dépôt témoin, plutôt propre)

Les deux workflows le jugent sain et n'inventent pas de faille grave.

**Trouvés par les deux** : le compte de démonstration, `JWT_SECRET` faible accepté, le JWT valable 30 jours, le paramètre de tri résolu sur le prototype, la réservation sans limite, l'absence de lockfile, `plan.svg` sans alt, la perte du focus et le retour d'information mal placé après réservation, le polling toutes les 60 s.

**Trouvés seulement par Romain** :
- 🔴 **Réservation impossible sans session** : redirection vers `connexion.html`, une page absente de `public/` ✅. C'est encore une anomalie que l'on ne voit qu'en croisant plusieurs fichiers.
- 🟠 Focus visible `#f2a900` à 2.01:1 sur fond blanc, sous le seuil WCAG 1.4.11 ✅ ; 🟠 versions vulnérables de `compression` 1.7.5 et `express` 4.21.2 (non vérifié ici).
- 🟡 Énumération des comptes par mesure du temps de réponse, limiteur de débit indexé sur l'IP du proxy, `aria-live` mis à jour chaque minute, jauge `<progress>`, états vides absents, absence d'index, requêtes préparées recompilées.

**Trouvés seulement par Guillaume** : 🟡 image sans lazy-loading, page des mentions sans navigation.

## Verdict

- **Profondeur : Romain.** L'agent relecteur et la checklist par axe trouvent les anomalies qui demandent de croiser plusieurs fichiers (route ou page absente) et des subtilités (timing, proxy, contraste du focus). Sur piscine, son rapport contient environ 2 fois plus de constats réels.
- **Couverture, autonomie et coût : Guillaume.** Il a audité 6 dépôts en batch, sans intervention, en environ 1 min par dépôt. La validation des emplacements par du code, le repli sur le pré-scan et le barème chiffré rendent la sortie reproductible.
- **Sévérités** : globalement alignées. Les écarts portent sur les images de plus de 3 Mo et le polling toutes les 2 s (🟠 chez Romain, 🔴 chez Guillaume), et sur l'erreur de connexion vide (🔴 chez Romain, 🟠 chez Guillaume).

## Pistes pour un rendu commun

1. Partir du **pipeline de Romain** (relecteur et checklists), qui est plus précis.
2. Y ajouter de Guillaume : le **mode batch** (`audit_all.sh`) pour couvrir tous les dépôts avant 17h, la **validation des `fichier:ligne` par du code**, le **repli sur le pré-scan** si un agent échoue, le **score et la note** par axe, et la section de traçabilité (coût, durée, faux positifs écartés).
3. Ajouter aux agents une vérification explicite de **cohérence entre fichiers** : chaque `fetch`, `href` et `action` pointe-t-il vers une route ou une page qui existe ? C'est ce qui a fait la différence sur les deux dépôts.
