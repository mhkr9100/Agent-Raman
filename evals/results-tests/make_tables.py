"""Renders the result tables (markdown) from results_a.json, results_bc.json and spend.jsonl into tables.md,
so every number in RESULTS.md comes from the scored files."""
import json
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
A = json.loads((HERE / "results_a.json").read_text())
BC = json.loads((HERE / "results_bc.json").read_text())
out = []


def b(x, f="{:.1f}"):
    if x is None:
        return "n/a"
    if x["min"] == x["max"]:
        return f.format(x["mean"])
    return f"{f.format(x['mean'])} [{f.format(x['min'])}–{f.format(x['max'])}]"


out.append("### Test A\n")
out.append("| Arm | Runs | Top-1 correct (of {}) | Correct none (of {}) | $ per decision | Median s per decision | Unparsed |".format(A["n_positive"], A["n_none"]))
out.append("|---|---|---|---|---|---|---|")
for a, s in A["summary"].items():
    out.append(f"| {a} | {s['runs']} | {b(s['top1'], '{:.2f}')} | {b(s['none'], '{:.2f}')} | {b(s['usd_per_decision'], '{:.6f}')} | {b(s['median_seconds'], '{:.2f}')} | {s['unparsed_or_error']} |")
out.append(f"\nRule: {A['rule']}\n")

NAMES = {"S1": "S1 Sonnet alone", "O": "O orchestration", "H1": "H1 Haiku alone", "OJ": "OJ orchestration, Jev tiers",
         "C_A": "A Sonnet plan → Haiku", "C_R": "R Agent Raman plan → Haiku", "A": "A Sonnet plan → Haiku", "R": "R Agent Raman plan → Haiku",
         "O_raw_concat (diagnostic)": "O workers without combiner (diagnostic)", "OJ_raw_concat (diagnostic)": "OJ workers without combiner (diagnostic)"}
for sec, r in BC.items():
    out.append(f"\n### {sec}\n")
    out.append("| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |")
    out.append("|---|---|---|---|---|---|---|---|---|")
    for a, s in r["arms"].items():
        out.append(f"| {NAMES.get(a, a)} | {s['runs']} | {s['requirements']} | {b(s['quality_pct'])} | {b(s['cost_usd'], '{:.3f}')} | "
                   f"{b(s['usd_per_passed_req'], '{:.4f}')} | {b(s['sec_per_task_mean'])} | {s['max_tokens_stops']} | {s['errors']} |")
    for k, v in r.get("verdicts", {}).items():
        extra = {kk: (round(vv, 2) if isinstance(vv, float) else vv) for kk, vv in v.items() if kk not in ("per_arm",)}
        out.append(f"\n- **{k}: {v.get('verdict')}** {extra}")
        for pa, pv in v.get("per_arm", {}).items():
            out.append(f"  - {pa}: {{{', '.join(f'{kk}: {round(vv, 2) if isinstance(vv, float) else vv}' for kk, vv in pv.items())}}}")
    for p in r.get("plain", []):
        out.append(f"- {p['plain']} (quality diff {p['quality_diff_pts']:+.1f} pts, run spread {p['spread_pts']:.1f})")
    if "informative" in r:
        out.append(f"- informative (S1 mean < 95%): {r['informative']}")
    if "per_task" in r:
        tids = sorted({t for a in r["per_task"].values() for t in a})
        out.append("\n| Arm | " + " | ".join(tids) + " |")
        out.append("|---|" + "---|" * len(tids))
        for a, d in r["per_task"].items():
            out.append(f"| {a} | " + " | ".join(f"{d.get(t, float('nan')):.1f}" for t in tids) + " |")

# spend
tot = defaultdict(float)
for line in (HERE / "spend.jsonl").read_text().splitlines():
    d = json.loads(line)
    key = ("pilot" if d.get("pilot") else d["test"]) + ("/X" if str(d.get("task", "")).startswith("X") else "") + ("/frozen" if str(d.get("task", "")).startswith("t") else "")
    tot[key] += d["usd"]
out.append("\n### Spend\n")
out.append("| Part | $ |\n|---|---|")
for k, v in sorted(tot.items()):
    out.append(f"| {k} | {v:.2f} |")
out.append(f"| **total** | **{sum(tot.values()):.2f}** |")
(HERE / "tables.md").write_text("\n".join(out) + "\n")
print("\n".join(out))
