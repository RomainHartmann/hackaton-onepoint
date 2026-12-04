"""Étape « Explorer » : carte du dépôt (fichiers, rôles, tailles, estimation de tokens).

Sortie JSON consommée par l'orchestrateur pour découper le travail en petites tâches.
"""
from __future__ import annotations

from collections import Counter
from pathlib import Path

from common import (FONT_EXT, IMAGE_EXT, MARKUP_EXT, SCRIPT_EXT, STYLE_EXT,
                    dump, in_generated, is_text, read, repo_arg, walk)


def role(rel: Path) -> str:
    name, ext = rel.name, rel.suffix.lower()
    if in_generated(rel):
        return "genere"
    if name in {"package.json", "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "requirements.txt"}:
        return "dependances"
    if name == "Dockerfile" or name.endswith(".conf") or ext in {".yml", ".yaml", ".toml", ".ini"} \
            or name.startswith(".env") or name in {".gitignore", ".dockerignore"}:
        return "configuration"
    if ext in MARKUP_EXT:
        return "page"
    if ext in STYLE_EXT:
        return "style"
    if ext in SCRIPT_EXT:
        parts = {p.lower() for p in rel.parts}
        if parts & {"server", "api", "routes", "controllers", "db", "models", "middleware", "backend"} \
                or name in {"server.js", "app.js", "index.js", "db.js"} and "public" not in parts:
            return "serveur"
        return "script"
    if ext in IMAGE_EXT:
        return "image"
    if ext in FONT_EXT:
        return "police"
    if ext in {".sql", ".db", ".sqlite", ".sqlite3"}:
        return "donnees"
    return "autre"


def main() -> None:
    repo = repo_arg()
    files, roles, total_tokens = [], Counter(), 0
    for rel in walk(repo, include_generated=True):
        size = (repo / rel).stat().st_size
        r = role(rel)
        entry = {"fichier": str(rel), "role": r, "octets": size}
        if is_text(rel) and r != "genere":
            text = read(repo, rel)
            entry["lignes"] = text.count("\n") + 1
            entry["tokens_estimes"] = len(text) // 4
            total_tokens += entry["tokens_estimes"]
        files.append(entry)
        roles[r] += 1

    top = {p.name for p in repo.iterdir()}
    dump({
        "depot": repo.name,
        "nb_fichiers": len(files),
        "tokens_source_estimes": total_tokens,
        "repartition": dict(roles),
        "signaux": {
            "dossier_genere_commite": sorted(d for d in ("dist", "build", "out") if d in top),
            "node_modules_commite": "node_modules" in top,
            "env_commite": sorted(n for n in top if n.startswith(".env") and n != ".env.example"),
            "lockfile": sorted(n for n in top if n in {"package-lock.json", "yarn.lock", "pnpm-lock.yaml"}),
            "gitignore": ".gitignore" in top,
        },
        "fichiers": files,
    })


if __name__ == "__main__":
    main()
