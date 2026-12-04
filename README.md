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
  - `critic-<axe>-r<round>` : un relecteur, à chaque round de la boucle ;
  - `consolidate` : la consolidation finale ;
- le modèle et les outils autorisés ;
- le **prompt exact** envoyé ;
- la **réponse brute** du modèle, avant la vérification des extraits ;
- la durée et le coût.

Les secrets y sont masqués comme dans les rapports.

## Organisation du dépôt

```
agent/            l'agent d'audit
  audit.py        audit d'un dépôt : un fichier × un axe, preuves vérifiées, cohérence front ↔ routes, consolidation, rapport
  improve.py      point d'entrée : audit, relecteurs en boucle jusqu'à épuisement, règles apprises, index des rapports
  prescan.py      profil du dépôt (stack, conventions, référentiels du sujet), faits mesurés, pistes regex, npm audit
  scan.py         scanners déterministes et masquage des secrets
  llm.py          appel au modèle (claude -p ou Ollama), rendu des prompts et traces
  tools.py        étapes déterministes en ligne de commande, pour l'orchestrateur 100 % agent (/audit)
  prompts/        les 4 prompts, en markdown : auditeur, relecteur (une section par axe), coherence, consolidation
  rules/          checklists par axe (avec le barème de sévérité) et règles apprises
reports/          les rapports sur les dépôts cibles, plus reports/README.md (tableau des notes)
dashboard/        extra : dashboard 3D qui liste les projets du poste et lance l'agent
docs/             extra : résumé du sujet (hackathon.md) et page explicative du workflow (workflow.html)
tests/            extra : tests hors ligne et dépôt piégé de test
.claude/commands/audit.md   commande /audit de Claude Code : le même workflow orchestré par des sous-agents
.claude/agents/   sous-agents dédiés de /audit : auditeur et relecteur, variantes sécurité sur Mythos 5.2, outils minimaux
targets/          dépôts cibles clonés (ignoré par git) · runs/ : sorties de /audit (ignoré par git)
```

## Le workflow

Page explicative : [docs/workflow.html](docs/workflow.html). Pitch de 5 minutes en slides : [docs/pitch.html](docs/pitch.html) (← → pour naviguer, N pour les notes orateur). Les prompts donnés aux modèles sont lisibles tels quels dans [`agent/prompts/`](agent/prompts/) : le code ne fait que remplir leurs `{{placeholders}}`, et un test vérifie au caractère près qu'ils produisent le texte attendu.

```
inventaire ─► scanners + pré-scan ─► auditeur LLM (1 fichier × 1 axe, pistes regex à confirmer) ─► preuves vérifiées
              (profil du dépôt,       + cohérence front ↔ routes                                    │
               faits mesurés,                                                                       ▼
               npm audit)            relecteurs par axe en boucle, jusqu'à ce qu'aucun axe n'apporte plus rien
                                     → oublis (extrait vérifié), faux positifs, règles GÉNÉRIQUES → agent/rules/learned.md
rapport final = audit − faux positifs + oublis vérifiés ─► consolidation (1 constat par cause racine, barème unique)
```

