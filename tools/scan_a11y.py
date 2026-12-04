"""Scanner Accessibilité (repères RGAA / WCAG 2.2).

Détections volontairement simples et vérifiables : chaque constat est un *candidat*
que l'agent « auditeur-accessibilite » confirme ou écarte en relisant le fichier.
"""
from __future__ import annotations

import re
from html.parser import HTMLParser
from pathlib import Path

from common import (MARKUP_EXT, STYLE_EXT, dump, finding, iter_matches, read,
                    repo_arg, walk)

AXE = "accessibilite"
FORM_FIELDS = {"input", "select", "textarea"}
NO_LABEL_TYPES = {"hidden", "submit", "button", "reset", "image"}
VOID = {"img", "input", "br", "hr", "meta", "link", "source", "area", "base", "col", "embed", "track", "wbr"}


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out: list[tuple] = []          # (regle, ligne, extrait, severite, detail)
        self.label_for: set[str] = set()
        self.fields: list[tuple] = []        # (id, ligne, extrait, inside_label, has_aria)
        self.headings: list[tuple] = []      # (niveau, ligne)
        self.label_depth = 0
        self.html_lang = None
        self.saw_html = False
        self.title_text = None
        self._in_title = False
        self.stack: list[dict] = []          # liens/boutons ouverts : texte accessible collecté

    def _src(self, tag, attrs):
        return "<" + tag + "".join(f' {k}="{v}"' if v is not None else f" {k}" for k, v in attrs)[:130] + ">"

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        src = self._src(tag, attrs)
        aria = any(k in a for k in ("aria-label", "aria-labelledby"))

        if tag == "html":
            self.saw_html = True
            self.html_lang = a.get("lang")
        elif tag == "title":
            self._in_title = True
            self.title_text = ""
        elif tag == "img":
            if "alt" not in a and a.get("role") != "presentation" and a.get("aria-hidden") != "true" and not aria:
                self.out.append(("img-sans-alt", line, src, "majeure",
                                 "RGAA 1.1 / WCAG 1.1.1 : toute image porteuse d'information a une alternative textuelle."))
            for s in self.stack:
                s["text"] += a.get("alt") or ""
        elif tag in FORM_FIELDS and (a.get("type") or "").lower() not in NO_LABEL_TYPES:
            self.fields.append((a.get("id"), line, src, self.label_depth > 0, aria or "title" in a))
            if "placeholder" in a and not aria:
                pass  # le placeholder ne remplace pas un label : couvert par le contrôle des labels
        elif tag == "label":
            self.label_depth += 1
            if a.get("for"):
                self.label_for.add(a["for"])
        elif re.fullmatch(r"h[1-6]", tag):
            self.headings.append((int(tag[1]), line))
        elif tag == "meta" and a.get("name") == "viewport":
            c = (a.get("content") or "").replace(" ", "").lower()
            if "user-scalable=no" in c or "user-scalable=0" in c or re.search(r"maximum-scale=1(\.0)?(,|$)", c):
                self.out.append(("zoom-bloque", line, src, "majeure",
                                 "WCAG 1.4.4 : le zoom ne doit pas être bloqué (user-scalable=no / maximum-scale=1)."))
        elif tag in {"video", "audio"} and "autoplay" in a:
            self.out.append(("media-autoplay", line, src, "mineure",
                             "WCAG 1.4.2 : un média qui démarre seul doit pouvoir être arrêté."))

        if tag in {"div", "span", "li", "td", "p", "img"} and any(k in a for k in ("onclick", "ng-click", "@click")):
            if "tabindex" not in a or "role" not in a:
                self.out.append(("clic-non-clavier", line, src, "majeure",
                                 "RGAA 7.3 / WCAG 2.1.1 : élément cliquable non focusable ou sans rôle, inutilisable au clavier."))
        ti = a.get("tabindex")
        if ti and ti.strip().lstrip("-").isdigit() and int(ti) > 0:
            self.out.append(("tabindex-positif", line, src, "mineure",
                             "RGAA 12.8 : un tabindex positif casse l'ordre de tabulation."))
        if tag == "a" and a.get("target") == "_blank":
            rel = (a.get("rel") or "").lower()
            if "noopener" not in rel and "noreferrer" not in rel:
                self.out.append(("blank-sans-noopener", line, src, "mineure",
                                 "[securite] target=_blank sans rel=noopener : la page ouverte peut manipuler window.opener."))
        if tag in {"a", "button"}:
            self.stack.append({"tag": tag, "line": line, "src": src, "text": a.get("aria-label") or a.get("title") or ""})

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag in {"a", "button"}:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "label" and self.label_depth:
            self.label_depth -= 1
        elif tag == "title":
            self._in_title = False
        elif tag in {"a", "button"}:
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i]["tag"] == tag:
                    s = self.stack.pop(i)
                    if not s["text"].strip():
                        self.out.append(("intitule-vide", s["line"], s["src"], "majeure",
                                         f"RGAA 6.2 / 11.9 : <{tag}> sans intitulé accessible (texte, alt ou aria-label)."))
                    break

    def handle_data(self, data):
        if self._in_title:
            self.title_text += data
        for s in self.stack:
            s["text"] += data

    def results(self):
        out = list(self.out)
        for fid, line, src, in_label, aria in self.fields:
            if not in_label and not aria and (not fid or fid not in self.label_for):
                out.append(("champ-sans-label", line, src, "majeure",
                            "RGAA 11.1 / WCAG 1.3.1 : champ de formulaire sans étiquette associée (label for/id ou aria-label)."))
        if self.saw_html and not (self.html_lang or "").strip():
            out.append(("lang-absent", 1, "<html>", "majeure", "RGAA 8.3 / WCAG 3.1.1 : langue de la page non déclarée."))
        if self.saw_html and not (self.title_text or "").strip():
            out.append(("titre-absent", 1, "<title>", "mineure", "RGAA 8.5 : chaque page a un <title> pertinent."))
        prev = 0
        h1 = [l for n, l in self.headings if n == 1]
        if self.saw_html and self.headings and not h1:
            out.append(("hierarchie-titres", self.headings[0][1], f"premier titre : h{self.headings[0][0]}", "mineure",
                        "RGAA 9.1 : la page n'a pas de titre de niveau 1."))
        if len(h1) > 1:
            out.append(("hierarchie-titres", h1[1], f"{len(h1)} <h1> dans la page", "mineure",
                        "RGAA 9.1 : plusieurs titres de niveau 1."))
        for n, line in self.headings:
            if prev and n > prev + 1:
                out.append(("hierarchie-titres", line, f"saut de h{prev} à h{n}", "mineure",
                            "RGAA 9.1 : niveau de titre sauté."))
            prev = n
        return out


