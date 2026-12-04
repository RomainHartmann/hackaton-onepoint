# Audit nightly pour n'importe quel dépôt GitHub

Notre agent audite **votre** dépôt chaque nuit (accessibilité · sécurité · green IT) et publie le rapport.

## Installation (2 minutes)

1. Copier [`nightly-audit.yml`](nightly-audit.yml) dans votre dépôt : `.github/workflows/nightly-audit.yml`.
2. Ajouter **un** secret, dans Settings > Secrets and variables > Actions > *New repository secret* :
   - `CLAUDE_CODE_OAUTH_TOKEN` : la sortie de `claude setup-token` (abonnement Claude) ;
   - ou `ANTHROPIC_API_KEY` : une clé API Anthropic.
3. C'est tout. Pour un premier essai sans attendre la nuit : Actions > *Audit nightly* > *Run workflow*.

## Ce que fait chaque run

- Clone votre dépôt (historique complet, pour les secrets commités puis supprimés) et notre agent (`agent/improve.py`).
- Audit fichier × axe, relecteurs par axe en boucle, consolidation. Secrets masqués dans tout le rapport.
- Publie :
  - le rapport dans le **résumé du run** ;
  - le dossier complet (`report.md`, `findings.json`, journal, traces des prompts) en **artefact** (30 jours) ;
  - une **issue** `audit-nightly`, mise à jour à chaque run (un commentaire par run).
- En nightly, ne fait rien si aucun commit depuis 24 h (`skip_if_unchanged`) : pas de tokens dépensés pour rien.

## Réglages (`with:` dans le YAML copié)

| Entrée | Défaut | Rôle |
|---|---|---|
| `max_rounds` | `3` | plafond de rounds de relecture |
| `fail_on` | `none` | `critique`, `majeure` ou `mineure` : job en échec (et annotations sur les fichiers) dès un constat de ce niveau ou pire |
| `issue` | `true` | publier le rapport dans une issue (demande `issues: write`) |
| `skip_if_unchanged` | `true` | sauter la nuit si aucun commit depuis 24 h |
| `agent_ref` | `main` | version de l'agent (branche, tag ou commit ; figer un commit pour des runs reproductibles) |
| `audit_model` / `critic_model` / `security_model` | `sonnet` / `opus` / `claude-mythos-5-2` | modèles ; un modèle inaccessible au compte est remplacé par `opus` |

Horaire : modifier le `cron` (UTC). Sorties du workflow, pour enchaîner un autre job : `critiques`, `constats`.

La logique est dans [`.github/workflows/audit-reusable.yml`](../.github/workflows/audit-reusable.yml) : les dépôts
appelants n'ont rien à mettre à jour quand l'agent évolue (sauf s'ils figent `agent_ref`).
