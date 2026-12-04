"""Shared cost meter for every paid call in evals/results-tests.

Reads `usage` from each API response, converts it to dollars, appends one line to
evals/results-tests/spend.jsonl (no keys, no prompts) and refuses any new call once the
running total reaches the cap.

Prices (USD per million tokens):
- Anthropic: from the claude-api skill's model table ("Current Models (cached: 2026-11-03)"),
  read 2026-12-04. Haiku 5.5 $0.10 in / $0.50 out for prompts up to 100K tokens, $0.50 / $2.50
  beyond; Sonnet 5.5 $2 / $10; Opus 5.5 $4 / $20. Thinking tokens are billed as output and are
  included in usage.output_tokens. No prompt caching is requested; any cache tokens reported are
  charged at the full input price (conservative).
  Source: https://platform.claude.com/docs/en/about-claude/pricing (via the skill), verified_on 2026-12-04
- TypeSafe Jev 1.14: $0.042 per million input tokens, output free.
  Source: https://docs.typesafe.ai/models.md, verified_on 2026-12-04
"""
from __future__ import annotations

import fcntl
import json
import os
import threading
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
SPEND = HERE / "spend.jsonl"

HARD_CAP = 40.00
# New calls are refused once the total reaches this, leaving room for calls already in flight.
REFUSE_AT = 39.50

PRICES = {
    "claude-haiku-5-5": (0.10, 0.50),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-opus-5-5": (4.00, 20.00),
}
HAIKU_LONG = (0.50, 2.50)  # Haiku 5.5 prompts over 100K tokens
JEV_IN = 0.042

_lock = threading.Lock()


class BudgetExceeded(RuntimeError):
    pass


def _total_locked(fh) -> float:
    fh.seek(0)
    total = 0.0
    for line in fh:
        line = line.strip()
        if line:
            total += float(json.loads(line)["usd"])
    return total


def total_spent() -> float:
    if not SPEND.exists():
        return 0.0
    with open(SPEND, "r") as fh:
        return _total_locked(fh)


def guard() -> None:
    """Call before every paid request."""
    t = total_spent()
    if t >= REFUSE_AT:
        raise BudgetExceeded(f"spend ${t:.4f} has reached the refusal line ${REFUSE_AT:.2f} (cap ${HARD_CAP:.2f})")


def anthropic_cost(model: str, usage: dict) -> float:
    inp = (usage.get("input_tokens") or 0) + (usage.get("cache_creation_input_tokens") or 0) + (usage.get("cache_read_input_tokens") or 0)
    out = usage.get("output_tokens") or 0
    pin, pout = PRICES[model]
    if model == "claude-haiku-5-5" and inp > 100_000:
        pin, pout = HAIKU_LONG
    return inp / 1e6 * pin + out / 1e6 * pout


def jev_cost(usage: dict) -> float:
    return (usage.get("input_tokens") or 0) / 1e6 * JEV_IN


def record(test: str, arm: str, provider: str, model: str, usage: dict, usd: float, meta: dict | None = None) -> float:
    """Append one spend line; returns the running total."""
    with _lock:
        SPEND.touch(exist_ok=True)
        with open(SPEND, "r+") as fh:
            fcntl.flock(fh, fcntl.LOCK_EX)
            total = _total_locked(fh) + usd
            line = {
                "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "test": test, "arm": arm, "provider": provider, "model": model,
                "input_tokens": usage.get("input_tokens", 0), "output_tokens": usage.get("output_tokens", 0),
                "cache_read": usage.get("cache_read_input_tokens", 0), "cache_write": usage.get("cache_creation_input_tokens", 0),
                "usd": round(usd, 6), "total_usd": round(total, 6), **(meta or {}),
            }
            fh.seek(0, os.SEEK_END)
            fh.write(json.dumps(line) + "\n")
            fh.flush()
            fcntl.flock(fh, fcntl.LOCK_UN)
    return total
