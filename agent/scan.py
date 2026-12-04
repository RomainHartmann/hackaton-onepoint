"""Deterministic scanners: inventory, sizes, secrets, obvious HTML checks. No LLM, so no hallucination."""
import os
import re

SKIP_DIRS = {".git", "node_modules", ".idea", ".vscode", "__pycache__", "coverage"}
BUILD_DIRS = {"dist", "build", ".next", "out"}
IMG_EXT = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff", ".webp", ".avif"}
TEXT_EXT = {".html", ".htm", ".ejs", ".hbs", ".twig", ".vue", ".svelte", ".jsx", ".tsx", ".js", ".mjs", ".cjs", ".ts",
            ".py", ".php", ".rb", ".go", ".java", ".css", ".scss", ".json", ".yml", ".yaml", ".conf", ".toml",
            ".sql", ".sh", ".env", ".xml", ".ini", ".svg"}
TEXT_NAMES = {"Dockerfile", "docker-compose.yml", ".env", ".htaccess", "nginx.conf", "Procfile", "requirements.txt", "Pipfile"}

SECRET_PATTERNS = [
    ("Clé AWS", r"AKIA[0-9A-Z]{16}"),
    ("Clé Stripe", r"[sr]k_(?:live|test)_[0-9A-Za-z]{10,}"),
    ("Token GitHub", r"gh[pousr]_[0-9A-Za-z]{20,}"),
    ("Token Slack", r"xox[abprs]-[0-9A-Za-z-]{10,}"),
    ("Clé Google API", r"AIza[0-9A-Za-z_\-]{30,}"),
    ("Clé OpenAI/Anthropic", r"sk-(?:ant-|proj-)?[0-9A-Za-z_\-]{20,}"),
    ("Clé privée", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("JWT", r"eyJ[0-9A-Za-z_\-]{10,}\.[0-9A-Za-z_\-]{10,}\.[0-9A-Za-z_\-]{5,}"),
    ("URL avec identifiants", r"[a-z]+://[^\s:/@'\"]+:[^\s@'\"]+@[^\s'\"]+"),
    ("Secret (mot de passe, clé, token)", r"(?i)\b[\w-]*(?:secret|passw(?:or)?d|pwd|api[_-]?key|token|private[_-]?key)[\w-]*\s*[:=]\s*['\"]?([^\s'\"`,;]{6,})"),
]
_SECRET_RES = [(n, re.compile(p)) for n, p in SECRET_PATTERNS]
_PLACEHOLDER = re.compile(r"(?i)^(?:x+|\*+|\.+|test|null|none|undefined|true|false)$|remplac|a[-_]?changer|change[-_]?me|placeholder|exemple|example|your[-_]|xxx|dummy|todo|<|\$\{|\$\(|process\.env|os\.environ|getenv|req\.|config\.|\{\{")


KNOWN_SECRETS = set()  # exact values seen by scan(): masked wherever an LLM repeats them, whatever the wording


_LABELLED = re.compile(r"(?i)\b(?:mot de passe|mdp|password|passwd|pwd|jeton|token|secret|cl[ée]|api[_-]?key)\s*[:=]\s*['\"`]?([^\s'\"`,;)]{6,})")


def _mask_known(text):
    """Each known value, or any 5+ char prefix of it (LLMs quote truncated keys such as `gk_live_`), becomes 4 chars + ***.
    At each hit the longest match over all known values wins, so two keys sharing a prefix are both fully masked."""
    heads = {}
    for v in KNOWN_SECRETS:
        heads.setdefault(v[:5], []).append(v)
    if not heads:
        return text
    out, i = [], 0
    for m in re.finditer("|".join(re.escape(h) for h in heads), text):
        if m.start() < i:
            continue
        n = 5
        for v in heads[m.group(0)]:
            k = 5
            while k < len(v) and m.start() + k < len(text) and text[m.start() + k] == v[k]:
                k += 1
            n = max(n, k)
        if n < 8 and n < max(len(v) for v in heads[m.group(0)]):  # a 5-7 char prefix is often a plain word ("covoit")
            continue
        out.append(text[i:m.start()] + m.group(0)[:4] + "***")
        i = m.start() + n
    return "".join(out) + text[i:]


def redact(text):
    """Keep 4 chars of anything that looks like a secret (GitHub push protection + hygiene)."""
    text = _mask_known(text)
    # a credential after a label in prose or comments ("mot de passe : demo-1234"): only values that look like secrets
    text = _LABELLED.sub(lambda m: m.group(0) if _PLACEHOLDER.search(m.group(1)) or not re.search(r"[\d_!@#$%&*-]", m.group(1))
                         else m.group(0).replace(m.group(1), m.group(1)[:4] + "***"), text)
    for _, rx in _SECRET_RES:
        def sub(m):
            s = m.group(1) if m.groups() else m.group(0)
            if _PLACEHOLDER.search(s):
                return m.group(0)
            return m.group(0).replace(s, s[:4] + "***")
        text = rx.sub(sub, text)
    return text


def inventory(root):
    """Yield (relpath, size) for every file except SKIP_DIRS."""
    for d, dirs, files in os.walk(root):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS)
        for f in sorted(files):
            p = os.path.join(d, f)
            yield os.path.relpath(p, root), os.path.getsize(p)


