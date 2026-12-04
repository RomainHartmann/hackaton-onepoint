"""Assemble le rapport Markdown final à partir des constats validés par les agents.

Entrées (travail/<depot>/) :
  inventaire.json                 — produit par run_scans.py
  constats-<axe>.json             — produits par les agents auditeurs, puis le relecteur
  ecartes-<axe>.json (optionnel)  — candidats écartés comme faux positifs, avec la raison
  synthese.md (optionnel)         — résumé exécutif écrit par le relecteur
Sortie : rapports/<depot>.md

usage : python tools/build_report.py <nom-du-depot>
"""
from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AXES = [("accessibilite", "Accessibilité", "A11Y"), ("securite", "Sécurité", "SEC"), ("greenit", "Green IT", "GREEN")]
SEV_ORDER = {"critique": 0, "majeure": 1, "mineure": 2}
# À sévérité égale : d'abord l'exploitable (sécurité), puis le bloquant (accessibilité), puis le coût (Green IT).
PRIO_AXE = {"securite": 0, "accessibilite": 1, "greenit": 2, "": 3}
SEV_ICON = {"critique": "🔴 Critique", "majeure": "🟠 Majeure", "mineure": "🟡 Mineure"}


def load(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        if path.exists():
            print(f"[!] {path.name} illisible : {e}", file=sys.stderr)
        return default


def loc(c: dict) -> str:
    f = c.get("fichier") or "—"
    l = c.get("lignes") or c.get("ligne")
    return f"`{f}:{l}`" if l else f"`{f}`"


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit("usage: python tools/build_report.py <nom-du-depot>")
    name = sys.argv[1].rstrip("/").split("/")[-1]
    work = ROOT / "travail" / name
    inv = load(work / "inventaire.json", {})
    constats = {axe: sorted(load(work / f"constats-{axe}.json", []),
                            key=lambda c: (SEV_ORDER.get(c.get("severite"), 9), c.get("fichier") or ""))
                for axe, _, _ in AXES}
    ecartes = [e for f in sorted(work.glob("ecartes-*.json")) for e in load(f, [])]

    # Identifiants stables, attribués après tri
    for axe, _, prefix in AXES:
        for i, c in enumerate(constats[axe], 1):
            c["id"] = f"{prefix}-{i:02d}"

    L = [f"# Rapport d'audit — `{name}`", ""]
    L += [f"> Généré par le workflow agentique **audit-agents** le {date.today():%d/%m/%Y}. "
          f"Périmètre : {inv.get('nb_fichiers', '?')} fichiers, ~{inv.get('tokens_source_estimes', '?')} tokens de code source "
          f"(hors dépendances et code généré).", ""]

    synth = work / "synthese.md"
    if synth.exists():
        L += ["## Synthèse", "", synth.read_text(encoding="utf-8").strip(), ""]

    L += ["## Tableau de bord", "", "| Axe | 🔴 Critique | 🟠 Majeure | 🟡 Mineure | Total |", "|---|:-:|:-:|:-:|:-:|"]
    tot = {"critique": 0, "majeure": 0, "mineure": 0}
    for axe, label, _ in AXES:
        n = {s: sum(1 for c in constats[axe] if c.get("severite") == s) for s in tot}
        for s in tot:
            tot[s] += n[s]
        L.append(f"| {label} | {n['critique']} | {n['majeure']} | {n['mineure']} | **{sum(n.values())}** |")
    L.append(f"| **Total** | **{tot['critique']}** | **{tot['majeure']}** | **{tot['mineure']}** | **{sum(tot.values())}** |")
    L.append("")

    prio = sorted((c for a, _, _ in AXES for c in constats[a] if c.get("severite") in {"critique", "majeure"}),
                  key=lambda c: (SEV_ORDER[c["severite"]], PRIO_AXE[c.get("axe", "")]))
    prio = prio[:max(10, sum(1 for c in prio if c["severite"] == "critique"))]
    if prio:
        L += ["## À corriger en priorité", "", "| # | Sévérité | Constat | Où |", "|---|---|---|---|"]
        for c in prio:
            L.append(f"| [{c['id']}](#{c['id'].lower()}) | {SEV_ICON[c['severite']]} | {c.get('titre', '')} | {loc(c)} |")
        L.append("")

    L += ["## Échelle de sévérité", "",
          "- **🔴 Critique** : exploitable ou bloquant tout de suite (secret exposé, injection, contenu inaccessible à une catégorie d'utilisateurs). À corriger avant toute mise en production.",
          "- **🟠 Majeure** : risque ou surcoût réel et fréquent, à corriger dans le sprint.",
          "- **🟡 Mineure** : bonne pratique non respectée, impact limité ; à planifier.", ""]

    for n, (axe, label, _) in enumerate(AXES, 1):
        L += [f"## {n}. {label}", ""]
        if not constats[axe]:
            L += ["_Aucun problème confirmé sur cet axe._", ""]
            continue
        for c in constats[axe]:
            L += [f"### {c['id']}", f"**{SEV_ICON.get(c.get('severite'), c.get('severite'))} — {c.get('titre', '')}**", ""]
            L.append(f"- **Où** : {loc(c)}")
            others = c.get("occurrences") or []
            if others:
                L.append("- **Autres occurrences** : " + ", ".join(loc(o) for o in others[:12])
                         + (f" (+{len(others) - 12})" if len(others) > 12 else ""))
            if c.get("reference"):
                L.append(f"- **Référentiel** : {c['reference']}")
            L.append(f"- **Problème** : {c.get('probleme', '')}")
            if c.get("preuve"):
                L += ["", "```" + (c.get("langage") or ""), str(c["preuve"]).rstrip(), "```"]
            L += ["", f"**Correction** : {c.get('correction', '')}", ""]

    if ecartes:
        L += ["## Candidats écartés après vérification", "",
              "Signalés par les scanners automatiques puis écartés par les agents après lecture du code (transparence sur les faux positifs).", "",
              "| Règle | Où | Raison |", "|---|---|---|"]
        for e in ecartes:
            L.append(f"| {e.get('regle', '')} | {loc(e)} | {e.get('raison', '')} |")
        L.append("")

    L += ["## Méthode", "",
          "1. **Explorer** — `tools/inventory.py` cartographie le dépôt (rôle et poids de chaque fichier, code généré, secrets en clair, lockfiles).",
          "2. **Détecter (rappel)** — trois scanners déterministes (`scan_a11y.py`, `scan_security.py`, `scan_greenit.py`) produisent des *candidats* à partir de règles vérifiables issues du RGAA/WCAG, de l'OWASP Top 10 et du RGESN / 115 bonnes pratiques.",
          "3. **Vérifier et compléter (précision)** — un agent spécialisé par axe relit chaque fichier concerné, confirme ou écarte chaque candidat, ajoute ce que les règles ne voient pas (logique métier, contexte) et propose une correction.",
          "4. **Relire** — un agent relecteur dédoublonne, harmonise les sévérités et rédige la synthèse.",
          "5. **Rapporter** — `tools/build_report.py` assemble ce document à partir des constats structurés (JSON).", ""]

    out = ROOT / "rapports"
    out.mkdir(exist_ok=True)
    (out / f"{name}.md").write_text("\n".join(L), encoding="utf-8")
    print(f"→ rapports/{name}.md ({sum(tot.values())} constats : {tot})")


if __name__ == "__main__":
    main()
