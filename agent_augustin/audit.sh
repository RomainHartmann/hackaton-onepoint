#!/usr/bin/env bash
# Agent d'audit : clone un dépôt puis laisse Claude Code l'explorer seul (lecture seule)
# et écrire le rapport dans rapports/<nom>.md.
# Usage : ./audit.sh <url-du-depot> [modele]
set -euo pipefail

url="${1:?Usage: ./audit.sh <url-du-depot|dossier-local> [modele]}"
model="${2:-sonnet}"
here="$(cd "$(dirname "$0")" && pwd)"
name="$(basename "$url" .git)"

mkdir -p "$here/targets" "$here/rapports"
if [ -d "$url" ]; then
  # Projet déjà sur le disque (lancé depuis le trieur) : audité sur place, les outils sont en lecture seule.
  target="$(cd "$url" && pwd)"
else
  target="$here/targets/$name"
  [ -d "$target" ] || git clone --depth 1 "$url" "$target"
fi

# Lancé depuis une session Claude Code (app desktop) : ses variables d'hôte détournent l'auth
# du sous-processus (« OAuth session expired »). On les retire pour utiliser le login du terminal.
if [ -n "${CLAUDE_CODE_HOST_SESSION_ID:-}" ] || [ -n "${CLAUDECODE:-}" ]; then
  for v in $(env | grep -oE '^(CLAUDECODE|CLAUDE_CODE_[A-Z_]+|CLAUDE_AGENT_SDK_[A-Z_]+|ANTHROPIC_BASE_URL)='); do unset "${v%=}"; done
fi

echo "Audit de $name avec $model..."
cd "$target"
# Outils limités à la lecture : l'agent ne peut ni modifier le dépôt audité ni lancer son code.
claude -p "Audite ce dépôt en suivant tes instructions." \
  --append-system-prompt "$(cat "$here/prompts/audit.md")" \
  --allowedTools "Read" "Grep" "Glob" "Bash(ls:*)" "Bash(find:*)" "Bash(wc:*)" "Bash(du:*)" "Bash(cat:*)" "Bash(head:*)" \
  --permission-mode dontAsk \
  --model "$model" \
  < /dev/null > "$here/rapports/$name.md.tmp" || {
    # Échec (auth, quota…) : on garde l'ancien rapport plutôt que de l'écraser par l'erreur.
    cat "$here/rapports/$name.md.tmp" >&2; rm -f "$here/rapports/$name.md.tmp"; exit 1
  }
mv "$here/rapports/$name.md.tmp" "$here/rapports/$name.md"

echo "Rapport : rapports/$name.md"
