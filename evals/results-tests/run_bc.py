"""Runner for Tests B and C. Saves every arm output, its calls and its scores to
raw/<test>/<arm>/run<k>/<task>.json and skips outputs that already exist (resumable).

  python3 run_bc.py --test B --arms S1,O,H1 --runs 1,2
  python3 run_bc.py --test C --arms A,R --runs 1,2 --tasks b       (Test B tasks)
  python3 run_bc.py --test C --arms H1,A,R,S1 --runs 1,2 --tasks frozen
  python3 run_bc.py --pilot ...    (writes to raw/pilot/, never scored in RESULTS)
"""
from __future__ import annotations

import argparse
import json
import sys
import traceback
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import arms  # noqa: E402
import checks  # noqa: E402
import checks_c  # noqa: E402
import checks_x  # noqa: E402
from lib import meter  # noqa: E402
from tasks_b import TASKS  # noqa: E402

HERE = Path(__file__).resolve().parent
FROZEN = json.loads((HERE.parent / "ab" / "tasks.json").read_text())["tasks"]


def task_list(which: str):
    out = []
    if which in ("b", "all"):
        out += [{"id": t["id"], "prompt": t["prompt"], "kind": "b", "holdout": t["holdout"]} for t in TASKS]
    if which == "x":
        from tasks_x import TASKS as XT
        out += [{"id": t["id"], "prompt": t["prompt"], "kind": "x", "holdout": False} for t in XT]
    if which in ("frozen", "all"):
        out += [{"id": t["id"], "prompt": t["request"] + checks_c.FRAME, "kind": "frozen", "holdout": False} for t in FROZEN]
    return out


def run_arm(arm: str, task: dict, test: str, meta: dict) -> dict:
    p = task["prompt"]
    if arm == "S1":
        return arms.single("sonnet", p, test=test, arm=arm, meta=meta)
    if arm == "H1":
        return arms.single("haiku", p, test=test, arm=arm, meta=meta)
    if arm == "O":
        return arms.orchestrate(p, test=test, arm=arm, meta=meta, chooser="sonnet")
    if arm == "OJ":
        return arms.orchestrate(p, test=test, arm=arm, meta=meta, chooser="jev")
    if arm == "A":
        return arms.advisor_plain(p, test=test, arm=arm, meta=meta)
    if arm == "R":
        return arms.advisor_raman(p, test=test, arm=arm, meta=meta)
    raise ValueError(arm)


def score(task: dict, text: str) -> list[dict]:
    if task["kind"] == "x":
        return checks_x.check(task["id"], text)
    return checks.check(task["id"], text) if task["kind"] == "b" else checks_c.check(task["id"], text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--test", required=True, choices=["B", "C"])
    ap.add_argument("--arms", required=True)
    ap.add_argument("--runs", default="1")
    ap.add_argument("--tasks", default="b")
    ap.add_argument("--only", default="")
    ap.add_argument("--pilot", action="store_true")
    ap.add_argument("--workers", type=int, default=4)
    a = ap.parse_args()
    tasks = task_list(a.tasks)
    if a.tasks == "frozen":
        from lib import api
        api.MAX_TOKENS = 64000  # Amendment 2
    if a.only:
        tasks = [t for t in tasks if t["id"] in a.only.split(",")]
    root = HERE / "raw" / ("pilot" if a.pilot else (a.test if a.tasks != "x" else "X"))
    jobs = [(arm, int(k), t) for k in a.runs.split(",") for arm in a.arms.split(",") for t in tasks]

    def go(job):
        arm, k, t = job
        path = root / arm / f"run{k}" / f"{t['id']}.json"
        if path.exists():
            return f"skip {arm} run{k} {t['id']}"
        meta = {"task": t["id"], "run": k, "pilot": a.pilot}
        try:
            out = run_arm(arm, t, a.test, meta)
        except meter.BudgetExceeded as e:
            return f"BUDGET {arm} run{k} {t['id']}: {e}"
        except Exception as e:
            out = {"text": "", "usd": None, "seconds": None, "calls": [], "error": repr(e)[:400], "trace": traceback.format_exc()[-1500:]}
        if out.get("error") and out.get("usd") is None:
            return f"ERROR (not saved, rerun) {arm} run{k} {t['id']}: {out['error']}"
        out["scores"] = score(t, out.get("text", ""))
        if out.get("raw_concat") is not None:  # diagnostic for O: worker outputs scored without the combiner
            out["scores_raw_concat"] = score(t, out["raw_concat"])
        out.update({"arm": arm, "run": k, "task": t["id"], "kind": t["kind"], "holdout": t["holdout"]})
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(out, indent=1))
        scored = [s for s in out["scores"] if s.get("scored", True)]
        return f"{arm} run{k} {t['id']}: {sum(1 for s in scored if s['ok'])}/{len(scored)} ${out['usd']:.4f} {out['seconds']:.1f}s"

    with ThreadPoolExecutor(a.workers) as pool:
        for line in pool.map(go, jobs):
            print(line, flush=True)
    print(f"total spend so far ${meter.total_spent():.4f}")


if __name__ == "__main__":
    main()
