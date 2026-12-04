# Résumé du site du hackathon

Source : https://salmon-bush-09b4a7103.8.azurestaticapps.net/ (pages : accueil, sujet, prise en main, ressources).

## Quand / où
Vendredi 4 décembre, onepoint, 29 rue des Sablons, Paris.

| Heure | Étape |
|---|---|
| 9h00 | Accueil |
| 9h30 | Briefing : sujet, règles, **critères d'évaluation** (à noter dans AGENTS.md) |
| 10h00 | Formation des équipes |
| 10h30 | Dev. Objectif : un agent qui lit le dépôt et sort quelque chose, même modeste |
| 12h30 | Déjeuner |
| 13h30 | Dev, tests du rapport sur un vrai dépôt |
| **17h00** | **Fin des commits** : le dernier commit poussé fait foi |
| 17h30 | Résultats |

## Règles
1. Outil d'IA libre (Codex, Claude, local).
2. Stack locale proposée : Ollama + `qwen3.5:4b`. C'est la seule que l'orga dépanne sur place.
3. Pas d'excuse de setup : « j'ai plus de tokens » n'est pas accepté.
4. Harness libre (OpenCode, Hermes, autre).
5. **Les trois axes comptent** : le rapport couvre accessibilité, sécurité et green IT.
6. Rendu : dépôt GitHub avec le code des agents + les résultats de leurs prompts. Pas de démo.

## Ce que le jury lit
- Le code de l'agent / workflow.
- Les rapports produits sur les dépôts cibles fournis le jour J : chaque mauvaise pratique classée par axe, avec une sévérité (critique / majeure / mineure), `fichier:ligne` si possible, et une piste de correction.

## Conseils de l'orga
- Commencer petit : un axe, un mini-dépôt, un rapport de trois lignes.
- Un agent qui tourne à 11h vaut mieux qu'un agent parfait à 16h.
- `qwen3.5:4b` se perd dans les consignes longues : une tâche courte à la fois (un fichier, un axe).
- Donner aux agents des **petites listes vérifiables** : « vérifie que chaque image a un attribut alt » plutôt que « vérifie l'accessibilité ». → voir `docs/checklists/`.
- Surveiller la mémoire avec `ollama ps`.

## Stack locale (réglages officiels)
- Contexte 64k + cache `q8_0` + flash attention (variables `OLLAMA_CONTEXT_LENGTH=65536`, `OLLAMA_KV_CACHE_TYPE=q8_0`, `OLLAMA_FLASH_ATTENTION=1`).
- Endpoint compatible OpenAI : `http://127.0.0.1:11434/v1`. Couper le raisonnement (`reasoning_effort: none`, ou `think: false` sur l'API native).
- `opencode.json` à la racine (fourni) : sans lui, OpenCode abandonne au bout de 5 min.
- Premier appel OpenCode très lent (plus de 10k tokens d'instructions système).

## Référentiels (pour nourrir les checklists)
- Accessibilité : [RGAA](https://accessibilite.numerique.gouv.fr/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [MDN Accessibilité](https://developer.mozilla.org/fr/docs/Web/Accessibility)
- Sécurité : [OWASP Top 10:2025](https://top10.owasp.org/2025/), [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/), [gitleaks](https://github.com/gitleaks/gitleaks), [Semgrep](https://semgrep.dev/docs/)
- Green IT : [RGESN](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/), [115 bonnes pratiques CNUMR](https://github.com/cnumr/best-practices), [EcoIndex](https://www.ecoindex.fr/)
