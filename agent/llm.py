"""LLM backend, switchable with LLM_BACKEND=claude|ollama. Always returns parsed JSON matching `schema`."""
import json
import os
import re
import subprocess
import threading
import time
import urllib.request

BACKEND = os.environ.get("LLM_BACKEND", "claude")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.5:4b")
COSTS = []  # USD per claude call, for the report's traceability section
TRACE_DIR = None  # set per repo: every prompt and its raw answer are saved there (deliverable: "résultats de leurs prompts")
_LOCK = threading.Lock()
_N = [0]
# A model the account cannot use (404 / 403, e.g. claude-mythos-5-2 without access) is replaced once, for the whole run.
FALLBACK_MODEL = os.environ.get("FALLBACK_MODEL", "opus")
UNAVAILABLE = {}  # requested model -> model actually used


class ModelUnavailable(RuntimeError):
    pass


PROMPTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "prompts")
_SECTION = re.compile(r"^<!-- section: ([\w-]+) -->\n", re.M)
_SLOT = re.compile(r"\{\{(\w+)\}\}")


def prompt(name, section="prompt", **values):
    """Render agent/prompts/<name>.md. The text before the first `<!-- section: x -->` line is the prompt, each marker
    opens a named block; the newline just before a marker (or at the end of the file) is not part of the text.
    Every {{slot}} is replaced verbatim in one pass, so values may hold braces or `$_GET`; a missing value raises,
    and so does a value no slot uses (a typo would otherwise drop text silently)."""
    text = open(os.path.join(PROMPTS, f"{name}.md"), encoding="utf-8").read()
    text = re.sub(r"\A<!--(?! section:).*?-->\n", "", text, flags=re.S)  # header written for humans
    parts = _SECTION.split(text)
    blocks = {"prompt": parts[0], **dict(zip(parts[1::2], parts[2::2]))}
    body = blocks[section][:-1] if blocks[section].endswith("\n") else blocks[section]
    used = set(_SLOT.findall(body))
    missing = sorted(s for s in used if values.get(s) is None)
    unused = sorted(set(values) - used)
    if missing or unused:
        raise ValueError(f"prompt {name}/{section} : sans valeur {missing}, valeurs inutilisées {unused}")
    return _SLOT.sub(lambda m: str(values[m.group(1)]), body)


def start_trace(path):
    """Empty `path` and save every following call there as NNN-<label>.json."""
    global TRACE_DIR
    os.makedirs(path, exist_ok=True)
    for f in os.listdir(path):
        if f.endswith(".json"):
            os.remove(os.path.join(path, f))
    TRACE_DIR, _N[0] = path, 0


def ask(prompt, schema, model="sonnet", cwd=None, tools="", label="call"):
    """Traced wrapper: same contract as _ask, plus one JSON file per call in TRACE_DIR."""
    t0, cost, out, err = time.time(), [0], None, None
    model = UNAVAILABLE.get(model, model)
    try:
        try:
            out = _ask(prompt, schema, model, cwd, tools, cost)
        except ModelUnavailable as e:
            if model == FALLBACK_MODEL:
                raise
            with _LOCK:
                if model not in UNAVAILABLE:
                    import sys
                    print(f"! modèle {model} indisponible sur ce compte ({e}) : repli sur {FALLBACK_MODEL}", file=sys.stderr)
                UNAVAILABLE[model] = FALLBACK_MODEL
            model = FALLBACK_MODEL
            out = _ask(prompt, schema, model, cwd, tools, cost)
        return out
    except Exception as e:
        err = str(e)
        raise
    finally:
        if TRACE_DIR:
            _trace(label, model, tools, prompt, out, err, time.time() - t0, cost[0])


def _trace(label, model, tools, prompt, out, err, seconds, cost):
    from scan import redact  # late import: scan does not depend on llm
    with _LOCK:
        _N[0] += 1
        n = _N[0]
    name = f"{n:03d}-" + "".join(c if c.isalnum() or c in "-." else "_" for c in label)[:80] + ".json"
    rec = {"label": label, "backend": BACKEND, "model": OLLAMA_MODEL if BACKEND == "ollama" else model,
           "tools": tools or None, "seconds": round(seconds, 1), "cost_usd": round(cost, 4),
           "prompt": redact(prompt), "response": json.loads(redact(json.dumps(out, ensure_ascii=False))) if out is not None else None,
           "error": err}
    with open(os.path.join(TRACE_DIR, name), "w", encoding="utf-8") as fh:
        json.dump(rec, fh, ensure_ascii=False, indent=2)


def _ask(prompt, schema, model, cwd, tools, cost):
    if BACKEND == "ollama":
        if tools:  # the critic would judge the repo without reading it
            raise RuntimeError("les outils d'exploration demandent le backend claude")
        return _ollama(prompt, schema)
    cmd = ["claude", "-p", "--no-session-persistence", "--setting-sources", "", "--strict-mcp-config",
           "--model", model, "--output-format", "json", "--json-schema", json.dumps(schema), "--tools", tools]
    if tools:
        cmd += ["--allowedTools", tools, "--permission-mode", "dontAsk"]
    out = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=cwd, timeout=900)
    try:
        res = json.loads(out.stdout)
    except ValueError:
        res = {}
    if res.get("api_error_status") in (403, 404) or res.get("api_error_type") in ("not_found_error", "permission_error"):
        raise ModelUnavailable(res.get("result") or res.get("api_error_type"))
    if out.returncode != 0 or not res:
        raise RuntimeError(f"claude failed: {out.stderr[-500:] or out.stdout[-500:]}")
    cost[0] = res.get("total_cost_usd") or 0
    COSTS.append(cost[0])
    if res.get("structured_output") is None:
        raise RuntimeError(f"no structured output: {res.get('result', '')[:300]}")
    return res["structured_output"]


def _ollama(prompt, schema):
    body = {"model": OLLAMA_MODEL, "messages": [{"role": "user", "content": prompt}], "format": schema,
            "stream": False, "think": False, "options": {"num_ctx": 32768, "temperature": 0}}
    req = urllib.request.Request(f"{OLLAMA_URL}/api/chat", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(json.loads(r.read())["message"]["content"])
