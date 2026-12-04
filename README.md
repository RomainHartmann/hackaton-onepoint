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

Chaque dossier contient aussi `findings.json` (même contenu, exploitable par machine).

## Le workflow

```
            ┌────────────── harness/learned.md (règles apprises, réinjectées) ◄──────────────┐
            ▼                                                                               │
inventaire ─► scanners déterministes ─► auditeur LLM (1 fichier × 1 axe par appel) ─► vérification des preuves ─► rapport v1
                                                                                                    │
                                     agent critique (explore le dépôt seul, outils en lecture seule)◄┘
                                     → oublis, faux positifs, nouvelles règles GÉNÉRIQUES ─────────────┘
rapport final = dernier audit − faux positifs + oublis vérifiés
```

1. **Inventaire et scanners** (`agent/scan.py`, sans LLM) : poids des images et polices, dossiers de build commités, sourcemaps, `.env` commité, secrets (regex style gitleaks), `<img>` sans `alt`, `<html>` sans `lang`, viewport qui bloque le zoom, scripts CDN sans SRI, Google Fonts.
2. **Auditeur** (`agent/audit.py`) : une tâche courte par appel (un fichier, un axe) avec les règles vérifiables de `docs/checklists/` et les règles apprises. Les fichiers générés (`dist/`, minifiés, lockfiles) ne sont pas lus mais signalés.
3. **Vérification des preuves** : un constat n'est gardé que si l'extrait cité existe vraiment dans le fichier (la ligne est recalée dessus). Ça élimine les hallucinations.
4. **Agent critique** (`agent/improve.py`) : il explore lui-même le dépôt (Glob/Grep/Read, sans écriture ni shell), relit le rapport et renvoie les oublis, les faux positifs et 0 à 3 règles génériques.
5. **Auto-amélioration** : les règles génériques sont ajoutées à [`harness/learned.md`](harness/learned.md) et réinjectées dans l'auditeur. On fait 2 rounds par dépôt. Les dépôts sont enchaînés (00 → 01 → 02 → 04 → 05 → finale), donc ce qui est appris sur un dépôt sert aux suivants. L'historique git de `learned.md` montre l'évolution du harnais.
6. **Secrets masqués** partout dans les rapports (4 caractères + `***`).

## Lancer

Prérequis : Python 3 (stdlib uniquement), le CLI `claude` connecté, ou Ollama.

```bash
git clone https://github.com/RoxaneGall/audit-finale targets/audit-finale
python3 agent/audit.py targets/audit-finale                      # audit simple
python3 agent/improve.py targets/audit-finale --rounds 2         # audit + boucle d'auto-amélioration
```

| Variable | Défaut | Rôle |
|---|---|---|
| `LLM_BACKEND` | `claude` | `ollama` pour la stack locale (`qwen3.5:4b`) |
| `AUDIT_MODEL` | `sonnet` | modèle de l'auditeur |
| `CRITIC_MODEL` | `opus` | modèle de l'agent critique |
| `AUDIT_WORKERS` | `6` | appels en parallèle |

En mode `ollama`, l'agent critique n'a pas d'outils d'exploration : il échoue proprement et l'audit de base reste produit.
