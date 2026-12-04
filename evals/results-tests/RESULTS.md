# Results tests: results (4 December 2026)

Pre-registered plan: [`PLAN.md`](PLAN.md) (pushed before the first paid call, commit `20fb978`; five dated
amendments at its end). Every number below comes from the scored output files under `raw/` via
`analyze_a.py`, `analyze_bc.py` and `make_tables.py` (full tables in [`tables.md`](tables.md)). Total spend:
**$20.33** of the $40 cap.

## Answer in one paragraph

On the pre-registered tasks the architecture is not better in any measured way. **Raman AI orchestration** (Sonnet splits a
task, routes each element to Haiku, Sonnet or Opus, then combines) produced the same quality as Sonnet alone at
**3.1× the cost and 2.4× the wall time**: verdict **fails**. **Agent Raman as advisor** (Sonnet writes a task.md
through Agent Raman, Haiku executes) also matched quality but cost **22× Sonnet alone and 12× a plain Sonnet
plan**, and took 4 to 11× longer: both Test C rules **fail**. **Jev as the decision layer** chose the right catalog
item every time, 5.6× faster and 3.3× cheaper than Haiku, but its pre-registered "does anything fit?" threshold
turned two correct picks into "none": verdict **fails** (it would pass at the 0.5 threshold, which was not the
pre-registered one). The strongest partial win on the pre-registered tasks belongs to no Raman arm: **Haiku 5.5 alone matched every
other arm's quality within noise at about 8% of Sonnet's cost**. A harder extension, added after the main tasks hit
a ceiling, was uninformative by its own pre-registered condition (Sonnet alone scored 95.1%, clearing the 95% line
by 0.1 point). There orchestration scored 100% in both runs against Sonnet's 92.7% and 97.6%: better at both
extremes, but by 4 requirement-instances out of 82 (the lipogram in both Sonnet runs, the parser in one), at 2.9×
the cost, so it still fails the pre-registered rule, on cost and gain size rather than on noise. On the extension
Haiku alone fell 6.1 points behind orchestration, outside the run spread.

## Verdicts against the pre-registered rules

| Test | Rule (as written in PLAN.md) | Key numbers | Verdict |
|---|---|---|---|
| A: Jev as decision layer | top-1 within 1 need of the best LLM arm, **and** ≥ 10× cheaper or ≥ 2× faster, **and** none-detection at least as good | Best LLM arm Haiku: 21/21 top-1, 8/8 none. Jev: 19/21, 8/8; 3.3× cheaper; 5.6× faster | **fail** (top-1 2 needs short) |
| B: orchestration O vs S1 | O ≥ S1 at ≤ 1.5× cost; or O ≥ S1 + 10 pts at < 3× cost | 100% vs 100% (92 requirements, 3 runs each); cost 3.06× | **fail** |
| C rule 1: advisor pattern | A or R ≥ 90% of S1's pass rate at ≤ 60% of S1's cost (Test B tasks) | A 100% at 1.77× S1; R 100% at 21.9× S1 | **fail** |
| C rule 2: Agent Raman adds value | R ≥ A + 10 pts, or R matches A at ≥ 20% lower cost | R 100% = A 100%; R costs 12.4× A | **fail** |
| C rule 1 on the 6 frozen requests (secondary, proxy checks) | as above, S1 run on the same requests | A 97.8% vs S1 100% at 0.47× S1's cost | pass (secondary), but **inconclusive before the Amendment 5 proxy fixes** |
| C rule 2 on the 6 frozen requests (secondary) | as above | R 100% vs A 97.8%; R costs 7.8× A | fail (secondary) |
| Extension X (Amendment 3), O vs S1 | Test B rule; informative only if S1 < 95% | S1 95.1% (38 and 40 of 41), so uninformative; O 100% in both runs (+4.9 pts); cost 2.88× | uninformative; fail by the rule (cost > 1.5× and gain < 10 pts) |

