"""LLM backend, switchable with LLM_BACKEND=claude|ollama. Always returns parsed JSON matching `schema`."""
import json
import os
import subprocess
import urllib.request

BACKEND = os.environ.get("LLM_BACKEND", "claude")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.5:4b")
COSTS = []  # USD per claude call, for the report's traceability section


def ask(prompt, schema, model="sonnet", cwd=None, tools=""):
    """tools="" = pure completion; e.g. "Read,Grep,Glob" lets the model explore `cwd` (claude backend only)."""
    if BACKEND == "ollama":
        if tools:  # the critic would judge the repo without reading it
            raise RuntimeError("les outils d'exploration demandent le backend claude")
        return _ollama(prompt, schema)
    cmd = ["claude", "-p", "--no-session-persistence", "--setting-sources", "", "--strict-mcp-config",
           "--model", model, "--output-format", "json", "--json-schema", json.dumps(schema), "--tools", tools]
    if tools:
        cmd += ["--allowedTools", tools, "--permission-mode", "dontAsk"]
    out = subprocess.run(cmd, input=prompt, capture_output=True, text=True, cwd=cwd, timeout=900)
    if out.returncode != 0:
        raise RuntimeError(f"claude failed: {out.stderr[-500:] or out.stdout[-500:]}")
    res = json.loads(out.stdout)
    COSTS.append(res.get("total_cost_usd") or 0)
    if res.get("structured_output") is None:
        raise RuntimeError(f"no structured output: {res.get('result', '')[:300]}")
    return res["structured_output"]


def _ollama(prompt, schema):
    body = {"model": OLLAMA_MODEL, "messages": [{"role": "user", "content": prompt}], "format": schema,
            "stream": False, "think": False, "options": {"num_ctx": 32768, "temperature": 0}}
    req = urllib.request.Request(f"{OLLAMA_URL}/api/chat", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(json.loads(r.read())["message"]["content"])
