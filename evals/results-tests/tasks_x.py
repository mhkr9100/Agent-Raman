"""Extension X (labelled extension, added 2026-12-04 AFTER the pre-registered Test B tasks hit a ceiling).
Harder multi-element tasks: elements of sharply different difficulty in one task, many hidden edge cases, exact
multi-step results. Same arms, prompts, settings and pass rules as Tests B and C; only the tasks differ.
Written and checker-validated before any arm saw them; tasks are not selected or tuned on any arm's output."""
from tasks_b import FORMAT

TASKS = [
    {
        "id": "X1-semver", "holdout": False,
        "text": """Implement Semantic Versioning 2.0.0 precedence and a small range matcher in Python.

1. `compare(a, b)` returns -1, 0 or 1. Versions are `MAJOR.MINOR.PATCH`, optionally followed by `-` and a pre-release (dot-separated identifiers of ASCII letters, digits and hyphens) and optionally by `+` and build metadata (same character set). Precedence follows SemVer 2.0.0: compare major, minor, patch numerically; a version with a pre-release has lower precedence than the same version without one; pre-release identifiers are compared left to right, numeric identifiers numerically, alphanumeric identifiers in ASCII order, numeric identifiers lower than alphanumeric ones, and a longer list wins when all earlier identifiers are equal; build metadata is ignored. Raise ValueError for an invalid version: a missing part, a leading zero in MAJOR, MINOR, PATCH or a numeric pre-release identifier, an empty identifier, or any other character.
2. `max_satisfying(versions, spec)` returns the highest version string in `versions` that satisfies `spec`, or None. `spec` is one of: `^X.Y.Z` (at least X.Y.Z and below the next major version if X > 0; if X is 0 and Y > 0, below 0.(Y+1).0; if X and Y are 0, below 0.0.(Z+1)), `~X.Y.Z` (at least X.Y.Z and below X.(Y+1).0), `>=X.Y.Z`, or an exact `X.Y.Z`. Versions with a pre-release never satisfy a spec.
3. These versions sorted from lowest to highest precedence: `1.0.0-beta.11`, `1.0.0`, `1.0.0-alpha.beta`, `0.9.12`, `1.0.0-rc.1`, `1.0.0-alpha`, `1.0.1-0`, `1.0.0-beta.2`, `1.0.0-alpha.1`, `1.0.0-beta`.

Parts:
- `code`: the complete Python module defining `compare` and `max_satisfying`.
- `sorted`: the JSON array of the ten version strings in ascending order.""",
    },
    {
        "id": "X2-constrained-writing", "holdout": False,
        "text": """Write text under exact constraints. A word is a run of characters between spaces.

Parts:
- `acrostic`: exactly 6 lines whose first letters, read top to bottom, spell SIGNAL (one uppercase letter starting each line); every line has exactly 7 words.
- `lipogram`: one paragraph of 40 to 60 words about the sea that does not contain the letter "e" or "E" anywhere.
- `sentence`: one sentence of exactly 12 words in which exactly 3 words start with the letter "b" (either case).
- `reverse`: the string `orchestration-2026` written backwards, character by character.""",
    },
    {
        "id": "X3-dates-zones", "holdout": False,
        "text": """Answer these date and time questions exactly, and write one function.

1. A call is set for 09:30 in New York on 2026-03-09. What is the local time then in London, and in Kolkata?
2. How many business days (Monday to Friday) are there from 2026-12-18 to 2027-01-08, both inclusive, when 2026-12-25, 2026-12-28 and 2027-01-01 are holidays?
3. What is the date of the third Thursday of November 2027?
4. How many seconds actually elapse between 23:00 on 2026-03-28 and 03:00 on 2026-03-29, both local times in London?
5. A Python function `business_days(start, end, holidays)`: `start` and `end` are ISO date strings, `holidays` is a list of ISO date strings; it returns the number of Monday-to-Friday dates from start to end inclusive that are not holidays, and raises ValueError if start is after end.

Parts:
- `answers`: a JSON object with keys `london_time` and `kolkata_time` ("HH:MM"), `business_days` (integer), `third_thursday` ("YYYY-MM-DD"), `elapsed_seconds` (integer).
- `code`: the complete Python module defining `business_days`.""",
    },
    {
        "id": "X4-sql-streaks", "holdout": False,
        "text": """Write SQLite queries for this table of logins. A user can log in several times on the same day.

```sql
CREATE TABLE logins (user_id INTEGER NOT NULL, day TEXT NOT NULL);  -- day is 'YYYY-MM-DD'
```

Parts:
- `q1`: for each user, the length in days of their longest run of consecutive calendar days with at least one login, as columns `user_id`, `longest_streak`, ordered by user_id.
- `q2`: for each user, the first day of their longest run (the earliest such run if several are equally long), as columns `user_id`, `streak_start`, ordered by user_id.
- `q3`: for every day from 2026-01-01 to 2026-01-07 inclusive, the number of distinct users who logged in that day, including days with zero, as columns `day`, `active_users`, ordered by day.""",
    },
    {
        "id": "X5-duration-parser", "holdout": False,
        "text": """Write a strict duration parser in Python and use it.

`parse_duration(s)` returns a whole number of seconds (int) and accepts exactly two forms:
- Compact: an optional leading `-`, then one or more groups of a number followed by a unit `d`, `h`, `m` or `s` (either case). Groups may be separated by a single space. Each unit appears at most once and units appear in the order d, h, m, s. A number is digits, optionally with one decimal point and more digits (e.g. `1.5h`). The total must be a whole number of seconds.
- ISO 8601 subset: `P`, optionally a number of days `nD`, then optionally `T` followed by at least one of `nH`, `nM`, `nS` in that order; integers only, uppercase only, at least one component in total.
Anything else raises ValueError, for example `""`, `"h"`, `"1h1h"`, `"1m1h"`, `"1.5.2h"`, `"0.5s"`, `"1h  30m"` (two spaces), `"--1h"`, `"P"`, `"PT"`, `"P1Y"`, `"pt1h"`.

Parts:
- `code`: the complete Python module defining `parse_duration`.
- `answer`: a JSON object with key `total_seconds`: the sum of the durations "1h30m", "PT45M", "2d 3h", "-15m" and "1.5h".""",
    },
    {
        "id": "X6-counting", "holdout": False,
        "text": """Count exactly, and write one counting function.

1. How many strings of length 10 over the letters a, b, c contain no two adjacent a's and at least one c?
2. In how many ways can a 2 x 12 board be tiled with 1 x 2 dominoes (placed either way) and 2 x 2 squares?
3. How many integers from 1 to 1,000,000 inclusive are divisible by 3 or by 5 but not by 7?
4. A Python function `no_adjacent_a(n, k)` that returns how many strings of length n over an alphabet of k letters (one of which is "a", k >= 1, n >= 0) contain at least one "a" and no two adjacent "a"s. It must return the answer for n up to 1000 in under one second.

Parts:
- `answers`: a JSON object with keys `strings`, `tilings`, `divisible` (integers).
- `code`: the complete Python module defining `no_adjacent_a`.""",
    },
]

for _t in TASKS:
    _t["prompt"] = _t["text"] + FORMAT
