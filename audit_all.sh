#!/usr/bin/env bash
# Audite plusieurs dépôts à la suite (un par ligne dans le fichier, # pour commenter) puis génère reports/README.md.
# Usage : ./audit_all.sh repos.txt
set -uo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
while read -r url name || [[ -n "${url:-}" ]]; do
  [[ -z "$url" || "$url" == \#* ]] && continue
  "$ROOT/audit.sh" "$url" ${name:-} || echo "✘ échec : $url"
done < "${1:?usage: ./audit_all.sh repos.txt}"
python3 "$ROOT/tools/index.py" "$ROOT/reports"
