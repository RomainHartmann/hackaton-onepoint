#!/usr/bin/env bash
# Workflow agentique d'audit : pré-scan → 3 agents Claude Code en parallèle → validation → rapport.
# Usage : ./audit.sh <url-git|chemin-local> [nom]
# Variables :
#   MODEL=sonnet|haiku|opus   modèle des agents (défaut sonnet)
#   AXES="a11y securite green" axes à lancer
#   SEQUENTIAL=1              agents l'un après l'autre (moins de pression sur le quota)
#   SHALLOW=1                 clone superficiel (plus rapide, mais pas de scan de l'historique git)
#   AGENT_TIMEOUT=900         timeout par agent en secondes
set -uo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
SRC="${1:?usage: ./audit.sh <url-git|chemin> [nom]}"
NAME="${2:-$(basename "${SRC%.git}")}"
MODEL="${MODEL:-sonnet}"
AXES="${AXES:-a11y securite green}"
AGENT_TIMEOUT="${AGENT_TIMEOUT:-900}"
WORK="$ROOT/workspace/$NAME"
OUT="$ROOT/reports/$NAME"
mkdir -p "$OUT/raw" "$ROOT/workspace"
START=$(date +%s)

# 1. Récupération du dépôt (jamais modifié par les agents)
if [[ -d "$SRC" ]]; then
  rm -rf "$WORK"; cp -r "$SRC" "$WORK"
elif [[ ! -d "$WORK/.git" ]]; then
  if [[ "${SHALLOW:-0}" == 1 ]]; then git clone -q --depth 1 "$SRC" "$WORK"; else git clone -q "$SRC" "$WORK"; fi \
    || { echo "✘ clone impossible : $SRC"; exit 1; }
fi
COMMIT=$(git -C "$WORK" rev-parse --short HEAD 2>/dev/null || echo "n/a")
echo "▶ $NAME @ $COMMIT"

# 2. Pré-scan déterministe
python3 "$ROOT/tools/prescan.py" "$WORK" "$OUT/raw/prescan.json" || echo "⚠ pré-scan en échec"

# 3. Un agent par axe
build_prompt() {  # axis prefix out
  python3 - "$ROOT" "$OUT/raw/prescan.json" "$1" "$2" "$3" <<'PY'
import json, sys
root, prescan, axis, prefix, out = sys.argv[1:]
common = open(f"{root}/prompts/_common.md", encoding="utf-8").read()
specific = open(f"{root}/prompts/{axis}.md", encoding="utf-8").read()
try:
    data = json.load(open(prescan, encoding="utf-8"))
except (OSError, ValueError):
    data = {"inventory": {}, "findings": []}
order = {"critique": 0, "majeure": 1, "mineure": 2}
hits = sorted((f for f in data["findings"] if f["axis"] == axis), key=lambda f: order.get(f["severity"], 3))
total = len(hits)
hits = hits[:150]
prompt = (specific + "\n\n" + common).replace("{{PRESCAN}}", "voir JSON ci-dessous") \
    .replace("{{AXIS_KEY}}", axis).replace("{{PREFIX}}", prefix).replace("{{OUT}}", out)
print(prompt)
print("\n## Inventaire du dépôt\n```json\n" + json.dumps(data["inventory"], ensure_ascii=False) + "\n```")
print(f"\n## Pistes du pré-scan ({len(hits)} affichées sur {total}, triées par sévérité)\n```json\n"
      + json.dumps(hits, ensure_ascii=False, indent=1) + "\n```")
PY
}

valid_json() {  # fichier → 0 si JSON d'agent valide
  python3 -c "import json,sys; d=json.load(open(sys.argv[1])); assert isinstance(d.get('findings'), list)" "$1" 2>/dev/null
}

run_axis() {
  local axis="$1" prefix
  case "$axis" in a11y) prefix=A11Y;; securite) prefix=SEC;; green) prefix=GREEN;; *) echo "axe inconnu $axis"; return;; esac
  local result="$OUT/raw/$axis.json" t0
  rm -f "$result"
  build_prompt "$axis" "$prefix" "$result" > "$OUT/raw/$axis.prompt.md"
  for attempt in 1 2; do
    t0=$(date +%s)
    echo "▶ agent $axis (essai $attempt, $MODEL)…"
    ( cd "$WORK" && timeout "$AGENT_TIMEOUT" claude -p \
        --model "$MODEL" \
        --add-dir "$OUT/raw" \
        --allowedTools "Read" "Grep" "Glob" "Write" \
          "Bash(npm audit:*)" "Bash(pip-audit:*)" "Bash(git log:*)" "Bash(git show:*)" \
          "Bash(wc:*)" "Bash(du:*)" "Bash(ls:*)" "Bash(find:*)" "Bash(file:*)" \
        --output-format json < "$OUT/raw/$axis.prompt.md" \
        > "$OUT/raw/$axis.session.json" 2> "$OUT/raw/$axis.log" )
    echo "$(( $(date +%s) - t0 ))" > "$OUT/raw/$axis.seconds"
    if valid_json "$result"; then echo "✔ $axis ($(cat "$OUT/raw/$axis.seconds")s)"; return; fi
    # Sortie invalide : on tente de réparer le JSON (bloc ```json …``` dans le fichier ou la réponse finale)
    python3 "$ROOT/tools/repair_json.py" "$result" "$OUT/raw/$axis.session.json" && valid_json "$result" \
      && { echo "✔ $axis (JSON réparé)"; return; }
    echo "⚠ $axis : sortie invalide"
  done
  echo "✘ $axis : repli sur le pré-scan"
}

if [[ "${SEQUENTIAL:-0}" == 1 ]]; then
  for a in $AXES; do run_axis "$a"; done
else
  for a in $AXES; do run_axis "$a" & done; wait
fi

# 4. Validation des emplacements + rapport
echo "{\"model\": \"$MODEL\", \"commit\": \"$COMMIT\", \"source\": \"$SRC\", \"seconds\": $(( $(date +%s) - START ))}" > "$OUT/raw/run.json"
python3 "$ROOT/tools/render.py" "$OUT" "$NAME" "$WORK"
echo "✔ rapport : reports/$NAME/RAPPORT.md ($(( $(date +%s) - START ))s)"
