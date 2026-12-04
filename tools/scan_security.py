"""Scanner Sécurité (repères OWASP Top 10 2021 / Cheat Sheets).

Secrets, injections, configurations permissives, dépendances.
Les constats sont des candidats : l'agent « auditeur-securite » vérifie le contexte
(la variable vient-elle vraiment de l'utilisateur ? la clé est-elle réelle ?).
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

from common import (MARKUP_EXT, SCRIPT_EXT, dump, finding, is_text, iter_matches,
                    read, repo_arg, walk)

AXE = "securite"
USER_INPUT = r"(req\.(?:query|params|body|headers|cookies)|request\.|location\.(?:search|hash)|params\.|userInput|input)"

SECRET_RULES = [
    ("cle-aws", re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "critique"),
    ("cle-privee", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"), "critique"),
    ("token-github", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{30,}\b"), "critique"),
    ("cle-stripe", re.compile(r"\b[sr]k_live_[0-9A-Za-z]{16,}\b"), "critique"),
    ("cle-google", re.compile(r"\bAIza[0-9A-Za-z_\-]{35}\b"), "critique"),
    ("token-slack", re.compile(r"\bxox[baprs]-[0-9A-Za-z-]{10,}\b"), "critique"),
    ("url-avec-identifiants", re.compile(r"\b[a-z][a-z0-9+.-]*://[^/\s:@'\"]+:[^/\s@'\"]{3,}@[^\s'\"]+", re.I), "critique"),
    ("secret-en-dur", re.compile(
        r"""(?ix)\b([a-z0-9_]*(?:secret|passw(?:or)?d|pwd|api[_-]?key|apikey|token|auth[_-]?key|private[_-]?key|access[_-]?key)[a-z0-9_]*)
            ["']?\s*[:=]\s*["']([^"'\s]{6,})["']"""), "critique"),
]
PLACEHOLDER = re.compile(r"(?i)(changeme|example|xxx+|your[_-]|<.*>|\$\{|process\.env|dummy|placeholder|test123?$|\*\*\*)")

CODE_RULES = [
    ("injection-sql", re.compile(
        r"""(?is)\b(?:query|exec|execute|run|all|get|prepare|raw)\s*\(\s*(?:`[^`]*\$\{[^`]*`|["'][^"']*\b(?:select|insert|update|delete)\b[^"']*["']\s*\+)"""),
     "critique", "A03 Injection : requête SQL construite par concaténation/interpolation ; utiliser des requêtes paramétrées."),
    ("injection-commande", re.compile(r"\b(?:exec|execSync|spawn)\s*\(\s*(?:`[^`]*\$\{|[^,)]*\+)"),
     "critique", "A03 Injection : commande système construite avec une variable (child_process)."),
    ("eval", re.compile(r"\b(?:eval|new\s+Function)\s*\("),
     "majeure", "A03 Injection : exécution de code dynamique (eval / new Function)."),
    ("xss-dom", re.compile(r"(?:\.innerHTML\s*=|\.outerHTML\s*=|document\.write\s*\(|\.insertAdjacentHTML\s*\(|\$\([^)]*\)\.(?:html|append|prepend)\s*\((?!\s*\)))"),
     "majeure", "A03 XSS : insertion de HTML non échappé dans le DOM."),
    ("xss-template", re.compile(r"<%-\s*(?!include\b)[^%]*%>"),
     "majeure", "A03 XSS : sortie EJS non échappée (<%- %>) ; utiliser <%= %>."),
    ("xss-reflechie", re.compile(r"res\.send\s*\([^)]*" + USER_INPUT),
     "majeure", "A03 XSS : entrée utilisateur renvoyée telle quelle dans la réponse."),
    ("redirection-ouverte", re.compile(r"res\.redirect\s*\([^)]*" + USER_INPUT),
     "majeure", "A01 : redirection vers une URL fournie par l'utilisateur."),
    ("traversee-chemin", re.compile(r"(?:sendFile|readFile(?:Sync)?|createReadStream)\s*\([^)]*" + USER_INPUT),
     "critique", "A01 : chemin de fichier construit depuis l'entrée utilisateur (path traversal)."),
    ("cors-ouvert", re.compile(r"""(?:cors\(\s*\)|origin\s*:\s*["']\*["']|origin\s*:\s*true|Access-Control-Allow-Origin["']?\s*,\s*["']\*)"""),
     "majeure", "A05 : CORS ouvert à toutes les origines."),
    ("cookie-non-securise", re.compile(r"(?:httpOnly\s*:\s*false|secure\s*:\s*false)"),
     "majeure", "A05/A07 : cookie de session sans HttpOnly/Secure."),
    ("hash-faible", re.compile(r"""createHash\(\s*["'](?:md5|sha1)["']"""),
     "majeure", "A02 : algorithme de hachage faible (MD5/SHA-1), inadapté aux mots de passe."),
    ("aleatoire-faible", re.compile(r"Math\.random\(\)[^;\n]*(?:token|id|session|code|password|secret)|(?:token|session|code|password|secret)[^;\n]*Math\.random\(\)", re.I),
     "majeure", "A02 : Math.random() n'est pas cryptographiquement sûr ; utiliser crypto.randomBytes/randomUUID."),
    ("tls-desactive", re.compile(r"rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['\"]?0"),
     "critique", "A02 : vérification des certificats TLS désactivée."),
    ("erreur-exposee", re.compile(r"res\.(?:send|json|status\([^)]*\)\.(?:send|json))\s*\(\s*(?:err|error)(?:\.stack|\.message)?\s*\)"),
     "mineure", "A05 : détail d'erreur interne renvoyé au client."),
    ("jwt-sans-verif", re.compile(r"jwt\.decode\s*\(|algorithms\s*:\s*\[\s*['\"]none['\"]"),
     "critique", "A07 : jeton JWT décodé sans vérification de signature / algorithme none."),
]

