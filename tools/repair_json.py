#!/usr/bin/env python3
"""Tente de récupérer le JSON d'un agent : fichier mal formé ou JSON resté dans sa réponse finale.
Usage : repair_json.py <result.json> <session.json>   (code retour 0 si un JSON valide a été écrit)"""
import json
import re
import sys

out, session = sys.argv[1], sys.argv[2]


def candidates():
    try:
        yield open(out, encoding="utf-8").read()
    except OSError:
        pass
    try:
        yield json.load(open(session, encoding="utf-8")).get("result", "")
    except (OSError, ValueError, AttributeError):
        pass


for text in candidates():
    blocks = re.findall(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S) or [text[text.find("{"):text.rfind("}") + 1]]
    for b in blocks:
        b = re.sub(r",\s*([}\]])", r"\1", b)  # virgules finales
        try:
            d = json.loads(b)
        except ValueError:
            continue
        if isinstance(d, dict) and isinstance(d.get("findings"), list):
            json.dump(d, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            sys.exit(0)
sys.exit(1)