No primary verdict was inconclusive. Test A was decided by top-1 accuracy (Jev 19 in all three runs, Haiku 21 in
both). In Tests B and C quality was tied or within the spread, and the cost condition decided each rule at both
extremes. The frozen-request rule 1 (secondary) was inconclusive on the original checks and reads "pass" only after
Amendment 5 fixed proxy checks after the outputs existed; only failed requirements were audited, so a proxy that
wrongly passes was not looked for. The one checker fix that touched a primary task set (Amendment 4) changed R's
Test B score from 99.5% to 100% and no verdict.

In the plain-language comparisons below, "same quality (within noise)" means the difference of means is no larger
than the larger of the two arms' run ranges. That is looser than the rules' extremes test, which is what the
verdicts use.

## For the decision tree

1. *If Raman AI orchestration works, continue it.* It did not work here: on 12 multi-element tasks, routing
   elements across Claude tiers bought no quality and tripled the cost. The orchestrator routed sensibly (63
   of 100 elements to Haiku, 34 to Sonnet, 3 to Opus), but the split call plus the combine call cost more than
   one Sonnet call doing the whole task, and the combine step did real work (workers alone scored 98.2%; after
   Sonnet combined and fixed them, 100%).
2. *If not, focus on Agent Raman as an API that suggests capabilities.* The tests give it no support yet in its
   current form: the planning step through Agent Raman made handoffs five times longer than a plain plan (about
   16,000 against 3,200 characters), cost 12 times more, and did not raise the executor's score. The part of
   Agent Raman that suggests capabilities was tested directly in Test A: choosing among the binder's top-8
   candidates is easy (Haiku and Sonnet 100%, Jev's Choice 100%); the binder's own rank-1 without a model was
   right on 17 of 21 and cannot say "none".

Caveat on both: the self-contained tasks need no external capability, so they cannot show the value of finding
one. The 6 frozen requests are the only place where a catalog could matter, and there they are scored only by
text proxies.

## Test A: Jev as the decision layer

21 needs with a right answer among their top-8 candidates, 8 needs where nothing fits (each written before any
run). Dropped, before any run: `image-generation` and `speech-to-text` (need a `model` item; the bundled catalog
has none), `cadence-trap` (zero eligible candidates), `docx-write` (no candidate says it creates a .docx). Gold
lists per need: `test_a_gold.json`.

| Arm | Runs | Top-1 correct (of 21) | Correct "none" (of 8) | $ per decision | Median s per decision |
|---|---|---|---|---|---|
| Haiku | 2 | 21, 21 | 8, 8 | 0.000162 [0.000155–0.000169] | 1.07 [1.00–1.15] |
| Sonnet | 2 | 21, 21 | 8, 8 | 0.002108 [0.002088–0.002127] | 1.25 [1.19–1.31] |
| **Jev (Noul ≥ 0.7, pre-registered)** | 3 | 19, 19, 19 | 8, 8, 8 | 0.000048 | 0.19 |
| Jev (Noul ≥ 0.5, secondary) | 3 | 21, 21, 21 | 8, 8, 8 | 0.000048 | 0.19 |
| Binder rank-1 (retrieval baseline, not a choice) | 1 | 17 | 0 (cannot say none) | 0 | 0.00 (local keyword search) |

- **Arm 1 skipped:** without a model the binder never chooses (status `partial`, no primary); its choice step
  is an LLM call. Its rank-1 candidate is shown only as a retrieval baseline.
- Jev's Choice picked a correct item for all 21 needs in every run. Its companion Noul ("Does any item in
  `candidates` do what `need` asks for?") came back at 0.62 (Slack) and 0.55 to 0.63 (Stripe), under the 0.7
  threshold, so those picks became "none". On the 8 nothing-fits needs it read 0.01 to 0.17.
- Jev's counts were identical across its 3 runs; individual Noul values moved by up to 0.08 between requests.
- Both misses sat in the 0.3 to 0.7 band, which TypeSafe's companion-Noul page treats as unsettled (a person or
  a second step decides); the pre-registered code mapped that band to "none".
