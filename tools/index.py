#!/usr/bin/env python3
"""Génère reports/README.md : tableau récapitulatif de tous les dépôts audités."""
import json
import os
import sys

root = sys.argv[1]
rows = []
for name in sorted(os.listdir(root)):
    p = os.path.join(root, name, "rapport.json")
    if not os.path.isfile(p):
        continue
    d = json.load(open(p, encoding="utf-8"))
    cells = []
    for k in ("a11y", "securite", "green"):
        a = d["axes"].get(k, {})
        crit = sum(1 for f in a.get("findings", []) if f.get("severity") == "critique")
        cells.append(f"{a.get('score', 'n/a')} ({crit}🔴)")
    rows.append(f"| [{name}]({name}/RAPPORT.md) | **{d.get('grade')}** ({d.get('global_score')}) | " + " | ".join(cells) + " |")
L = ["# Rapports d'audit", "", "| Dépôt | Note | ♿ Accessibilité | 🔒 Sécurité | 🌱 Green IT |", "|---|---|---|---|---|", *rows, ""]
open(os.path.join(root, "README.md"), "w", encoding="utf-8").write("\n".join(L))
print(f"index: {len(rows)} rapport(s)")
