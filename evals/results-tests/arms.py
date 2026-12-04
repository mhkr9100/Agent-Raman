"""The arms of Tests B and C. Every prompt here is pre-registered in PLAN.md (copied verbatim).
All model calls use provider defaults: no effort, thinking or temperature parameters are sent.
Each arm returns {"text", "usd", "seconds", "calls": [...]}; `seconds` is the arm's end-to-end wall time.
"""
from __future__ import annotations

import json
import re
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from lib import api

HERE = Path(__file__).resolve().parent

SINGLE_SYSTEM = "Complete the task exactly as specified."

SPLIT_SYSTEM = """You are the orchestrator of a system that sends each part of a request to the model best suited for it, then combines the results.
Models:
- haiku: fastest and cheapest ($0.10 / $0.50 per million input / output tokens); good at simple, well-specified work.
- sonnet: strong general model ($2 / $10).
- opus: strongest and most expensive ($4 / $20); for hard reasoning or tricky code.
Split the task into its elements (2 to 6). Each element must be doable by a model that sees the full task text and the element's instruction, without seeing the other elements' results. Assign each element to the cheapest model you expect to do it correctly, with a one-line reason. Do not do the task yourself.
Reply with only a JSON object, no other text:
{"elements": [{"id": "e1", "instruction": "what to produce", "model": "haiku|sonnet|opus", "reason": "one line"}]}"""

WORKER_TEMPLATE = """You are doing one element of a larger task. The full task is below for context, but produce ONLY your element.

<task>
{task}
</task>

<element>
{instruction}
</element>

Return only the result of your element. If your element produces one or more of the task's named parts, wrap each in the <part name="..."> tags the task specifies."""

COMBINE_TEMPLATE = """<task>
{task}
</task>

Workers produced these results for the elements of the task:

{results}

Assemble the final answer to the task from these results. Check them against the task and fix any mistake you find. Return the final answer in the exact format the task asks for."""

PLAN_TEMPLATE = """Write a handoff for another AI model that will do the task below. The executor is a smaller model that will see the task and your handoff, and nothing else; it has no tools. Write the handoff as a short plan: the elements of the task, how to do each one, the pitfalls to avoid, and how to check the result before answering. Do not write the deliverable itself (no final code, data or text).

<task>
{task}
</task>"""

RAMAN_SYSTEM_SUFFIX = """

---
The executor of this plan is a smaller model (Claude Haiku) with no tools: it will see the task and your task.md, and nothing else, and must produce the deliverable itself. Plan with the tools above and end by calling raman_render."""

RAMAN_USER = """Plan this task with AgentRamaN. Do not execute it.

<request>
{task}
</request>"""

EXEC_TEMPLATE = """<task>
{task}
</task>

<handoff>
{handoff}
</handoff>

Do the task. Use the handoff where it helps; the task's own instructions and format win if they differ."""

JEV_TIER = {
    "pick": {
        "type": "choice",
        "instructions": "Which model should do the work described in `element`, as part of the task in `task`?",
        "criteria": {
            "haiku": "Small, fast model. Enough for simple, well-specified work: copying, formatting, short text, straightforward code.",
            "sonnet": "Strong general model. Needed for multi-step reasoning, careful data handling or code with edge cases.",
            "opus": "Strongest model. Needed only for hard reasoning or tricky code that a strong general model would likely get wrong.",
        },
    },
    "simple": {
        "type": "noul",
        "instructions": "Can the work in `element` be done correctly by following the task's instructions literally, without working out edge cases or multi-step reasoning?",
        "criteria": {"true": "The element is mechanical: the task text says exactly what to produce.",
                     "false": "The element needs reasoning, arithmetic over several steps, or code whose edge cases must be handled."},
    },
}


def _mk(text, usd, t0, calls, **extra):
    return {"text": text, "usd": usd, "seconds": time.monotonic() - t0, "calls": calls, **extra}


def single(model: str, task: str, *, test: str, arm: str, meta: dict) -> dict:
    t0 = time.monotonic()
    r = api.claude(model, [{"role": "user", "content": task}], system=SINGLE_SYSTEM, test=test, arm=arm, meta=meta)
    return _mk(r["text"], r["usd"], t0, [{"role": "single", "model": r["model"], "usd": r["usd"], "seconds": r["seconds"], "stop": r["stop_reason"], "usage": r["usage"]}])


def _parse_elements(text: str):
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        return None
    try:
        els = json.loads(m.group(0)).get("elements")
    except Exception:
        return None
    if not isinstance(els, list) or not els:
        return None
    out = []
    for i, e in enumerate(els[:6]):
        if not isinstance(e, dict) or not e.get("instruction"):
            return None
        out.append({"id": str(e.get("id") or f"e{i + 1}"), "instruction": str(e["instruction"]),
                    "model": str(e.get("model", "")).lower(), "reason": str(e.get("reason", ""))})
    return out


