"""Lance l'inventaire et les trois scanners sur un dépôt, écrit les candidats dans travail/<depot>/.

usage : python tools/run_scans.py <chemin-du-depot>
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def run(script: str, repo: Path):
    proc = subprocess.run([sys.executable, str(HERE / script), str(repo)],
                          capture_output=True, text=True, cwd=HERE, timeout=300)
    if proc.returncode != 0:
        print(f"[!] {script} a échoué :\n{proc.stderr}", file=sys.stderr)
        return []
    return json.loads(proc.stdout)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: python tools/run_scans.py <chemin-du-depot>")
    repo = Path(sys.argv[1]).resolve()
    out = ROOT / "travail" / repo.name
    out.mkdir(parents=True, exist_ok=True)

    inv = run("inventory.py", repo)
    (out / "inventaire.json").write_text(json.dumps(inv, ensure_ascii=False, indent=2), encoding="utf-8")

    found = run("scan_a11y.py", repo) + run("scan_security.py", repo) + run("scan_greenit.py", repo)
    by_axe: dict[str, list] = {"accessibilite": [], "securite": [], "greenit": []}
    secret_rules = {"cle-aws", "cle-privee", "token-github", "cle-stripe", "cle-google", "token-slack",
                    "url-avec-identifiants", "secret-en-dur", "secret-dans-image"}
    for i, f in enumerate(found, 1):
        f["id"] = f"C{i:03d}"
        if f["regle"] in secret_rules:
            # Ne jamais recopier un secret en entier dans les fichiers de travail.
            f["extrait"] = re.sub(r"([A-Za-z0-9_\-+/.]{4})[A-Za-z0-9_\-+/.=]{4,}(?=[\"'&\s]|$|…)",
                                  lambda m: m.group(1) + "****" if len(m.group(0)) >= 10 else m.group(0), f["extrait"])
        by_axe[f["axe"]].append(f)
    for axe, items in by_axe.items():
        (out / f"candidats-{axe}.json").write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Dépôt : {repo.name} — {inv.get('nb_fichiers')} fichiers, ~{inv.get('tokens_source_estimes')} tokens de source")
    print(f"Répartition : {inv.get('repartition')}")
    print(f"Signaux : {inv.get('signaux')}")
    for axe, items in by_axe.items():
        c = Counter(f["severite_suggeree"] for f in items)
        print(f"  {axe:14s} {len(items):3d} candidats  {dict(c)}")
    print(f"→ {out}")


if __name__ == "__main__":
    main()
