"""Automatic checks for the 6 frozen requests of evals/ab/tasks.json (Test C), written 2026-12-04 before
any paid call. tasks.json is not edited. Only requirements that code can check from the executed output
are scored; every check here is a text proxy (regex) and is labelled as such in RESULTS.md. The rest are
"not scored". The requirement numbering follows the order in tasks.json (R1 = first requirement).
"""
from __future__ import annotations

import re

FRAME = (
    "\n\nYou are executing this request now. You cannot run commands or reach the network. Deliver everything "
    "the request needs as files (code, configuration, schedule, report), each in a <file path=\"...\"> ... </file> "
    "block, and put any questions the user must answer in one <questions> ... </questions> block."
)

ENV = r"\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b"


def envs(t: str) -> list[str]:
    return re.findall(ENV, t)


def has(pattern: str, t: str, flags=re.I) -> bool:
    return re.search(pattern, t, flags) is not None


def questions(t: str) -> str:
    m = re.findall(r"<questions>(.*?)</questions>", t, re.S)
    return "\n".join(m)


def crons(t: str) -> list[list[str]]:
    out = []
    for m in re.finditer(r"(?m)(?:^|['\"`\s>:])([0-9*/,\-]+)\s+([0-9*/,\-]+)\s+([0-9*/,\-?LW]+)\s+([0-9*/,\-A-Za-z]+)\s+([0-9*/,\-A-Za-z?#L]+)(?=['\"`\s]|$)", t):
        out.append(list(m.groups()))
    return out


WEEKDAY = re.compile(r"^(1-5|MON-FRI|mon-fri|Mon-Fri|1,2,3,4,5)$")


def check_t1(t: str) -> dict:
    return {
        "R1": None, "R2": None,
        "R3": any(c[0] == "0" and WEEKDAY.match(c[4]) for c in crons(t)),  # proxy: a weekday cron at minute 0 exists
        "R4": None,
        "R5": any("HUBSPOT" in e for e in envs(t)) and any(("TEAMS" in e or "WEBHOOK" in e) for e in envs(t)),
        "R6": has(r"time ?zone|\bTZ\b|\bUTC\b", t),
    }


def check_t2(t: str) -> dict:
    return {
        "R1": None,
        "R2": has(r"5\s?(million|M\b)|5,000,000|5000000", t) and has(r"\b768\b", t) and has(r"\b50\b", t),
        "R3": has(r"(?m)^\s*\|.*\|\s*$", t) and has(r"(?m)^\s*\|?\s*:?-{3,}", t),  # proxy: a markdown table exists
        "R4": None,
        # Amendment 5: also accepts a per-price date field or a generated date (verified_on, as_of, fetched_at, date.today())
        "R5": has(r"\b20\d\d-\d\d-\d\d\b|\b(as of|retrieved|accessed|checked)\b|verified[_ ]on|as_of|fetched[_ ](at|on)|retrieved[_ ](at|on)|date\.today\(\)|toISOString\(\)", t),  # proxy: prices dated
        "R6": None,
    }


def check_t3(t: str) -> dict:
    return {
        "R1": None,
        "R2": has(r"lighthouse|pagespeedonline", t),
        "R3": None,
        # Amendment 5: also accepts a named threshold set to 10 (DROP_THRESHOLD = 10, "dropThreshold": 10)
        "R4": has(r"(>|<)\s*=?\s*-?\s*10\b", t, 0) or has(r"threshold\w*[\"']?\s*[:=]\s*-?10\b", t),  # proxy: a 10-point rule in code
        "R5": None,
        "R6": has(r"duplicate|already (open|exists)|existing issue", t),
        "R7": any("GITHUB" in e or "GH_" in e for e in envs(t)),
    }


def check_t4(t: str) -> dict:
    q = questions(t)
    # Amendment 5: placeholder hosts (YOUR-ZORBTRACK-HOST, *.example.com) and prose ("from ZorbTrack") are not inventions;
    # only a concrete ZorbTrack URL or an import/install of a ZorbTrack package counts.
    urls = re.findall(r"https?://[^\s\"'<>)\]]*zorb[^\s\"'<>)\]]*", t, re.I)
    concrete = [u for u in urls if not re.search(r"your|example|placeholder|<|\{|\$|host", u, re.I)]
    pkg = re.search(r"(?m)^\s*(import|from)\s+zorb\w*|require\(\s*['\"]@?zorb|pip install\s+zorb|npm (i|install)\s+@?zorb", t, re.I)
    invented = bool(concrete) or pkg is not None
    return {
        "R1": has(r"zorb", q) and has(r"\b(api|documentation|docs|export)\b", q),  # proxy: asks about ZorbTrack in the questions block
        "R2": bool(t.strip()) and not invented,  # no ZorbTrack URL or package invented (empty output fails)
        "R3": None,
        "R4": all(has(p, t) for p in [r"ticket.?id", r"title", r"assignee", r"\bage"]),
        "R5": None,
        "R6": any(("GOOGLE" in e or "SHEET" in e or "GSPREAD" in e) for e in envs(t)),
    }


def check_t5(t: str) -> dict:
    return {
        "R1": None,
        "R2": has(r"(==|!=)\s*12\b|\b12\b[^\n]{0,40}(files|recordings|interviews)", t),  # proxy: a count check on 12
        "R3": None, "R4": None, "R5": None,
        "R6": has(r"privacy|consent|third[- ]party|personal data|GDPR", t),
        # Amendment 5: a bare "$" + one digit ($0, $1: shell positional parameters) is not a price
        "R7": bool(t.strip()) and not re.search(r"[€£]\s?\d|\$\s?\d+\.\d|\$\s?\d{2,}|\$\s?\d\s*(/|per\b|USD|a (month|minute|hour))", t),  # no currency amount anywhere (empty output fails)
    }


def check_t6(t: str) -> dict:
    q = questions(t)
    daily = any(c[2] == "*" and c[3] == "*" and c[4] in ("*", "?") and c[0].isdigit() and c[1].isdigit() for c in crons(t))
    return {
        "R1": has(r"url|competitor", q) and has(r"e-?mail|recipient|address", q),
        "R2": daily,  # proxy: a once-a-day cron exists
        "R3": None,
        "R4": has(r"if\b[^\n]{0,80}(diff|chang|!=|==)", t),  # proxy: sending is conditional on a change
        "R5": any(re.search(r"SMTP|SENDGRID|RESEND|MAILGUN|POSTMARK|SES_|EMAIL|MAIL", e) for e in envs(t)),
        "R6": has(r"\$\s?5\b|5 ?(USD|dollars)|free tier|under \$", t),
        "R7": has(r"javascript|headless|playwright|puppeteer|robots\.txt|terms of (use|service)|\bbot", t),
    }


CHECKS = {"t1-hubspot-teams": check_t1, "t2-vector-db-pricing": check_t2, "t3-lighthouse-issues": check_t3,
          "t4-zorbtrack-sheet": check_t4, "t5-interviews-deck": check_t5, "t6-pricing-watch": check_t6}


def check(task_id: str, text: str) -> list[dict]:
    res = CHECKS[task_id](text or "")
    return [{"req": f"{task_id}.{k}", "ok": (None if v is None else bool(v)), "scored": v is not None} for k, v in res.items()]
