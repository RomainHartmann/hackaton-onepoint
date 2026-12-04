"""Fonctions partagées par les scanners : parcours du dépôt, lecture, format des constats."""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

# Dossiers jamais lus ligne à ligne (dépendances installées, VCS).
SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "__pycache__", ".next", ".cache"}
# Dossiers de code généré : signalés (Green IT) mais pas analysés comme du code source.
GENERATED_DIRS = {"dist", "build", "out", "coverage"}

TEXT_EXT = {
    ".html", ".htm", ".ejs", ".hbs", ".njk", ".pug", ".vue", ".svelte",
    ".css", ".scss", ".sass", ".less",
    ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
    ".json", ".yml", ".yaml", ".toml", ".ini", ".conf", ".env", ".txt", ".md",
    ".py", ".sh", ".sql", ".xml", ".svg",
}
TEXT_NAMES = {"Dockerfile", "nginx.conf", ".env", ".gitignore", ".dockerignore", "Procfile", "Makefile"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff", ".webp", ".avif", ".ico", ".svg"}
FONT_EXT = {".ttf", ".otf", ".woff", ".woff2", ".eot"}
MARKUP_EXT = {".html", ".htm", ".ejs", ".hbs", ".njk", ".vue", ".svelte", ".jsx", ".tsx"}
SCRIPT_EXT = {".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx"}
STYLE_EXT = {".css", ".scss", ".sass", ".less"}


def is_text(path: Path) -> bool:
    return path.suffix.lower() in TEXT_EXT or path.name in TEXT_NAMES or path.name.startswith(".env")


def walk(repo: Path, include_generated: bool = False):
    """Itère sur les fichiers du dépôt (chemins relatifs), sans node_modules/.git."""
    for root, dirs, files in os.walk(repo):
        rel_root = Path(root).relative_to(repo)
        dirs[:] = sorted(
            d for d in dirs
            if d not in SKIP_DIRS and (include_generated or d not in GENERATED_DIRS)
        )
        for f in sorted(files):
            yield rel_root / f


def in_generated(rel: Path) -> bool:
    return any(p in GENERATED_DIRS for p in rel.parts)


def read(repo: Path, rel: Path) -> str:
    try:
        return (repo / rel).read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def line_of(text: str, index: int) -> int:
    return text.count("\n", 0, index) + 1


def snippet(text: str, index: int, width: int = 140) -> str:
    start = text.rfind("\n", 0, index) + 1
    end = text.find("\n", index)
    end = len(text) if end == -1 else end
    s = text[start:end].strip()
    return s if len(s) <= width else s[: width - 1] + "…"


def finding(axe: str, regle: str, fichier, ligne, extrait: str, severite: str, detail: str = "") -> dict:
    return {
        "axe": axe,                 # accessibilite | securite | greenit
        "regle": regle,             # identifiant court de la règle
        "fichier": str(fichier),
        "ligne": ligne,             # int ou None
        "extrait": extrait,
        "severite_suggeree": severite,  # critique | majeure | mineure
        "detail": detail,
    }


def iter_matches(pattern: re.Pattern, text: str):
    for m in pattern.finditer(text):
        yield m, line_of(text, m.start()), snippet(text, m.start())


def dump(obj) -> None:
    json.dump(obj, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


def repo_arg() -> Path:
    if len(sys.argv) < 2:
        sys.exit(f"usage: python {sys.argv[0]} <chemin-du-depot>")
    repo = Path(sys.argv[1]).resolve()
    if not repo.is_dir():
        sys.exit(f"dossier introuvable : {repo}")
    return repo
