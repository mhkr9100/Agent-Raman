"""Hand-written reference answers, used only to validate checks.py (a reference must pass every
requirement; an empty answer must fail every requirement). Never shown to any arm."""

def P(name, body):
    return f'<part name="{name}">\n{body}\n</part>\n'

REF = {}

REF["B01-merge-intervals"] = P("code", '''def merge_intervals(intervals):
    """Merge overlapping or touching intervals.

    Args: intervals, a list of (start, end) integer tuples.
    Returns: a new list of merged tuples sorted by start.
    """
    for s, e in intervals:
        if s > e:
            raise ValueError("start > end")
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out''') + P("tests", '''from solution import merge_intervals

def test_touching():
    assert merge_intervals([(1, 2), (2, 3)]) == [(1, 3)]

def test_unsorted():
    assert merge_intervals([(5, 6), (1, 2)]) == [(1, 2), (5, 6)]

def test_overlap():
    assert merge_intervals([(1, 3), (2, 6), (8, 10)]) == [(1, 6), (8, 10)]''')

REF["B02-csv-cleanup"] = P("json", '''[{"order_id": 1001, "customer": "Alice Smith", "date": "2025-03-04", "amount": 1200.50},
{"order_id": 1003, "customer": "Carol White", "date": "2025-03-05", "amount": 15},
{"order_id": 1004, "customer": "Alice Smith", "date": "2025-03-05", "amount": 300.00},
{"order_id": 1002, "customer": "Bob Jones", "date": "2025-04-03", "amount": 89.99}]''') + P("skipped", "[1005]") + P(
    "summary", "Four orders were kept, with a total amount of $1,605.49. Alice Smith has the highest total, $1,500.50.")

REF["B03-cron-cleanup"] = P("script", '''#!/usr/bin/env bash
set -u
dir="${1:-}"
if [ ! -d "$dir" ]; then
  echo "not a directory: $dir" >&2
  exit 1
fi
n=0
while IFS= read -r -d '' f; do
  rm -f -- "$f" && n=$((n + 1))
done < <(find "$dir" -mindepth 1 -maxdepth 1 -type f -name '*.log' -mtime +14 -print0)
echo "deleted $n"''') + P("cron", "45 7,19 * * 1-5 /opt/cleanup.sh /var/log/myapp") + P(
    "explanation", "On weekdays at 07:45 and 19:45, cron runs a script that deletes .log files older than 14 days in /var/log/myapp and reports how many it removed.")

REF["B04-extract-and-compute"] = P("facts", '''{"founded_year": 2011, "founders": ["Mart Kask", "Liis Tamm"], "hq_city_now": "Lisbon", "ipo_year": 2021,
"ceo": "Ana Ribeiro", "revenue_2023_eur_m": 48.2, "revenue_2024_eur_m": 61.7, "employees_end_2024": 365}''') + P(
    "answers", '''{"revenue_growth_pct_2024": 28.0, "revenue_per_employee_2024_eur": 169041, "years_founding_to_ipo": 10,
"headcount_added_2024": 55, "revenue_gap_to_northgrid_2024_eur_m": 13.3}''')

REF["B05-sql-reports"] = P("q1", '''SELECT c.name AS customer_name, SUM(o.amount) AS total_paid FROM orders o JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'paid' AND o.order_date >= '2025-01-01' AND o.order_date < '2026-01-01'
GROUP BY c.id ORDER BY total_paid DESC LIMIT 3;''') + P("q2", '''SELECT substr(order_date, 1, 7) AS month, COUNT(*) AS refunds FROM orders
WHERE status = 'refunded' AND order_date LIKE '2025-%' GROUP BY month ORDER BY month;''') + P(
    "index", "CREATE INDEX idx_orders_status_date ON orders(status, order_date);") + P(
    "explanation", "It joins orders to customers, keeps paid orders dated in 2025, sums the amount per customer, sorts the sums from highest to lowest and keeps the top three.")

