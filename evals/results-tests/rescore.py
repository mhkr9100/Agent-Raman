"""Rescore every saved output with the current checks; keep the previous scores as scores_v1 the first time.
Prints every requirement whose result changed."""
import glob, json, sys
sys.path.insert(0, ".")
import checks, checks_c, checks_x
for f in sorted(glob.glob("raw/[BCX]/*/run*/*.json")):
    d = json.load(open(f))
    fn = checks_x.check if d["kind"] == "x" else (checks.check if d["kind"] == "b" else checks_c.check)
    new = fn(d["task"], d.get("text", ""))
    old = d.get("scores_v1", d["scores"])
    changed = [(o["req"], o["ok"], n["ok"]) for o, n in zip(old, new) if o["ok"] != n["ok"]]
    if changed:
        print(f, changed)
        d.setdefault("scores_v1", old)
    d["scores"] = new
    if d.get("raw_concat") is not None:
        d["scores_raw_concat"] = fn(d["task"], d["raw_concat"])
    json.dump(d, open(f, "w"), indent=1)
