"""Regex pre-scan, ported from Guillaume's tools/prescan.py. Two tiers:

- findings: deterministic facts with ~no false positives (computed contrast, lockfile, Docker USER,
  pinned versions, secrets in git history, heavy videos). Added to the report as-is.
- hints: regex leads per (file, axis). Injected in that file x axis prompt; the LLM confirms or drops each one,
  so a regex false positive never reaches the report unchecked.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile

import scan

MARKUP = {".html", ".htm", ".ejs", ".hbs", ".twig", ".php", ".jsx", ".tsx", ".vue", ".svelte"}
CODE = {".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".py", ".php", ".rb", ".java", ".go"}
STYLE = {".css", ".scss", ".html", ".htm", ".vue", ".svelte"}

HEAVY_DEPS = {"moment": "dayjs / Intl", "lodash": "fonctions natives ou lodash-es ciblé", "jquery": "DOM natif",
              "underscore": "fonctions natives", "rxjs": "à justifier", "core-js": "cibler les navigateurs modernes",
              "bootstrap": "CSS ciblé", "font-awesome": "SVG inline", "@fortawesome/fontawesome-free": "SVG inline",
              "request": "fetch natif", "axios": "fetch natif"}
DEPRECATED_DEPS = {"request", "node-sass", "tslint", "left-pad", "bower", "gulp-util", "crypto"}

# (axis, rule, regex, extensions or None = CODE | MARKUP)
CODE_RULES = [
    ("security", "eval", r"\beval\s*\(|new Function\s*\(", None),
    ("security", "xss-sink", r"<%-(?!\s*include)|\{\{\{|\|\s*safe\b|\{!!|html_safe|\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|dangerouslySetInnerHTML|document\.write\s*\(|v-html", None),
    ("security", "sql-concat", r"(?i)(SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*['\"]\s*(\+|\.\s|%\s)|f['\"][^'\"]*(SELECT|INSERT|UPDATE|DELETE)[^'\"]*\{|`[^`]*(SELECT|INSERT|UPDATE|DELETE)[^`]*\$\{", None),
    ("security", "sql-interpolation", r"(?i)[\"'](SELECT|INSERT|UPDATE|DELETE)\b[^\"'\n]*(\$\w+|\{\$|#\{)", {".php", ".rb"}),
    ("security", "php-input-to-sink", r"(mysqli?_query|->query|pg_query|shell_exec|system|exec|include|require)(_once)?\s*\([^;\n]*\$_(GET|POST|REQUEST|COOKIE)", {".php"}),
    ("security", "command-exec", r"child_process|(?<!\.)\bexec(Sync)?\s*\(|os\.system\s*\(|subprocess\.[a-z]+\([^)]*shell\s*=\s*True|shell_exec|passthru|popen\s*\(", None),
    ("security", "cors-wildcard", r"Access-Control-Allow-Origin['\"]?\s*[:,]\s*['\"]\*|cors\(\s*\)|origin\s*:\s*['\"]\*['\"]", None),
    ("security", "debug-enabled", r"(?i)\bDEBUG\s*[=:]\s*(True|true|1)\b|app\.run\([^)]*debug\s*=\s*True", None),
    ("security", "weak-hash", r"(?i)\b(md5|sha1)\s*\(|createHash\(['\"](md5|sha1)", None),
    ("security", "insecure-http", r"['\"]http://(?!localhost|127\.0\.0\.1|www\.w3\.org|schemas)", None),
    ("security", "tls-verify-off", r"verify\s*=\s*False|rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED", None),
    ("security", "unsafe-deserialization", r"pickle\.loads?\(|yaml\.load\((?![^)]*SafeLoader)|unserialize\s*\(|marshal\.loads\(", None),
    ("security", "ssti", r"render_template_string\s*\(", None),
    ("security", "token-in-localstorage", r"localStorage\.setItem\(\s*['\"][^'\"]*(token|jwt|auth)", None),
    ("security", "target-blank-no-noopener", r"<a\b(?![^>]*noopener)[^>]*target=['\"]_blank", MARKUP),
    ("security", "path-from-user-input", r"(open|readFile(Sync)?|sendFile|fopen|file_get_contents|include|require)(_once)?\s*\([^;\n]*(req\.(query|params|body)|\$_(GET|POST|REQUEST)|request\.(args|form))", None),
    ("green", "fetch-in-loop", r"(for|while|forEach|\.map)\b[^\n]{0,80}(fetch\(|axios\.|\$\.ajax|requests\.get)", None),
    ("green", "autoplay-media", r"<(video|audio)[^>]*\bautoplay", MARKUP),
    ("green", "select-star", r"(?i)['\"`]\s*SELECT\s+\*\s+FROM", None),
    ("green", "full-lib-import", r"import\s+\w+\s+from\s+['\"](lodash|moment|rxjs)['\"]|require\(['\"](lodash|moment)['\"]\)", None),
    ("a11y", "positive-tabindex", r"tabindex=['\"]?[1-9]", MARKUP),
    ("a11y", "click-on-non-interactive", r"<(div|span|li|img|p|td|tr)\b[^>]*\bonclick", MARKUP),
    ("a11y", "outline-none", r"outline\s*:\s*(none|0)\b", {".css", ".scss", ".html", ".htm"}),
    ("a11y", "generic-link-text", r"(?i)<a\b[^>]*>\s*(cliquez ici|ici|click here|here|en savoir plus|lire la suite|voir|read more)\s*</a>", MARKUP),
]
_CODE_RULES = [(a, r, re.compile(p), e) for a, r, p, e in CODE_RULES]

NAMED_COLORS = {"white": "#ffffff", "black": "#000000", "red": "#ff0000", "green": "#008000", "blue": "#0000ff",
                "yellow": "#ffff00", "gray": "#808080", "grey": "#808080", "silver": "#c0c0c0", "orange": "#ffa500",
                "lightgray": "#d3d3d3", "lightgrey": "#d3d3d3", "darkgray": "#a9a9a9", "lime": "#00ff00"}


def parse_color(v):
    v = NAMED_COLORS.get(v.lower(), v.lower())
    m = re.fullmatch(r"#([0-9a-f]{3}|[0-9a-f]{6})", v)
    if not m:
        return None
    h = m.group(1) if len(m.group(1)) == 6 else "".join(c * 2 for c in m.group(1))
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def contrast(a, b):
    def lum(rgb):
        c = [x / 255 for x in rgb]
        c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    l1, l2 = sorted((lum(a), lum(b)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def _line(text, idx):
    return text.count("\n", 0, idx) + 1


def _snip(text, idx):
    s, e = text.rfind("\n", 0, idx) + 1, text.find("\n", idx)
    return text[s:e if e != -1 else None].strip()[:160]


def _contrasts(rel, text, add, hint):
    """WCAG contrast of every CSS rule with a color. Both colors in the rule -> finding; inherited bg -> hint."""
    rules = list(re.finditer(r"([^{}]+)\{([^{}]*)\}", text))
    css_vars = dict(re.findall(r"(--[\w-]+)\s*:\s*([#\w]+)", " ".join(
        m.group(2) for m in rules if re.search(r":root|html\b", m.group(1)))))

    def resolve(v):
        mv = re.fullmatch(r"var\(\s*(--[\w-]+)\s*(?:,\s*([#\w]+))?\s*\)", v.strip())
        return css_vars.get(mv.group(1), mv.group(2) or v) if mv else v
    page_bg = "#ffffff"
    for m in rules:
        if re.fullmatch(r"\s*(html|body)(\s*,\s*(html|body))?\s*", m.group(1)):
            b = re.search(r"background(?:-color)?\s*:\s*(var\([^)]*\)|[#\w]+)", m.group(2))
            if b and parse_color(resolve(b.group(1))):
                page_bg = resolve(b.group(1))
    for m in rules:
        sel, body = m.group(1).strip(), m.group(2)
        fg = re.search(r"(?<![-\w])color\s*:\s*(var\([^)]*\)|[#\w]+)", body)
        if not fg:
            continue
        bg = re.search(r"background(?:-color)?\s*:\s*(var\([^)]*\)|[#\w]+)", body)
        fg_val = resolve(fg.group(1))
        bg_val = resolve(bg.group(1)) if bg else page_bg
        c1, c2 = parse_color(fg_val), parse_color(bg_val)
        if c1 is None or c2 is None:
            continue
        ratio = contrast(c1, c2)
        size = re.search(r"font-size\s*:\s*([\d.]+)(px|rem|em)", body)
        px = size and float(size.group(1)) * (1 if size.group(2) == "px" else 16)
        bold = re.search(r"font-weight\s*:\s*(bold|[6-9]00)", body)
        large = px and (px >= 24 or (bold and px >= 18.66))
        if ratio >= (3 if large else 4.5) or (not bg and ratio < 1.2):
            continue  # < 1.2 with inherited bg: text sits on an unknown coloured parent
        ln = _line(text, m.start(2) + fg.start())
        what = f"`{sel[:60]}` : {fg_val} sur {bg_val} = {ratio:.2f}:1 (minimum {'3' if large else '4.5'}:1)"
        if bg:
            add("A11Y-12", "a11y", "majeure", rel, ln, _snip(text, m.start(2) + fg.start()),
                f"Contraste insuffisant, calculé : {what}.", "Assombrir le texte ou éclaircir le fond pour atteindre le ratio WCAG 1.4.3.")
        else:
            hint(rel, "a11y", ln, "low-contrast-inherited-bg", f"{what}, fond supposé hérité de la page (vérifier le vrai fond du parent)")


def _markup_hints(rel, ext, text, hint):
    if ext not in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}:
        text = re.sub(r"<%[^\n]*?%>|\{\{[^\n]*?\}\}|\{%[^\n]*?%\}", "TPL", text)  # template tags hide '>'; same line count
    labelled = set(re.findall(r"<label[^>]*\b(?:for|htmlFor)=['\"{]([^'\"}]+)", text, re.I))
    for m in re.finditer(r"<(input|select|textarea)\b([^>]*)>", text, re.I):
        attrs = m.group(2)
        if re.search(r"type=['\"]?(hidden|submit|button|reset|image)|aria-label(ledby)?=", attrs, re.I):
            continue
        idm = re.search(r"\bid=['\"]([^'\"]+)", attrs)
        before = text[max(0, m.start() - 200):m.start()]
        if (idm and idm.group(1) in labelled) or before.rfind("<label") > before.rfind("</label>"):
            continue
        hint(rel, "a11y", _line(text, m.start()), "form-field-no-label", m.group(0)[:120])
    prev = 0
    for m in re.finditer(r"<h([1-6])\b", text, re.I):
        lvl = int(m.group(1))
        if prev and lvl > prev + 1:
            hint(rel, "a11y", _line(text, m.start()), "heading-skip", f"h{prev} -> h{lvl}")
        prev = lvl
    for m in re.finditer(r"<(button|a)\b[^>]*>\s*(<(i|svg|span|img)[^>]*>\s*(</\w+>)?\s*)?</(button|a)>", text, re.I):
        if not re.search(r"aria-label|title=|alt=['\"][^'\"]", m.group(0)):
            hint(rel, "a11y", _line(text, m.start()), "control-no-accessible-name", m.group(0)[:120])
    for m in re.finditer(r"<table\b.*?</table>", text, re.I | re.S):
        if not re.search(r"<th\b|role=['\"]presentation", m.group(0), re.I):
            hint(rel, "a11y", _line(text, m.start()), "table-no-th", "tableau sans <th>")
    if ext in {".html", ".htm", ".php", ".ejs", ".hbs", ".twig"} and re.search(r"<body", text, re.I) \
            and not re.search(r"<main\b|role=['\"]main", text, re.I):
        hint(rel, "a11y", _line(text, re.search(r"<body", text, re.I).start()), "no-main-landmark", "pas de <main>")
    for m in re.finditer(r"<link\b[^>]*rel=['\"]stylesheet['\"][^>]*href=['\"](https?:)?//[^'\"]+['\"][^>]*>", text, re.I):
        if "integrity=" not in m.group(0) and "fonts.googleapis.com" not in m.group(0):
            hint(rel, "security", _line(text, m.start()), "stylesheet-cdn-no-sri", m.group(0)[:120])
    scripts = re.findall(r"<script[^>]+src=['\"](?:https?:)?//", text, re.I)
    if len(scripts) > 3:
        hint(rel, "green", _line(text, text.lower().find("<script")), "many-third-party-scripts", f"{len(scripts)} scripts externes")
    m = re.search(r"<img\b(?![^>]*loading=)[^>]*>", text, re.I)
    if m:
        hint(rel, "green", _line(text, m.start()), "img-no-lazy", m.group(0)[:100])


def _polling(rel, text, hint):
    delay_rx = r"([\d_]+(?:\s*\*\s*[\d_]+)*)\s*\)"  # 60 * 1000 style delays are multiplied out
    for m in re.finditer(r"setInterval\s*\(\s*([A-Za-z_$][\w$]*)\s*,\s*" + delay_rx + r"|setInterval\s*\(\s*((?:async\s*)?\([^)]*\)\s*=>|function\s*\([^)]*\))[\s\S]{0,600}?,\s*" + delay_rx, text):
        fn = m.group(1) or m.group(3)
        delay = 1
        for n in (m.group(2) or m.group(4)).replace("_", "").split("*"):
            delay *= int(n)
        body = m.group(0)
        if re.fullmatch(r"[A-Za-z_$][\w$]*", fn):
            d = re.search(r"function\s+" + re.escape(fn) + r"\s*\(|(const|let|var)\s+" + re.escape(fn) + r"\s*=", text)
            body = text[d.start():d.start() + 800] if d else ""
        if re.search(r"fetch\(|axios|XMLHttpRequest|\$\.(ajax|get|post|getJSON)", body):
            hint(rel, "green", _line(text, m.start()), "polling", f"requête réseau toutes les {delay} ms")


def git_history_secrets(root, add):
    """Secrets removed from the code but still in git history (checklist SEC-03)."""
    if not os.path.isdir(os.path.join(root, ".git")):
        return
    try:
        log = subprocess.run(["git", "-C", root, "log", "-p", "--all", "-n", "400", "--no-color", "--format=@@COMMIT %h"],
                             capture_output=True, text=True, timeout=60, errors="replace").stdout
    except (OSError, subprocess.SubprocessError):
        return
    commit, fname, seen = "?", "?", set()
    for line in log.splitlines():
        if line.startswith("@@COMMIT "):
            commit = line.split()[1]
        elif line.startswith("--- a/"):
            fname = line[6:]
        elif line.startswith("-") and not line.startswith("---"):
            for name, rx in scan._SECRET_RES:
                m = rx.search(line)
                if m and not scan._PLACEHOLDER.match(m.group(1) if m.groups() else m.group(0)) and (fname, line) not in seen:
                    seen.add((fname, line))
                    add("SEC-03", "security", "critique", fname, None, scan.redact(line[1:]),
                        f"{name} supprimé du code mais toujours présent dans l'historique git (commit {commit}).",
                        "Révoquer la valeur puis réécrire l'historique (git filter-repo).")
                    break


def npm_audit(root, rel, findings):
    """Real advisories (npm audit) for the production deps of one package.json. The repo's lockfile is used if present,
    else one is resolved with --package-lock-only (metadata only: nothing is downloaded or executed)."""
    if not shutil.which("npm"):
        return
    src = os.path.join(root, os.path.dirname(rel))
    with tempfile.TemporaryDirectory() as tmp:
        for f in ("package.json", "package-lock.json", "npm-shrinkwrap.json"):
            if os.path.isfile(os.path.join(src, f)):
                shutil.copy(os.path.join(src, f), tmp)
        own_lock = os.path.exists(os.path.join(tmp, "package-lock.json"))
        try:
            if not own_lock:
                subprocess.run(["npm", "install", "--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund"],
                               cwd=tmp, capture_output=True, timeout=180, check=True)
            out = subprocess.run(["npm", "audit", "--json", "--omit=dev"], cwd=tmp, capture_output=True, text=True, timeout=180).stdout
            vulns = json.loads(out).get("vulnerabilities", {})
        except (OSError, ValueError, subprocess.SubprocessError) as e:
            print(f"  ! npm audit {rel}: {e}", file=__import__("sys").stderr)
            return
    rank = {"low": 0, "moderate": 1, "high": 2, "critical": 3}
    text = open(os.path.join(root, rel), encoding="utf-8", errors="replace").read().splitlines()

    def advisories(name, seen):
        if name in seen or name not in vulns:
            return []
        seen.add(name)
        out = []
        for v in vulns[name]["via"]:
            out += advisories(v, seen) if isinstance(v, str) else [(v["severity"], v["title"], v["url"].rsplit("/", 1)[-1], name)]
        return out
    hits = []
    for name, v in vulns.items():
        advs = [a for a in advisories(name, set()) if rank.get(a[0], 0) >= 1] if v.get("isDirect") else []
        if advs:
            advs.sort(key=lambda a: -rank[a[0]])
            ln = next((i for i, l in enumerate(text, 1) if f'"{name}"' in l), None)
            hits.append((name, advs, v.get("fixAvailable"), ln))
    if not hits:
        return
    # one finding per manifest (one root cause: outdated pinned deps), one verified location per dependency
    hits.sort(key=lambda h: -rank[h[1][0][0]])
    top = max(rank[h[1][0][0]] for h in hits)
    desc = "; ".join(f"`{n}` ({len(a)} avis, dont {a[0][1]}, {a[0][2]}, {a[0][0]})" for n, a, _, _ in hits)
    fixes = ", ".join(f"{f['name']}@{f['version']}" for _, _, f, _ in hits if isinstance(f, dict))
    f = scan._f("SEC-16", "security", "majeure" if top >= 2 else "mineure", rel, hits[0][3],
                text[hits[0][3] - 1] if hits[0][3] else "",
                f"{len(hits)} dépendances avec des avis de sécurité connus (npm audit, "
                f"{'lockfile du dépôt' if own_lock else 'versions résolues depuis package.json'}) : {desc}. "
                "Vérifier pour chacune que le composant vulnérable est utilisé.",
                f"Mettre à jour : {fixes}." if fixes else "Mettre à jour les dépendances (npm audit fix).")
    f["locations"] = [{"file": rel, "line": ln, "snippet": text[ln - 1].strip() if ln else ""} for _, _, _, ln in hits]
    findings.append(f)


# --- Profil du dépôt : stack, conventions déclarées et référentiels applicables -------------------------------------
# Only the sources the hackathon subject gives (docs/hackathon.md) and pages of those same sites.
REFS = {
    "a11y": [("RGAA 4.1", "https://accessibilite.numerique.gouv.fr/"), ("WCAG 2.2 (A/AA)", "https://www.w3.org/TR/WCAG22/"),
             ("MDN Accessibilité", "https://developer.mozilla.org/fr/docs/Web/Accessibility")],
    "security": [("OWASP Top 10:2025", "https://top10.owasp.org/2025/"), ("gitleaks (secrets)", "https://github.com/gitleaks/gitleaks"),
                 ("Semgrep (règles du langage)", "https://semgrep.dev/docs/")],
    "green": [("RGESN", "https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/"),
              ("115 bonnes pratiques CNUMR", "https://github.com/cnumr/best-practices")],
}
CS = "https://cheatsheetseries.owasp.org/cheatsheets/{}_Cheat_Sheet.html"
FRAMEWORKS = {"express": "Express", "koa": "Koa", "fastify": "Fastify", "@nestjs/core": "NestJS", "next": "Next.js", "nuxt": "Nuxt",
              "react": "React", "vue": "Vue", "svelte": "Svelte", "@angular/core": "Angular", "vite": "Vite", "webpack": "webpack",
              "flask": "Flask", "django": "Django", "fastapi": "FastAPI", "laravel/framework": "Laravel", "symfony/framework-bundle": "Symfony"}
TEMPLATES = {"ejs": "EJS", "pug": "Pug", "hbs": "Handlebars", "express-handlebars": "Handlebars", "nunjucks": "Nunjucks",
             "jinja2": "Jinja2", "twig/twig": "Twig"}
DATA = {"sqlite3": "SQLite", "better-sqlite3": "SQLite", "mysql": "MySQL", "mysql2": "MySQL", "pg": "PostgreSQL",
        "mongoose": "MongoDB", "mongodb": "MongoDB", "sequelize": "Sequelize", "@prisma/client": "Prisma", "sqlalchemy": "SQLAlchemy"}
SEC_LIBS = {"helmet", "csurf", "csrf-csrf", "express-rate-limit", "cors", "express-session", "cookie-session", "jsonwebtoken",
            "bcrypt", "bcryptjs", "argon2", "express-validator", "joi", "zod", "dompurify", "sanitize-html"}
LINTS = {"eslint-plugin-jsx-a11y": "lint a11y JSX", "eslint-plugin-vuejs-accessibility": "lint a11y Vue",
         "eslint-plugin-security": "lint sécurité", "eslint-plugin-no-unsanitized": "lint XSS"}
CONVENTIONS = [r"\.editorconfig$", r"\.eslintrc", r"eslint\.config\.", r"\.prettierrc", r"prettier\.config\.", r"\.stylelintrc",
               r"tsconfig\.json$", r"\.browserslistrc$", r"\.nvmrc$", r"Dockerfile$", r"docker-compose\.ya?ml$", r"\.github/workflows/",
               r"nginx\.conf$", r"\.htaccess$", r"vercel\.json$", r"netlify\.toml$", r"\.gitignore$", r"\.env\.example$",
               r"SECURITY\.md$", r"CONTRIBUTING\.md$"]


def profile(root, files):
    """Deterministic profile of the repo: what it is built with and which conventions it declares, then the subject's
    referentials that apply. Fed to every prompt (short, per axis) and printed at the top of the report."""
    rels = [r for r, _ in files]
    ext = {os.path.splitext(r)[1].lower() for r in rels}
    deps, engines = {}, None
    for r in rels:
        n = os.path.basename(r)
        if n == "package.json" and "node_modules" not in r:
            try:
                pkg = json.load(open(os.path.join(root, r), encoding="utf-8"))
                deps.update(pkg.get("dependencies", {}))
                deps.update(pkg.get("devDependencies", {}))
                engines = engines or (pkg.get("engines") or {}).get("node")
            except (OSError, ValueError):
                pass
        elif n in {"requirements.txt", "composer.json"}:
            text = open(os.path.join(root, r), encoding="utf-8", errors="replace").read().lower()
            deps.update({k: "?" for k in list(FRAMEWORKS) + list(TEMPLATES) + list(DATA) if k in text})
    langs = sorted({l for e, l in [(".ejs", "HTML (EJS)"), (".hbs", "HTML (Handlebars)"), (".js", "JavaScript"), (".ts", "TypeScript"), (".jsx", "React JSX"), (".tsx", "React TSX"),
                                   (".py", "Python"), (".php", "PHP"), (".rb", "Ruby"), (".go", "Go"), (".java", "Java"),
                                   (".html", "HTML"), (".css", "CSS"), (".scss", "SCSS"), (".vue", "Vue")] if e in ext})
    pick = lambda table: sorted({v for k, v in table.items() if k in deps})
    lang_attr = set()
    for r in rels:
        if os.path.splitext(r)[1].lower() in MARKUP:
            m = re.search(r"<html[^>]*\blang=['\"]([\w-]+)", open(os.path.join(root, r), encoding="utf-8", errors="replace").read(), re.I)
            if m:
                lang_attr.add(m.group(1))
    readme = next((open(os.path.join(root, r), encoding="utf-8", errors="replace").read().lower()
                   for r in rels if os.path.basename(r).lower().startswith("readme")), "")
    p = {"langages": langs, "frameworks": pick(FRAMEWORKS), "gabarits": pick(TEMPLATES), "données": pick(DATA),
         "sécurité déjà en place": sorted(k for k in deps if k in SEC_LIBS),
         "outillage déclaré": sorted({v for k, v in LINTS.items() if k in deps} | {k for k in deps if k in {"jest", "mocha", "vitest", "pytest"}}),
         "conventions (fichiers)": sorted({r for r in rels for c in CONVENTIONS if re.search(c, r)}),
         "node": engines, "langue du site": sorted(lang_attr) or ["non déclarée"],
         "contexte README": [w for w, k in [("pédagogique / démo", r"p[ée]dagogique|d[ée]mo\b"), ("ne pas déployer", r"ne pas d[ée]ployer"),
                                            ("production", r"\bproduction\b")] if re.search(k, readme)]}
    p["référentiels"] = referentials(p, ext, rels, deps)
    return p


def referentials(p, ext, rels, deps):
    """Subject sources that apply to this repo, per axis: the general ones plus the OWASP cheat sheets its stack needs."""
    has = lambda *ks: any(k in deps for k in ks)
    sheets = [("Nodejs_Security", "package.json" in {os.path.basename(r) for r in rels}),
              ("NPM_Security", "package.json" in {os.path.basename(r) for r in rels}),
              ("Input_Validation", has("express", "koa", "fastify", "@nestjs/core", "flask", "django", "fastapi", "laravel/framework", "symfony/framework-bundle")),
              ("Session_Management", has("express-session", "cookie-session")),
              ("Cross-Site_Request_Forgery_Prevention", has("express-session", "cookie-session")),
              ("Password_Storage", has("bcrypt", "bcryptjs", "argon2") or any(re.search(r"auth|compte|login", r) for r in rels)),
              ("SQL_Injection_Prevention", bool(p["données"])),
              ("Cross_Site_Scripting_Prevention", bool(ext & MARKUP)),
              ("Content_Security_Policy", bool(ext & MARKUP)),
              ("REST_Security", has("express", "koa", "fastify", "@nestjs/core", "fastapi", "jsonwebtoken")),
              ("Docker_Security", any(os.path.basename(r) == "Dockerfile" for r in rels)),
              ("Secrets_Management", True),  # secrets are scanned in every repo (gitleaks-style)
              ("Django_Security", has("django")), ("Laravel", has("laravel/framework"))]
    out = {a: list(v) for a, v in REFS.items()}
    out["security"] += [(f"OWASP Cheat Sheet {n.replace('_', ' ')}", CS.format(n)) for n, ok in sheets if ok]
    if ext & MARKUP:
        out["green"].append(("EcoIndex (pages web)", "https://www.ecoindex.fr/"))
    else:
        out["a11y"] = []  # no page, no accessibility referential to apply
    return out


def profile_text(p, axis):
    """A few lines for one axis' prompts: small models get only what they need."""
    keys = ["langages", "frameworks", "gabarits", "données", "sécurité déjà en place", "outillage déclaré", "langue du site", "contexte README"]
    lines = [f"- {k} : {', '.join(p[k])}" for k in keys if p.get(k)]
    refs = p["référentiels"].get(axis) or []
    return "\n".join(lines) + ("\nRéférentiels de l'axe (sources du sujet, les seuls à citer) : " + "; ".join(n for n, _ in refs) if refs else "")


