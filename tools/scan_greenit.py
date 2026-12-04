"""Scanner Green IT (repères RGESN et 115 bonnes pratiques du CNUMR).

Poids des assets, dépendances obèses, ressources tierces, requêtes répétées, cache/compression.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from common import (IMAGE_EXT, MARKUP_EXT, SCRIPT_EXT, STYLE_EXT, dump, finding,
                    in_generated, is_text, iter_matches, read, repo_arg, walk)

AXE = "greenit"
KB = 1024

HEAVY_DEPS = {
    "moment": "≈ 290 Ko avec les locales ; Intl.DateTimeFormat ou date-fns/dayjs suffisent (BP CNUMR « préférer les librairies légères »).",
    "lodash": "≈ 70 Ko si importé en entier ; méthodes natives (map, filter, structuredClone) ou imports ciblés.",
    "jquery": "≈ 87 Ko minifié ; querySelector/fetch/classList couvrent l'usage courant.",
    "bootstrap": "framework CSS+JS complet souvent utilisé pour quelques composants.",
    "font-awesome": "police d'icônes complète chargée pour quelques pictos ; préférer des SVG inline.",
    "@fortawesome/fontawesome-free": "police d'icônes complète chargée pour quelques pictos ; préférer des SVG inline.",
    "axios": "fetch natif disponible dans les navigateurs et Node ≥ 18.",
    "request": "paquet déprécié ; fetch natif.",
    "underscore": "doublon des méthodes natives modernes.",
    "core-js": "polyfills complets ; cibler les navigateurs réellement supportés.",
    "chart.js": "librairie graphique lourde ; vérifier qu'elle sert vraiment.",
    "three": "moteur 3D très lourd.",
}
TRACKERS = re.compile(r"google-analytics\.com|googletagmanager\.com|gtag\(|connect\.facebook\.net|fbq\(|hotjar|static\.hotjar|segment\.(?:io|com)|mixpanel|doubleclick", re.I)
THIRD_PARTY = re.compile(r"""<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'](https?:)?//(?!localhost)([^/"']+)""", re.I)
FONT_CDN = re.compile(r"fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit|fonts\.bunny", re.I)
IMG_TAG = re.compile(r"<img\b[^>]*>", re.I | re.S)
LOOP = re.compile(r"\b(?:for\s*\(|while\s*\(|\.forEach\s*\(|\.map\s*\(|for\s+\w+\s+(?:of|in)\b)")
IO_CALL = re.compile(r"(?:\b(?:fetch|axios\.\w+|db\.(?:get|all|run|query|prepare|exec)|\w+\.query|\w+\.findOne|\w+\.findById|readFileSync)|\$\.(?:ajax|get|getJSON|post))\s*\(")
POLLING = re.compile(r"setInterval\s*\(", re.S)


def human(n: int) -> str:
    return f"{n / KB / KB:.1f} Mo" if n >= KB * KB else f"{n / KB:.0f} Ko"


def io_in_loops(rel: Path, text: str):
    """Repère un appel réseau/BD placé dans le corps d'une boucle (N+1, requêtes répétées)."""
    out, seen = [], set()
    lines = text.splitlines()
    for i, l in enumerate(lines):
        if not LOOP.search(l):
            continue
        depth, body = 0, []
        for j in range(i, min(i + 25, len(lines))):
            body.append((j + 1, lines[j]))
            depth += lines[j].count("{") - lines[j].count("}")
            if j > i and depth <= 0:
                break
        for ln, bl in body[1:]:
            if IO_CALL.search(bl) and ln not in seen:
                seen.add(ln)
                out.append(finding(AXE, "requete-dans-boucle", rel, ln, bl.strip()[:140], "majeure",
                                   "Requête réseau/BD exécutée à chaque tour de boucle (N+1) : regrouper en une requête (IN, JOIN, endpoint groupé)."))
    return out