def is_text_source(rel, size):
    name, ext = os.path.basename(rel), os.path.splitext(rel)[1].lower()
    if any(part in BUILD_DIRS for part in rel.split(os.sep)[:-1]) or rel.endswith((".min.js", ".min.css", ".map")):
        return False
    if name == "package-lock.json" or name.endswith(".lock") or size > 60_000:
        return False
    return ext in TEXT_EXT or name in TEXT_NAMES or name.startswith(".env")


def _f(rule, axis, sev, file, line, snippet, desc, fix):
    return {"rule_id": rule, "axis": axis, "severity": sev, "file": file, "line": line,
            "snippet": snippet.strip()[:160], "description": desc, "fix": fix, "source": "scanner"}


def scan(root, files):
    out = []
    build_flagged = set()
    for rel, size in files:
        ext = os.path.splitext(rel)[1].lower()
        parts = rel.split(os.sep)
        top_build = next((p for p in parts[:-1] if p in BUILD_DIRS), None)
        if top_build and top_build not in build_flagged:
            build_flagged.add(top_build)
            total = sum(s for r, s in files if top_build in r.split(os.sep)[:-1])
            out.append(_f("GREEN-17", "green", "majeure", f"{top_build}/", None, "",
                          f"Dossier de build `{top_build}/` commité ({total / 1e6:.1f} Mo) : artefacts générés versionnés et dupliqués.",
                          f"Ajouter `{top_build}/` au .gitignore, le générer en CI."))
        if rel.endswith(".map"):
            out.append(_f("SEC-21", "security", "mineure", rel, None, "",
                          f"Sourcemap publiée ({size / 1e6:.1f} Mo) : expose le code source et alourdit le dépôt.",
                          "Ne pas générer/servir les sourcemaps en production."))
        if ext in IMG_EXT and size > 200_000:
            sev = "majeure" if size > 1_000_000 else "mineure"
            out.append(_f("GREEN-01", "green", sev, rel, None, "",
                          f"Image de {size / 1e6:.1f} Mo{' en ' + ext[1:].upper() if ext in {'.png', '.jpg', '.jpeg', '.bmp', '.gif'} else ''}.",
                          "Redimensionner à la taille d'affichage et convertir en WebP/AVIF (viser < 200 Ko)."))
        elif ext in {".ttf", ".otf", ".woff"} and size > 50_000:
            out.append(_f("GREEN-08", "green", "mineure", rel, None, "", f"Police {ext[1:]} de {size / 1e3:.0f} Ko.",
                          "Servir uniquement du WOFF2 sous-ensemblé, ou une police système."))
        if os.path.basename(rel).startswith(".env") and not rel.endswith((".example", ".sample", ".template")):
            out.append(_f("SEC-02", "security", "critique", rel, None, "",
                          "Fichier d'environnement commité dans le dépôt.",
                          "Le retirer de git, l'ajouter au .gitignore, révoquer les secrets qu'il contient."))
        if not is_text_source(rel, size):
            if (ext in TEXT_EXT or ext == ".map") and size < 5_000_000 and not rel.endswith(".lock") and "package-lock" not in rel:
                out += _bundle_secrets(root, rel)
            continue
        try:
            lines = open(os.path.join(root, rel), encoding="utf-8", errors="replace").read().splitlines()
        except OSError:
            continue
        if os.path.basename(rel).startswith(".env"):
            for line in lines:
                m = re.match(r"(?i)\s*(?:export\s+)?[\w.-]*(?:secret|pass|pwd|key|cle|token|auth|private|credential|salt)[\w.-]*\s*[=:]\s*['\"]?([^'\"\s#]{6,})", line)
                if m and not _PLACEHOLDER.search(m.group(1)):
                    KNOWN_SECRETS.add(m.group(1))
        for i, line in enumerate(lines, 1):
            for name, rx in _SECRET_RES:
                m = rx.search(line)
                if m and not _PLACEHOLDER.search(m.group(1) if m.groups() else m.group(0)):
                    KNOWN_SECRETS.add(m.group(1) if m.groups() else m.group(0))
                    out.append(_f("SEC-01", "security", "critique", rel, i, redact(line),
                                  f"{name} en dur dans le code.",
                                  "Révoquer la valeur, la déplacer dans une variable d'environnement / un coffre."))
                    break
        if ext in {".html", ".htm", ".ejs", ".hbs", ".twig", ".php"}:
            out += _html_checks(rel, lines)
    return out


