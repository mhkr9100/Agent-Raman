"""Check sensitivity: one realistic wrong answer per task (a mutation of the reference); the named
requirement must fail and the others should still pass. Free (no API calls)."""
import checks
from references import REF

PROBES = [
    ("B01-merge-intervals", "s <= out[-1][1]", "s < out[-1][1]", "B01.touch_unsorted"),
    ("B01-merge-intervals", "    for s, e in intervals:\n        if s > e:\n            raise ValueError(\"start > end\")\n", "", "B01.valueerror"),
    ("B02-csv-cleanup", '"date": "2025-04-03"', '"date": "2025-03-04"', "B02.dates"),
    ("B02-csv-cleanup", "1,605.49", "1,605.50", "B02.summary_count_total"),
    ("B03-cron-cleanup", "-mindepth 1 -maxdepth 1 -type f ", "", "B03.keeps_others"),
    ("B03-cron-cleanup", "45 7,19 * * 1-5", "45 7,19 * * *", "B03.cron_schedule"),
    ("B03-cron-cleanup", "  exit 1\n", "  exit 0\n", "B03.bad_dir"),
    ("B04-extract-and-compute", '"hq_city_now": "Lisbon"', '"hq_city_now": "Tallinn"', "B04.hq"),
    ("B04-extract-and-compute", '"revenue_per_employee_2024_eur": 169041', '"revenue_per_employee_2024_eur": 199032', "B04.rev_per_employee"),
    ("B05-sql-reports", "WHERE o.status = 'paid' AND", "WHERE o.status != 'refunded' AND", "B05.q1_rows"),
    ("B05-sql-reports", "AND order_date LIKE '2025-%'", "", "B05.q2_rows"),
    ("B06-ticket-ids", '(?<![A-Za-z0-9_-])([A-Z]{3}-[1-9][0-9]{3}(?:-R[1-9])?)(?![A-Za-z0-9_-])', r'\b([A-Z]{3}-[1-9][0-9]{3}(?:-R[1-9])?)\b', "B06.extract_boundaries"),
    ("B06-ticket-ids", "[A-Z]{3}-[1-9]" + "\\d{3}(?:-R[1-9])?\n", "[A-Z]{3}-" + "\\d{4}(?:-R\\d)?\n", "B06.regex_rejects"),
    ("B07-bikeshare-rewrite", "earned 1.9 million", "earned 1.95 million", "B07.no_new_numbers"),
    ("B08-meeting-slots", '"ben_local": "09:15"', '"ben_local": "10:15"', "B08.slot_local"),
    ("B08-meeting-slots", "        cur = max(cur, b)", "        cur = b", "B08.outside_and_touching"),
    ("B09-validate-user", "type(o[\"id\"]) is int and", "isinstance(o[\"id\"], int) and", "B09.types"),
    ("B10-loan-math", '"balance_after_12": 244221.28', '"balance_after_12": 245000.00', "B10.balance_12"),
    ("B10-loan-math", "m = principal / n if r == 0 else", "m =", "B10.fn_zero_rate"),
    ("B11-package-config", "!.env.example", "", None),
    ("B11-package-config", ".env\n", ".env*\n", "B11.gitignore"),
    ("B12-fix-moving-average", "range(len(values) - window + 1)", "range(len(values) - window)", "B12.basic"),
    ("B12-fix-moving-average", "/ window for", "// window for", "B12.float_division"),
]
bad = 0
for tid, old, new, req in PROBES:
    assert old in REF[tid], (tid, old)
    res = checks.check(tid, REF[tid].replace(old, new, 1))
    failed = [r["req"] for r in res if not r["ok"]]
    ok = (req in failed) if req else (failed == [])
    bad += not ok
    print(("OK  " if ok else "MISS"), tid, "expect fail:", req, "| failed:", failed)
print("probes not caught:", bad)
