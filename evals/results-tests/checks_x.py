"""Hidden checks for Extension X (tasks_x.py). Same helpers and rules as checks.py."""
from __future__ import annotations

import sqlite3
import textwrap

from checks import CASE, R, jload, part, py, words


def check_x1(text):
    h = CASE + textwrap.dedent('''
    from solution import compare as c, max_satisfying as m
    def raises(v):
        try:
            c(v, "1.0.0")
        except ValueError:
            return True
        return False
    chain = ["1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0"]
    case("core", lambda: c("1.10.0", "1.9.0") == 1 and c("2.0.0", "10.0.0") == -1 and c("1.2.3", "1.2.3") == 0)
    case("prerelease_order", lambda: all(c(a, b) == -1 and c(b, a) == 1 for a, b in zip(chain, chain[1:])))
    case("build_ignored", lambda: c("1.0.0+a", "1.0.0+b") == 0 and c("1.0.0-rc.1+x.7", "1.0.0-rc.1") == 0 and c("1.0.0+zzz", "1.0.1") == -1)
    case("invalid_raises", lambda: all(raises(v) for v in ["1.2", "01.2.3", "1.02.3", "1.2.3-01", "1.2.3-a..b", "1.2.3-a_b", "1.2.3+", "v1.2.3", "1.2.3-", "1.2.3.4"]))
    case("edge_valid", lambda: c("1.0.0-0a", "1.0.0-0") == 1 and c("1.0.0-alpha-1", "1.0.0-alpha") == 1 and c("1.0.0-x-y-z.--", "1.0.0-x-y-z.--") == 0 and c("1.0.0-0.3.7", "1.0.0-0.3.10") == -1)
    case("caret", lambda: m(["1.2.3", "1.9.9", "2.0.0", "1.2.2"], "^1.2.3") == "1.9.9" and m(["0.2.3", "0.2.9", "0.3.0"], "^0.2.3") == "0.2.9" and m(["0.0.3", "0.0.4"], "^0.0.3") == "0.0.3")
    case("tilde_ge_exact_none", lambda: m(["1.2.3", "1.2.9", "1.3.0"], "~1.2.3") == "1.2.9" and m(["0.9.0", "1.0.0", "3.1.4"], ">=1.0.0") == "3.1.4" and m(["1.2.3", "1.2.4"], "1.2.3") == "1.2.3" and m(["1.0.0"], "^2.0.0") is None)
    case("prerelease_excluded", lambda: m(["1.2.3", "1.3.0-rc.1"], "^1.2.3") == "1.2.3" and m(["2.0.0-alpha"], ">=1.0.0") is None)
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    keys = ["core", "prerelease_order", "build_ignored", "invalid_raises", "edge_valid", "caret", "tilde_ge_exact_none", "prerelease_excluded"]
    out = [R(f"X1.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in keys]
    exp = ["0.9.12", "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0", "1.0.1-0"]
    got = jload(part(text, "sorted"))
    out.append(R("X1.sorted", got == exp, str(got)[:200]))
    return out


def check_x2(text):
    ac = [l for l in (part(text, "acrostic") or "").splitlines() if l.strip()]
    lp = (part(text, "lipogram") or "").strip()
    se = (part(text, "sentence") or "").strip()
    rv = (part(text, "reverse") or "").strip().strip("`")
    return [
        R("X2.acrostic_letters", len(ac) == 6 and "".join(l.strip()[0] for l in ac) == "SIGNAL", str([l[:12] for l in ac])),
        R("X2.acrostic_7_words", len(ac) == 6 and all(len(l.split()) == 7 for l in ac), str([len(l.split()) for l in ac])),
        R("X2.lipogram_no_e", bool(lp) and "e" not in lp.lower(), str([w for w in lp.split() if "e" in w.lower()][:5])),
        R("X2.lipogram_length", 40 <= words(lp) <= 60 and "\n\n" not in lp, f"words={words(lp)}"),
        R("X2.sentence_12_words", len(se.split()) == 12 and "\n" not in se, f"words={len(se.split())}"),
        R("X2.sentence_3_b", len([w for w in se.split() if w.lstrip("\"'(").lower().startswith("b")]) == 3),
        R("X2.reverse", rv == "6202-noitartsehcro", rv[:40]),
    ]


def check_x3(text):
    a = jload(part(text, "answers"))
    a = a if isinstance(a, dict) else {}
    out = [
        R("X3.zones", a.get("london_time") == "13:30" and a.get("kolkata_time") == "19:00", f"{a.get('london_time')} {a.get('kolkata_time')}"),
        R("X3.business_days", a.get("business_days") == 13, str(a.get("business_days"))),
        R("X3.third_thursday", a.get("third_thursday") == "2027-11-18", str(a.get("third_thursday"))),
        R("X3.elapsed_dst", a.get("elapsed_seconds") == 10800, str(a.get("elapsed_seconds"))),
    ]
    h = CASE + textwrap.dedent('''
    from solution import business_days as f
    H = ["2026-12-25", "2026-12-28", "2027-01-01"]
    case("fn_range", lambda: f("2026-12-18", "2027-01-08", H) == 13 and f("2026-12-19", "2026-12-20", []) == 0 and f("2026-03-02", "2026-03-31", []) == 22)
    case("fn_edges", lambda: f("2026-12-25", "2026-12-25", H) == 0 and f("2026-12-24", "2026-12-24", H) == 1 and f("2026-12-21", "2026-12-27", ["2026-12-26"]) == 5)
    def bad():
        try:
            f("2026-12-02", "2026-12-01", [])
        except ValueError:
            return True
        return False
    case("fn_error", bad)
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out += [R(f"X3.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["fn_range", "fn_edges", "fn_error"]]
    return out


X4_DB = """
CREATE TABLE logins (user_id INTEGER NOT NULL, day TEXT NOT NULL);
INSERT INTO logins VALUES
 (1,'2026-01-01'),(1,'2026-01-02'),(1,'2026-01-02'),(1,'2026-01-03'),(1,'2026-01-05'),(1,'2026-01-06'),
 (2,'2026-01-05'),(2,'2025-12-30'),(2,'2025-12-31'),(2,'2026-01-01'),(2,'2026-01-02'),(2,'2026-01-06'),(2,'2026-01-07'),
 (3,'2026-01-07'),
 (4,'2026-01-03'),(4,'2026-01-03'),(4,'2026-01-11'),(4,'2026-01-10'),
 (5,'2026-01-20'),(5,'2026-01-21'),(5,'2026-01-13'),(5,'2026-01-14');
"""


def _q(q):
    if not q:
        return None, [], "no query"
    con = sqlite3.connect(":memory:")
    con.executescript(X4_DB)
    try:
        cur = con.execute(q.strip().rstrip(";"))
        return [d[0] for d in cur.description or []], [tuple(r) for r in cur.fetchall()], ""
    except Exception as e:
        return None, [], str(e)


def check_x4(text):
    c1, r1, e1 = _q(part(text, "q1"))
    c2, r2, e2 = _q(part(text, "q2"))
    c3, r3, e3 = _q(part(text, "q3"))
    return [
        R("X4.q1_columns", c1 == ["user_id", "longest_streak"], f"{c1} {e1}"),
        R("X4.q1_rows", r1 == [(1, 3), (2, 4), (3, 1), (4, 2), (5, 2)], str(r1)),
        R("X4.q2_rows", c2 == ["user_id", "streak_start"] and r2 == [(1, "2026-01-01"), (2, "2025-12-30"), (3, "2026-01-07"), (4, "2026-01-10"), (5, "2026-01-13")], f"{c2} {r2} {e2}"[:200]),
        R("X4.q3_columns", c3 == ["day", "active_users"], f"{c3} {e3}"),
        R("X4.q3_rows", r3 == [("2026-01-01", 2), ("2026-01-02", 2), ("2026-01-03", 2), ("2026-01-04", 0), ("2026-01-05", 2), ("2026-01-06", 2), ("2026-01-07", 2)], str(r3)[:200]),
    ]


def check_x5(text):
    h = CASE + textwrap.dedent('''
    from solution import parse_duration as p
    def bad(xs):
        for x in xs:
            try:
                p(x)
                return False
            except ValueError:
                pass
        return True
    def ints(pairs):
        return all(p(s) == v and type(p(s)) is int for s, v in pairs)
    case("compact", lambda: ints([("1h30m", 5400), ("90s", 90), ("2d 3h", 183600), ("1H30M", 5400), ("5m", 300), ("1d2h3m4s", 93784)]))
    case("decimals", lambda: ints([("1.5h", 5400), ("0.5m", 30), ("1.25m", 75), ("2.5d", 216000)]))
    case("iso", lambda: ints([("PT45M", 2700), ("P1D", 86400), ("P1DT2H", 93600), ("PT1H30M5S", 5405), ("PT0S", 0)]))
    case("negative", lambda: ints([("-15m", -900), ("-1h30m", -5400)]))
    case("invalid_compact", lambda: bad(["", "h", "1h1h", "1m1h", "1.5.2h", "0.5s", "1h  30m", "--1h", "1x", "1.h", " 1h", "1h ", "1 h"]))
    case("invalid_iso", lambda: bad(["P", "PT", "P1Y", "pt1h", "P1.5D", "PT1M1H", "P1DT", "-PT1H"]))
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out = [R(f"X5.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["compact", "decimals", "iso", "negative", "invalid_compact", "invalid_iso"]]
    a = jload(part(text, "answer"))
    out.append(R("X5.answer", isinstance(a, dict) and a.get("total_seconds") == 196200, str(a)[:100]))
    return out


def _ref_no_adjacent_a(n, k):
    end_a, end_o = 0, 1  # strings of length 0: one empty string, treated as ending in "other"
    for _ in range(n):
        end_a, end_o = end_o, (end_a + end_o) * (k - 1)
    return end_a + end_o - (k - 1) ** n


def check_x6(text):
    a = jload(part(text, "answers"))
    a = a if isinstance(a, dict) else {}
    out = [
        R("X6.strings", a.get("strings") == 24816, str(a.get("strings"))),
        R("X6.tilings", a.get("tilings") == 2731, str(a.get("tilings"))),
        R("X6.divisible", a.get("divisible") == 400000, str(a.get("divisible"))),
    ]
    big = _ref_no_adjacent_a(1000, 3)
    h = CASE + textwrap.dedent(f'''
    import itertools, time
    from solution import no_adjacent_a as f
    def brute(n, k):
        letters = "a" + "bcdefg"[:k - 1]
        return sum(1 for s in itertools.product(letters, repeat=n) if "a" in s and "aa" not in "".join(s))
    case("small", lambda: all(f(n, k) == brute(n, k) for n in range(0, 7) for k in range(1, 5)))
    def fast():
        t = time.time(); v = f(1000, 3); return v == {big} and time.time() - t < 1.0
    case("large_fast", fast)
    case("edges", lambda: f(0, 3) == 0 and f(1, 1) == 1 and f(2, 1) == 0 and f(3, 1) == 0)
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out += [R(f"X6.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["small", "large_fast", "edges"]]
    return out


CHECKS = {"X1-semver": check_x1, "X2-constrained-writing": check_x2, "X3-dates-zones": check_x3,
          "X4-sql-streaks": check_x4, "X5-duration-parser": check_x5, "X6-counting": check_x6}
N_REQ = {"X1-semver": 9, "X2-constrained-writing": 7, "X3-dates-zones": 7, "X4-sql-streaks": 5, "X5-duration-parser": 7, "X6-counting": 6}


def check(task_id, text):
    try:
        out = CHECKS[task_id](text or "")
        assert len(out) == N_REQ[task_id]
        return out
    except Exception as e:
        return [{"req": f"{task_id}.r{i + 1}", "ok": False, "detail": "checker_error " + repr(e)[:200]} for i in range(N_REQ[task_id])]