def main() -> None:
    repo = repo_arg()
    results = []
    images, big_js = [], []
    dep_usage_text = ""

    # 1. Code généré / dépendances commités
    for d in ("dist", "build", "out", "node_modules"):
        p = repo / d
        if p.is_dir():
            size = sum(f.stat().st_size for f in p.rglob("*") if f.is_file())
            nb = sum(1 for f in p.rglob("*") if f.is_file())
            maps = [f for f in p.rglob("*.map")]
            results.append(finding(AXE, "build-commite" if d != "node_modules" else "node-modules-commite", d + "/", None,
                                   f"{nb} fichiers, {human(size)}" + (f", dont {len(maps)} source maps" if maps else ""),
                                   "critique" if d == "node_modules" else "majeure",
                                   "Artefacts générés versionnés : alourdissent chaque clone/CI ; les ajouter au .gitignore et les produire en CI."))

    for rel in walk(repo, include_generated=False):
        full = repo / rel
        ext, name = rel.suffix.lower(), rel.name
        size = full.stat().st_size

        # 2. Poids des images et formats
        if ext in IMAGE_EXT:
            images.append((rel, size))
            if size > 200 * KB or (ext == ".svg" and size > 50 * KB):
                results.append(finding(AXE, "image-lourde", rel, None, human(size),
                                       "majeure" if size > 500 * KB else "mineure",
                                       "BP CNUMR « optimiser les images » : redimensionner et compresser (WebP/AVIF), viser < 100-200 Ko."))
            continue
        if ext in {".mp4", ".mov", ".webm", ".gif"} and size > 1024 * KB:
            results.append(finding(AXE, "media-lourd", rel, None, human(size), "majeure",
                                   "Vidéo/GIF lourd : compresser, préférer un poster + lecture à la demande."))
        if ext in {".ttf", ".otf"}:
            results.append(finding(AXE, "police-non-compressee", rel, None, human(size), "mineure",
                                   "Police en TTF/OTF : servir du WOFF2 sous-ensemblé."))
        if not is_text(rel):
            continue
        text = read(repo, rel)
        if ext in SCRIPT_EXT | MARKUP_EXT:
            dep_usage_text += text

        if ext in SCRIPT_EXT and size > 150 * KB and not in_generated(rel):
            big_js.append((rel, size))

        # 3. Pages : ressources tierces, trackers, images non lazy, polices CDN
        if ext in MARKUP_EXT:
            hosts = sorted({m.group(2) for m in THIRD_PARTY.finditer(text)})
            if len(hosts) >= 2 or any("cdn" in h for h in hosts):
                results.append(finding(AXE, "ressources-tierces", rel, None, ", ".join(hosts)[:140], "mineure",
                                       "RGESN 6.x : scripts/feuilles chargés depuis des domaines tiers (requêtes DNS/TLS supplémentaires, pas de contrôle du poids)."))
            for m, line, snip in iter_matches(TRACKERS, text):
                results.append(finding(AXE, "traceur-tiers", rel, line, snip, "majeure",
                                       "RGESN : traceur/analytics tiers chargé sur chaque page."))
                break
            for m, line, snip in iter_matches(FONT_CDN, text):
                results.append(finding(AXE, "police-externe", rel, line, snip, "mineure",
                                       "BP CNUMR « limiter le nombre de polices » : police chargée depuis un CDN ; préférer une police système ou WOFF2 auto-hébergé."))
                break
            imgs = list(IMG_TAG.finditer(text))
            no_lazy = [m for m in imgs if "loading" not in m.group(0).lower()]
            no_dim = [m for m in imgs if not re.search(r"\bwidth\s*=", m.group(0), re.I)]
            if len(no_lazy) >= 3:
                m = no_lazy[0]
                results.append(finding(AXE, "images-sans-lazy", rel, text.count("\n", 0, m.start()) + 1,
                                       f"{len(no_lazy)} <img> sans loading=\"lazy\"", "mineure",
                                       "BP CNUMR : charger en différé les images hors écran (loading=\"lazy\")."))
            if len(no_dim) >= 3:
                results.append(finding(AXE, "images-sans-dimensions", rel, None,
                                       f"{len(no_dim)} <img> sans width/height", "mineure",
                                       "Dimensions absentes : reflows et images servies plus grandes que leur affichage."))
            for m, line, snip in iter_matches(re.compile(r"<(?:video|audio)\b[^>]*autoplay", re.I), text):
                results.append(finding(AXE, "media-autoplay", rel, line, snip, "majeure",
                                       "Média lu automatiquement : données transférées sans demande de l'utilisateur."))

        # 4. Code : polling, requêtes en boucle, SELECT *, imports massifs
        if ext in SCRIPT_EXT | MARKUP_EXT:
            for m, line, snip in iter_matches(POLLING, text):
                window = text[m.start(): m.start() + 400]
                if IO_CALL.search(window):
                    results.append(finding(AXE, "polling-reseau", rel, line, snip, "majeure",
                                           "Interrogation réseau périodique (setInterval + requête) : préférer un rafraîchissement à la demande, SSE/WebSocket ou un intervalle long avec cache."))
            results.extend(io_in_loops(rel, text))
            for m, line, snip in iter_matches(re.compile(r"select\s+\*\s+from", re.I), text):
                results.append(finding(AXE, "select-etoile", rel, line, snip, "mineure",
                                       "SELECT * : ne sélectionner que les colonnes utiles (et paginer avec LIMIT)."))
            for m, line, snip in iter_matches(re.compile(r"""(?:import\s+\w+\s+from\s+["']lodash["']|require\(\s*["']lodash["']\s*\)|import\s+\*\s+as\s+\w+\s+from\s+["'](?:lodash|moment|rxjs)["'])"""), text):
                results.append(finding(AXE, "import-complet", rel, line, snip, "mineure",
                                       "Import de la bibliothèque entière : importer uniquement les fonctions utilisées."))
            for m, line, snip in iter_matches(re.compile(r"\b(?:readFileSync|execSync)\s*\("), text):
                if re.search(r"app\.(?:get|post|use)|router\.|\(req,\s*res", text):
                    results.append(finding(AXE, "io-synchrone", rel, line, snip, "mineure",
                                           "E/S synchrone dans un serveur : bloque la boucle d'événements ; lire une fois au démarrage ou en asynchrone."))

        # 5. Configuration : compression et cache
        if "nginx" in name or ext == ".conf":
            if not re.search(r"^\s*gzip\s+on|brotli\s+on", text, re.M):
                results.append(finding(AXE, "compression-absente", rel, None, "ni gzip ni brotli", "majeure",
                                       "BP CNUMR « compresser les ressources » : activer gzip/brotli."))
            if not re.search(r"expires\s+|Cache-Control", text, re.I):
                results.append(finding(AXE, "cache-absent", rel, None, "aucune directive expires/Cache-Control", "majeure",
                                       "BP CNUMR « mettre en cache » : en-têtes de cache absents pour les ressources statiques."))
        if name == "Dockerfile":
            for m, line, snip in iter_matches(re.compile(r"^\s*FROM\s+(?:node|python)(?::(?:latest|\d+))?\s*$", re.M), text):
                results.append(finding(AXE, "image-docker-lourde", rel, line, snip, "mineure",
                                       "Image de base complète (≈ 1 Go) : utiliser -alpine ou -slim, build multi-étapes."))
            for m, line, snip in iter_matches(re.compile(r"npm\s+install(?!.*--omit=dev)(?!.*--production)"), text):
                results.append(finding(AXE, "deps-dev-en-prod", rel, line, snip, "mineure",
                                       "Dépendances de développement installées dans l'image : npm ci --omit=dev."))
            if not (repo / ".dockerignore").exists():
                results.append(finding(AXE, "dockerignore-absent", ".dockerignore", None, "fichier absent", "mineure",
                                       "Sans .dockerignore, COPY . envoie node_modules/.git dans le contexte de build."))

    # 6. Dépendances obèses (déclarées) avec mesure de l'usage réel
    for pkg_rel in [r for r in walk(repo) if r.name == "package.json"]:
        try:
            pkg = json.loads(read(repo, pkg_rel))
        except json.JSONDecodeError:
            continue
        text = read(repo, pkg_rel)
        deps = pkg.get("dependencies") or {}
        for name, why in HEAVY_DEPS.items():
            if name in deps:
                usage = len(re.findall(rf"""["']{re.escape(name)}["']""", dep_usage_text))
                if name == "jquery":
                    usage = len(re.findall(r"\$\(|jQuery\(", dep_usage_text))
                line = text.count("\n", 0, text.find(f'"{name}"')) + 1
                results.append(finding(AXE, "dependance-obese", pkg_rel, line, f'"{name}": "{deps[name]}" ({usage} usage(s) repéré(s))',
                                       "majeure" if usage <= 5 else "mineure", why))
        if len(deps) > 25:
            results.append(finding(AXE, "trop-de-dependances", pkg_rel, None, f"{len(deps)} dépendances de production", "mineure",
                                   "Nombre élevé de dépendances : vérifier celles réellement utilisées (depcheck)."))
        if "express" in deps and "compression" not in deps and not any((repo / n).exists() for n in ("nginx.conf",)):
            results.append(finding(AXE, "compression-absente", pkg_rel, None, "pas de middleware compression", "mineure",
                                   "Réponses HTTP non compressées : ajouter compression (ou la déléguer au reverse proxy)."))

    # jQuery chargé par CDN sans package.json
    if re.search(r"jquery[.-]?\d?[\d.]*(?:\.min)?\.js", dep_usage_text, re.I):
        usage = len(re.findall(r"\$\(|jQuery\(", dep_usage_text))
        results.append(finding(AXE, "dependance-obese", "(pages HTML)", None, f"jQuery chargé ({usage} appels $( repérés)",
                               "majeure" if usage <= 15 else "mineure", HEAVY_DEPS["jquery"]))

    total_img = sum(s for _, s in images)
    legacy = [r for r, s in images if r.suffix.lower() in {".png", ".jpg", ".jpeg", ".gif", ".bmp"}]
    if legacy and total_img > 300 * KB:
        results.append(finding(AXE, "formats-images", "(assets)", None,
                               f"{len(legacy)} images PNG/JPEG/GIF, {human(total_img)} au total", "mineure",
                               "Convertir en WebP/AVIF : -25 à -50 % de poids à qualité égale."))
    for rel, size in big_js:
        results.append(finding(AXE, "script-lourd", rel, None, human(size), "mineure",
                               "Script source volumineux : vérifier le code mort et minifier en production."))
    dump(results)


if __name__ == "__main__":
    main()