def orchestrate(task: str, *, test: str, arm: str, meta: dict, chooser: str = "sonnet") -> dict:
    """Arm O (chooser='sonnet') and O-Jev (chooser='jev'). Spend already made is kept if a later call fails."""
    t0 = time.monotonic()
    st = {"calls": [], "usd": 0.0}
    try:
        return _orchestrate(task, test, arm, meta, chooser, t0, st)
    except Exception as e:
        return _mk("", st["usd"], t0, st["calls"], error=f"failed mid-arm: {e!r}"[:400])


def _orchestrate(task, test, arm, meta, chooser, t0, st):
    calls = st["calls"]
    usd = 0.0
    elements = None
    for attempt in range(2):  # one retry if the split is not valid JSON
        r = api.claude("sonnet", [{"role": "user", "content": f"<task>\n{task}\n</task>"}], system=SPLIT_SYSTEM, test=test, arm=arm, meta={**meta, "step": "split"})
        usd += r["usd"]; st["usd"] += r["usd"]
        calls.append({"role": "split", "model": r["model"], "usd": r["usd"], "seconds": r["seconds"], "raw": r["text"], "usage": r["usage"]})
        elements = _parse_elements(r["text"])
        if elements:
            break
    if not elements:
        return _mk("", usd, t0, calls, error="split not parseable")
    for e in elements:
        if e["model"] not in ("haiku", "sonnet", "opus"):
            e["model"] = "sonnet"  # an unknown tier name falls back to sonnet (logged)
            e["reason"] += " [tier name invalid: defaulted to sonnet]"
    if chooser == "jev":
        def tier(e):
            j = api.jev({"task": task, "element": e["instruction"]}, JEV_TIER, test=test, arm=arm, meta={**meta, "step": "tier", "element": e["id"]})
            pick = j["answers"]["pick"]["choice"]
            simple = j["answers"]["simple"]["noul"]
            # Decision in code: a clearly mechanical element goes to haiku; otherwise Jev's pick.
            e["sonnet_model"], e["model"] = e["model"], ("haiku" if simple >= 0.7 else pick)
            e["jev"] = {"pick": pick, "probabilities": j["answers"]["pick"]["probabilities"], "simple": simple}
            return j
        with ThreadPoolExecutor(6) as pool:
            js = list(pool.map(tier, elements))
        for j in js:
            usd += j["usd"]; st["usd"] += j["usd"]
            calls.append({"role": "tier", "model": j["model"], "usd": j["usd"], "seconds": j["seconds"], "usage": j["usage"]})

    def work(e):
        prompt = WORKER_TEMPLATE.format(task=task, instruction=e["instruction"])
        return api.claude(e["model"], [{"role": "user", "content": prompt}], test=test, arm=arm, meta={**meta, "step": "worker", "element": e["id"]})
    with ThreadPoolExecutor(6) as pool:
        results = list(pool.map(work, elements))
    for e, r in zip(elements, results):
        usd += r["usd"]; st["usd"] += r["usd"]
        calls.append({"role": "worker", "element": e["id"], "model": r["model"], "usd": r["usd"], "seconds": r["seconds"], "stop": r["stop_reason"], "output": r["text"], "usage": r["usage"]})
    blocks = "\n\n".join(f'<element id="{e["id"]}" model="{e["model"]}">\nInstruction: {e["instruction"]}\nResult:\n{r["text"]}\n</element>' for e, r in zip(elements, results))
    raw_concat = "\n\n".join(r["text"] for r in results)  # diagnostic only: worker outputs without the combiner
    r = api.claude("sonnet", [{"role": "user", "content": COMBINE_TEMPLATE.format(task=task, results=blocks)}], test=test, arm=arm, meta={**meta, "step": "combine"})
    usd += r["usd"]; st["usd"] += r["usd"]
    calls.append({"role": "combine", "model": r["model"], "usd": r["usd"], "seconds": r["seconds"], "stop": r["stop_reason"], "usage": r["usage"]})
    return _mk(r["text"], usd, t0, calls, elements=elements, raw_concat=raw_concat)


def execute(task: str, handoff: str, *, test: str, arm: str, meta: dict) -> dict:
    return api.claude("haiku", [{"role": "user", "content": EXEC_TEMPLATE.format(task=task, handoff=handoff)}], system=SINGLE_SYSTEM, test=test, arm=arm, meta={**meta, "step": "execute"})