def _bundle_secrets(root, rel):
    """Build output, minified or big files are not read by the LLM, but a key shipped in a bundle is already public.
    Only provider-specific patterns here: the generic `password = ...` one is too noisy on minified libraries."""
    out = []
    text = open(os.path.join(root, rel), encoding="utf-8", errors="replace").read()
    for name, rx in _SECRET_RES[:-1]:
        for m in list(rx.finditer(text))[:3]:
            if _PLACEHOLDER.search(m.group(0)):
                continue
            KNOWN_SECRETS.add(m.group(0))
            out.append(_f("SEC-01", "security", "critique", rel, text.count("\n", 0, m.start()) + 1,
                          redact(text[max(0, m.start() - 40):m.end() + 40]),
                          f"{name} présent dans un fichier généré/minifié commité : la valeur est déjà publiée.",
                          "Révoquer la valeur (la retirer du source ne suffit pas), puis ne plus l'injecter dans le build client."))
    return out


def _html_checks(rel, lines):
    # template tags (<%= x %>, {{ x }}) contain '>' and would end a tag early: blank them, same length
    raw = lines
    lines = [re.sub(r"<%.*?%>|\{\{.*?\}\}|\{%.*?%\}", lambda m: "T" * len(m.group(0)), l) for l in lines]
    out, text = [], "\n".join(lines)
    for i, line in enumerate(lines, 1):
        src = raw[i - 1]
        for tag in re.findall(r"<img\b[^>]*>", line, re.I):
            if not re.search(r"\balt\s*=", tag, re.I):
                out.append(_f("A11Y-01", "a11y", "majeure", rel, i, src, "Image sans attribut `alt`.",
                              "Ajouter un `alt` descriptif (ou `alt=\"\"` si décorative)."))
        for tag in re.findall(r"<script\b[^>]*\bsrc\s*=\s*['\"](?:https?:)?//[^>]*>", line, re.I):
            if "integrity" not in tag.lower():
                out.append(_f("SEC-18", "security", "mineure", rel, i, src, "Script tiers chargé depuis un CDN sans `integrity` (SRI).",
                              "Ajouter `integrity` + `crossorigin`, ou héberger le script localement."))
        if re.search(r"fonts\.googleapis\.com|fonts\.gstatic\.com", line):
            out.append(_f("GREEN-08", "green", "mineure", rel, i, line, "Police chargée depuis Google Fonts (requêtes tierces, RGPD).",
                          "Auto-héberger en WOFF2 sous-ensemblé ou utiliser une police système."))
        if re.search(r"<meta[^>]+viewport[^>]+(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b)", line, re.I):
            out.append(_f("A11Y-16", "a11y", "majeure", rel, i, line, "Le zoom est bloqué par la balise viewport.",
                          "Retirer `user-scalable=no` / `maximum-scale=1`."))
        for tag in re.findall(r"<iframe\b[^>]*>", line, re.I):
            if "title" not in tag.lower():
                out.append(_f("A11Y-14", "a11y", "mineure", rel, i, src, "`<iframe>` sans `title`.", "Ajouter un `title` explicite."))
    m = re.search(r"<html\b[^>]*>", text, re.I)
    if m and "lang" not in m.group(0).lower():
        n = text[:m.start()].count("\n") + 1
        out.append(_f("A11Y-04", "a11y", "majeure", rel, n, m.group(0), "`<html>` sans attribut `lang`.", "Ajouter `lang=\"fr\"`."))
    return out
