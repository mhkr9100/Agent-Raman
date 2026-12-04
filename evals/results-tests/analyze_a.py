"""Scores Test A against the pre-registered rule. Writes results_a.json and prints tables."""
import json
import statistics as st
from pathlib import Path

HERE = Path(__file__).resolve().parent
d = json.loads((HERE / "raw/test_a_results.json").read_text())
items = {i["id"]: i for i in d["items"]}
POS = [k for k, v in items.items() if not v["expect_none"]]
NEG = [k for k, v in items.items() if v["expect_none"]]


def per_run(arm, key="correct"):
    runs = sorted({r["run"] for r in d["results"] if r["arm"] == arm})
    out = []
    for k in runs:
        rs = [r for r in d["results"] if r["arm"] == arm and r["run"] == k]
        top1 = sum(1 for r in rs if r["need"] in POS and r.get(key))
        none = sum(1 for r in rs if r["need"] in NEG and r.get(key))
        usd = sum(r.get("usd") or 0 for r in rs) / len(rs)
        secs = st.median(r.get("seconds") or 0 for r in rs)
        unparsed = sum(1 for r in rs if r.get("pick") in ("UNPARSED", "ERROR"))
        out.append({"run": k, "top1": top1, "none": none, "usd_per_decision": usd, "median_seconds": secs, "unparsed_or_error": unparsed})
    return out


def summary(runs):
    f = lambda key: {"mean": st.mean(r[key] for r in runs), "min": min(r[key] for r in runs), "max": max(r[key] for r in runs)}
    return {"runs": len(runs), "top1": f("top1"), "none": f("none"), "usd_per_decision": f("usd_per_decision"),
            "median_seconds": f("median_seconds"), "unparsed_or_error": sum(r["unparsed_or_error"] for r in runs)}


arms = {"haiku": per_run("haiku"), "sonnet": per_run("sonnet"), "jev": per_run("jev"),
        "jev_threshold_0.5 (secondary)": per_run("jev", "correct_alt"), "binder_rank1_baseline": per_run("binder_rank1_baseline")}
S = {a: summary(r) for a, r in arms.items()}

llm = sorted(["haiku", "sonnet"], key=lambda a: (-S[a]["top1"]["mean"], -S[a]["none"]["mean"], S[a]["usd_per_decision"]["mean"]))
best = llm[0]
B, J = S[best], S["jev"]


def rule(j_top1, b_top1, j_none, b_none):
    return (j_top1 >= b_top1 - 1) and (J["usd_per_decision"]["mean"] <= B["usd_per_decision"]["mean"] / 10 or
                                       J["median_seconds"]["mean"] <= B["median_seconds"]["mean"] / 2) and (j_none >= b_none)


at_mean = rule(J["top1"]["mean"], B["top1"]["mean"], J["none"]["mean"], B["none"]["mean"])
fav = rule(J["top1"]["max"], B["top1"]["min"], J["none"]["max"], B["none"]["min"])
unfav = rule(J["top1"]["min"], B["top1"]["max"], J["none"]["min"], B["none"]["max"])
verdict = "inconclusive" if fav != unfav else ("pass" if fav else "fail")

# per-need detail for transparency
detail = {}
for r in d["results"]:
    detail.setdefault(r["need"], {}).setdefault(r["arm"], []).append(
        {"run": r["run"], "correct": r.get("correct"), "pick": r.get("pick"), "noul": r.get("noul"), "choice": r.get("choice")})

out = {"n_positive": len(POS), "n_none": len(NEG), "dropped": d["dropped"], "summary": S, "best_llm_arm": best,
       "rule": {"at_mean": at_mean, "favourable": fav, "unfavourable": unfav, "verdict": verdict,
                "cost_ratio_best_over_jev": B["usd_per_decision"]["mean"] / J["usd_per_decision"]["mean"],
                "latency_ratio_best_over_jev": B["median_seconds"]["mean"] / J["median_seconds"]["mean"]},
       "per_need": detail}
(HERE / "results_a.json").write_text(json.dumps(out, indent=1))
print(f"positives {len(POS)}  nones {len(NEG)}  best LLM arm: {best}")
for a, s in S.items():
    print(f"{a:32} top1 {s['top1']['mean']:5.2f} [{s['top1']['min']}-{s['top1']['max']}]  none {s['none']['mean']:4.2f} [{s['none']['min']}-{s['none']['max']}]"
          f"  $/dec {s['usd_per_decision']['mean']:.6f}  med s {s['median_seconds']['mean']:.2f}  unparsed {s['unparsed_or_error']}")
print(out["rule"])