- The primary threshold was 0.5 in the first draft and was moved to 0.7 (the docs' "clear yes") on a reviewer's
  advice before the plan was pushed and before any paid call. That choice decides the verdict. A pilot that showed
  Slack at 0.59 to 0.68 came after the push and changed nothing.
- **Partial result in plain words:** Jev was correct on 27 of 29 needs (Haiku on 29 of 29), 5.6× faster and 3.3×
  cheaper ($0.000052 against $0.000162 per correct decision). It was 44× cheaper than Sonnet. Haiku 5.5's price
  ($0.10 per million input tokens) is why "10× cheaper" was out of reach.

## Test B: orchestration against one strong model

12 tasks (9 development, 3 holdout), 92 requirements, 3 runs per arm, all scored by code.

| Arm | Quality % [band] | Cost $ per run of 12 tasks [band] | $ per passed requirement | Wall s per task [band] |
|---|---|---|---|---|
| S1 Sonnet alone | 100.0 | 0.128 [0.121–0.132] | 0.0014 | 6.8 [6.6–7.0] |
| **O orchestration** | 100.0 | 0.393 [0.375–0.417] | 0.0043 | 16.5 [16.1–16.8] |
| OJ orchestration, Jev chooses tiers | 100.0 | 0.395 [0.348–0.439] | 0.0043 | 17.1 [15.4–18.1] |
| H1 Haiku alone | 99.3 [98.9–100.0] | 0.010 [0.009–0.012] | 0.0001 | 6.1 [5.5–7.4] |
| O workers without the combiner (diagnostic) | 98.2 [96.7–98.9] | (same calls as O) | | |

- Plain: **O = same quality, 3.1× the cost, 2.4× the wall time.** OJ is the same (Jev agreed with Sonnet's tier
  on 76 of 98 elements; it moved 13 from Haiku to Sonnet, 5 from Sonnet to Haiku, 4 from Opus to Sonnet).
  **H1 = same quality within noise (−0.7 pts, spread 1.1), 92% cheaper, 10% faster.**
- Development (69 requirements): S1 100, O 100, OJ 100, H1 99.5; O at 2.95× S1's cost. Holdout B10 to B12 (23
  requirements): S1 100, O 100, OJ 100, H1 98.6 [95.7–100]; O at 3.3× S1's cost. Same verdict on both splits.
- The only failures in Test B: H1 wrote a 43-word explanation where 40 was the limit (B06, one run) and
  computed one balance as 244,227.40 instead of 244,221.28 (B10, one run).
- No output stopped at `max_tokens`; no arm errored.

## Test C: Agent Raman as advisor (run regardless of Test B)

**Primary: the 12 Test B tasks** (92 requirements; S1 and H1 from Test B; A and R 2 runs each).

| Arm | Quality % [band] | Cost $ per run [band] | $ per passed requirement | Wall s per task [band] |
|---|---|---|---|---|
| S1 Sonnet alone (Test B) | 100.0 | 0.128 | 0.0014 | 6.8 |
| H1 Haiku alone (Test B) | 99.3 [98.9–100.0] | 0.010 | 0.0001 | 6.1 |
| **A** Sonnet plan → Haiku | 100.0 | 0.227 [0.221–0.234] | 0.0025 | 18.5 [18.1–19.0] |
| **R** Agent Raman plan → Haiku | 100.0 (99.5 before Amendment 4) | 2.818 [2.817–2.819] | 0.0306 | 73.3 [71.3–75.2] |

- Plain: **A = same quality as S1, 1.8× the cost, 2.7× the wall time. R = same quality as A, 12.4× A's cost,
  4× A's wall time** (22× S1's cost, 11× its wall time).
- R used the agent path as designed: all 24 plans called `raman_check` and `raman_render` and produced a
  task.md; 12 of 24 called `raman_find` (on the frozen requests, all 12 did). The planning step alone cost $0.23 per task, because each tool round
  re-sends the method text, the tool schemas and the growing plan (no prompt caching was used in any arm).
