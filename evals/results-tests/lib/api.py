"""Raw HTTP clients for the Anthropic Messages API and TypeSafe System One, metered.

Keys are read from files at call time and only ever placed in request headers. They are never
logged, printed or written anywhere. Every successful response is recorded by meter.record().

Endpoints:
- https://api.anthropic.com/v1/messages (x-api-key, anthropic-version 2023-06-01), verified_on 2026-12-04
- https://api.typesafe.ai/v1/systemone (Authorization: Bearer), https://docs.typesafe.ai/api/system-one.md, verified_on 2026-12-04
"""
from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from pathlib import Path

from . import meter

SECRETS = Path("/tmp/claude-0/-home-user/2fb52bc8-8ca0-59a2-9cc5-3486e47e5f75/scratchpad/secrets")

MODELS = {"haiku": "claude-haiku-5-5", "sonnet": "claude-sonnet-5-5", "opus": "claude-opus-5-5"}
JEV_MODEL = "jev-1.14.0"
MAX_TOKENS = 32000  # Amendment 1; the runner sets 64000 for the frozen requests (Amendment 2)


def _key(name: str) -> str:
    return (SECRETS / name).read_text().strip()


class CallFailed(RuntimeError):
    pass


def _post(url: str, headers: dict, body: dict, timeout: float) -> tuple[dict, float]:
    data = json.dumps(body).encode()
    last = ""
    for attempt in range(5):
        if attempt:
            time.sleep(min(60, 3 * 2 ** attempt))
        req = urllib.request.Request(url, data=data, headers=headers, method="POST")
        t0 = time.monotonic()
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read()), time.monotonic() - t0
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            last = f"HTTP {e.code}: {msg}"
            if e.code in (408, 409, 429, 500, 502, 503, 504, 529):
                continue
            raise CallFailed(last) from None
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last = f"network: {e}"
            continue
    raise CallFailed(last)


def claude(model: str, messages: list, *, system: str | None = None, max_tokens: int | None = None,
           tools: list | None = None, test: str, arm: str, meta: dict | None = None, timeout: float = 600) -> dict:
    """One Messages API call with provider defaults (no effort, no thinking params set).
    Returns {text, content, stop_reason, usage, usd, seconds, model}."""
    model_id = MODELS.get(model, model)
    meter.guard()
    body: dict = {"model": model_id, "max_tokens": max_tokens or MAX_TOKENS, "messages": messages}
    if system:
        body["system"] = system
    if tools:
        body["tools"] = tools
    headers = {"x-api-key": _key("anthropic.key"), "anthropic-version": "2023-06-01", "content-type": "application/json"}
    resp, secs = _post("https://api.anthropic.com/v1/messages", headers, body, timeout)
    usage = resp.get("usage", {})
    usd = meter.anthropic_cost(model_id, usage)
    meter.record(test, arm, "anthropic", model_id, usage, usd, {**(meta or {}), "seconds": round(secs, 3), "stop_reason": resp.get("stop_reason")})
    text = "".join(b.get("text", "") for b in resp.get("content", []) if b.get("type") == "text")
    return {"text": text, "content": resp.get("content", []), "stop_reason": resp.get("stop_reason"),
            "usage": usage, "usd": usd, "seconds": secs, "model": model_id}


def jev(state, questions: dict, *, test: str, arm: str, meta: dict | None = None, timeout: float = 120) -> dict:
    """One System One request. Returns {answers, usage, usd, seconds, model}."""
    meter.guard()
    body = {"model": JEV_MODEL, "state": state, "questions": questions}
    headers = {"authorization": f"Bearer {_key('typesafe.key')}", "content-type": "application/json"}
    resp, secs = _post("https://api.typesafe.ai/v1/systemone", headers, body, timeout)
    usage = resp.get("usage", {})
    usd = meter.jev_cost(usage)
    meter.record(test, arm, "typesafe", resp.get("model", JEV_MODEL), usage, usd, {**(meta or {}), "seconds": round(secs, 3)})
    return {"answers": resp.get("answers", {}), "usage": usage, "usd": usd, "seconds": secs, "model": resp.get("model")}
