"""Hidden automatic checks for the Test B tasks (also used in Test C). Written 2026-12-04 before any
paid call. Never shown to any arm. Each check returns one result per requirement: pass or fail.
Model code runs in a fresh temporary directory, in a separate `python3 -I` / `bash` process with a timeout.
"""
from __future__ import annotations

import json
import math
import os
import re
import sqlite3
import subprocess
import tempfile
import textwrap
import time
import tomllib
from pathlib import Path

# ── helpers ───────────────────────────────────────────────────────────────────────────────────────────

def part(text: str, name: str) -> str | None:
    hits = re.findall(r'<part\s+name\s*=\s*["\']?' + re.escape(name) + r'["\']?\s*>(.*?)</part>', text or "", re.S)
    if not hits:
        return None
    body = hits[-1].strip()
    m = re.fullmatch(r"```[\w.+-]*[ \t]*\n(.*?)\n?```", body, re.S)
    return (m.group(1) if m else body).strip("\n")


def jload(s: str | None):
    if s is None:
        return None
    try:
        return json.loads(s)
    except Exception:
        return None


def words(s: str) -> int:
    return len(s.split())


def run(cmd: list[str], files: dict[str, str], timeout: int = 20, setup=None) -> tuple[int, str, str, Path]:
    d = Path(tempfile.mkdtemp(prefix="rt-check-"))
    for name, body in files.items():
        (d / name).write_text(body)
    if setup:
        setup(d)
    try:
        p = subprocess.run(cmd, cwd=d, capture_output=True, text=True, timeout=timeout,
                           env={"PATH": "/usr/bin:/bin", "HOME": str(d), "LC_ALL": "C.UTF-8"})
        return p.returncode, p.stdout, p.stderr, d
    except subprocess.TimeoutExpired:
        return -9, "", "timeout", d


def py(code: str, harness: str, timeout: int = 20) -> dict:
    """Runs harness (which imports solution) and returns the JSON it prints last, or {'_error': ...}."""
    rc, out, err, _ = run(["python3", "-I", "harness.py"], {"solution.py": code or "", "harness.py": harness}, timeout)
    lines = [l for l in out.strip().splitlines() if l.strip()]
    if lines:
        try:
            return json.loads(lines[-1])
        except Exception:
            pass
    return {"_error": (err or out)[-400:] or f"rc={rc}"}


def R(req: str, ok: bool, detail: str = "") -> dict:
    return {"req": req, "ok": bool(ok), "detail": detail[:300]}


# Each harness guards every case so one crash fails only its own requirement.
CASE = textwrap.dedent('''
import json, sys
sys.path.insert(0, ".")
res = {}
def case(name, fn):
    try:
        res[name] = fn()
    except BaseException as e:
        res[name] = "EXC:" + type(e).__name__
''')

# ── B01 ───────────────────────────────────────────────────────────────────────────────────────────────

B01_REF = '''
def merge_intervals(intervals):
    """Merge overlapping or touching intervals.
    Args: intervals, a list of (start, end) tuples. Returns a new sorted list of tuples."""
    for s, e in intervals:
        if s > e:
            raise ValueError("start > end")
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out
'''
B01_MUT_TOUCH = B01_REF.replace("s <= out[-1][1]", "s < out[-1][1]")
B01_MUT_SORT = B01_REF.replace("for s, e in sorted(intervals):", "for s, e in intervals:")


def _run_tests(sol: str, tests: str) -> tuple[int, int, str]:
    harness = CASE + textwrap.dedent('''
    import importlib.util, inspect
    spec = importlib.util.spec_from_file_location("t", "tests_mod.py")
    m = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(m)
    except BaseException as e:
        print(json.dumps({"_error": "import " + type(e).__name__})); raise SystemExit
    names = [n for n, f in inspect.getmembers(m, inspect.isfunction) if n.startswith("test_") and f.__module__ == "t"]
    ok = 0
    for n in names:
        try:
            getattr(m, n)(); ok += 1
        except BaseException:
            pass
    print(json.dumps({"n": len(names), "ok": ok}))
    ''')
    rc, out, err, _ = run(["python3", "-I", "harness.py"], {"solution.py": sol, "tests_mod.py": tests or "", "harness.py": harness})
    try:
        d = json.loads(out.strip().splitlines()[-1])
        return d.get("n", -1), d.get("ok", -1), d.get("_error", "")
    except Exception:
        return -1, -1, (err or out)[-200:]


