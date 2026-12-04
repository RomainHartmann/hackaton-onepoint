#!/usr/bin/env python3
"""Pré-scan déterministe : heuristiques rapides par axe, sans dépendance externe.

Usage : python3 prescan.py <repo_dir> <out.json>
Sortie : {"inventory": {...}, "findings": [{axis, rule, severity, file, line, evidence}]}
Les agents LLM confirment / écartent / complètent ces pistes.
"""
import json
import os
import re
import sys

SKIP_DIRS = {".git", "node_modules", "vendor", "dist", "build", ".next", "__pycache__", ".venv", "venv"}
TEXT_EXT = {".ejs", ".hbs", ".handlebars", ".twig", ".njk", ".erb", ".pug", ".mustache", ".liquid", ".cshtml", ".jinja", ".j2", ".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".css", ".scss", ".py", ".php",
            ".rb", ".java", ".go", ".json", ".yml", ".yaml", ".env", ".toml", ".ini", ".cfg", ".conf", ".sh",
            ".md", ".txt", ".xml", ".sql", ".cs", ".kt"}
ASSET_EXT = {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff", ".webp", ".svg", ".mp4", ".mov", ".woff", ".woff2",
             ".ttf", ".otf", ".eot", ".pdf", ".zip"}
MARKUP_EXT = {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".php", ".ejs", ".hbs", ".handlebars", ".twig",
              ".njk", ".erb", ".pug", ".mustache", ".liquid", ".cshtml", ".razor", ".jinja", ".j2"}
