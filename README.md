# Agent d'audit — Hackathon Epitech × onepoint (4 déc.)

Un workflow agentique qui audite un dépôt de code sur trois axes : **accessibilité**, **sécurité** et **green IT**.
Il produit `reports/<repo>/RAPPORT.md`, lisible sur GitHub, et `rapport.json`, exploitable par une machine.
➡️ **Résultats : [reports/README.md](reports/README.md)** · **Comparaison avec la branche `audit-agents` : [COMPARAISON.md](COMPARAISON.md)**

```
                      ┌─ agent ♿ accessibilité ─┐
dépôt ─► prescan.py ──┼─ agent 🔒 sécurité ──────┼─► validation ─► RAPPORT.md
  ~60 règles,         └─ agent 🌱 green IT ──────┘   fichiers/lignes   note A–E, plan d'action,
  contrastes calculés,   (Claude Code headless,       vérifiés,          constats détaillés,
  secrets historique     en parallèle)                repli pré-scan     traçabilité (coût, tours)
```

## Pourquoi cette architecture
| Choix | Raison |
|---|---|
| **Pré-scan déterministe** avant le LLM | C'est rapide, gratuit et exhaustif. Il donne aux agents des pistes avec fichier et ligne, au lieu de leur faire chercher à l'aveugle. |
| **Un agent spécialisé par axe** | Les prompts sont courts et ciblés, avec une expertise propre (WCAG/RGAA, OWASP/CWE, RGESN). Les agents tournent en parallèle : environ 70 s par dépôt. |
| Les agents **confirment ou écartent** les pistes | Ils éliminent les faux positifs du regex (15 écartés sur DVWA) et regroupent les occurrences d'un même problème. |
| **Exploration obligatoire** (sécurité) | Les agents remontent chaque flux source → sink, pour trouver ce que le regex rate. |
| **Validation anti-hallucination** | Chaque `fichier:ligne` cité est vérifié dans le dépôt, et les emplacements inexistants sont retirés. |
| **Résilience** | En cas de JSON invalide, il y a une réparation puis un second essai. Si un agent échoue malgré tout, le rapport retombe sur le pré-scan : les trois axes sont toujours couverts. |

## Usage
```bash
./audit.sh https://github.com/org/repo.git          # un dépôt (ou un chemin local)
./audit_all.sh repos.txt                            # les 6 dépôts de l'orga + reports/README.md
MODEL=haiku ./audit.sh <repo>                       # ~10x moins cher, pour itérer
AXES="securite" SEQUENTIAL=1 ./audit.sh <repo>      # un seul axe
SHALLOW=1 ./audit.sh <repo>                         # clone rapide (sans scan de l'historique)
```
Prérequis : `claude` (Claude Code connecté), `python3`, `git`. Il n'y a aucune dépendance Python.

## Arborescence
| Chemin | Rôle |
|---|---|
| `audit.sh` / `audit_all.sh` | Orchestration (clone, pré-scan, agents, rendu) |
| `tools/prescan.py` | Pré-scan statique sur les trois axes + inventaire |
| `prompts/*.md` | Instructions des agents (un fichier par axe + `_common.md` pour le format de sortie) |
| `tools/render.py` | Validation des emplacements, scores, plan d'action, rapport Markdown/JSON |
| `tools/repair_json.py` | Récupération d'une sortie d'agent mal formée |
| `tools/index.py` | Tableau récapitulatif multi-dépôts |
| `reports/<repo>/raw/` | Traces : pré-scan, prompt exact et sortie de chaque agent |
| `test-fixtures/shop-piege` | Dépôt volontairement piégé (tous ses secrets sont faux) |

## Test
```bash
tools/make_fixture_assets.sh && ./audit.sh test-fixtures/shop-piege
```
