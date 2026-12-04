"""Scores Tests B and C against the pre-registered rules (PLAN.md) and writes results_bc.json.
Quality = requirements passed / requirements scored, pooled over the task set, per run.
Cost = total dollars of the arm over the task set, per run. Speed = wall seconds per task.
Noise band = [min, max] over runs. Inconclusive when the favourable and unfavourable extremes disagree."""
import json
import statistics as st
from pathlib import Path

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
DEV = [f"B0{i}" for i in range(1, 10)]
HOLD = ["B10", "B11", "B12"]


def load(test, arm):
    out = {}
    base = RAW / test / arm
    if not base.exists():
        return out
    for f in sorted(base.glob("run*/*.json")):
        d = json.loads(f.read_text())
        out.setdefault(d["run"], {})[d["task"]] = d
    return out


def runs_stats(runs, tasks_prefix, kind="b", score_key="scores"):
    """Per-run aggregates over the tasks whose id starts with one of tasks_prefix (None = all of that kind)."""
    rows = []
    for k, tasks in sorted(runs.items()):
        sel = [d for tid, d in tasks.items() if d["kind"] == kind and (tasks_prefix is None or tid[:3] in tasks_prefix)]
        if not sel:
            continue
        passed = total = 0
        for d in sel:
            sc = [s for s in d.get(score_key, d["scores"]) if s.get("scored", True)]
            passed += sum(1 for s in sc if s["ok"])
            total += len(sc)
        usd = sum(d["usd"] or 0 for d in sel)
        secs = [d["seconds"] for d in sel if d.get("seconds") is not None]
        maxtok = sum(1 for d in sel for c in d["calls"] if c.get("stop") == "max_tokens")
        rows.append({"run": k, "tasks": len(sel), "passed": passed, "total": total, "pct": 100 * passed / total if total else 0,
                     "usd": usd, "usd_per_pass": usd / passed if passed else None, "sec_mean": st.mean(secs) if secs else None,
                     "sec_median": st.median(secs) if secs else None, "max_tokens_stops": maxtok,
                     "errors": sum(1 for d in sel if d.get("error"))})
    return rows


def band(rows, key):
    v = [r[key] for r in rows if r[key] is not None]
    return {"mean": st.mean(v), "min": min(v), "max": max(v)} if v else None


def summarise(rows):
    if not rows:
        return None
    return {"runs": len(rows), "tasks": rows[0]["tasks"], "requirements": rows[0]["total"],
            "quality_pct": band(rows, "pct"), "cost_usd": band(rows, "usd"), "usd_per_passed_req": band(rows, "usd_per_pass"),
            "sec_per_task_mean": band(rows, "sec_mean"), "sec_per_task_median": band(rows, "sec_median"),
            "max_tokens_stops": sum(r["max_tokens_stops"] for r in rows), "errors": sum(r["errors"] for r in rows), "per_run": rows}


def three_way(rule, test_arm, comp, Sx):
    """rule(q_test, q_comp) -> bool, evaluated at means and at both extremes."""
    qt, qc = Sx[test_arm]["quality_pct"], Sx[comp]["quality_pct"]
    m, fav, unf = rule(qt["mean"], qc["mean"]), rule(qt["max"], qc["min"]), rule(qt["min"], qc["max"])
    return {"at_mean": m, "favourable": fav, "unfavourable": unf, "verdict": "inconclusive" if fav != unf else ("pass" if fav else "fail")}


def cost(Sx, a):
    return Sx[a]["cost_usd"]["mean"]


def compare(Sx, a, b):
    qa, qb = Sx[a]["quality_pct"], Sx[b]["quality_pct"]
    spread = max(qa["max"] - qa["min"], qb["max"] - qb["min"])
    d = qa["mean"] - qb["mean"]
    cr = cost(Sx, a) / cost(Sx, b)
    sr = Sx[a]["sec_per_task_mean"]["mean"] / Sx[b]["sec_per_task_mean"]["mean"]
    qual = "same quality (within noise)" if abs(d) <= spread else (f"better quality (+{d:.1f} pts)" if d > 0 else f"worse quality ({d:.1f} pts)")
    costs = f"{cr:.2f}x the cost" if cr >= 1 else f"{100 * (1 - cr):.0f}% cheaper"
    speed = f"{sr:.2f}x the wall time" if sr >= 1 else f"{100 * (1 - sr):.0f}% faster"
    return {"quality_diff_pts": d, "spread_pts": spread, "cost_ratio": cr, "time_ratio": sr, "plain": f"{a} vs {b}: {qual}, {costs}, {speed}"}