def advisor_plain(task: str, *, test: str, arm: str, meta: dict) -> dict:
    """Arm A: Sonnet writes a plain handoff, Haiku executes."""
    t0 = time.monotonic()
    p = api.claude("sonnet", [{"role": "user", "content": PLAN_TEMPLATE.format(task=task)}], test=test, arm=arm, meta={**meta, "step": "plan"})
    try:
        x = execute(task, p["text"], test=test, arm=arm, meta=meta)
    except Exception as e:
        return _mk("", p["usd"], t0, [{"role": "plan", "model": p["model"], "usd": p["usd"]}], error=f"failed mid-arm: {e!r}"[:400], handoff=p["text"])
    calls = [{"role": "plan", "model": p["model"], "usd": p["usd"], "seconds": p["seconds"], "usage": p["usage"]},
             {"role": "execute", "model": x["model"], "usd": x["usd"], "seconds": x["seconds"], "stop": x["stop_reason"], "usage": x["usage"]}]
    return _mk(x["text"], p["usd"] + x["usd"], t0, calls, handoff=p["text"])


RAMAN_URL = "http://127.0.0.1:3123"
MAX_TOOL_ROUNDS = 15


def _guide() -> str:
    with urllib.request.urlopen(f"{RAMAN_URL}/api/v1/guide", timeout=60) as r:
        return r.read().decode()


def _raman_call(tool: str, args: dict, run_label: str) -> dict:
    name = tool.removeprefix("raman_")
    req = urllib.request.Request(f"{RAMAN_URL}/api/v1/{name}?run={run_label}", data=json.dumps(args).encode(),
                                 headers={"content-type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read())
        except Exception:
            return {"error": f"HTTP {e.code}"}


def advisor_raman(task: str, *, test: str, arm: str, meta: dict) -> dict:
    """Arm R: Sonnet writes the handoff using AgentRamaN's agent path (find/get/check/render over the local
    HTTP API, built-in backend), then Haiku executes the rendered task.md."""
    t0 = time.monotonic()
    st = {"calls": [], "usd": 0.0}
    try:
        return _advisor_raman(task, test, arm, meta, t0, st)
    except Exception as e:
        return _mk("", st["usd"], t0, st["calls"], error=f"failed mid-arm: {e!r}"[:400])


def _advisor_raman(task, test, arm, meta, t0, st):
    tools = json.loads((HERE / "raw" / "raman_tools.json").read_text())
    system = _guide() + RAMAN_SYSTEM_SUFFIX
    label = re.sub(r"[^\w.-]", "-", f"{arm}-{meta.get('run')}-{meta.get('task')}")[:60]
    messages = [{"role": "user", "content": RAMAN_USER.format(task=task)}]
    calls, usd, task_md, tool_log, last_text = st["calls"], 0.0, None, [], ""
    stopped = "end_turn"
    for rnd in range(MAX_TOOL_ROUNDS):
        r = api.claude("sonnet", messages, system=system, tools=tools, test=test, arm=arm, meta={**meta, "step": f"plan{rnd}"})
        usd += r["usd"]; st["usd"] += r["usd"]
        calls.append({"role": "plan", "round": rnd, "model": r["model"], "usd": r["usd"], "seconds": r["seconds"], "stop": r["stop_reason"], "usage": r["usage"]})
        last_text = r["text"] or last_text
        uses = [b for b in r["content"] if b.get("type") == "tool_use"]
        if r["stop_reason"] != "tool_use" or not uses:
            break
        if rnd == MAX_TOOL_ROUNDS - 1:
            stopped = "round limit"
            break
        messages.append({"role": "assistant", "content": r["content"]})
        results = []
        for u in uses:
            ts = time.monotonic()
            out = _raman_call(u["name"], u.get("input") or {}, label)
            tool_log.append({"tool": u["name"], "seconds": round(time.monotonic() - ts, 3), "ok": "error" not in out,
                             "problems": len(out.get("problems", []) or []) if isinstance(out, dict) else None})
            if u["name"] == "raman_render" and isinstance(out, dict) and isinstance(out.get("task_md"), str):
                task_md = out["task_md"]
            results.append({"type": "tool_result", "tool_use_id": u["id"], "content": json.dumps(out)[:60000]})
        messages.append({"role": "user", "content": results})
    handoff = task_md or last_text
    x = execute(task, handoff, test=test, arm=arm, meta=meta)
    st["usd"] += x["usd"]
    calls.append({"role": "execute", "model": x["model"], "usd": x["usd"], "seconds": x["seconds"], "stop": x["stop_reason"], "usage": x["usage"]})
    return _mk(x["text"], usd + x["usd"], t0, calls, handoff=handoff, rendered=task_md is not None, tool_log=tool_log, planner_stop=stopped)
