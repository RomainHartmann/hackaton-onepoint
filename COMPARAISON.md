# Comparaison des workflows de Leo et de Guillaume, et fusion

Branches comparées :
- **`leo-audit`** (Leo) : scanners déterministes, puis un appel LLM par fichier et par axe, avec vérification que l'extrait cité existe à la ligne. Ensuite un agent critique (opus) explore le dépôt, ajoute les oublis, retire les faux positifs et écrit des règles génériques dans `harness/learned.md`.
- **`audit-agents-gaulaume`** (Guillaume) : un pré-scan regex d'environ 60 règles (contrastes calculés, historique git), puis 3 agents `claude -p` en parallèle, un par axe, qui explorent tout le dépôt. Enfin `render.py` vérifie que les fichiers et les lignes existent, calcule le score et la note A–E, et retombe sur le pré-scan si un agent échoue.

La branche `merge-gaulame-leo` fusionne les deux. La comparaison précédente, Romain contre Guillaume, est dans l'historique (commit `595738a`).

## Méthode

Pour chaque dépôt évalué (audit-finale, audit-05-piscine) et chaque axe, un agent a apparié les constats des deux rapports. Il a ensuite **ouvert le code** pour chaque constat présent d'un seul côté, ainsi que pour chaque désaccord de sévérité. En parallèle, un 7e agent a relu le code des deux pipelines, sans voir les rapports.

## Vue d'ensemble