CODE_EXT = {".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".py", ".php", ".rb", ".java", ".go", ".cs", ".kt"}

HEAVY_DEPS = {"moment": "dayjs / Intl", "lodash": "fonctions natives ou lodash-es ciblé",
              "jquery": "DOM natif", "underscore": "fonctions natives", "rxjs": "à justifier",
              "core-js": "cibler les navigateurs modernes", "bootstrap": "CSS ciblé",
              "font-awesome": "SVG inline", "@fortawesome/fontawesome-free": "SVG inline",
              "request": "fetch natif (et abandonné)", "axios": "fetch natif"}
DEPRECATED_DEPS = {"request", "node-sass", "tslint", "left-pad", "bower", "gulp-util", "crypto"}

SECRET_PATTERNS = [
    ("aws-access-key", r"AKIA[0-9A-Z]{16}"),
    ("github-token", r"gh[pousr]_[A-Za-z0-9]{36,}"),
    ("stripe-key", r"sk_(live|test)_[A-Za-z0-9]{16,}"),
    ("google-api-key", r"AIza[0-9A-Za-z\-_]{35}"),
    ("slack-token", r"xox[baprs]-[A-Za-z0-9-]{10,}"),
    ("openai-key", r"sk-[A-Za-z0-9_-]{20,}"),
    ("private-key", r"-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    ("jwt", r"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    ("hardcoded-credential",
     r"(?i)(password|passwd|pwd|secret|api[_-]?key|token|auth)\s*[:=]\s*['\"][^'\"\s]{6,}['\"]"),
    ("db-url-with-password", r"(?i)(mysql|postgres(ql)?|mongodb(\+srv)?|redis)://[^:\s]+:[^@\s]+@"),
]

CODE_RULES = [
    # (axis, rule, severity, regex, exts or None)
    ("securite", "eval", "majeure", r"\beval\s*\(|new Function\s*\(", None),
    ("securite", "xss-innerhtml", "critique", r"<%-(?!\s*include)|\{\{\{|\|\s*safe\b|\{!!|html_safe|raw\(|\.innerHTML\s*=|dangerouslySetInnerHTML|document\.write\s*\(|v-html", None),
    ("securite", "sql-concat", "critique",
     r"(?i)(SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*['\"]\s*(\+|\.\s|%\s)|f['\"][^'\"]*(SELECT|INSERT|UPDATE|DELETE)[^'\"]*\{|`[^`]*(SELECT|INSERT|UPDATE|DELETE)[^`]*\$\{",
     None),
    ("securite", "sql-interpolation", "critique",
     r"(?i)[\"'](SELECT|INSERT|UPDATE|DELETE)\b[^\"'\n]*(\$\w+|\{\$|#\{)", {".php", ".rb", ".pl"}),
    ("securite", "user-input-to-sink", "majeure",
     r"(mysqli?_query|->query|pg_query|shell_exec|system|exec|include|require)(_once)?\s*\([^;\n]*\$_(GET|POST|REQUEST|COOKIE)",
     {".php"}),
    ("securite", "command-injection", "critique",
     r"(child_process|exec\s*\(|execSync\s*\(|os\.system\s*\(|subprocess\.[a-z]+\([^)]*shell\s*=\s*True|shell_exec|passthru|popen\s*\()",
     None),
    ("securite", "cors-wildcard", "majeure", r"Access-Control-Allow-Origin['\"]?\s*[:,]\s*['\"]\*|cors\(\s*\)|origin\s*:\s*['\"]\*['\"]", None),
    ("securite", "debug-enabled", "mineure", r"(?i)\bDEBUG\s*[=:]\s*(True|true|1)\b", None),
    ("securite", "weak-crypto", "majeure", r"(?i)\b(md5|sha1)\s*\(|createHash\(['\"](md5|sha1)", None),
    ("securite", "insecure-http", "mineure", r"['\"]http://(?!localhost|127\.0\.0\.1|www\.w3\.org|schemas)", None),
    ("securite", "tls-verify-off", "critique", r"verify\s*=\s*False|rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED", None),
    ("green", "polling", "majeure", r"setInterval\s*\([^,]*(fetch|axios|XMLHttpRequest|\$\.ajax|\$\.get)", None),
    ("green", "fetch-in-loop", "majeure",
     r"(for|while|forEach|\.map)\b[^\n]{0,80}(fetch|axios\.|\$\.ajax|requests\.get)", None),
    ("green", "autoplay-media", "mineure", r"<(video|audio)[^>]*\bautoplay", MARKUP_EXT),
    ("green", "console-log", "mineure", r"console\.log\(", {".js", ".jsx", ".ts", ".tsx", ".vue"}),
    ("a11y", "positive-tabindex", "majeure", r"tabindex=['\"]?[1-9]", MARKUP_EXT),
    ("a11y", "click-on-non-interactive", "critique", r"<(div|span|li|img|p)\b[^>]*\bonclick", MARKUP_EXT),
    ("a11y", "outline-none", "majeure", r"outline\s*:\s*(none|0)\b", {".css", ".scss", ".html", ".htm"}),
    ("a11y", "no-zoom", "majeure", r"user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b", MARKUP_EXT),
    ("securite", "unsafe-deserialization", "critique",
     r"pickle\.loads?\(|yaml\.load\((?![^)]*SafeLoader)|unserialize\s*\(\s*\$_|marshal\.loads\(", None),
    ("securite", "ssti", "critique", r"render_template_string\s*\(", None),
    ("securite", "flask-debug", "majeure", r"app\.run\([^)]*debug\s*=\s*True", None),
    ("securite", "token-in-localstorage", "mineure", r"localStorage\.setItem\(\s*['\"][^'\"]*(token|jwt|auth)", None),
    ("securite", "target-blank-noopener", "mineure", r"target=['\"]_blank['\"](?![^>]*noopener)", MARKUP_EXT),
    ("securite", "path-traversal", "majeure",
     r"(open|readFile(Sync)?|sendFile|fopen|file_get_contents|include|require)(_once)?\s*\([^;\n]*(req\.(query|params|body)|\$_(GET|POST|REQUEST)|request\.(args|form))",
     None),
    ("green", "select-star", "mineure", r"(?i)['\"`]\s*SELECT\s+\*\s+FROM", None),
    ("green", "full-lib-import", "mineure",
     r"import\s+\w+\s+from\s+['\"](lodash|moment|rxjs)['\"]|require\(['\"](lodash|moment)['\"]\)", None),
    ("a11y", "iframe-no-title", "majeure", r"<iframe\b(?![^>]*\btitle=)[^>]*>", MARKUP_EXT),
    ("a11y", "generic-link-text", "mineure", r"(?i)<a\b[^>]*>\s*(cliquez ici|ici|click here|here|en savoir plus|read more)\s*</a>", MARKUP_EXT),
]


NAMED_COLORS = {"white": "#ffffff", "black": "#000000", "red": "#ff0000", "green": "#008000", "blue": "#0000ff",
                "yellow": "#ffff00", "gray": "#808080", "grey": "#808080", "silver": "#c0c0c0", "orange": "#ffa500",
                "lightgray": "#d3d3d3", "lightgrey": "#d3d3d3", "darkgray": "#a9a9a9", "lime": "#00ff00"}


def parse_color(v):
    v = NAMED_COLORS.get(v.lower(), v.lower())
    m = re.fullmatch(r"#([0-9a-f]{3}|[0-9a-f]{6})", v)
    if not m:
        return None
    h = m.group(1)
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def luminance(rgb):
    def ch(c):
        c /= 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    l1, l2 = sorted((luminance(a), luminance(b)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def scan_git_history(root, add):
    """Secrets supprimés du code mais toujours présents dans l'historique git."""
    import subprocess
    if not os.path.isdir(os.path.join(root, ".git")):
        return
    try:
        log = subprocess.run(["git", "-C", root, "log", "-p", "--all", "-n", "400", "--no-color",
                              "--format=@@COMMIT %h"], capture_output=True, text=True, timeout=60,
                             errors="replace").stdout
    except (OSError, subprocess.SubprocessError):
        return
    commit, fname, seen = "?", "?", set()
    for line in log.splitlines():
        if line.startswith("@@COMMIT "):
            commit = line.split()[1]
        elif line.startswith("--- a/"):
            fname = line[6:]
        elif line.startswith("-") and not line.startswith("---"):
            for rule, pat in SECRET_PATTERNS:
                m = re.search(pat, line)
                if m and not re.search(r"(?i)(example|changeme|your[_-]?|xxx|placeholder|process\.env)", m.group(0)):
                    key = (rule, m.group(0))
                    if key not in seen:
                        seen.add(key)
                        add("securite", f"secret-in-history:{rule}", "critique", fname, None,
                            f"commit {commit} : {m.group(0)[:12]}…(masqué) — supprimé du code mais présent dans l'historique")


def walk(root):
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            yield os.path.join(d, f)


def read(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return ""


def line_of(text, idx):
    return text.count("\n", 0, idx) + 1


def snippet(text, idx):
    s = text.rfind("\n", 0, idx) + 1
    e = text.find("\n", idx)
    return text[s:e if e != -1 else None].strip()[:160]


def main():
    root, out = sys.argv[1], sys.argv[2]
    findings = []
    inv = {"files": 0, "by_ext": {}, "total_bytes": 0, "heaviest": []}

    def add(axis, rule, sev, rel, line, ev):
        findings.append({"axis": axis, "rule": rule, "severity": sev, "file": rel, "line": line, "evidence": ev})

    sizes = []
    for path in walk(root):
        rel = os.path.relpath(path, root)
        ext = os.path.splitext(path)[1].lower()
        name = os.path.basename(path)
        try:
            size = os.path.getsize(path)
        except OSError:
            continue
        inv["files"] += 1
        inv["total_bytes"] += size
        inv["by_ext"][ext or name] = inv["by_ext"].get(ext or name, 0) + 1
        sizes.append((size, rel))

        # --- Green : assets lourds
        if ext in ASSET_EXT:
            if ext in {".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tiff"} and size > 200_000:
                sev = "critique" if size > 1_000_000 else "majeure"
                add("green", "heavy-image", sev, rel, None, f"{size/1024:.0f} Ko — convertir en WebP/AVIF, redimensionner")
            elif ext in {".mp4", ".mov"} and size > 2_000_000:
                add("green", "heavy-video", "majeure", rel, None, f"{size/1e6:.1f} Mo")
            elif ext in {".ttf", ".otf", ".eot"}:
                add("green", "legacy-font-format", "mineure", rel, None, f"{size/1024:.0f} Ko — préférer woff2 sous-ensemblé")
            continue

        # --- Sécurité : fichiers sensibles commités
        if name in {".env", ".env.local", ".env.production", "id_rsa", "credentials.json", ".npmrc", ".htpasswd"} \
                or ext in {".pem", ".key", ".p12", ".pfx"}:
            add("securite", "sensitive-file-committed", "critique", rel, None, f"fichier sensible versionné : {name}")

        if ext not in TEXT_EXT and name not in {"Dockerfile", ".env"} and not name.startswith(".env"):
            continue
        if size > 2_000_000:
            add("green", "huge-text-file", "mineure", rel, None, f"{size/1e6:.1f} Mo")
            continue
        text = read(path)
        if not text:
            continue
        minified = ext == ".js" and (".min." in name or max((len(l) for l in text.splitlines()), default=0) > 2000)

        # Secrets
        if not minified:
            for rule, pat in SECRET_PATTERNS:
                for m in re.finditer(pat, text):
                    val = m.group(0)
                    if re.search(r"(?i)(example|changeme|your[_-]?|xxx|placeholder|<|\$\{|process\.env|os\.environ)", val):
                        continue
                    add("securite", f"secret:{rule}", "critique", rel, line_of(text, m.start()),
                        val[:12] + "…(masqué)")

        # Règles de code génériques
        if not minified:
            for axis, rule, sev, pat, exts in CODE_RULES:
                if exts and ext not in exts:
                    continue
                if exts is None and ext not in CODE_EXT | MARKUP_EXT:
                    continue
                for m in list(re.finditer(pat, text))[:20]:
                    add(axis, rule, sev, rel, line_of(text, m.start()), snippet(text, m.start()))

        # Accessibilité dans le markup
        if ext in MARKUP_EXT:
            if ext not in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}:
                # neutralise les balises de gabarit (<%= %>, {{ }}) qui contiennent des '>' : numéros de ligne conservés
                text = re.sub(r"<%[^\n]*?%>|\{\{[^\n]*?\}\}|\{%[^\n]*?%\}", "TPL", text)
            for m in re.finditer(r"<img\b(?![^>]*\balt\s*=)[^>]*>", text, re.I):
                add("a11y", "img-no-alt", "majeure", rel, line_of(text, m.start()), m.group(0)[:120])
            ids_with_label = set(re.findall(r"<label[^>]*\bfor=['\"]([^'\"]+)", text, re.I))
            for m in re.finditer(r"<(input|select|textarea)\b([^>]*)>", text, re.I):
                attrs = m.group(2)
                if re.search(r"type=['\"]?(hidden|submit|button|reset|image)", attrs, re.I):
                    continue
                if re.search(r"aria-label(ledby)?=", attrs, re.I):
                    continue
                idm = re.search(r"\bid=['\"]([^'\"]+)", attrs)
                if idm and idm.group(1) in ids_with_label:
                    continue
                before = text[max(0, m.start() - 200):m.start()]
                if before.rfind("<label") > before.rfind("</label>"):
                    continue  # input imbriqué dans un label
                add("a11y", "form-field-no-label", "majeure", rel, line_of(text, m.start()), m.group(0)[:120])
            if ext in {".html", ".htm"} or ext in MARKUP_EXT - {".jsx", ".tsx", ".vue", ".svelte"}:
                if not re.search(r"<html[^>]*\blang=", text, re.I) and "<html" in text.lower():
                    add("a11y", "html-no-lang", "majeure", rel, 1, "<html> sans attribut lang")
                if "<html" in text.lower() and not re.search(r"<title>\s*\S", text, re.I):
                    add("a11y", "no-title", "mineure", rel, 1, "page sans <title>")
            levels = [(int(m.group(1)), m.start()) for m in re.finditer(r"<h([1-6])\b", text, re.I)]
            prev = 0
            for lvl, pos in levels:
                if prev and lvl > prev + 1:
                    add("a11y", "heading-skip", "mineure", rel, line_of(text, pos), f"h{prev} → h{lvl}")
                prev = lvl
            if ext in {".html", ".htm"} and sum(1 for l, _ in levels if l == 1) > 1:
                add("a11y", "multiple-h1", "mineure", rel, None, "plusieurs <h1>")
            for m in re.finditer(r"<button\b[^>]*>\s*(<(i|svg|span)[^>]*>\s*(</\w+>)?\s*)?</button>", text, re.I):
                if "aria-label" not in m.group(0):
                    add("a11y", "button-no-name", "majeure", rel, line_of(text, m.start()), m.group(0)[:120])
            for m in re.finditer(r"<table\b.*?</table>", text, re.I | re.S):
                if not re.search(r"<th\b|role=['\"]presentation", m.group(0), re.I):
                    add("a11y", "table-no-th", "mineure", rel, line_of(text, m.start()), "tableau sans <th>")
            if ext in {".html", ".htm", ".php"} and re.search(r"<body", text, re.I) \
                    and not re.search(r"<main\b|role=['\"]main", text, re.I):
                add("a11y", "no-main-landmark", "mineure", rel, None, "pas de <main> / landmark principal")
            # Green : scripts / polices tiers
            for m in re.finditer(r"<script[^>]+src=['\"](https?://[^'\"?]+\.js)['\"][^>]*>", text, re.I):
                url = m.group(1)
                if not re.search(r"[.-]min\.js$|\.prod\.js$|googletagmanager|googleapis|gstatic", url):
                    add("green", "unminified-cdn-script", "majeure", rel, line_of(text, m.start()),
                        f"{url} : version non minifiée chargée en production")
            for m in re.finditer(r"<(script|link)\b[^>]*(src|href)=['\"](https?://[^'\"]+)['\"][^>]*>", text, re.I):
                tag = m.group(0)
                if m.group(1).lower() == "link" and "stylesheet" not in tag:
                    continue
                if "fonts.googleapis.com" in m.group(3):
                    continue  # CSS dynamique, SRI impossible
                if "integrity=" not in tag:
                    add("securite", "no-sri", "mineure", rel, line_of(text, m.start()),
                        f"{m.group(3)[:80]} chargé sans attribut integrity (SRI)")
            ext_scripts = re.findall(r"<script[^>]+src=['\"](https?://[^'\"]+)", text, re.I)
            if len(ext_scripts) > 3:
                add("green", "many-third-party-scripts", "majeure", rel, None, f"{len(ext_scripts)} scripts externes")
            for m in re.finditer(r"fonts\.googleapis\.com/css[^'\"]*family=([^'\"&]+)", text):
                fams = m.group(1).count("|") + m.group(1).count("family=") + 1
                weights = len(re.findall(r"\d{3}", m.group(1)))
                if fams > 2 or weights > 4:
                    add("green", "too-many-fonts", "mineure", rel, line_of(text, m.start()), m.group(0)[:120])
            for m in re.finditer(r"<img\b(?![^>]*loading=)[^>]*>", text, re.I):
                add("green", "img-no-lazy", "mineure", rel, line_of(text, m.start()), m.group(0)[:100])
                break  # une occurrence suffit par fichier

        # Accessibilité : contrastes calculés (WCAG 2.x) sur les règles CSS couleur + fond
        if ext in {".css", ".scss", ".html", ".htm", ".vue", ".svelte"}:
            rules = list(re.finditer(r"([^{}]+)\{([^{}]*)\}", text))
            css_vars = dict(re.findall(r"(--[\w-]+)\s*:\s*([#\w]+)", " ".join(
                m.group(2) for m in rules if re.search(r":root|html\b", m.group(1)))))

            def resolve(v):
                mv = re.fullmatch(r"var\(\s*(--[\w-]+)\s*(?:,\s*([#\w]+))?\s*\)", v.strip())
                return css_vars.get(mv.group(1), mv.group(2) or v) if mv else v
            # fond de page hérité : background de html/body, blanc par défaut
            page_bg = "#ffffff"
            for m in rules:
                if re.fullmatch(r"\s*(html|body)(\s*,\s*(html|body))?\s*", m.group(1)):
                    b = re.search(r"background(?:-color)?\s*:\s*(var\([^)]*\)|[#\w]+)", m.group(2))
                    if b and parse_color(resolve(b.group(1))):
                        page_bg = resolve(b.group(1))
            for m in rules:
                body = m.group(2)
                fg = re.search(r"(?<![-\w])color\s*:\s*(var\([^)]*\)|[#\w]+)", body)
                bg = re.search(r"background(?:-color)?\s*:\s*(var\([^)]*\)|[#\w]+)", body)
                if not fg:
                    continue
                fg_val = resolve(fg.group(1))
                bg_val, inherited = (resolve(bg.group(1)), False) if bg else (page_bg, True)
                c1, c2 = parse_color(fg_val), parse_color(bg_val)
                if c1 is None or c2 is None:
                    continue
                ratio = contrast(c1, c2)
                if inherited and ratio < 1.2:
                    continue  # texte quasi de la couleur du fond de page : il est posé sur un parent coloré inconnu
                if ratio < 4.5:
                    sev = "critique" if ratio < 2 else "majeure"
                    add("a11y", "low-contrast", sev, rel, line_of(text, m.start(2)),
                        f"{m.group(1).strip()[:60]} : {fg_val} sur {bg_val}"
                        f"{' (fond hérité)' if inherited else ''} = {ratio:.2f}:1 (min 4.5:1)")

        # Green : polling via une fonction nommée qui fait une requête réseau
        if ext in {".js", ".jsx", ".ts", ".tsx", ".vue", ".html", ".htm"} and not minified:
            for m in re.finditer(r"setInterval\s*\(\s*([A-Za-z_$][\w$]*)\s*,\s*(\d+)", text):
                fn, delay = m.group(1), int(m.group(2))
                d = re.search(r"function\s+" + re.escape(fn) + r"\s*\([^)]*\)\s*\{|(const|let|var)\s+" + re.escape(fn)
                              + r"\s*=", text)
                if d and re.search(r"fetch\(|axios|XMLHttpRequest|\$\.(ajax|get|post|getJSON)",
                                   text[d.start():d.start() + 800]):
                    sev = "critique" if delay < 10_000 else "majeure" if delay <= 60_000 else "mineure"
                    add("green", "polling", sev, rel, line_of(text, m.start()),
                        f"{fn}() fait une requête réseau toutes les {delay} ms")

        # Green : sourcemaps et bundles non minifiés
        if ext == ".map":
            add("green", "sourcemap-committed", "mineure", rel, None, f"{size/1024:.0f} Ko")
        if ext in {".js", ".css"} and not minified and size > 300_000:
            add("green", "unminified-bundle", "majeure", rel, None, f"{size/1024:.0f} Ko non minifié")

        # Dépendances
        if name == "composer.json":
            inv.setdefault("stack", []).append("php/composer")
        if name in {"requirements.txt", "pyproject.toml"}:
            inv.setdefault("stack", []).append("python")
        if name == "package.json":
            try:
                pkg = json.loads(text)
            except ValueError:
                pkg = {}
            deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
            inv["npm_dependencies"] = len(deps)
            fw = [d for d in deps if d in {"react", "vue", "svelte", "@angular/core", "next", "nuxt", "express",
                                           "fastify", "nestjs", "@nestjs/core", "koa"}]
            inv.setdefault("stack", []).append("node" + (f" ({', '.join(fw)})" if fw else ""))
            for dep, ver in deps.items():
                if dep in HEAVY_DEPS:
                    add("green", "heavy-dependency", "mineure", rel, None, f"{dep}@{ver} → {HEAVY_DEPS[dep]}")
                if dep in DEPRECATED_DEPS:
                    add("securite", "deprecated-dependency", "majeure", rel, None, f"{dep}@{ver} abandonné")
                if ver in {"*", "latest"} or ver.startswith(">"):
                    add("securite", "unpinned-dependency", "mineure", rel, None, f"{dep}@{ver}")
        if name == "requirements.txt":
            for i, l in enumerate(text.splitlines(), 1):
                l = l.strip()
                if l and not l.startswith("#") and not re.search(r"==|>=|~=", l):
                    add("securite", "unpinned-dependency", "mineure", rel, i, l)
        if name == "Dockerfile":
            if not re.search(r"^USER\s+(?!root)", text, re.M):
                add("securite", "docker-root", "majeure", rel, None, "conteneur exécuté en root")
            if re.search(r"FROM\s+\S+:latest|FROM\s+[^:\s]+\s*$", text, re.M):
                add("securite", "docker-latest-tag", "mineure", rel, None, "image de base non épinglée")

    scan_git_history(root, add)
    langs = {".py": "python", ".php": "php", ".js": "javascript", ".ts": "typescript", ".java": "java",
             ".go": "go", ".rb": "ruby", ".cs": "c#", ".html": "html", ".vue": "vue", ".jsx": "react", ".tsx": "react"}
    inv["languages"] = sorted({langs[e] for e in inv["by_ext"] if e in langs})
    inv["stack"] = sorted(set(inv.get("stack", [])))
    # dédoublonnage (même règle, même fichier, même ligne)
    uniq, keys = [], set()
    for f in findings:
        k = (f["rule"], f["file"], f["line"])
        if k not in keys:
            keys.add(k)
            uniq.append(f)
    findings[:] = uniq
    sizes.sort(reverse=True)
    inv["heaviest"] = [{"file": r, "kb": round(s / 1024)} for s, r in sizes[:10]]
    if not any(os.path.exists(os.path.join(root, f)) for f in
               ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "poetry.lock", "Pipfile.lock"]) \
            and os.path.exists(os.path.join(root, "package.json")):
        add("securite", "no-lockfile", "mineure", "package.json", None, "pas de lockfile : builds non reproductibles")

    with open(out, "w", encoding="utf-8") as fh:
        json.dump({"inventory": inv, "findings": findings}, fh, ensure_ascii=False, indent=2)
    counts = {}
    for f in findings:
        counts[f["axis"]] = counts.get(f["axis"], 0) + 1
    print(f"prescan: {inv['files']} fichiers, {len(findings)} pistes {counts}")


if __name__ == "__main__":
    main()