- Holdout split (B10 to B12): A 100% at 1.4× S1's cost, R 100% (97.8% before Amendment 4) at 17.6× S1's cost.

**Secondary: the 6 frozen requests of `evals/ab/tasks.json`** (23 requirements scored by text proxies, 16 not
scored; 2 runs; `max_tokens` 64000, Amendment 2; proxy fixes in Amendment 5).

| Arm | Quality % [band] | Cost $ per run of 6 [band] | $ per passed requirement | Wall s per task [band] |
|---|---|---|---|---|
| S1 Sonnet alone | 100.0 | 0.583 [0.570–0.596] | 0.0254 | 62.9 [62.1–63.8] |
| H1 Haiku alone | 100.0 | 0.027 [0.025–0.028] | 0.0012 | 35.6 [33.9–37.2] |
| A Sonnet plan → Haiku | 97.8 [95.7–100.0] | 0.274 [0.266–0.282] | 0.0122 | 130.1 [125.4–134.9] |
| R Agent Raman plan → Haiku | 100.0 | 2.127 [1.959–2.295] | 0.0925 | 199.5 [181.1–218.0] |

- On these long requests Sonnet alone writes very long deliverables, so a Sonnet plan plus a Haiku executor
  (A) was cheaper than S1: **A = same quality within noise, 53% cheaper, 2.1× the wall time**, which passes
  rule 1 here after Amendment 5 (inconclusive before it). But **H1 alone also scored 100%, at 5% of S1's cost and 43% faster**.
- **R = same quality as A within noise (+2.2 pts, spread 4.3), 7.8× A's cost, 1.5× its wall time.**
- Before the Amendment 5 proxy fixes these read H1 91.3, A 89.1 [87.0–91.3], R 95.7, S1 95.7 [91.3–100] (means
  [runs]). On those scores rule 1 was **inconclusive** (A passes at the favourable extreme, fails at the
  unfavourable one); after the fixes it passes. Rule 2 fails either way. Only failed requirements were audited.

## Extension X: harder tasks (Amendment 3, added after seeing the ceiling)

6 tasks, 41 requirements, 2 runs; same arms, prompts and rules. Pre-registered condition: informative only if
S1 scores below 95%.

| Arm | Quality % [band] | Cost $ per run of 6 [band] | $ per passed requirement | Wall s per task [band] |
|---|---|---|---|---|
| S1 Sonnet alone | 95.1 [92.7–97.6] | 0.098 [0.098–0.099] | 0.0025 | 11.0 [10.9–11.1] |
| O orchestration | 100.0 | 0.283 [0.275–0.292] | 0.0069 | 22.5 [21.9–23.2] |
| H1 Haiku alone | 93.9 [92.7–95.1] | 0.009 | 0.0002 | 11.5 [10.7–12.3] |
| A Sonnet plan → Haiku | 95.1 [92.7–97.6] | 0.155 [0.151–0.159] | 0.0040 | 27.2 [26.2–28.3] |
| R Agent Raman plan → Haiku | 93.9 [92.7–95.1] | 1.460 [1.439–1.481] | 0.0379 | 84.9 [84.2–85.6] |
| O workers without the combiner (diagnostic) | 87.8 [85.4–90.2] | | | |

Requirements passed per task (mean of 2 runs):

| Arm | X1 semver (9) | X2 constrained writing (7) | X3 dates, zones (7) | X4 SQL streaks (5) | X5 duration parser (7) | X6 counting (6) |
|---|---|---|---|---|---|---|
| S1 | 9 | 6 | 7 | 5 | 6 | 6 |
| O | 9 | 7 | 7 | 5 | 7 | 6 |
| H1 | 9 | 6.5 | 7 | 5 | 5 | 6 |
| A | 9 | 6 | 7 | 5 | 6 | 6 |
| R | 9 | 6.5 | 7 | 5 | 5 | 6 |