# --- CSS : focus supprimé et contrastes -------------------------------------------------
OUTLINE_NONE = re.compile(r"outline\s*:\s*(none|0)\b", re.I)
RULE = re.compile(r"([^{}]+)\{([^{}]*)\}")
COLOR = re.compile(r"(?<![-\w])color\s*:\s*(#[0-9a-f]{3,6})\b", re.I)
BG = re.compile(r"background(?:-color)?\s*:\s*(#[0-9a-f]{3,6})\b", re.I)


def _lum(hex_):
    h = hex_.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast(a, b):
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def scan_css(rel: Path, text: str):
    out = []
    has_focus_visible = ":focus-visible" in text or ":focus" in text
    for m, line, snip in iter_matches(OUTLINE_NONE, text):
        sev = "mineure" if has_focus_visible else "majeure"
        out.append(finding(AXE, "focus-supprime", rel, line, snip, sev,
                           "RGAA 10.7 / WCAG 2.4.7 : l'indicateur de focus clavier est supprimé."))
    for m in RULE.finditer(text):
        body = m.group(2)
        c, b = COLOR.search(body), BG.search(body)
        if c and b:
            ratio = contrast(c.group(1), b.group(1))
            if ratio < 4.5:
                line = text.count("\n", 0, m.start()) + 1
                sev = "majeure" if ratio < 3 else "mineure"
                out.append(finding(AXE, "contraste-insuffisant", rel, line,
                                   f"{m.group(1).strip()[:60]} → {c.group(1)} sur {b.group(1)} (ratio {ratio:.2f}:1)",
                                   sev, "RGAA 3.2 / WCAG 1.4.3 : contraste texte < 4,5:1."))
    return out


def main() -> None:
    repo = repo_arg()
    results = []
    for rel in walk(repo):
        ext = rel.suffix.lower()
        if ext in MARKUP_EXT:
            text = read(repo, rel)
            if ext in {".jsx", ".tsx", ".vue", ".svelte"}:
                # JSX : HTMLParser n'est pas fiable, on se limite à des motifs sûrs.
                for m, line, snip in iter_matches(re.compile(r"<img\b(?![^>]*\balt\s*=)[^>]*>", re.S), text):
                    results.append(finding(AXE, "img-sans-alt", rel, line, snip, "majeure",
                                           "RGAA 1.1 / WCAG 1.1.1 : image sans alternative textuelle."))
                for m, line, snip in iter_matches(re.compile(r"<(div|span)\b[^>]*onClick=(?![^>]*\brole=)[^>]*>", re.S), text):
                    results.append(finding(AXE, "clic-non-clavier", rel, line, snip, "majeure",
                                           "WCAG 2.1.1 : div/span cliquable sans rôle ni gestion clavier."))
                continue
            # Neutralise les balises de template (EJS/HBS) pour ne pas perturber le parseur.
            clean = re.sub(r"<%.*?%>", lambda m: "x" * len(m.group(0)) if "\n" not in m.group(0) else "\n" * m.group(0).count("\n"), text, flags=re.S)
            clean = re.sub(r"\{\{.*?\}\}", "x", clean)
            p = PageParser()
            try:
                p.feed(clean)
            except Exception:  # noqa: BLE001 — un fichier mal formé ne doit pas arrêter l'audit
                continue
            for regle, line, src, sev, detail in p.results():
                axe = "securite" if detail.startswith("[securite]") else AXE
                results.append(finding(axe, regle, rel, line, src, sev, detail.replace("[securite] ", "")))
        elif ext in STYLE_EXT:
            results.extend(scan_css(rel, read(repo, rel)))
    dump(results)


if __name__ == "__main__":
    main()