def main():
    B = {a: load("B", a) for a in ["S1", "O", "H1", "OJ"]}
    C = {a: load("C", a) for a in ["A", "R", "H1", "S1"]}
    res = {}
    for split, pref in [("all", None), ("dev", DEV), ("holdout", HOLD)]:
        Sx = {a: summarise(runs_stats(B[a], pref)) for a in B}
        Sx.update({f"C_{a}": summarise(runs_stats(C[a], pref)) for a in ["A", "R"]})
        Sx["O_raw_concat (diagnostic)"] = summarise(runs_stats(B["O"], pref, score_key="scores_raw_concat"))
        Sx["OJ_raw_concat (diagnostic)"] = summarise(runs_stats(B["OJ"], pref, score_key="scores_raw_concat"))
        Sx = {k: v for k, v in Sx.items() if v}
        r = {"arms": Sx, "verdicts": {}, "plain": []}
        if all(k in Sx for k in ["S1", "O"]):
            cs1 = cost(Sx, "S1")
            for arm in ["O", "OJ"]:
                if arm in Sx:
                    ca = cost(Sx, arm)
                    rule = lambda q, s1, ca=ca: (q >= s1 and ca <= 1.5 * cs1) or (q - s1 >= 10 and ca < 3 * cs1)
                    r["verdicts"][f"TestB_{arm}_vs_S1"] = three_way(rule, arm, "S1", Sx) | {"cost_ratio": ca / cs1}
            for a, b in [("O", "S1"), ("OJ", "S1"), ("H1", "S1"), ("O", "H1"), ("OJ", "O")]:
                if a in Sx and b in Sx:
                    r["plain"].append(compare(Sx, a, b))
        if all(k in Sx for k in ["S1", "C_A", "C_R"]):
            cs1 = cost(Sx, "S1")
            sub = {}
            for arm in ["C_A", "C_R"]:
                ca = cost(Sx, arm)
                rule = lambda q, s1, ca=ca: q >= 0.9 * s1 and ca <= 0.6 * cs1
                sub[arm] = three_way(rule, arm, "S1", Sx) | {"cost_ratio_vs_S1": ca / cs1}
            fav = sub["C_A"]["favourable"] or sub["C_R"]["favourable"]
            unf = sub["C_A"]["unfavourable"] or sub["C_R"]["unfavourable"]
            r["verdicts"]["TestC_advisor_pattern_real"] = {"per_arm": sub, "verdict": "inconclusive" if fav != unf else ("pass" if fav else "fail")}
            cA, cR = cost(Sx, "C_A"), cost(Sx, "C_R")
            rule2 = lambda qr, qa: (qr - qa >= 10) or (qr >= qa and cR <= 0.8 * cA)
            r["verdicts"]["TestC_agent_raman_adds_value"] = three_way(rule2, "C_R", "C_A", Sx) | {"cost_ratio_R_over_A": cR / cA}
            for a, b in [("C_A", "S1"), ("C_R", "S1"), ("C_R", "C_A"), ("C_A", "H1"), ("C_R", "H1")]:
                if b in Sx:
                    r["plain"].append(compare(Sx, a, b))
        res[f"B_tasks_{split}"] = r
    # Frozen requests (secondary, proxy checks only)
    Fx = {a: summarise(runs_stats(C[a], None, kind="frozen")) for a in C}
    Fx = {k: v for k, v in Fx.items() if v}
    rf = {"arms": Fx, "verdicts": {}, "plain": []}
    if all(k in Fx for k in ["S1", "A", "R"]):
        cs1 = cost(Fx, "S1")
        sub = {}
        for arm in ["A", "R"]:
            ca = cost(Fx, arm)
            sub[arm] = three_way(lambda q, s1, ca=ca: q >= 0.9 * s1 and ca <= 0.6 * cs1, arm, "S1", Fx) | {"cost_ratio_vs_S1": ca / cs1}
        fav = sub["A"]["favourable"] or sub["R"]["favourable"]
        unf = sub["A"]["unfavourable"] or sub["R"]["unfavourable"]
        rf["verdicts"]["advisor_pattern_real (secondary)"] = {"per_arm": sub, "verdict": "inconclusive" if fav != unf else ("pass" if fav else "fail")}
        cA, cR = cost(Fx, "A"), cost(Fx, "R")
        rf["verdicts"]["agent_raman_adds_value (secondary)"] = three_way(lambda qr, qa: (qr - qa >= 10) or (qr >= qa and cR <= 0.8 * cA), "R", "A", Fx) | {"cost_ratio_R_over_A": cR / cA}
        for a, b in [("A", "S1"), ("R", "S1"), ("R", "A"), ("H1", "S1"), ("A", "H1"), ("R", "H1")]:
            if a in Fx and b in Fx:
                rf["plain"].append(compare(Fx, a, b))
    res["frozen_requests_secondary"] = rf
    # Extension X (Amendment 3): same rules on the harder tasks
    X = {a: load("X", a) for a in ["S1", "O", "H1", "A", "R"]}
    Xx = {a: summarise(runs_stats(X[a], None, kind="x")) for a in X}
    Xx["O_raw_concat (diagnostic)"] = summarise(runs_stats(X["O"], None, kind="x", score_key="scores_raw_concat"))
    Xx = {k: v for k, v in Xx.items() if v}
    rx = {"arms": Xx, "verdicts": {}, "plain": []}
    if "S1" in Xx:
        rx["informative"] = Xx["S1"]["quality_pct"]["mean"] < 95
    if all(k in Xx for k in ["S1", "O"]):
        cs1 = cost(Xx, "S1"); ca = cost(Xx, "O")
        rx["verdicts"]["X_orchestration_O_vs_S1"] = three_way(lambda q, s1: (q >= s1 and ca <= 1.5 * cs1) or (q - s1 >= 10 and ca < 3 * cs1), "O", "S1", Xx) | {"cost_ratio": ca / cs1}
    if all(k in Xx for k in ["S1", "A"]):
        cs1 = cost(Xx, "S1")
        sub = {}
        for arm in [x for x in ["A", "R"] if x in Xx]:
            ca = cost(Xx, arm)
            sub[arm] = three_way(lambda q, s1, ca=ca: q >= 0.9 * s1 and ca <= 0.6 * cs1, arm, "S1", Xx) | {"cost_ratio_vs_S1": ca / cs1}
        fav = any(v["favourable"] for v in sub.values()); unf = any(v["unfavourable"] for v in sub.values())
        rx["verdicts"]["X_advisor_pattern_real"] = {"per_arm": sub, "verdict": "inconclusive" if fav != unf else ("pass" if fav else "fail")}
        if "R" in Xx:
            cA, cR = cost(Xx, "A"), cost(Xx, "R")
            rx["verdicts"]["X_agent_raman_adds_value"] = three_way(lambda qr, qa: (qr - qa >= 10) or (qr >= qa and cR <= 0.8 * cA), "R", "A", Xx) | {"cost_ratio_R_over_A": cR / cA}
    for a, b in [("O", "S1"), ("H1", "S1"), ("O", "H1"), ("A", "S1"), ("R", "S1"), ("R", "A"), ("A", "H1"), ("R", "H1")]:
        if a in Xx and b in Xx:
            rx["plain"].append(compare(Xx, a, b))
    # per-task pass rates for the extension (mean over runs), to show where arms differ
    rx["per_task"] = {a: {tid: st.mean(sum(1 for s in X[a][k][tid]["scores"] if s["ok"]) for k in X[a] if tid in X[a][k]) for tid in sorted({t for k in X[a] for t in X[a][k]})} for a in X if X[a]}
    res["extension_X"] = rx
    (HERE / "results_bc.json").write_text(json.dumps(res, indent=1))
    for name, r in res.items():
        print(f"\n=== {name}")
        for a, s in r["arms"].items():
            q, c, t = s["quality_pct"], s["cost_usd"], s["sec_per_task_mean"]
            pp = s["usd_per_passed_req"]
            print(f"  {a:28} runs {s['runs']} req {s['requirements']:3}  quality {q['mean']:5.1f}% [{q['min']:.1f}-{q['max']:.1f}]  "
                  f"cost ${c['mean']:.3f} [{c['min']:.3f}-{c['max']:.3f}]  $/pass {pp['mean'] if pp else float('nan'):.4f}  "
                  f"s/task {t['mean']:.1f} [{t['min']:.1f}-{t['max']:.1f}]  maxtok {s['max_tokens_stops']} err {s['errors']}")
        for k, v in r["verdicts"].items():
            print(f"  VERDICT {k}: {v.get('verdict')}  {({kk: vv for kk, vv in v.items() if kk != 'per_arm'})}")
            if "per_arm" in v:
                for pa, pv in v["per_arm"].items():
                    print(f"      {pa}: {pv}")
        for p in r["plain"]:
            print(f"  - {p['plain']}  (diff {p['quality_diff_pts']:.1f} pts, spread {p['spread_pts']:.1f})")


if __name__ == "__main__":
    main()
