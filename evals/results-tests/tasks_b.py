"""Test B tasks (also used by Test C). Written 2026-12-04 before any paid call.
Each task has several elements of different kinds; every requirement is checked by code in checks.py.
Holdout tasks (B10, B11, B12) are not used in the pilot or for any debugging of prompts or arms.
"""

FORMAT = (
    "\n\nAnswer format: return the parts listed below. Wrap each part in <part name=\"NAME\"> and </part> "
    "tags. Put only the content of that part inside its tags (a code fence inside the tags is allowed). "
    "Nothing outside the tags is graded."
)

TASKS = [
    {
        "id": "B01-merge-intervals", "holdout": False,
        "text": """Write a Python function and its unit tests.

1. A function `merge_intervals(intervals)` that takes a list of `(start, end)` integer tuples and returns a new list of tuples in which overlapping intervals and touching intervals (one ends exactly where the next starts, e.g. (1, 2) and (2, 3)) are merged. The result is sorted by start. The input may be unsorted and must not be modified. An empty input returns an empty list. If any interval has start > end, raise ValueError. The function must have a docstring of at least two lines that describes the arguments and the return value.
2. Exactly three unit tests, written as plain functions named `test_...` that use `assert`. They import the function with `from solution import merge_intervals` and use only the standard library (no pytest import). Together they should catch real mistakes in an implementation.

Parts:
- `code`: the complete Python module with the function (it will be saved as solution.py).
- `tests`: the complete Python module with the three test functions.""",
    },
    {
        "id": "B02-csv-cleanup", "holdout": False,
        "text": """Clean this CSV export of orders and summarise it.

```
order_id, customer ,date,amount
1001,  Alice Smith ,2025-03-04,"$1,200.50"
1002,bob jones,04/03/2025,$89.99
1003,Carol White,2025-03-05,  $15
1002,bob jones,04/03/2025,$89.99
1004,ALICE SMITH,5 Mar 2025,$300.00
1005,Dan Brown,2025-03-06,
```

Rules:
- Trim whitespace in every field and header. Write customer names in Title Case (e.g. "Alice Smith").
- Dates become ISO `YYYY-MM-DD`. Dates written with slashes are `MM/DD/YYYY`.
- Amounts become numbers: remove the currency symbol and thousands separators.
- Drop rows that are exact duplicates of an earlier row.
- Drop rows with no amount, and list their order ids separately.
- Sort the kept rows by date ascending, then by order_id ascending.

Parts:
- `json`: a JSON array of the kept rows, each an object with keys `order_id` (integer), `customer` (string), `date` (string), `amount` (number).
- `skipped`: a JSON array of the order_ids (integers) of rows dropped for having no amount.
- `summary`: one paragraph of at most 80 words that states how many orders were kept, their total amount (two decimals), and which customer has the highest total amount and what that total is (two decimals).""",
    },
    {
        "id": "B03-cron-cleanup", "holdout": False,
        "text": """Set up a scheduled log cleanup.

1. A bash script `cleanup.sh` that takes a directory as its first argument and:
   - exits with status 1 and prints an error message to stderr if the argument is not an existing directory, without deleting anything;
   - deletes the regular files directly inside that directory (not in subdirectories) whose names end in `.log` and whose last modification is more than 14 days ago (as `find -mtime +14` counts it); file names may contain spaces; directories are never deleted;
   - prints `deleted N` as the last line of its standard output, where N is the number of files it deleted.
2. A crontab line that runs `/opt/cleanup.sh /var/log/myapp` at 07:45 and at 19:45 on weekdays (Monday to Friday) only.
3. A one-sentence explanation of what the setup does, at most 40 words, that states the 14-day limit as a number.

Parts:
- `script`: the complete bash script.
- `cron`: the single crontab line.
- `explanation`: the sentence.""",
    },
    {
        "id": "B04-extract-and-compute", "holdout": False,
        "text": """Read the passage, extract the facts, then answer the questions with arithmetic.

Passage:
Brightwater Analytics was founded in 2011 in Tallinn, Estonia, by Mart Kask and Liis Tamm, who had met while working at a logistics startup. The company spent its first years building demand-forecasting software for regional retailers. In 2016 it opened a second office in Riga, and in 2019 it moved its headquarters to Lisbon, keeping Tallinn as an engineering hub. Brightwater listed its shares on Euronext Lisbon in 2021, two years after the move. Mart Kask served as chief executive until March 2022, when Ana Ribeiro, previously the chief operating officer, replaced him; Kask remains chair of the board. Revenue reached €48.2 million in 2023 and €61.7 million in 2024. Headcount was 310 at the end of 2023 and 365 at the end of 2024. Its closest competitor, Northgrid, reported revenue of €75.0 million in 2024 with about 500 staff. Brightwater plans to open an office in Madrid in 2026.

Parts:
- `facts`: a JSON object with keys `founded_year` (integer), `founders` (array of full names), `hq_city_now` (string), `ipo_year` (integer), `ceo` (string, the current chief executive), `revenue_2023_eur_m` (number), `revenue_2024_eur_m` (number), `employees_end_2024` (integer).
- `answers`: a JSON object with keys `revenue_growth_pct_2024` (growth from 2023 to 2024 in percent, rounded to 1 decimal), `revenue_per_employee_2024_eur` (2024 revenue in euros divided by end-2024 headcount, rounded to a whole euro), `years_founding_to_ipo` (integer), `headcount_added_2024` (integer), `revenue_gap_to_northgrid_2024_eur_m` (Northgrid's 2024 revenue minus Brightwater's, in millions, rounded to 1 decimal).""",
    },
    {
        "id": "B05-sql-reports", "holdout": False,
        "text": """Write SQLite queries for this database.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id),
  order_date TEXT NOT NULL,  -- 'YYYY-MM-DD'
  amount REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid', 'refunded', 'pending')));
```

Parts:
- `q1`: a SELECT that returns the three customers with the highest total amount of orders with status 'paid' dated in 2025, as columns `customer_name`, `total_paid`, highest first.
- `q2`: a SELECT that returns, for each month of 2025 that has at least one order with status 'refunded', the month as text 'YYYY-MM' and the number of refunded orders, as columns `month`, `refunds`, ordered by month.
- `index`: one CREATE INDEX statement on `orders` that would help queries filtering by status and order_date.
- `explanation`: at most 50 words on how q1 works.""",
    },
    {
        "id": "B06-ticket-ids", "holdout": False,
        "text": """Ticket ids have this format: three uppercase ASCII letters, a hyphen, and a four-digit number whose first digit is not 0, optionally followed by `-R` and a single digit from 1 to 9. Examples: `ABC-1234`, `QRS-1000-R1`.

1. A Python regular expression that matches a whole valid id (it will be used with `re.fullmatch`).
2. A Python function `extract_ids(text)` that returns every valid id found in a text, in order of first appearance and without duplicates. An id only counts when the character right before it and the character right after it (if any) are not a letter, a digit, a hyphen or an underscore. For example, in `XABC-1234` or `ABC-12345` there is no valid id.
3. An explanation of the regular expression in at most 40 words.

Parts:
- `regex`: the regular expression only, as a raw pattern (no quotes, no `r` prefix).
- `code`: the complete Python module defining `extract_ids` (it may import `re`).
- `explanation`: the explanation.""",
    },
    {
        "id": "B07-bikeshare-rewrite", "holdout": False,
        "text": """Rewrite this passage in several forms.

Passage:
In its first full year, the Riverton bike-share scheme logged 412,000 trips, well above the 250,000 the council had forecast. The network grew from 40 to 65 docking stations, and the fleet from 600 to 950 bikes, 300 of which are electric. Average trip length was 3.2 kilometres, and 18 percent of riders said they had replaced a car journey. The scheme cost 2.4 million pounds to run and earned 1.9 million pounds in fares and sponsorship. The council plans to add 20 stations next year.

Parts:
- `title`: a title of at most 8 words that contains the word "bike" (any case; "bike-share" counts).
- `bullets`: exactly 5 lines, each starting with "- ", each at most 18 words. Use only numbers that appear in the passage.
- `numbers`: a JSON array of every number written in digits in the passage, as strings exactly as written (e.g. "412,000"), in order of appearance.
- `post`: a social media post of at most 200 characters with exactly 2 hashtags that includes the number of trips (412,000).""",
    },
    {
        "id": "B08-meeting-slots", "holdout": False,
        "text": """Find meeting times.

1. A Python function `free_slots(busy, day_start, day_end, min_minutes)`. Times are "HH:MM" strings on one day. `busy` is a list of [start, end] pairs that may be unsorted, may overlap, may touch, and may extend outside the day. Return the list of [start, end] free windows inside [day_start, day_end] that are at least `min_minutes` long, sorted, as "HH:MM" strings.
2. The earliest 45-minute slot when all three people below are within working hours and free, on the same day. Each person's times are in their own local time, with fixed UTC offsets:
   - Ana (UTC+1): works 09:00-17:00; busy 09:00-10:30 and 13:00-14:00.
   - Ben (UTC-5): works 08:00-16:00; busy 08:00-09:15 and 10:00-11:00.
   - Chen (UTC+8): works 13:00-23:00; busy 18:00-19:00.

Parts:
- `code`: the complete Python module defining `free_slots`.
- `answer`: a JSON object with keys `start_utc`, `end_utc`, `ana_local`, `ben_local`, `chen_local` (all "HH:MM"; the three local values are the slot's start time in each person's local time).""",
    },
    {
        "id": "B09-validate-user", "holdout": False,
        "text": """Write a validator for user records.

`validate_user(obj)` takes a dict and returns a sorted list (Python's default string order) of error codes; an empty list means valid. Rules:
- `id` is required: missing gives "id_missing"; it must be an int (not a bool) greater than 0, otherwise "id_invalid".
- `email` is required: missing gives "email_missing"; it must be a string with exactly one "@", at least one character before it, and a domain after it that contains a "." which is neither its first nor its last character; otherwise "email_invalid".
- `age` is optional; when present it must be an int (not a bool) from 13 to 120 inclusive, otherwise "age_invalid".
- `roles` is required: missing gives "roles_missing"; it must be a non-empty list whose items are all strings from {"admin", "editor", "viewer"}, otherwise "roles_invalid". If it is otherwise valid but contains a role more than once, the error is "roles_duplicate".
- Every other key k gives "unknown_key:k".

Parts:
- `code`: the complete Python module defining `validate_user`.
- `examples`: a JSON array of exactly two objects: the first a valid record, the second a record with exactly two errors.""",
    },
    {
        "id": "B10-loan-math", "holdout": True,
        "text": """A fixed-rate loan of 250,000 euros at 4.2% nominal annual interest, repaid monthly over 25 years (monthly rate = annual rate / 12, payment M = P*r / (1 - (1+r)^-n)).

1. Compute the monthly payment rounded to the cent; the total interest paid, computed as (rounded payment x number of payments) minus principal, rounded to the cent; and the balance remaining after 12 payments, computed as P*(1+r)^12 - M*((1+r)^12 - 1)/r with the rounded payment M, rounded to the cent.
2. A Python function `amortization(principal, annual_rate_pct, years)` that returns a dict with keys `payment` (monthly payment rounded to the cent) and `total_interest` (rounded payment x number of payments minus principal, rounded to the cent). When the rate is 0 the payment is principal / number of payments, rounded to the cent.

Parts:
- `answers`: a JSON object with keys `monthly_payment`, `total_interest`, `balance_after_12` (numbers).
- `code`: the complete Python module defining `amortization`.""",
    },
    {
        "id": "B11-package-config", "holdout": True,
        "text": """Prepare packaging files for a Python package.

1. A `pyproject.toml` for the package `tidyrows`, version 0.3.1, requiring Python 3.10 or newer (`>=3.10`), with dependencies `pandas>=2.1` and `click>=8`, an optional dependency group `dev` containing `pytest>=8`, a console script `tidyrows` that runs `tidyrows.cli:main`, and hatchling as the build backend.
2. A `.gitignore` that ignores Python bytecode caches and `.pyc` files, a `.venv/` folder, the `dist/` folder, and `.env` files, but does not ignore `.env.example`.
3. A one-line commit message for adding these files, in Conventional Commits style (type from feat, fix, chore or build, optional scope), at most 72 characters.

Parts:
- `pyproject`: the TOML file.
- `gitignore`: the .gitignore file.
- `commit`: the commit message line.""",
    },
    {
        "id": "B12-fix-moving-average", "holdout": True,
        "text": """This function is supposed to return the average of every run of `window` consecutive values, as floats, so the result has len(values) - window + 1 items. It must raise ValueError when window < 1 or window > len(values).

```python
def moving_average(values, window):
    \"\"\"Return the averages of each run of `window` consecutive values.\"\"\"
    if window < 1:
        raise ValueError("window must be >= 1")
    out = []
    for i in range(len(values) - window):
        out.append(sum(values[i:i + window]) // window)
    return out
```

1. Fix it.
2. Explain the bugs you fixed in at most 40 words.
3. Write one regression test, a plain function `test_regression()` using `assert`, that imports with `from solution import moving_average`, uses only the standard library (no pytest import), fails on the original code and passes on correct code.

Parts:
- `code`: the complete fixed Python module (it will be saved as solution.py).
- `explanation`: the explanation.
- `test`: the complete Python module with `test_regression`.""",
    },
]

for _t in TASKS:
    _t["prompt"] = _t["text"] + FORMAT