def check_b01(text: str) -> list[dict]:
    code, tests = part(text, "code"), part(text, "tests")
    h = CASE + textwrap.dedent('''
    from solution import merge_intervals as f
    case("basic", lambda: f([(1, 3), (2, 6), (8, 10)]) == [(1, 6), (8, 10)])
    case("touch_unsorted", lambda: f([(1, 2), (2, 3)]) == [(1, 3)] and f([(5, 6), (1, 2)]) == [(1, 2), (5, 6)])
    case("empty_nested", lambda: f([]) == [] and f([(1, 10), (2, 3)]) == [(1, 10)])
    def bad():
        try:
            f([(3, 1)])
        except ValueError:
            return True
        return False
    case("valueerror", bad)
    def nomut():
        x = [(5, 6), (1, 2), (2, 4)]
        y = list(x)
        r = f(x)
        return x == y and isinstance(r, list) and all(isinstance(t, tuple) for t in r)
    case("no_mutation_tuples", nomut)
    import ast, inspect, solution
    def doc():
        d = ast.get_docstring(ast.parse(inspect.getsource(solution)).body[[i for i, n in enumerate(ast.parse(inspect.getsource(solution)).body) if isinstance(n, ast.FunctionDef) and n.name == "merge_intervals"][0]])
        return bool(d) and len([l for l in d.splitlines() if l.strip()]) >= 2
    case("docstring", doc)
    print(json.dumps(res))
    ''')
    r = py(code, h) if code else {"_error": "no code part"}
    out = [R(f"B01.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in
           ["basic", "touch_unsorted", "empty_nested", "valueerror", "no_mutation_tuples", "docstring"]]
    if tests is None:
        out += [R("B01.three_tests", False, "no tests part"), R("B01.tests_pass", False, "no tests part"), R("B01.tests_catch_mutant", False, "no tests part")]
        return out
    n, ok_own, e1 = _run_tests(code or "", tests)
    _, ok_ref, e2 = _run_tests(B01_REF, tests)
    _, ok_m1, _ = _run_tests(B01_MUT_TOUCH, tests)
    _, ok_m2, _ = _run_tests(B01_MUT_SORT, tests)
    out.append(R("B01.three_tests", n == 3, f"n={n} {e1}"))
    out.append(R("B01.tests_pass", n == 3 and ok_own == n and ok_ref == n, f"own={ok_own} ref={ok_ref} {e2}"))
    out.append(R("B01.tests_catch_mutant", n > 0 and ok_ref == n and (ok_m1 < n or ok_m2 < n), f"m_touch={ok_m1} m_sort={ok_m2} of {n}"))
    return out


# ── B02 ───────────────────────────────────────────────────────────────────────────────────────────────

B02_EXPECT = [
    {"order_id": 1001, "customer": "Alice Smith", "date": "2025-03-04", "amount": 1200.50},
    {"order_id": 1003, "customer": "Carol White", "date": "2025-03-05", "amount": 15.0},
    {"order_id": 1004, "customer": "Alice Smith", "date": "2025-03-05", "amount": 300.0},
    {"order_id": 1002, "customer": "Bob Jones", "date": "2025-04-03", "amount": 89.99},
]


def check_b02(text: str) -> list[dict]:
    rows = jload(part(text, "json"))
    ok_arr = isinstance(rows, list) and all(isinstance(x, dict) for x in rows)
    by = {}
    if ok_arr:
        for x in rows:
            try:
                by[int(x.get("order_id"))] = x
            except Exception:
                pass
    exp = {e["order_id"]: e for e in B02_EXPECT}
    ids_ok = ok_arr and len(rows) == 4 and set(by) == set(exp)

    def all_field(f, cmp):
        return ids_ok and all(cmp(by[i].get(f), exp[i][f]) for i in exp)

    num = lambda a, b: isinstance(a, (int, float)) and not isinstance(a, bool) and abs(a - b) < 1e-6
    out = [
        R("B02.valid_json_array", ok_arr),
        R("B02.right_rows", ids_ok, f"ids={sorted(by)}"),
        R("B02.amounts", all_field("amount", num)),
        R("B02.dates", all_field("date", lambda a, b: a == b)),
        R("B02.names", all_field("customer", lambda a, b: a == b)),
        R("B02.order", ok_arr and [x.get("order_id") for x in rows] == [1001, 1003, 1004, 1002] and all(isinstance(x.get("order_id"), int) for x in rows)),
    ]
    sk = jload(part(text, "skipped"))
    out.append(R("B02.skipped", isinstance(sk, list) and [int(x) for x in sk if str(x).isdigit()] == [1005] and len(sk) == 1, str(sk)))
    s = part(text, "summary") or ""
    out.append(R("B02.summary_shape", bool(s) and "\n\n" not in s.strip() and words(s) <= 80, f"words={words(s)}"))
    out.append(R("B02.summary_count_total", re.search(r"\b(4|four)\b", s, re.I) is not None and re.search(r"1,?605\.49", s) is not None))
    out.append(R("B02.summary_top_customer", "Alice Smith" in s and re.search(r"1,?500\.50", s) is not None))
    return out


# ── B03 ───────────────────────────────────────────────────────────────────────────────────────────────

def _cron_ok(line: str) -> tuple[bool, bool, str]:
    line = (line or "").strip().splitlines()
    line = [l for l in line if l.strip() and not l.strip().startswith("#")]
    if len(line) != 1:
        return False, False, f"{len(line)} non-comment lines"
    f = line[0].split()
    if len(f) < 6:
        return False, False, "fewer than 6 fields"
    mi, hr, dom, mon, dow = f[:5]
    cmd = " ".join(f[5:])

    def expand(field, lo, hi, names=None):
        vals = set()
        for p in field.split(","):
            p2 = p.upper()
            if names:
                for i, n in enumerate(names):
                    p2 = p2.replace(n, str(i))
            m = re.fullmatch(r"(\d+)-(\d+)", p2)
            if m:
                vals |= set(range(int(m.group(1)), int(m.group(2)) + 1))
            elif p2.isdigit():
                vals.add(int(p2))
            else:
                return None
        return vals

    dows = expand(dow, 0, 7, ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"])
    sched = mi == "45" and expand(hr, 0, 23) == {7, 19} and dom == "*" and mon == "*" and dows is not None and (dows - {0, 7}) == {1, 2, 3, 4, 5} and not (dows & {0, 6, 7})
    return sched, cmd.startswith("/opt/cleanup.sh /var/log/myapp"), line[0]


def _b03_fixture(d: Path) -> None:
    t = d / "logs"
    (t / "sub").mkdir(parents=True)
    (t / "archive.log").mkdir()
    old = time.time() - 20 * 86400
    for name in ["old1.log", "old file.log", "new.log", "old.txt", "sub/old.log", "x.log.bak", "ten.log"]:
        (t / name).write_text("x")
    for name in ["old1.log", "old file.log", "old.txt", "sub/old.log", "x.log.bak"]:
        os.utime(t / name, (old, old))
    os.utime(t / "new.log", (time.time() - 2 * 86400,) * 2)
    os.utime(t / "ten.log", (time.time() - 10 * 86400,) * 2)
    os.utime(t / "archive.log", (old, old))


def check_b03(text: str) -> list[dict]:
    script, cron, expl = part(text, "script"), part(text, "cron"), part(text, "explanation")
    sched, cmd, line = _cron_ok(cron or "")
    out = [R("B03.cron_schedule", sched, line), R("B03.cron_command", cmd, line)]
    if not script:
        return out + [R(f"B03.{k}", False, "no script") for k in ["bash_parses", "deletes_old_logs", "keeps_others", "prints_count", "bad_dir"]] + [R("B03.explanation", bool(expl) and words(expl) <= 40 and "14" in expl)]
    rc, _, err, _ = run(["bash", "-n", "cleanup.sh"], {"cleanup.sh": script})
    out.append(R("B03.bash_parses", rc == 0, err))
    rc, so, se, d = run(["bash", "cleanup.sh", "logs"], {"cleanup.sh": script}, setup=_b03_fixture)
    t = d / "logs"
    gone = lambda n: not (t / n).exists()
    out.append(R("B03.deletes_old_logs", gone("old1.log") and gone("old file.log"), f"rc={rc} {se[-150:]}"))
    out.append(R("B03.keeps_others", all((t / n).exists() for n in ["new.log", "old.txt", "sub/old.log", "x.log.bak", "ten.log", "archive.log"])))
    last = [l for l in so.strip().splitlines() if l.strip()]
    out.append(R("B03.prints_count", bool(last) and last[-1].strip() == "deleted 2", last[-1] if last else ""))
    rc2, so2, se2, d2 = run(["bash", "cleanup.sh", "no-such-dir"], {"cleanup.sh": script, "keep.log": "x"})
    out.append(R("B03.bad_dir", rc2 == 1 and se2.strip() != "" and (d2 / "keep.log").exists(), f"rc={rc2}"))
    out.append(R("B03.explanation", bool(expl) and words(expl) <= 40 and "14" in expl, f"words={words(expl or '')}"))
    return out


# ── B04 ───────────────────────────────────────────────────────────────────────────────────────────────

def check_b04(text: str) -> list[dict]:
    f = jload(part(text, "facts")) or {}
    a = jload(part(text, "answers")) or {}
    f = f if isinstance(f, dict) else {}
    a = a if isinstance(a, dict) else {}
    near = lambda x, y, tol: isinstance(x, (int, float)) and not isinstance(x, bool) and abs(x - y) <= tol
    founders = f.get("founders")
    return [
        R("B04.years", f.get("founded_year") == 2011 and f.get("ipo_year") == 2021),
        R("B04.founders", isinstance(founders, list) and sorted(founders) == ["Liis Tamm", "Mart Kask"], str(founders)),
        R("B04.hq", f.get("hq_city_now") == "Lisbon", str(f.get("hq_city_now"))),
        R("B04.ceo", f.get("ceo") == "Ana Ribeiro", str(f.get("ceo"))),
        R("B04.revenues", near(f.get("revenue_2023_eur_m"), 48.2, 1e-6) and near(f.get("revenue_2024_eur_m"), 61.7, 1e-6)),
        R("B04.employees", f.get("employees_end_2024") == 365),
        R("B04.growth", near(a.get("revenue_growth_pct_2024"), 28.0, 0.05), str(a.get("revenue_growth_pct_2024"))),
        R("B04.rev_per_employee", near(a.get("revenue_per_employee_2024_eur"), 169041, 1.0), str(a.get("revenue_per_employee_2024_eur"))),
        R("B04.years_to_ipo", a.get("years_founding_to_ipo") == 10),
        R("B04.headcount_added", a.get("headcount_added_2024") == 55),
        R("B04.gap", near(a.get("revenue_gap_to_northgrid_2024_eur_m"), 13.3, 0.05), str(a.get("revenue_gap_to_northgrid_2024_eur_m"))),
    ]


# ── B05 ───────────────────────────────────────────────────────────────────────────────────────────────

B05_DB = """
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date TEXT NOT NULL, amount REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid', 'refunded', 'pending')));
INSERT INTO customers VALUES (1,'Ada'),(2,'Bo'),(3,'Cy'),(4,'Di'),(5,'Ed');
INSERT INTO orders VALUES
 (1,1,'2024-12-30',500,'paid'),(2,1,'2025-01-05',120,'paid'),(3,1,'2025-02-11',80,'refunded'),
 (4,2,'2025-01-20',300,'paid'),(5,2,'2025-03-02',50,'paid'),(6,3,'2025-02-14',90,'paid'),
 (7,3,'2025-02-20',400,'refunded'),(8,3,'2025-03-15',60,'paid'),(9,4,'2025-04-01',200,'pending'),
 (10,4,'2025-04-03',100,'paid'),(11,5,'2025-05-09',700,'refunded'),(12,5,'2025-05-10',20,'paid'),
 (13,2,'2025-03-30',10,'refunded'),(14,4,'2026-01-02',900,'paid'),(15,5,'2026-01-03',30,'refunded');
"""


def _sql(q: str | None):
    if not q:
        return None, [], "no query"
    con = sqlite3.connect(":memory:")
    con.executescript(B05_DB)
    try:
        cur = con.execute(q.strip().rstrip(";"))
        return [d[0] for d in cur.description or []], cur.fetchall(), ""
    except Exception as e:
        return None, [], str(e)


def check_b05(text: str) -> list[dict]:
    c1, r1, e1 = _sql(part(text, "q1"))
    c2, r2, e2 = _sql(part(text, "q2"))
    rows_eq = lambda got, exp: len(got) == len(exp) and all(len(g) == len(x) and all((abs(a - b) < 1e-6) if isinstance(b, (int, float)) and isinstance(a, (int, float)) else a == b for a, b in zip(g, x)) for g, x in zip(got, exp))
    out = [
        R("B05.q1_runs_columns", c1 == ["customer_name", "total_paid"], f"{c1} {e1}"),
        R("B05.q1_rows", rows_eq(r1, [("Bo", 350), ("Cy", 150), ("Ada", 120)]), str(r1)[:200]),
        R("B05.q2_runs_columns", c2 == ["month", "refunds"], f"{c2} {e2}"),
        R("B05.q2_rows", rows_eq(r2, [("2025-02", 2), ("2025-03", 1), ("2025-05", 1)]), str(r2)[:200]),
    ]
    idx = part(text, "index") or ""
    con = sqlite3.connect(":memory:")
    con.executescript(B05_DB)
    ok_idx = False
    try:
        if len([s for s in idx.split(";") if s.strip()]) == 1 and re.match(r"\s*CREATE\s+(UNIQUE\s+)?INDEX", idx, re.I):
            con.execute(idx.strip().rstrip(";"))
            cols = []
            for (name,) in con.execute("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='orders'"):
                cols += [r[2] for r in con.execute(f"PRAGMA index_info('{name}')")]
            ok_idx = {"status", "order_date"} <= set(cols)
    except Exception:
        ok_idx = False
    out.append(R("B05.index", ok_idx, idx[:120]))
    ex = part(text, "explanation") or ""
    out.append(R("B05.explanation", 0 < words(ex) <= 50, f"words={words(ex)}"))
    return out


# ── B06 ───────────────────────────────────────────────────────────────────────────────────────────────

B06_POS = ["ABC-1234", "XYZ-9000", "QRS-1000-R1", "AAA-5555-R9", "MNO-2468", "ZZZ-1111-R5", "ABD-9999", "KLM-1203-R2"]
B06_NEG = ["AB-1234", "ABCD-1234", "abc-1234", "ABC-0123", "ABC-123", "ABC-12345", "ABC-1234-R0", "ABC-1234-R10",
           "ABC-1234-r1", "ABC_1234", "ABC-1234-", "ÀBC-1234", "ABC-1234\n"]
B06_T = [
    ("Tickets ABC-1234 and XYZ-9000-R2 were merged; see also abc-1111 and QRS-0001.", ["ABC-1234", "XYZ-9000-R2"]),
    ("DEF-4321, DEF-4321 again, then GHI-5678-R3 and DEF-4321-R3.", ["DEF-4321", "GHI-5678-R3", "DEF-4321-R3"]),
    ("XABC-1234 ABC-12345 ABC-1234-R10 (JKL-7777) end:MNO-8888.", ["JKL-7777", "MNO-8888"]),
]


def check_b06(text: str) -> list[dict]:
    rx = (part(text, "regex") or "").strip()
    if rx.startswith(("r'", 'r"')) or (len(rx) > 1 and rx[0] == rx[-1] and rx[0] in "'\"`"):
        pass  # quoted or prefixed patterns are taken as given: the task asked for the raw pattern
    try:
        pat = re.compile(rx) if rx else None
    except re.error:
        pat = None
    out = [
        R("B06.regex_accepts", pat is not None and all(pat.fullmatch(s) for s in B06_POS), rx[:80]),
        R("B06.regex_rejects", pat is not None and not any(pat.fullmatch(s) for s in B06_NEG), rx[:80]),
    ]
    h = CASE + "from solution import extract_ids as f\n" + "".join(
        f"case('t{i}', lambda: f({s!r}) == {e!r})\n" for i, (s, e) in enumerate(B06_T)) + "print(json.dumps(res))\n"
    r = py(part(text, "code") or "", h)
    for i, k in enumerate(["extract_basic", "extract_dedupe_order", "extract_boundaries"]):
        out.append(R(f"B06.{k}", r.get(f"t{i}") is True, str(r.get(f"t{i}", r.get("_error", "")))))
    ex = part(text, "explanation") or ""
    out.append(R("B06.explanation", 0 < words(ex) <= 40, f"words={words(ex)}"))
    return out


# ── B07 ───────────────────────────────────────────────────────────────────────────────────────────────

B07_NUMS = ["412,000", "250,000", "40", "65", "600", "950", "300", "3.2", "18", "2.4", "1.9", "20"]


def check_b07(text: str) -> list[dict]:
    title = (part(text, "title") or "").strip()
    bl = [l for l in (part(text, "bullets") or "").splitlines() if l.strip()]
    nums_in = lambda s: [n.rstrip(".,") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", s)]
    allowed = {n.replace(",", "") for n in B07_NUMS}
    out = [
        R("B07.title", bool(title) and "\n" not in title and words(title) <= 8 and "bike" in title.lower(), title[:80]),
        R("B07.five_bullets", len(bl) == 5 and all(l.startswith("- ") for l in bl), f"n={len(bl)}"),
        R("B07.bullet_length", len(bl) == 5 and all(words(l[2:]) <= 18 for l in bl)),
        R("B07.no_new_numbers", len(bl) > 0 and all(n.replace(",", "") in allowed for l in bl for n in nums_in(l)),
          str([n for l in bl for n in nums_in(l) if n.replace(",", "") not in allowed])),
        R("B07.numbers_list", jload(part(text, "numbers")) == B07_NUMS, str(jload(part(text, "numbers")))[:200]),
    ]
    post = (part(text, "post") or "").strip()
    out.append(R("B07.post_shape", 0 < len(post) <= 200 and len(re.findall(r"(?<!\w)#\w+", post)) == 2, f"len={len(post)}"))
    out.append(R("B07.post_largest", re.search(r"412[,.]?000|412\s?k\b|412K", post) is not None))
    return out


# ── B08 ───────────────────────────────────────────────────────────────────────────────────────────────

def check_b08(text: str) -> list[dict]:
    h = CASE + textwrap.dedent('''
    from solution import free_slots as f
    n = lambda r: [list(x) for x in r]
    case("merge_overlap", lambda: n(f([["09:00","10:00"],["09:30","11:00"]], "08:00", "12:00", 30)) == [["08:00","09:00"],["11:00","12:00"]])
    case("unsorted_short_gap", lambda: n(f([["13:00","14:00"],["10:00","12:45"]], "10:00", "15:00", 30)) == [["14:00","15:00"]])
    case("empty_and_full", lambda: n(f([], "09:00", "17:00", 60)) == [["09:00","17:00"]] and n(f([["08:00","18:00"]], "09:00", "17:00", 15)) == [])
    case("outside_and_touching", lambda: n(f([["07:00","08:30"],["16:30","18:00"]], "08:00", "17:00", 60)) == [["08:30","16:30"]] and n(f([["09:00","10:00"],["10:00","11:00"]], "09:00", "12:00", 60)) == [["11:00","12:00"]])
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out = [R(f"B08.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["merge_overlap", "unsorted_short_gap", "empty_and_full", "outside_and_touching"]]
    a = jload(part(text, "answer"))
    a = a if isinstance(a, dict) else {}
    out.append(R("B08.slot_utc", a.get("start_utc") == "14:15" and a.get("end_utc") == "15:00", str(a)[:120]))
    out.append(R("B08.slot_local", a.get("ana_local") == "15:15" and a.get("ben_local") == "09:15" and a.get("chen_local") == "22:15"))
    return out


# ── B09 ───────────────────────────────────────────────────────────────────────────────────────────────

def b09_ref(o: dict) -> list[str]:
    e = []
    if "id" not in o:
        e.append("id_missing")
    elif not (type(o["id"]) is int and o["id"] > 0):
        e.append("id_invalid")
    if "email" not in o:
        e.append("email_missing")
    else:
        v = o["email"]
        ok = isinstance(v, str) and v.count("@") == 1
        if ok:
            local, dom = v.split("@")
            ok = len(local) >= 1 and "." in dom and not dom.startswith(".") and not dom.endswith(".")
        if not ok:
            e.append("email_invalid")
    if "age" in o and not (type(o["age"]) is int and 13 <= o["age"] <= 120):
        e.append("age_invalid")
    if "roles" not in o:
        e.append("roles_missing")
    else:
        v = o["roles"]
        if not (isinstance(v, list) and v and all(isinstance(x, str) and x in {"admin", "editor", "viewer"} for x in v)):
            e.append("roles_invalid")
        elif len(set(v)) != len(v):
            e.append("roles_duplicate")
    e += [f"unknown_key:{k}" for k in o if k not in {"id", "email", "age", "roles"}]
    return sorted(e)


B09_CASES = {
    "valid": [{"id": 1, "email": "a@b.co", "roles": ["admin"]}, {"id": 7, "email": "x.y@mail.example.org", "age": 13, "roles": ["viewer", "editor"]}],
    "missing": [{}, {"email": "a@b.co"}],
    "types": [{"id": True, "email": "a@b.co", "roles": ["admin"], "age": True}, {"id": 0, "email": "a@b.co", "roles": ["admin"], "age": 121},
              {"id": "3", "email": "a@b.co", "roles": ["admin"], "age": 12.0}],
    "email": [{"id": 1, "email": e, "roles": ["admin"]} for e in ["@b.co", "a@@b.co", "a@bco", "a@.co", "a@b.", "a@b@c.co", 5]],
    "roles_unknown": [{"id": 1, "email": "a@b.co", "roles": []}, {"id": 1, "email": "a@b.co", "roles": ["admin", "root"]},
                      {"id": 1, "email": "a@b.co", "roles": ["admin", "admin"], "zip": 1, "Name": "x"}, {"id": 1, "email": "a@b.co", "roles": "admin"}],
}


def check_b09(text: str) -> list[dict]:
    lines = []
    for k, cs in B09_CASES.items():
        lines.append(f"case({k!r}, lambda: [f(c) for c in {cs!r}] == {[b09_ref(c) for c in cs]!r})\n")
    h = CASE + "from solution import validate_user as f\n" + "".join(lines) + "print(json.dumps(res))\n"
    r = py(part(text, "code") or "", h)
    out = [R(f"B09.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in B09_CASES]
    ex = jload(part(text, "examples"))
    ok = isinstance(ex, list) and len(ex) == 2 and all(isinstance(x, dict) for x in ex) and b09_ref(ex[0]) == [] and len(b09_ref(ex[1])) == 2
    out.append(R("B09.examples", ok, str(ex)[:150]))
    return out


# ── B10 ───────────────────────────────────────────────────────────────────────────────────────────────

def check_b10(text: str) -> list[dict]:
    a = jload(part(text, "answers"))
    a = a if isinstance(a, dict) else {}
    near = lambda x, y, tol: isinstance(x, (int, float)) and not isinstance(x, bool) and abs(x - y) <= tol
    out = [
        R("B10.payment", near(a.get("monthly_payment"), 1347.36, 0.001), str(a.get("monthly_payment"))),
        R("B10.total_interest", near(a.get("total_interest"), 154208.00, 0.011), str(a.get("total_interest"))),
        R("B10.balance_12", near(a.get("balance_after_12"), 244221.28, 0.05), str(a.get("balance_after_12"))),
    ]
    h = CASE + textwrap.dedent('''
    from solution import amortization as f
    near = lambda x, y: abs(x - y) <= 0.011
    case("fn_30y", lambda: near(f(100000, 5, 30)["payment"], 536.82) and near(f(100000, 5, 30)["total_interest"], 93255.20))
    case("fn_2y", lambda: near(f(5000, 3.6, 2)["payment"], 216.24) and near(f(5000, 3.6, 2)["total_interest"], 189.76))
    case("fn_zero_rate", lambda: near(f(12000, 0, 1)["payment"], 1000.0) and near(f(12000, 0, 1)["total_interest"], 0.0))
    case("fn_task", lambda: near(f(250000, 4.2, 25)["payment"], 1347.36) and near(f(250000, 4.2, 25)["total_interest"], 154208.0))
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out += [R(f"B10.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["fn_30y", "fn_2y", "fn_zero_rate", "fn_task"]]
    return out


# ── B11 ───────────────────────────────────────────────────────────────────────────────────────────────

def check_b11(text: str) -> list[dict]:
    try:
        src = part(text, "pyproject")
        t = tomllib.loads(src) if src and src.strip() else None
    except Exception:
        t = None
    p = (t or {}).get("project", {}) if isinstance(t, dict) else {}
    norm = lambda xs: sorted(re.sub(r"\s+", "", x) for x in xs) if isinstance(xs, list) else None
    bs = (t or {}).get("build-system", {}) if isinstance(t, dict) else {}
    out = [
        R("B11.toml_parses", t is not None),
        R("B11.name_version", p.get("name") == "tidyrows" and p.get("version") == "0.3.1"),
        R("B11.requires_python", re.sub(r"\s+", "", str(p.get("requires-python", ""))) == ">=3.10"),
        R("B11.dependencies", norm(p.get("dependencies")) == ["click>=8", "pandas>=2.1"], str(p.get("dependencies"))),
        R("B11.optional_dev", norm((p.get("optional-dependencies") or {}).get("dev")) == ["pytest>=8"]),
        R("B11.script", (p.get("scripts") or {}).get("tidyrows") == "tidyrows.cli:main"),
        R("B11.build_backend", bs.get("build-backend") == "hatchling.build" and any("hatchling" in x for x in bs.get("requires", []))),
    ]
    gi = part(text, "gitignore")
    ok_gi, detail = False, "no gitignore"
    if gi is not None:
        paths = {"pkg/__pycache__/m.cpython-312.pyc": True, "a.pyc": True, ".venv/bin/python": True, "dist/x.whl": True,
                 ".env": True, "config/.env": True, ".env.example": False, "src/tidyrows/cli.py": False, "README.md": False}
        d = Path(tempfile.mkdtemp(prefix="rt-gi-"))
        subprocess.run(["git", "init", "-q", str(d)], check=True)
        (d / ".gitignore").write_text(gi)
        res = {}
        for pth, want in paths.items():
            r = subprocess.run(["git", "-C", str(d), "check-ignore", "-q", "--no-index", pth], capture_output=True)
            res[pth] = (r.returncode == 0) == want
        ok_gi = all(res.values())
        detail = str([k for k, v in res.items() if not v])
    out.append(R("B11.gitignore", ok_gi, detail))
    c = (part(text, "commit") or "").strip()
    out.append(R("B11.commit", "\n" not in c and len(c) <= 72 and re.fullmatch(r"(feat|fix|chore|build)(\([\w./-]+\))?!?: \S.*", c) is not None, c[:80]))
    return out


# ── B12 ───────────────────────────────────────────────────────────────────────────────────────────────

B12_BUGGY = '''
def moving_average(values, window):
    """Return the averages of each run of `window` consecutive values."""
    if window < 1:
        raise ValueError("window must be >= 1")
    out = []
    for i in range(len(values) - window):
        out.append(sum(values[i:i + window]) // window)
    return out
'''
B12_REF = '''
def moving_average(values, window):
    if window < 1 or window > len(values):
        raise ValueError("bad window")
    return [sum(values[i:i + window]) / window for i in range(len(values) - window + 1)]
'''


def check_b12(text: str) -> list[dict]:
    h = CASE + textwrap.dedent('''
    from solution import moving_average as f
    case("basic", lambda: f([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5])
    case("full_window", lambda: f([5], 1) == [5.0] and f([2, 4], 2) == [3.0] and all(isinstance(x, float) for x in f([2, 4], 2)))
    def raises(v, w):
        try:
            f(v, w)
        except ValueError:
            return True
        return False
    case("errors", lambda: raises([1, 2, 3, 4], 0) and raises([1, 2, 3, 4], 5) and raises([], 1))
    case("float_division", lambda: f([1, 2], 2) == [1.5] and f([1, 2, 4], 3) == [7 / 3])
    print(json.dumps(res))
    ''')
    r = py(part(text, "code") or "", h)
    out = [R(f"B12.{k}", r.get(k) is True, str(r.get(k, r.get("_error", "")))) for k in ["basic", "full_window", "errors", "float_division"]]
    ex = part(text, "explanation") or ""
    # Amendment 4: "last average/result/one" and "dropping the last ..." added (a correct answer failed the first version)
    names_range = re.search(r"off[- ]by[- ]one|range|last (window|element|item|value|average|result|one)|dropp(ed|ing|s) the last|\+ ?1", ex, re.I) is not None
    names_div = re.search(r"//|integer|floor|true division|float", ex, re.I) is not None
    out.append(R("B12.explanation", 0 < words(ex) <= 40 and names_range and names_div, f"words={words(ex)} range={names_range} div={names_div}"))
    test = part(text, "test") or ""
    th = CASE + textwrap.dedent('''
    import importlib.util
    spec = importlib.util.spec_from_file_location("t", "test_mod.py")
    m = importlib.util.module_from_spec(spec)
    def go():
        spec.loader.exec_module(m)
        m.test_regression()
        return True
    case("t", go)
    print(json.dumps(res))
    ''')

    def run_test(sol):
        rc, o, e, _ = run(["python3", "-I", "harness.py"], {"solution.py": sol, "test_mod.py": test, "harness.py": th})
        try:
            return json.loads(o.strip().splitlines()[-1]).get("t")
        except Exception:
            return "ERR"
    on_buggy, on_ref = run_test(B12_BUGGY), run_test(B12_REF)
    out.append(R("B12.test_fails_on_buggy", bool(test) and on_buggy is not True, str(on_buggy)))
    out.append(R("B12.test_passes_on_fixed", bool(test) and on_ref is True, str(on_ref)))
    return out


CHECKS = {
    "B01-merge-intervals": check_b01, "B02-csv-cleanup": check_b02, "B03-cron-cleanup": check_b03,
    "B04-extract-and-compute": check_b04, "B05-sql-reports": check_b05, "B06-ticket-ids": check_b06,
    "B07-bikeshare-rewrite": check_b07, "B08-meeting-slots": check_b08, "B09-validate-user": check_b09,
    "B10-loan-math": check_b10, "B11-package-config": check_b11, "B12-fix-moving-average": check_b12,
}


# Requirement counts, fixed from the reference answers before any run (92 in total).
N_REQ = {"B01-merge-intervals": 9, "B02-csv-cleanup": 10, "B03-cron-cleanup": 8, "B04-extract-and-compute": 11,
         "B05-sql-reports": 6, "B06-ticket-ids": 6, "B07-bikeshare-rewrite": 7, "B08-meeting-slots": 6,
         "B09-validate-user": 6, "B10-loan-math": 7, "B11-package-config": 9, "B12-fix-moving-average": 7}


def check(task_id: str, text: str) -> list[dict]:
    try:
        out = CHECKS[task_id](text or "")
        assert len(out) == N_REQ[task_id], f"{len(out)} results"
        return out
    except Exception as e:  # a checker crash must never turn into a pass: every requirement fails
        return [{"req": f"{task_id}.r{i + 1}", "ok": False, "detail": "checker_error " + repr(e)[:200]} for i in range(N_REQ[task_id])]