| | Leo | Guillaume |
|---|---|---|
| finale : constats publiés | 78 | 41 |
| finale : problèmes distincts (estimation) | environ 44 (le même problème est compté jusqu'à 5 fois) | environ 38 (constats regroupés par cause) |
| piscine : constats | 13 | 11 |
| Numéros de ligne | **exacts** (l'extrait est retrouvé dans le fichier) | souvent décalés de 1 ou 2 lignes (5 emplacements faux sur 9 en sécurité sur piscine) |
| Sévérités | souvent gonflées en sécurité (IDOR et SHA1 classés critique) | mieux calibrées (barème chiffré), mais images > 1 Mo et polling classés critique |
| Doublons | nombreux (un fichier × un axe : manifeste + import, `.env` + code, gabarit + CSS + JS) | rares, mais quelques constats fourre-tout qui mêlent du vrai et du faux |
| Pistes écartées | non tracées | liste `discarded` par axe (utile au jury) |
| Secrets | **fuite** : `SESSION_SECRET`, la clé de géocodage et `SMTP_PASSWORD` en clair dans les rapports | pré-scan masqué à 12 caractères ; `JWT_SECRET` d'exemple recopié |
| LLM interchangeable (Ollama) | oui | non (`claude` codé en dur) |

## Verdict par axe

| Dépôt · axe | Meilleur | Pourquoi |
|---|---|---|
| finale · sécurité | **Guillaume** | 14 constats regroupés, presque tous justes, sévérités justes. Leo : 39 constats pour environ 18 problèmes, 1 faux positif (CSRF sur un gabarit), sévérités gonflées, secret en clair. Leo trouve seul le crash async non géré, les stack traces renvoyées et le commentaire posté sans authentification. |
| finale · a11y | Guillaume, de peu | Même noyau (14 problèmes appariés). Guillaume calibre mieux (focus supprimé = critique, information par la couleur seule = majeure), mais 2 constats fourre-tout. Leo : 1 faux positif (`display:none`) et des doublons. |
| finale · green | égalité | Leo n'a aucun faux positif franc et sa calibration est meilleure, mais 21 constats pour environ 13 problèmes. Guillaume est plus lisible, mais il garde un faux positif (`console.log` de démarrage) et trois sévérités gonflées en critique. |
| piscine · sécurité | **Guillaume** | Aucun faux positif net. Leo a 1 constat dans le mauvais axe et 1 durcissement spéculatif, et surévalue le compte de démo. |
| piscine · a11y | **Leo** | Leo trouve seul le contraste du focus (2,01:1). Guillaume a 1 faux positif (lien d'évitement sur une page sans bloc répété), mais trouve seul la perte de focus après le re-rendu. |
| piscine · green | égalité | Chacun a un faux positif sur le lazy-loading au-dessus de la ligne de flottaison. Leo a un constat inversé (« mettre en cache est un problème »). |

**Ratés par les deux** :
- les dépendances réellement vulnérables : express, body-parser et compression sur piscine, que `npm audit` sur un lockfile généré a confirmées ;
- l'énumération des comptes par le temps de réponse ;
- les problèmes green côté base de données (index, `LIKE '%x'`) ;
- un lien d'en-tête vers une route inexistante (`GET /compte`) sur finale.

## Ce que garde la fusion

| Élément | Origine | Où |
|---|---|---|
| Un fichier × un axe par appel, preuve vérifiée (extrait d'au moins 8 caractères), backend Ollama | Leo | `agent/audit.py`, `agent/llm.py` |
| Pré-scan regex en **pistes**, que l'appel LLM confirme ou écarte (pistes écartées listées dans le rapport) | Guillaume | `agent/prescan.py` → `prompt_for` |
| Faits mesurés publiés directement : contraste WCAG calculé (couleur et fond dans la même règle), lockfile, Dockerfile, versions non figées, vidéos lourdes, secrets dans l'historique git | Guillaume | `agent/prescan.py` |
| Avis de sécurité réels via `npm audit`, sur un lockfile généré avec `--package-lock-only --ignore-scripts` (rien n'est exécuté) | nouveau (raté par les deux) | `agent/prescan.py` |
| Contrôle de cohérence entre fichiers : chaque URL du front (`fetch`, lien, formulaire, redirection) existe-t-elle côté serveur ? | piste n°3 de Guillaume | `audit.crossfile_findings` |
| Barème de sévérité unique, recalibré sur les verdicts ci-dessus, partagé par l'auditeur, le critique et la consolidation | Guillaume, corrigé | `docs/checklists/*.md` (section « Barème ») |
| Consolidation : un constat par cause racine, avec tous les emplacements vérifiés ; le LLM ne fait que regrouper des ID | Guillaume (regroupement) + Leo (preuves) | `audit.consolidate` |
| Critique par axe : 3 agents en parallèle qui explorent le dépôt, avec les consignes d'exploration de Guillaume (sources → sinks en sécurité, etc.) ; règles génériques apprises | Leo + Guillaume | `agent/improve.py` |
| Les faits mesurés par le scanner ne peuvent pas être retirés par le critique ; les retraits sont listés dans le rapport | revue | `improve.merge` |
| Score par axe calculé par le code, note A–E, plan d'action, traçabilité (coût, durée, appels, rejets) | Guillaume | `audit.write_report` |
| Index `reports/README.md` | Guillaume | `improve.write_index` |
| Masquage de **tous** les champs, plus masquage par valeur des secrets vus dans le dépôt | correctif | `scan.redact` |

**Abandonné** :
- `audit.sh`, `audit_all.sh` et `repair_json.py` : `improve.py` prend déjà plusieurs dépôts, et `--json-schema` rend la réparation de JSON inutile.
- La validation de `render.py` : `lstrip("./")` transformait `.env` en `env`.
- Le repli « pré-scan brut », qui publiait des faux critiques. Désormais, si un critique échoue, l'audit déjà vérifié reste tel quel.

## Résultat de la fusion (vérifié)

Les 6 dépôts ont été audités deux fois avec le pipeline fusionné, puis vérifiés par 6 agents indépendants (un par dépôt évalué × axe). Chaque agent a ouvert le code à chaque emplacement et comparé le rapport à la vérité terrain établie plus haut.

**v1.** Les deux faux positifs « hors axe » de la v1 venaient du contrôle inter-fichiers, qui rangeait les routes mortes en a11y. Ils ont été corrigés en v2 : section « Anomalies fonctionnelles », hors axes et hors score.

**v2** (rapports commités) :

| Dépôt · axe | Constats | Vrais | Partiels | Faux positifs | Manquants connus |
|---|---|---|---|---|---|
| piscine · sécurité | 9 | 7 | 2 | 0 | chaîne d'installation bcrypt → tar (mineure) |
| piscine · a11y | 6 | 5 | 0 | 1 (erreur de `fetch` non affichée, sans critère WCAG) | `max` du `<progress>` codé en dur |
| piscine · green | 3 | 1 | 2 | 0 | 2 micro-gains volontairement écartés |
| finale · sécurité | 20 | 17 | 3 | 0 | 3 mineures (clé en query string, pas de déconnexion, validation des champs) |
| finale · a11y | 14 | 13 | 0 | 1 (reprend l'anomalie de route morte) | contraste non textuel 1.4.11 |
| finale · green | 17 | 13 | 4 | 0 | axios (écarté, défendable) |

**Limite** : ces chiffres sont mesurés sur l'échantillon d'apprentissage. Les correctifs de la v2 ont été guidés par la vérification de la v1 sur ces deux mêmes dépôts, et la v2 a été jugée contre la même vérité terrain. Les 4 autres dépôts n'ont pas été vérifiés.

Les vérificateurs concluent que, sur chaque axe, la fusion est plus précise que l'ancien rapport de Leo et au moins au niveau de celui de Guillaume :
- **Regroupement** : 39 constats sécurité ramenés à 20 sur finale.
- **Sévérités** : alignées sur le barème. IDOR et SHA1 en majeure, focus supprimé en critique, plus aucun critique gonflé en green.
- **Lignes** : exactes.
- **Secrets** : aucun en clair.
- **Rappel** : meilleur que les deux anciens rapports. La fusion retrouve ce que les deux avaient raté : dépendances vulnérables réellement utilisées (`npm audit`), énumération des comptes par le temps de réponse, problèmes de base de données, autocomplete (1.3.5), et les routes et pages mortes (section dédiée).

La règle apprise qui a produit les deux faux positifs restants (« tout `fetch` doit afficher un message d'erreur ») contredit le barème. Elle a été retirée de `harness/learned.md` après ces runs.