def prescan(root, files):
    """Returns (findings, hints) with hints = {(rel, axis): ["l.N [rule] evidence", ...]}."""
    findings, hints = [], {}

    def add(rule, axis, sev, rel, line, snippet, desc, fix):
        findings.append(scan._f(rule, axis, sev, rel, line, snippet, desc, fix))

    def hint(rel, axis, line, rule, ev):
        items = hints.setdefault((rel, axis), [])
        if len(items) < 25:
            items.append(f"l.{line} [{rule}] {scan.redact(ev)}")

    names = {os.path.basename(r) for r, _ in files}
    for rel, size in files:
        name, ext = os.path.basename(rel), os.path.splitext(rel)[1].lower()
        if ext in {".mp4", ".mov", ".webm", ".avi"} and size > 2_000_000:
            add("GREEN-04", "green", "majeure", rel, None, "", f"Vidéo de {size / 1e6:.1f} Mo versionnée.",
                "Compresser, servir en streaming ou héberger hors dépôt ; `preload=\"none\"`, pas d'autoplay.")
        if not (scan.is_text_source(rel, size) or name in {"requirements.txt", "Dockerfile"}):
            continue
        text = open(os.path.join(root, rel), encoding="utf-8", errors="replace").read()
        if ext in CODE | MARKUP | {".css", ".scss"}:
            for axis, rule, rx, exts in _CODE_RULES:
                if ext in (exts or CODE | MARKUP):
                    for m in list(rx.finditer(text))[:10]:
                        hint(rel, axis, _line(text, m.start()), rule, _snip(text, m.start()))
        if ext in MARKUP:
            _markup_hints(rel, ext, text, hint)
        if ext in STYLE:
            _contrasts(rel, text, add, hint)
        if ext in CODE | {".html", ".htm"}:
            _polling(rel, text, hint)
        if name == "package.json":
            npm_audit(root, rel, findings)
            try:
                pkg = json.loads(text)
            except ValueError:
                pkg = {}
            for dep, ver in {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}.items():
                ln = next((i for i, l in enumerate(text.splitlines(), 1) if f'"{dep}"' in l), None)
                if dep in HEAVY_DEPS:
                    hint(rel, "green", ln, "heavy-dependency", f"{dep}@{ver} -> {HEAVY_DEPS[dep]} (vérifier l'usage réel)")
                if dep in DEPRECATED_DEPS:
                    add("SEC-16", "security", "majeure", rel, ln, f'"{dep}": "{ver}"', f"Dépendance `{dep}` abandonnée / dépréciée.",
                        "La retirer ou la remplacer par l'alternative maintenue (module natif, fetch, sass…).")
                if str(ver) in {"*", "latest", ""} or str(ver).startswith(">"):
                    add("SEC-17", "security", "mineure", rel, ln, f'"{dep}": "{ver}"', f"Version non figée pour `{dep}` ({ver}).",
                        "Figer une plage précise et committer le lockfile.")
            if (pkg.get("dependencies") or pkg.get("devDependencies")) and os.path.dirname(rel) == "" \
                    and not names & {"package-lock.json", "yarn.lock", "pnpm-lock.yaml", "npm-shrinkwrap.json", "bun.lockb"}:
                add("SEC-17", "security", "mineure", rel, None, "", "Aucun lockfile (package-lock.json, yarn.lock…) : "
                    "les dépendances transitives ne sont pas figées, builds non reproductibles.", "Générer et committer le lockfile, installer avec `npm ci`.")
        if name == "Dockerfile":
            if not re.search(r"^USER\s+(?!root\b)", text, re.M):
                add("SEC-19", "security", "mineure", rel, None, "", "Le conteneur tourne en root (aucune instruction `USER`).",
                    "Ajouter un utilisateur non privilégié (`USER node`) avant le `CMD`.")
            for m in re.finditer(r"^FROM\s+\S+:latest\b|^FROM\s+[^:\s@]+\s*$", text, re.M):
                hint(rel, "security", _line(text, m.start()), "docker-image-not-pinned", m.group(0))
    git_history_secrets(root, add)
    return findings, hints


if __name__ == "__main__":  # self-check on the trap fixture
    import sys
    root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "test-fixtures/shop-piege")
    print(json.dumps(profile(root, list(scan.inventory(root))), ensure_ascii=False, indent=1))
    fs, hs = prescan(root, list(scan.inventory(root)))
    for f in fs:
        print("F", f["rule_id"], f["file"], f["line"], f["description"][:100])
    for k, v in hs.items():
        print("H", k, *v, sep="\n   ")