- S1 scored 95.1% (38 and 40 of 41), clearing the 95% line by 0.1 point, so by its own condition the extension is
  **uninformative**. By the Test B rule O fails on cost and gain size, not on noise: O's worst run (100%) beat S1's
  best (97.6%), so O ≥ S1 holds at both extremes, but the cost is 2.88× (> 1.5×) and the gain is 4.9 points (< 10).
  The gap is 4 requirement-instances out of 82: the lipogram in both S1 runs and the parser in one.
- O against H1 on the extension: +6.1 points, outside the run spread (2.4), at 33× H1's cost.
- What it does show: O won where one element was much harder than the rest. The lipogram (a paragraph with no
  letter "e") was routed to Opus and passed in both runs; every other arm missed it in at least one run.
  The strict parser, done by a Sonnet worker focused on that element alone, passed in both runs, where S1 and A
  each failed one of two runs and H1 and R failed both (all failures reject `1h30m`, which the task lists as
  valid). The Sonnet combiner also repaired worker errors on X3 and X6. **Plain: better outputs on the hardest
  elements, at 2.9× the cost and 2× the wall time; 6 tasks and 2 runs, added after the ceiling was seen.**

## Spend

| Part | $ |
|---|---|
| Test A (pilot + full) | 0.14 |
| Test B, 12 tasks × 4 arms × 3 runs | 2.78 |
| Test C, A and R on the 12 Test B tasks × 2 runs | 6.09 |
| Test C, frozen requests, 4 arms × 2 runs | 6.02 |
| Extension X, 5 arms × 2 runs | 4.01 |
| Pilots (B/C on B01 and t1, re-pilot at 32000 tokens) | 1.30 |
| One-token `max_tokens` probe | 0.00 |
| **Total** | **20.33** |

Every successful response was metered (`spend.jsonl`, no keys or prompts). Retried requests that failed were not
logged, so a billed-but-failed attempt, if any, is missing from the total.

## Limits

- **Claude models only.** Cross-vendor routing, the original reason for an orchestrator, is untested.
- **Small and saturated.** 12 + 6 tasks, 6 frozen requests, 29 needs, 2 to 3 runs per arm. Most arms scored 98 to
  100% on the primary tasks, so the tests measure cost and speed far better than quality.
- **Self-contained tasks.** No tools or network: a catalog of MCP servers and plugins has nothing to offer them.
  The frozen requests, where it could, are scored only by regex proxies.
- **Settings.** Provider defaults: adaptive thinking; Sonnet at effort `high`, Haiku and Opus at `medium`. No
  prompt caching anywhere; caching would cut R's repeated planning prefix most.
- **One author** wrote the tasks, checks, gold lists and nothing-fits needs. Checks were validated with
  reference answers, empty answers and wrong answers (`probe_checks.py`). Known gap: B08 has no nested busy
  interval, so one plausible bug would pass (no arm's output was affected as far as the other checks show).
- **Wall times** were measured client-side with 4 to 6 arm runs in parallel.
- **Catalog:** the bundled keyword-only catalog (about 5,000 MCP servers and 300 plugins, no skills or models);
  the Supabase backend with embeddings was not available.

## Skipped or not verified

- Test A arm 1 (the binder's own choice): skipped, it needs a model; shown as a retrieval baseline instead.
- Test A needs dropped: `image-generation`, `speech-to-text`, `cadence-trap`, `docx-write` (reasons above).
- OJ (Jev chooses tiers) was run in Test B only, not on the frozen requests or the extension.
- 16 of 39 frozen-request requirements are judgment calls ("by a named and real access path") and were not
  scored.

## Files

`PLAN.md` (pre-registration and amendments), `tasks_b.py`, `tasks_x.py`, `checks.py`, `checks_c.py`,
`checks_x.py`, `references*.py`, `probe_checks.py`, `arms.py` (every prompt), `test_a.py`, `run_bc.py`,
`rescore.py`, `analyze_a.py`, `analyze_bc.py`, `make_tables.py`, `results_a.json`, `results_bc.json`,
`tables.md`, `spend.jsonl`, and `raw/` (every output with its calls, usage, cost, time and per-requirement
scores; `raw/pilot/` is not scored).