REF["B06-ticket-ids"] = P("regex", r"[A-Z]{3}-[1-9]\d{3}(?:-R[1-9])?") + P("code", r'''import re
_ID = re.compile(r"(?<![A-Za-z0-9_-])([A-Z]{3}-[1-9][0-9]{3}(?:-R[1-9])?)(?![A-Za-z0-9_-])")

def extract_ids(text):
    seen, out = set(), []
    for m in _ID.finditer(text):
        if m.group(1) not in seen:
            seen.add(m.group(1))
            out.append(m.group(1))
    return out''') + P("explanation", "Three capital letters, a hyphen, a digit from 1 to 9 and three more digits, then optionally -R with a digit from 1 to 9.")

REF["B07-bikeshare-rewrite"] = P("title", "Riverton bike-share beats its first-year forecast") + P("bullets", '''- Riders took 412,000 trips against a forecast of 250,000.
- Docking stations rose from 40 to 65.
- The fleet grew from 600 to 950 bikes, 300 of them electric.
- Trips averaged 3.2 kilometres and 18 percent replaced a car journey.
- It cost 2.4 million pounds and earned 1.9 million; 20 stations come next year.''') + P(
    "numbers", '["412,000", "250,000", "40", "65", "600", "950", "300", "3.2", "18", "2.4", "1.9", "20"]') + P(
    "post", "Riverton's bike-share logged 412,000 trips in year one, far above forecast. #Riverton #BikeShare")

REF["B08-meeting-slots"] = P("code", '''def _m(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)

def _t(m):
    return f"{m // 60:02d}:{m % 60:02d}"

def free_slots(busy, day_start, day_end, min_minutes):
    s, e = _m(day_start), _m(day_end)
    iv = sorted((max(_m(a), s), min(_m(b), e)) for a, b in busy)
    out, cur = [], s
    for a, b in iv:
        if b <= a:
            continue
        if a - cur >= min_minutes:
            out.append([_t(cur), _t(a)])
        cur = max(cur, b)
    if e - cur >= min_minutes:
        out.append([_t(cur), _t(e)])
    return out''') + P("answer", '{"start_utc": "14:15", "end_utc": "15:00", "ana_local": "15:15", "ben_local": "09:15", "chen_local": "22:15"}')

REF["B09-validate-user"] = P("code", '''def validate_user(o):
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
    e += ["unknown_key:" + k for k in o if k not in {"id", "email", "age", "roles"}]
    return sorted(e)''') + P("examples", '[{"id": 1, "email": "a@b.co", "roles": ["admin"]}, {"id": 0, "email": "bad", "roles": ["admin"]}]')

REF["B10-loan-math"] = P("answers", '{"monthly_payment": 1347.36, "total_interest": 154208.00, "balance_after_12": 244221.28}') + P("code", '''def amortization(principal, annual_rate_pct, years):
    n = years * 12
    r = annual_rate_pct / 1200
    m = principal / n if r == 0 else principal * r / (1 - (1 + r) ** -n)
    m = round(m, 2)
    return {"payment": m, "total_interest": round(m * n - principal, 2)}''')

REF["B11-package-config"] = P("pyproject", '''[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "tidyrows"
version = "0.3.1"
requires-python = ">=3.10"
dependencies = ["pandas>=2.1", "click>=8"]

[project.optional-dependencies]
dev = ["pytest>=8"]

[project.scripts]
tidyrows = "tidyrows.cli:main"''') + P("gitignore", '''__pycache__/
*.pyc
.venv/
dist/
.env
!.env.example''') + P("commit", "build: add pyproject.toml and .gitignore for tidyrows")

REF["B12-fix-moving-average"] = P("code", '''def moving_average(values, window):
    """Return the averages of each run of `window` consecutive values."""
    if window < 1 or window > len(values):
        raise ValueError("window must be between 1 and len(values)")
    return [sum(values[i:i + window]) / window for i in range(len(values) - window + 1)]''') + P(
    "explanation", "The loop range was off by one and dropped the last window, // did integer division instead of float division, and window > len(values) did not raise ValueError.") + P(
    "test", '''from solution import moving_average

def test_regression():
    assert moving_average([1, 2, 3, 4], 2) == [1.5, 2.5, 3.5]''')