KNOWN_VULN = {  # paquet: (version minimale saine, note)
    "lodash": ("4.17.21", "prototype pollution / command injection (CVE-2020-8203, CVE-2021-23337)"),
    "jquery": ("3.5.0", "XSS dans htmlPrefilter (CVE-2020-11022/11023)"),
    "express": ("4.19.2", "open redirect (CVE-2024-29041)"),
    "ejs": ("3.1.10", "injection de template / RCE (CVE-2022-29078, CVE-2024-33883)"),
    "jsonwebtoken": ("9.0.0", "contournement de vérification (CVE-2022-23529…23541)"),
    "minimist": ("1.2.6", "prototype pollution (CVE-2021-44906)"),
    "axios": ("1.6.0", "CSRF / SSRF (CVE-2023-45857)"),
    "moment": ("2.29.4", "ReDoS / path traversal (CVE-2022-31129, CVE-2022-24785) — et abandonné"),
    "handlebars": ("4.7.7", "RCE via prototype pollution (CVE-2021-23369)"),
    "node-serialize": ("999", "désérialisation → RCE (CVE-2017-5941), paquet abandonné"),
    "request": ("999", "paquet déprécié depuis 2020, SSRF (CVE-2023-28155)"),
    "sqlite3": ("5.1.5", "exécution de code via binding (CVE-2022-43441)"),
    "body-parser": ("1.20.3", "DoS (CVE-2024-45590)"),
    "multer": ("1.4.4-lts.1", "DoS (CVE-2022-24434)"),
    "marked": ("4.0.10", "ReDoS (CVE-2022-21680/21681)"),
    "bootstrap": ("4.3.1", "XSS data-template (CVE-2019-8331)"),
    "underscore": ("1.13.6", "exécution de code arbitraire (CVE-2021-23358)"),
    "cookie": ("0.7.0", "injection d'attributs (CVE-2024-47764)"),
    "ws": ("8.17.1", "DoS (CVE-2024-37890)"),
    "vite": ("5.4.12", "contournement server.fs.deny (CVE-2025-30208 et suivantes)"),
}


def _ver(v: str):
    nums = re.findall(r"\d+", v.split("-")[0])
    return tuple(int(n) for n in nums[:3]) + (0,) * (3 - len(nums[:3]))


