# Agent d'audit de dépôt : accessibilité · sécurité · green IT

Hackathon Epitech × onepoint. Un workflow d'agents qui audite seul un dépôt de code et produit un rapport classé par axe et par sévérité, avec `fichier:ligne` et une piste de correction.

## Rapports

| Dépôt | Rapport | Journal d'auto-amélioration |
|---|---|---|
| ★ audit-finale (évalué) | [report.md](reports/audit-finale/report.md) | [log](reports/audit-finale/improvement-log.md) |
| audit-05-piscine (évalué) | [report.md](reports/audit-05-piscine/report.md) | [log](reports/audit-05-piscine/improvement-log.md) |
| audit-00-echauffement | [report.md](reports/audit-00-echauffement/report.md) | [log](reports/audit-00-echauffement/improvement-log.md) |
| audit-01-vitrine | [report.md](reports/audit-01-vitrine/report.md) | [log](reports/audit-01-vitrine/improvement-log.md) |
| audit-02-api-node | [report.md](reports/audit-02-api-node/report.md) | [log](reports/audit-02-api-node/improvement-log.md) |
| audit-04-spa-react | [report.md](reports/audit-04-spa-react/report.md) | [log](reports/audit-04-spa-react/improvement-log.md) |

Chaque dossier contient aussi `findings.json` (même contenu, exploitable par machine). Notes et scores de tous les dépôts : [reports/README.md](reports/README.md).

**Prompts et résultats des agents** : `reports/<dépôt>/raw/` contient un fichier JSON par appel LLM, dans l'ordre d'exécution. Chaque fichier contient :
- le `label` de l'appel, qui indique son rôle :
  - `audit-<axe>-<fichier>` : un appel de l'auditeur ;
  - `crossfile` : le contrôle de cohérence entre fichiers ;
  - `critic-<axe>` : un agent critique ;
  - `consolidate` : la consolidation finale ;
- le modèle et les outils autorisés ;
- le **prompt exact** envoyé ;
- la **réponse brute** du modèle, avant la vérification des extraits ;
- la durée et le coût.

Les secrets y sont masqués comme dans les rapports.

## Le workflow

Fusion des workflows de Leo (`leo-audit`) et de Guillaume (`audit-agents-gaulaume`). Le comparatif détaillé et les choix sont dans [COMPARAISON.md](COMPARAISON.md).

```
            ┌──────────────── harness/learned.md (règles apprises, réinjectées) ◄───────────────────┐
            ▼                                                                                      │
inventaire ─► scanners + pré-scan ─► auditeur LLM (1 fichier × 1 axe, pistes regex à confirmer) ─► preuves vérifiées
              (faits mesurés,        + cohérence front ↔ routes                                      │
               npm audit)                                                                            ▼
                                     3 critiques, un par axe (explorent le dépôt seuls, lecture seule) ─┘
                                     → oublis (extrait vérifié), faux positifs, règles GÉNÉRIQUES
rapport final = audit − faux positifs + oublis vérifiés ─► consolidation (1 constat par cause racine, barème unique)
```

1. **Scanners et pré-scan** (`agent/scan.py`, `agent/prescan.py`, sans LLM). Ils publient directement les faits mesurés :
   - poids des images, vidéos et polices, dossiers de build commités, sourcemaps ;
   - `.env` commité, secrets (y compris dans les bundles minifiés et l'historique git) ;
   - contrastes WCAG calculés, `<img>` sans `alt`, `<html>` sans `lang`, zoom bloqué, SRI ;
   - lockfile absent, versions non figées, Dockerfile en root ;
   - avis de sécurité réels via `npm audit`.

   Les règles regex bruyantes (injections, XSS, labels, polling…) ne deviennent pas des constats : ce sont des **pistes**.
2. **Auditeur** (`agent/audit.py`). Une tâche courte par appel : un fichier, un axe. Il reçoit les règles de `docs/checklists/`, le barème de sévérité, les règles apprises, les pistes regex du fichier (à confirmer ou écarter, avec la raison) et le début du README pour le contexte.
3. **Vérification des preuves**. Un constat n'est gardé que si son extrait (au moins 8 caractères) existe vraiment dans le fichier, et la ligne est recalée dessus. Ça élimine les hallucinations.
4. **Cohérence entre fichiers**. Les URL appelées par le front et les routes déclarées sont extraites par le code. Un appel LLM trouve les liens, `fetch` et formulaires qui pointent vers une route ou une page inexistante.
5. **Critiques par axe** (`agent/improve.py`). Trois agents explorent le dépôt (Glob/Grep/Read, sans écriture ni shell), un par axe, avec des consignes d'exploration ciblées (sources → sinks en sécurité, etc.). Ils renvoient les oublis, les faux positifs (les faits mesurés ne peuvent pas être retirés) et 0 à 2 règles génériques chacun.
6. **Auto-amélioration**. Les règles génériques sont ajoutées à [`harness/learned.md`](harness/learned.md) et réinjectées dans l'auditeur. Les dépôts sont enchaînés, donc ce qui est appris sur un dépôt sert aux suivants.
7. **Consolidation**. Les constats de même cause racine sont regroupés en un seul, avec tous leurs emplacements vérifiés, et les sévérités sont alignées sur le barème. Le LLM ne fait que regrouper des ID : il ne crée aucun emplacement.
8. **Rapport**. Il contient :
   - un score par axe et une note A–E, calculés par le code ;
   - un plan d'action ;
   - les pistes écartées et les constats retirés par la relecture ;
   - la traçabilité : appels, coût, durée.

   Les secrets sont masqués partout (4 caractères + `***`), aussi par valeur.

## Lancer

Prérequis : Python 3 (stdlib uniquement), le CLI `claude` connecté, ou Ollama.

```bash
git clone https://github.com/RoxaneGall/audit-finale targets/audit-finale
python3 agent/audit.py targets/audit-finale                      # audit simple
python3 agent/improve.py targets/audit-finale --rounds 1         # audit + critiques + consolidation
tools/make_fixture_assets.sh && python3 agent/audit.py test-fixtures/shop-piege --out /tmp/shop   # dépôt piégé de test
```

| Variable | Défaut | Rôle |
|---|---|---|
| `LLM_BACKEND` | `claude` | `ollama` pour la stack locale (`qwen3.5:4b`) |
| `AUDIT_MODEL` | `sonnet` | modèle de l'auditeur |
| `CRITIC_MODEL` | `opus` | modèle des critiques et de la consolidation |
| `AUDIT_WORKERS` | `6` | appels en parallèle |

En mode `ollama`, les critiques ont besoin d'outils d'exploration : ils sont sautés (l'erreur est explicite), et l'audit vérifié et consolidé reste produit. `npm audit` est utilisé s'il est installé. Ce mode n'a pas été relancé depuis la fusion (Ollama n'était pas démarré) : à tester avant de s'en servir.