1. **Scanners et pré-scan** (`agent/scan.py`, `agent/prescan.py`, sans LLM). Ils publient directement les faits mesurés :
   - poids des images, vidéos et polices, dossiers de build commités, sourcemaps ;
   - `.env` commité, secrets (y compris dans les bundles minifiés et l'historique git) ;
   - contrastes WCAG calculés, `<img>` sans `alt`, `<html>` sans `lang`, zoom bloqué, SRI ;
   - lockfile absent, versions non figées, Dockerfile en root ;
   - avis de sécurité réels via `npm audit`.

   Les règles regex bruyantes (injections, XSS, labels, polling…) ne deviennent pas des constats : ce sont des **pistes**.

   Le pré-scan dresse aussi le **profil du dépôt** : stack, protections déjà en place, conventions déclarées (`.editorconfig`, ESLint et plugins, Dockerfile, CI, langue du site, contexte du README). Il en déduit les **référentiels applicables, uniquement ceux du sujet** (RGAA, WCAG 2.2, MDN ; OWASP Top 10:2025 et les fiches OWASP utiles à la stack, gitleaks, Semgrep ; RGESN, 115 bonnes pratiques CNUMR, EcoIndex). Chaque agent reçoit le profil de son axe et cite son critère dans `reference`.
2. **Auditeur** (`agent/audit.py`). Une tâche courte par appel : un fichier, un axe. Sonnet pour l'accessibilité et le green IT, **Mythos 5.2** (`claude-mythos-5-2`) pour la sécurité. Il reçoit les règles de `agent/rules/` avec leur **correction de référence** (pattern recommandé, exemple avant → après, méthode de vérification, tirés des référentiels de la page Ressources : RGAA/WCAG/MDN, OWASP Top 10:2025 et Cheat Sheets, RGESN/CNUMR/EcoIndex), le barème de sévérité, les règles apprises, les pistes regex du fichier (à confirmer ou écarter, avec la raison) et le début du README pour le contexte.
3. **Vérification des preuves**. Un constat n'est gardé que si son extrait (au moins 8 caractères) existe vraiment dans le fichier, et la ligne est recalée dessus. Ça élimine les hallucinations.
4. **Cohérence entre fichiers**. Les URL appelées par le front et les routes déclarées sont extraites par le code. Un appel LLM trouve les liens, `fetch` et formulaires qui pointent vers une route ou une page inexistante.
5. **Relecteurs par axe** (`agent/improve.py`). Trois agents explorent le dépôt (Glob/Grep/Read, sans écriture ni shell), un par axe (opus ; **Mythos 5.2** pour la sécurité), avec des consignes d'exploration ciblées (sources → sinks en sécurité, etc.). Ils renvoient les oublis, les faux positifs (les faits mesurés ne peuvent pas être retirés) et 0 à 2 règles génériques chacun.
6. **Auto-amélioration jusqu'à épuisement**. Les relecteurs repassent sur le rapport corrigé, axe par axe, tant que leur axe apporte du nouveau (oubli vérifié, retrait, changement d'axe, règle) ; la boucle s'arrête quand plus aucun axe n'apporte d'information, ou à `--max-rounds` (5). Un constat retiré ne peut pas revenir. Les règles génériques sont ajoutées à [`agent/rules/learned.md`](agent/rules/learned.md) et réinjectées dans l'auditeur. Les dépôts sont enchaînés, donc ce qui est appris sur un dépôt sert aux suivants.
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
python3 agent/improve.py targets/audit-finale --max-rounds 5     # audit + critiques en boucle jusqu'à épuisement + consolidation
# dans Claude Code : /audit targets/audit-finale                 # même workflow, chaque appel au modèle est un sous-agent ; sortie dans runs/
tests/make_fixture_assets.sh && python3 agent/audit.py tests/fixtures/shop-piege --out /tmp/shop   # dépôt piégé de test
python3 tests/test_agent.py                                     # tests hors ligne, sans appel au modèle
```

| Variable | Défaut | Rôle |
|---|---|---|
| `LLM_BACKEND` | `claude` | `ollama` pour la stack locale (`qwen3.5:4b`) |
| `AUDIT_MODEL` | `sonnet` | modèle de l'auditeur |
| `CRITIC_MODEL` | `opus` | modèle des relecteurs accessibilité et green IT, et de la consolidation |
| `SECURITY_MODEL` | `claude-mythos-5-2` | Mythos 5.2 : auditeur et relecteur de l'axe sécurité |
| `FALLBACK_MODEL` | `opus` | Utilisé automatiquement, pour tout le run, à la place d'un modèle inaccessible au compte (erreur 404/403, par ex. Mythos sans accès). Le rapport le signale. |
| `AUDIT_WORKERS` | `6` | appels en parallèle |

En mode `ollama`, les relecteurs ont besoin d'outils d'exploration : ils sont sautés (l'erreur est explicite), et l'audit vérifié et consolidé reste produit. `npm audit` est utilisé s'il est installé. Ce mode n'a pas été retesté sur la version actuelle : à vérifier avant de s'en servir.

### CI/CD (GitHub Actions)

- **CI** (`.github/workflows/ci.yml`) : à chaque push sur `main` et chaque pull request, compilation et tests hors ligne (`tests/test_agent.py`), sans appel au modèle.
- **Audit** (`.github/workflows/audit.yml`) : onglet *Actions* > *Audit* > *Run workflow*. Entrées : dépôts cibles (par défaut `audit-05-piscine audit-finale`), propriétaire GitHub, plafond de rounds, mode de publication. Le job clone les cibles dans `targets/`, lance `agent/improve.py`, met le tableau des notes dans le résumé du run, dépose `reports/` en artefact, puis pousse une branche `audit/run-<id>` et ouvre une pull request vers `main`.
  - Secret requis : `CLAUDE_CODE_OAUTH_TOKEN` (obtenu par `claude setup-token`) ou `ANTHROPIC_API_KEY`.
  - Pour la pull request automatique : Settings > Actions > General > *Allow GitHub Actions to create and approve pull requests*. Sans ce réglage, la branche est poussée quand même.
  - Variable facultative `SECURITY_MODEL` (Settings > Variables), sinon Mythos 5.2 avec repli sur `opus`.

## Extras

- [`dashboard/`](dashboard/README.md) : dashboard global en 3D. Il liste les dépôts git du poste, lance l'agent sur celui choisi et affiche le rapport.
- [`docs/`](docs/) : résumé du sujet et des référentiels (`hackathon.md`), page explicative du workflow (`workflow.html`).
- [`tests/`](tests/) : tests hors ligne de l'agent et dépôt volontairement piégé (`fixtures/shop-piege`, secrets factices).