def scan_deps(repo: Path, rel: Path):
    out = []
    try:
        pkg = json.loads(read(repo, rel))
    except json.JSONDecodeError:
        return out
    text = read(repo, rel)
    for section in ("dependencies", "devDependencies"):
        for name, spec in (pkg.get(section) or {}).items():
            idx = text.find(f'"{name}"')
            line = text.count("\n", 0, idx) + 1 if idx >= 0 else None
            if name in KNOWN_VULN and re.search(r"\d", str(spec)):
                safe, note = KNOWN_VULN[name]
                if safe == "999" or _ver(str(spec)) < _ver(safe):
                    out.append(finding(AXE, "dependance-vulnerable", rel, line, f'"{name}": "{spec}"',
                                       "majeure" if section == "dependencies" else "mineure",
                                       f"A06 Composants vulnérables : {name} {spec} — {note}. Version saine ≥ {safe}." if safe != "999"
                                       else f"A06 Composants vulnérables/abandonnés : {name} — {note}."))
            if str(spec).strip() in {"*", "latest", ""}:
                out.append(finding(AXE, "version-non-figee", rel, line, f'"{name}": "{spec}"', "mineure",
                                   "A06/A08 : version non figée, build non reproductible."))
    return out


def npm_audit(repo: Path):
    """Si un package-lock existe, interroge le registre npm (réseau requis, sinon ignoré)."""
    out = []
    for lock in repo.rglob("package-lock.json"):
        if "node_modules" in lock.parts:
            continue
        try:
            proc = subprocess.run(["npm", "audit", "--json", "--package-lock-only"], cwd=lock.parent,
                                  capture_output=True, text=True, timeout=90)
            data = json.loads(proc.stdout or "{}")
        except (OSError, subprocess.TimeoutExpired, json.JSONDecodeError):
            continue
        rel = lock.relative_to(repo)
        sev_map = {"critical": "critique", "high": "majeure", "moderate": "majeure", "low": "mineure", "info": "mineure"}
        for name, v in (data.get("vulnerabilities") or {}).items():
            titles = [x.get("title") for x in v.get("via", []) if isinstance(x, dict) and x.get("title")]
            out.append(finding(AXE, "npm-audit", rel, None, f"{name} {v.get('range', '')}",
                               sev_map.get(v.get("severity"), "majeure"),
                               "npm audit : " + ("; ".join(titles[:2]) or "vulnérabilité transitive")
                               + (" — correctif disponible" if v.get("fixAvailable") else "")))
    return out


def scan_docker(rel: Path, text: str):
    out = []
    if not re.search(r"^\s*USER\s+(?!root\b)", text, re.M):
        out.append(finding(AXE, "docker-root", rel, None, "aucune instruction USER", "majeure",
                           "A05 : le conteneur tourne en root."))
    for m, line, snip in iter_matches(re.compile(r"^\s*FROM\s+\S+?(?::latest)?\s*$", re.M), text):
        if ":" not in snip.split()[1] or snip.endswith(":latest"):
            out.append(finding(AXE, "image-non-figee", rel, line, snip, "mineure",
                               "A08 : image de base non figée (:latest)."))
    for m, line, snip in iter_matches(re.compile(r"^\s*(?:ENV|ARG)\s+\w*(?:SECRET|PASSWORD|TOKEN|KEY)\w*[\s=]+\S+", re.M | re.I), text):
        out.append(finding(AXE, "secret-dans-image", rel, line, snip, "critique",
                           "A05 : secret écrit dans l'image Docker (visible avec docker history)."))
    return out


def scan_nginx(rel: Path, text: str):
    out = []
    checks = [
        (r"autoindex\s+on", "listing-repertoires", "majeure", "A05 : listing des répertoires activé."),
        (r"server_tokens\s+on", "version-exposee", "mineure", "A05 : version de nginx exposée."),
    ]
    for pat, regle, sev, detail in checks:
        for m, line, snip in iter_matches(re.compile(pat), text):
            out.append(finding(AXE, regle, rel, line, snip, sev, detail))
    for header in ("Content-Security-Policy", "X-Content-Type-Options", "Strict-Transport-Security"):
        if header.lower() not in text.lower():
            out.append(finding(AXE, "entete-securite-absent", rel, None, f"pas de add_header {header}", "mineure",
                               f"A05 : en-tête de sécurité {header} absent."))
    if re.search(r"listen\s+80\b", text) and "443" not in text:
        out.append(finding(AXE, "http-seul", rel, None, "listen 80 sans 443", "majeure",
                           "A02 : site servi uniquement en HTTP, sans TLS."))
    return out


