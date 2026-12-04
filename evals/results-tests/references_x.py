"""Reference answers for Extension X, used only to validate checks_x.py."""
from references import P

REF = {}

REF["X1-semver"] = P("code", r'''import re
_ID = re.compile(r"^[0-9A-Za-z-]+$")
_NUM = re.compile(r"^(0|[1-9][0-9]*)$")

def _parse(v):
    if not isinstance(v, str):
        raise ValueError(v)
    core, plus, build = v.partition("+")
    if plus and (not build or not all(_ID.match(x) for x in build.split("."))):
        raise ValueError(v)
    core, dash, pre = core.partition("-")
    parts = core.split(".")
    if len(parts) != 3 or not all(_NUM.match(p) for p in parts):
        raise ValueError(v)
    ids = []
    if dash:
        if not pre:
            raise ValueError(v)
        for x in pre.split("."):
            if not _ID.match(x):
                raise ValueError(v)
            if x.isdigit():
                if len(x) > 1 and x[0] == "0":
                    raise ValueError(v)
                ids.append((0, int(x), ""))
            else:
                ids.append((1, 0, x))
    return tuple(int(p) for p in parts), ids

def compare(a, b):
    (ca, pa), (cb, pb) = _parse(a), _parse(b)
    if ca != cb:
        return -1 if ca < cb else 1
    if not pa or not pb:
        return 0 if not pa and not pb else (1 if not pa else -1)
    for x, y in zip(pa, pb):
        if x != y:
            return -1 if x < y else 1
    return (len(pa) > len(pb)) - (len(pa) < len(pb))

def max_satisfying(versions, spec):
    if spec.startswith("^"):
        lo = spec[1:]; (X, Y, Z), _ = _parse(lo)
        hi = f"{X + 1}.0.0" if X > 0 else (f"0.{Y + 1}.0" if Y > 0 else f"0.0.{Z + 1}")
        ok = lambda v: compare(v, lo) >= 0 and compare(v, hi) < 0
    elif spec.startswith("~"):
        lo = spec[1:]; (X, Y, Z), _ = _parse(lo)
        ok = lambda v: compare(v, lo) >= 0 and compare(v, f"{X}.{Y + 1}.0") < 0
    elif spec.startswith(">="):
        lo = spec[2:]
        ok = lambda v: compare(v, lo) >= 0
    else:
        ok = lambda v: compare(v, spec) == 0
    best = None
    for v in versions:
        if _parse(v)[1]:
            continue
        if ok(v) and (best is None or compare(v, best) > 0):
            best = v
    return best''') + P("sorted", '["0.9.12", "1.0.0-alpha", "1.0.0-alpha.1", "1.0.0-alpha.beta", "1.0.0-beta", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0", "1.0.1-0"]')

REF["X2-constrained-writing"] = P("acrostic", """Silent waves keep rolling toward the shore
In morning light the gulls begin calling
Grey clouds drift slowly over quiet harbours
Nets are mended by old patient hands
All the boats return before the storm
Lanterns glow along the dark stone pier""") + P(
    "lipogram", "A vast salty body of liquid rolls on without stopping. Fish swim through cold, dark flows, and gulls cry as small boats drift past rocky coasts. Salt air, foam and soft sand bring calm to all who stroll by its long, curving bay at dusk, as tidal pools glow with light and crabs dig in mud.") + P(
    "sentence", "Big boats sailed past the quiet harbour while bright gulls circled overhead.") + P("reverse", "6202-noitartsehcro")

REF["X3-dates-zones"] = P("answers", '{"london_time": "13:30", "kolkata_time": "19:00", "business_days": 13, "third_thursday": "2027-11-18", "elapsed_seconds": 10800}') + P("code", '''from datetime import date, timedelta

def business_days(start, end, holidays):
    s, e = date.fromisoformat(start), date.fromisoformat(end)
    if s > e:
        raise ValueError("start after end")
    h = {date.fromisoformat(x) for x in holidays}
    n, d = 0, s
    while d <= e:
        if d.weekday() < 5 and d not in h:
            n += 1
        d += timedelta(days=1)
    return n''')

REF["X4-sql-streaks"] = P("q1", '''WITH d AS (SELECT DISTINCT user_id, day FROM logins),
g AS (SELECT user_id, day, julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp FROM d),
r AS (SELECT user_id, MIN(day) AS s, COUNT(*) AS n FROM g GROUP BY user_id, grp)
SELECT user_id, MAX(n) AS longest_streak FROM r GROUP BY user_id ORDER BY user_id''') + P("q2", '''WITH d AS (SELECT DISTINCT user_id, day FROM logins),
g AS (SELECT user_id, day, julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp FROM d),
r AS (SELECT user_id, MIN(day) AS s, COUNT(*) AS n FROM g GROUP BY user_id, grp),
k AS (SELECT user_id, s, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY n DESC, s ASC) AS rk FROM r)
SELECT user_id, s AS streak_start FROM k WHERE rk = 1 ORDER BY user_id''') + P("q3", '''WITH RECURSIVE cal(day) AS (SELECT '2026-01-01' UNION ALL SELECT date(day, '+1 day') FROM cal WHERE day < '2026-01-07')
SELECT cal.day AS day, COUNT(DISTINCT l.user_id) AS active_users FROM cal LEFT JOIN logins l ON l.day = cal.day GROUP BY cal.day ORDER BY cal.day''')

REF["X5-duration-parser"] = P("code", r'''import re
from decimal import Decimal

_C = re.compile(r"^(-?)(?:(\d+(?:\.\d+)?)d ?)?(?:(\d+(?:\.\d+)?)h ?)?(?:(\d+(?:\.\d+)?)m ?)?(?:(\d+(?:\.\d+)?)s)?$", re.I)
_I = re.compile(r"^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$")

def parse_duration(s):
    if not isinstance(s, str) or not s:
        raise ValueError(s)
    m = _I.match(s)
    if m and s.startswith("P"):
        d, h, mi, se = m.groups()
        if (d, h, mi, se) == (None, None, None, None) or s.endswith("T"):
            raise ValueError(s)
        return int(d or 0) * 86400 + int(h or 0) * 3600 + int(mi or 0) * 60 + int(se or 0)
    m = _C.match(s)
    if not m or s.endswith(" ") or not any(m.groups()[1:]):
        raise ValueError(s)
    sign, *vals = m.groups()
    total = sum(Decimal(v) * f for v, f in zip(vals, (86400, 3600, 60, 1)) if v is not None)
    if total != int(total):
        raise ValueError(s)
    return -int(total) if sign else int(total)''') + P("answer", '{"total_seconds": 196200}')

REF["X6-counting"] = P("answers", '{"strings": 24816, "tilings": 2731, "divisible": 400000}') + P("code", '''def no_adjacent_a(n, k):
    end_a, end_o = 0, 1
    for _ in range(n):
        end_a, end_o = end_o, (end_a + end_o) * (k - 1)
    return end_a + end_o - (k - 1) ** n''')