def main() -> None:
    repo = repo_arg()
    results = []
    uses_express = False
    has_helmet = False
    for rel in walk(repo):
        if not is_text(rel):
            continue
        text = read(repo, rel)
        name, ext = rel.name, rel.suffix.lower()

        if name.startswith(".env") and name not in {".env.example", ".env.sample"}:
            results.append(finding(AXE, "env-commite", rel, None, name, "critique",
                                   "A05/A07 : fichier d'environnement commité dans le dépôt."))
        for regle, pat, sev in SECRET_RULES:
            for m, line, snip in iter_matches(pat, text):
                val = m.group(m.lastindex) if m.lastindex else m.group(0)
                if PLACEHOLDER.search(val) or PLACEHOLDER.search(snip.split("=")[-1] if regle == "secret-en-dur" else ""):
                    continue
                if regle == "secret-en-dur" and ext in {".md", ".txt"}:
                    continue
                results.append(finding(AXE, regle, rel, line, snip, sev,
                                       "A07 / gitleaks : secret commité ; le révoquer, le sortir du code (variable d'environnement, coffre) et purger l'historique."))
        if ext in MARKUP_EXT:
            # Bibliothèques chargées par CDN avec une version figée dans l'URL
            for m, line, snip in iter_matches(re.compile(r"(jquery|bootstrap|lodash|moment|handlebars|underscore|marked)(?:\.min)?[-.@/](\d+\.\d+\.\d+)", re.I), text):
                lib, ver = m.group(1).lower(), m.group(2)
                if lib in KNOWN_VULN and _ver(ver) < _ver(KNOWN_VULN[lib][0]):
                    results.append(finding(AXE, "dependance-vulnerable", rel, line, snip, "majeure",
                                           f"A06 Composants vulnérables : {lib} {ver} chargé par CDN — {KNOWN_VULN[lib][1]}. Version saine ≥ {KNOWN_VULN[lib][0]} ; ajouter aussi un attribut integrity (SRI)."))
        if ext in SCRIPT_EXT | MARKUP_EXT:
            for regle, pat, sev, detail in CODE_RULES:
                for m, line, snip in iter_matches(pat, text):
                    results.append(finding(AXE, regle, rel, line, snip, sev, detail))
            if re.search(r"""require\(\s*["']express["']\)|from\s+["']express["']""", text):
                uses_express = True
            if "helmet" in text:
                has_helmet = True
        if name == "package.json":
            results.extend(scan_deps(repo, rel))
            if '"helmet"' in text:
                has_helmet = True
        elif name == "Dockerfile" or name.startswith("Dockerfile"):
            results.extend(scan_docker(rel, text))
        elif "nginx" in name or ext == ".conf":
            results.extend(scan_nginx(rel, text))
        elif name in {"docker-compose.yml", "docker-compose.yaml", "compose.yml"}:
            for m, line, snip in iter_matches(re.compile(r"privileged:\s*true|network_mode:\s*host|0\.0\.0\.0:\d+:\d+"), text):
                results.append(finding(AXE, "compose-permissif", rel, line, snip, "majeure",
                                       "A05 : configuration Docker Compose trop permissive."))
        if rel.parts and rel.parts[0] == ".github" and ext in {".yml", ".yaml"}:
            for m, line, snip in iter_matches(re.compile(r"pull_request_target|permissions:\s*write-all|\$\{\{\s*github\.event\.[^}]*(?:title|body|head_ref)"), text):
                results.append(finding(AXE, "ci-permissive", rel, line, snip, "majeure",
                                       "A08 : workflow CI trop permissif ou injectable."))
    if uses_express and not has_helmet:
        results.append(finding(AXE, "entetes-http-absents", "(serveur Express)", None, "helmet absent", "mineure",
                               "A05 : aucun middleware d'en-têtes de sécurité (helmet ou équivalent)."))
    results.extend(npm_audit(repo))
    dump(results)


if __name__ == "__main__":
    main()
