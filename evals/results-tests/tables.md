### Test A

| Arm | Runs | Top-1 correct (of 21) | Correct none (of 8) | $ per decision | Median s per decision | Unparsed |
|---|---|---|---|---|---|---|
| haiku | 2 | 21.00 | 8.00 | 0.000162 [0.000155–0.000169] | 1.07 [1.00–1.15] | 0 |
| sonnet | 2 | 21.00 | 8.00 | 0.002108 [0.002088–0.002127] | 1.25 [1.19–1.31] | 0 |
| jev | 3 | 19.00 | 8.00 | 0.000048 | 0.19 [0.19–0.19] | 0 |
| jev_threshold_0.5 (secondary) | 3 | 21.00 | 8.00 | 0.000048 | 0.19 [0.19–0.19] | 0 |
| binder_rank1_baseline | 1 | 17.00 | 0.00 | 0.000000 | 0.00 | 0 |

Rule: {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_best_over_jev': 3.3437605500784175, 'latency_ratio_best_over_jev': 5.602559926616259}


### B_tasks_all

| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |
|---|---|---|---|---|---|---|---|---|
| S1 Sonnet alone | 3 | 92 | 100.0 | 0.128 [0.121–0.132] | 0.0014 [0.0013–0.0014] | 6.8 [6.6–7.0] | 0 | 0 |
| O orchestration | 3 | 92 | 100.0 | 0.393 [0.375–0.417] | 0.0043 [0.0041–0.0045] | 16.5 [16.1–16.8] | 0 | 0 |
| H1 Haiku alone | 3 | 92 | 99.3 [98.9–100.0] | 0.010 [0.009–0.012] | 0.0001 [0.0001–0.0001] | 6.1 [5.5–7.4] | 0 | 0 |
| OJ orchestration, Jev tiers | 3 | 92 | 100.0 | 0.395 [0.348–0.439] | 0.0043 [0.0038–0.0048] | 17.1 [15.4–18.1] | 0 | 0 |
| A Sonnet plan → Haiku | 2 | 92 | 100.0 | 0.227 [0.221–0.234] | 0.0025 [0.0024–0.0025] | 18.5 [18.1–19.0] | 0 | 0 |
| R Agent Raman plan → Haiku | 2 | 92 | 100.0 | 2.818 [2.817–2.819] | 0.0306 [0.0306–0.0306] | 73.3 [71.3–75.2] | 0 | 0 |
| O workers without combiner (diagnostic) | 3 | 92 | 98.2 [96.7–98.9] | 0.393 [0.375–0.417] | 0.0043 [0.0041–0.0046] | 16.5 [16.1–16.8] | 0 | 0 |
| OJ workers without combiner (diagnostic) | 3 | 92 | 97.5 [96.7–98.9] | 0.395 [0.348–0.439] | 0.0044 [0.0039–0.0049] | 17.1 [15.4–18.1] | 0 | 0 |

- **TestB_O_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 3.06}

- **TestB_OJ_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 3.08}

- **TestC_advisor_pattern_real: fail** {'verdict': 'fail'}
  - C_A: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 1.77}
  - C_R: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 21.94}

- **TestC_agent_raman_adds_value: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_R_over_A': 12.4}
- O vs S1: same quality (within noise), 3.06x the cost, 2.41x the wall time (quality diff +0.0 pts, run spread 0.0)
- OJ vs S1: same quality (within noise), 3.08x the cost, 2.49x the wall time (quality diff +0.0 pts, run spread 0.0)
- H1 vs S1: same quality (within noise), 92% cheaper, 10% faster (quality diff -0.7 pts, run spread 1.1)
- O vs H1: same quality (within noise), 39.98x the cost, 2.69x the wall time (quality diff +0.7 pts, run spread 1.1)
- OJ vs O: same quality (within noise), 1.01x the cost, 1.03x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs S1: same quality (within noise), 1.77x the cost, 2.71x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs S1: same quality (within noise), 21.94x the cost, 10.71x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs C_A: same quality (within noise), 12.40x the cost, 3.95x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs H1: same quality (within noise), 23.13x the cost, 3.02x the wall time (quality diff +0.7 pts, run spread 1.1)
- C_R vs H1: same quality (within noise), 286.77x the cost, 11.94x the wall time (quality diff +0.7 pts, run spread 1.1)

### B_tasks_dev

| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |
|---|---|---|---|---|---|---|---|---|
| S1 Sonnet alone | 3 | 69 | 100.0 | 0.089 [0.087–0.094] | 0.0013 [0.0013–0.0014] | 6.1 [5.9–6.4] | 0 | 0 |
| O orchestration | 3 | 69 | 100.0 | 0.263 [0.257–0.272] | 0.0038 [0.0037–0.0039] | 14.8 [14.6–15.1] | 0 | 0 |
| H1 Haiku alone | 3 | 69 | 99.5 [98.6–100.0] | 0.006 [0.006–0.006] | 0.0001 [0.0001–0.0001] | 5.1 [4.9–5.3] | 0 | 0 |
| OJ orchestration, Jev tiers | 3 | 69 | 100.0 | 0.272 [0.246–0.287] | 0.0039 [0.0036–0.0042] | 15.2 [13.5–16.3] | 0 | 0 |
| A Sonnet plan → Haiku | 2 | 69 | 100.0 | 0.172 [0.171–0.173] | 0.0025 [0.0025–0.0025] | 18.0 [17.9–18.1] | 0 | 0 |
| R Agent Raman plan → Haiku | 2 | 69 | 100.0 | 2.128 [2.114–2.141] | 0.0308 [0.0306–0.0310] | 72.6 [70.6–74.5] | 0 | 0 |
| O workers without combiner (diagnostic) | 3 | 69 | 97.6 [95.7–98.6] | 0.263 [0.257–0.272] | 0.0039 [0.0038–0.0040] | 14.8 [14.6–15.1] | 0 | 0 |
| OJ workers without combiner (diagnostic) | 3 | 69 | 98.1 [95.7–100.0] | 0.272 [0.246–0.287] | 0.0040 [0.0036–0.0044] | 15.2 [13.5–16.3] | 0 | 0 |

- **TestB_O_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 2.95}

- **TestB_OJ_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 3.05}

- **TestC_advisor_pattern_real: fail** {'verdict': 'fail'}
  - C_A: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 1.93}
  - C_R: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 23.84}

- **TestC_agent_raman_adds_value: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_R_over_A': 12.38}
- O vs S1: same quality (within noise), 2.95x the cost, 2.41x the wall time (quality diff +0.0 pts, run spread 0.0)
- OJ vs S1: same quality (within noise), 3.05x the cost, 2.48x the wall time (quality diff +0.0 pts, run spread 0.0)
- H1 vs S1: same quality (within noise), 93% cheaper, 16% faster (quality diff -0.5 pts, run spread 1.4)
- O vs H1: same quality (within noise), 41.51x the cost, 2.88x the wall time (quality diff +0.5 pts, run spread 1.4)
- OJ vs O: same quality (within noise), 1.04x the cost, 1.03x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs S1: same quality (within noise), 1.93x the cost, 2.94x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs S1: same quality (within noise), 23.84x the cost, 11.82x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs C_A: same quality (within noise), 12.38x the cost, 4.03x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs H1: same quality (within noise), 27.14x the cost, 3.51x the wall time (quality diff +0.5 pts, run spread 1.4)
- C_R vs H1: same quality (within noise), 336.05x the cost, 14.14x the wall time (quality diff +0.5 pts, run spread 1.4)

### B_tasks_holdout

| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |
|---|---|---|---|---|---|---|---|---|
| S1 Sonnet alone | 3 | 23 | 100.0 | 0.039 [0.035–0.045] | 0.0017 [0.0015–0.0019] | 9.0 [7.8–10.3] | 0 | 0 |
| O orchestration | 3 | 23 | 100.0 | 0.130 [0.116–0.145] | 0.0057 [0.0050–0.0063] | 21.5 [20.4–23.3] | 0 | 0 |
| H1 Haiku alone | 3 | 23 | 98.6 [95.7–100.0] | 0.003 [0.002–0.005] | 0.0002 [0.0001–0.0002] | 9.1 [6.2–13.8] | 0 | 0 |
| OJ orchestration, Jev tiers | 3 | 23 | 100.0 | 0.123 [0.102–0.151] | 0.0053 [0.0045–0.0066] | 22.6 [21.1–25.1] | 0 | 0 |
| A Sonnet plan → Haiku | 2 | 23 | 100.0 | 0.055 [0.050–0.061] | 0.0024 [0.0022–0.0026] | 20.1 [18.8–21.4] | 0 | 0 |
| R Agent Raman plan → Haiku | 2 | 23 | 100.0 | 0.690 [0.676–0.704] | 0.0300 [0.0294–0.0306] | 75.4 [73.3–77.5] | 0 | 0 |
| O workers without combiner (diagnostic) | 3 | 23 | 100.0 | 0.130 [0.116–0.145] | 0.0057 [0.0050–0.0063] | 21.5 [20.4–23.3] | 0 | 0 |
| OJ workers without combiner (diagnostic) | 3 | 23 | 95.7 [87.0–100.0] | 0.123 [0.102–0.151] | 0.0056 [0.0050–0.0066] | 22.6 [21.1–25.1] | 0 | 0 |

- **TestB_O_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 3.32}

- **TestB_OJ_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 3.14}

- **TestC_advisor_pattern_real: fail** {'verdict': 'fail'}
  - C_A: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 1.42}
  - C_R: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 17.6}

- **TestC_agent_raman_adds_value: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_R_over_A': 12.44}
- O vs S1: same quality (within noise), 3.32x the cost, 2.41x the wall time (quality diff +0.0 pts, run spread 0.0)
- OJ vs S1: same quality (within noise), 3.14x the cost, 2.52x the wall time (quality diff +0.0 pts, run spread 0.0)
- H1 vs S1: same quality (within noise), 91% cheaper, 1.02x the wall time (quality diff -1.4 pts, run spread 4.3)
- O vs H1: same quality (within noise), 37.19x the cost, 2.36x the wall time (quality diff +1.4 pts, run spread 4.3)
- OJ vs O: same quality (within noise), 5% cheaper, 1.05x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs S1: same quality (within noise), 1.42x the cost, 2.24x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs S1: same quality (within noise), 17.60x the cost, 8.41x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_R vs C_A: same quality (within noise), 12.44x the cost, 3.75x the wall time (quality diff +0.0 pts, run spread 0.0)
- C_A vs H1: same quality (within noise), 15.88x the cost, 2.20x the wall time (quality diff +1.4 pts, run spread 4.3)
- C_R vs H1: same quality (within noise), 197.48x the cost, 8.25x the wall time (quality diff +1.4 pts, run spread 4.3)

### frozen_requests_secondary

| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |
|---|---|---|---|---|---|---|---|---|
| A Sonnet plan → Haiku | 2 | 23 | 97.8 [95.7–100.0] | 0.274 [0.266–0.282] | 0.0122 [0.0115–0.0128] | 130.1 [125.4–134.9] | 0 | 0 |
| R Agent Raman plan → Haiku | 2 | 23 | 100.0 | 2.127 [1.959–2.295] | 0.0925 [0.0852–0.0998] | 199.5 [181.1–218.0] | 0 | 0 |
| H1 Haiku alone | 2 | 23 | 100.0 | 0.027 [0.025–0.028] | 0.0012 [0.0011–0.0012] | 35.6 [33.9–37.2] | 0 | 0 |
| S1 Sonnet alone | 2 | 23 | 100.0 | 0.583 [0.570–0.596] | 0.0254 [0.0248–0.0259] | 62.9 [62.1–63.8] | 0 | 0 |

- **advisor_pattern_real (secondary): pass** {'verdict': 'pass'}
  - A: {at_mean: True, favourable: True, unfavourable: True, verdict: pass, cost_ratio_vs_S1: 0.47}
  - R: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 3.65}

- **agent_raman_adds_value (secondary): fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_R_over_A': 7.77}
- A vs S1: same quality (within noise), 53% cheaper, 2.07x the wall time (quality diff -2.2 pts, run spread 4.3)
- R vs S1: same quality (within noise), 3.65x the cost, 3.17x the wall time (quality diff +0.0 pts, run spread 0.0)
- R vs A: same quality (within noise), 7.77x the cost, 1.53x the wall time (quality diff +2.2 pts, run spread 4.3)
- H1 vs S1: same quality (within noise), 95% cheaper, 43% faster (quality diff +0.0 pts, run spread 0.0)
- A vs H1: same quality (within noise), 10.25x the cost, 3.66x the wall time (quality diff -2.2 pts, run spread 4.3)
- R vs H1: same quality (within noise), 79.63x the cost, 5.61x the wall time (quality diff +0.0 pts, run spread 0.0)

### extension_X

| Arm | Runs | Reqs | Quality % [band] | Cost $ per run [band] | $ per passed req | Wall s per task [band] | max_tokens stops | Errors |
|---|---|---|---|---|---|---|---|---|
| S1 Sonnet alone | 2 | 41 | 95.1 [92.7–97.6] | 0.098 [0.098–0.099] | 0.0025 [0.0025–0.0026] | 11.0 [10.9–11.1] | 0 | 0 |
| O orchestration | 2 | 41 | 100.0 | 0.283 [0.275–0.292] | 0.0069 [0.0067–0.0071] | 22.5 [21.9–23.2] | 0 | 0 |
| H1 Haiku alone | 2 | 41 | 93.9 [92.7–95.1] | 0.009 [0.008–0.009] | 0.0002 [0.0002–0.0002] | 11.5 [10.7–12.3] | 0 | 0 |
| A Sonnet plan → Haiku | 2 | 41 | 95.1 [92.7–97.6] | 0.155 [0.151–0.159] | 0.0040 [0.0040–0.0040] | 27.2 [26.2–28.3] | 0 | 0 |
| R Agent Raman plan → Haiku | 2 | 41 | 93.9 [92.7–95.1] | 1.460 [1.439–1.481] | 0.0379 [0.0379–0.0380] | 84.9 [84.2–85.6] | 0 | 0 |
| O workers without combiner (diagnostic) | 2 | 41 | 87.8 [85.4–90.2] | 0.283 [0.275–0.292] | 0.0079 [0.0074–0.0083] | 22.5 [21.9–23.2] | 0 | 0 |

- **X_orchestration_O_vs_S1: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio': 2.88}

- **X_advisor_pattern_real: fail** {'verdict': 'fail'}
  - A: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 1.57}
  - R: {at_mean: False, favourable: False, unfavourable: False, verdict: fail, cost_ratio_vs_S1: 14.84}

- **X_agent_raman_adds_value: fail** {'at_mean': False, 'favourable': False, 'unfavourable': False, 'verdict': 'fail', 'cost_ratio_R_over_A': 9.43}
- O vs S1: same quality (within noise), 2.88x the cost, 2.05x the wall time (quality diff +4.9 pts, run spread 4.9)
- H1 vs S1: same quality (within noise), 91% cheaper, 1.05x the wall time (quality diff -1.2 pts, run spread 4.9)
- O vs H1: better quality (+6.1 pts), 32.54x the cost, 1.96x the wall time (quality diff +6.1 pts, run spread 2.4)
- A vs S1: same quality (within noise), 1.57x the cost, 2.47x the wall time (quality diff +0.0 pts, run spread 4.9)
- R vs S1: same quality (within noise), 14.84x the cost, 7.71x the wall time (quality diff -1.2 pts, run spread 4.9)
- R vs A: same quality (within noise), 9.43x the cost, 3.12x the wall time (quality diff -1.2 pts, run spread 4.9)
- A vs H1: same quality (within noise), 17.78x the cost, 2.36x the wall time (quality diff +1.2 pts, run spread 4.9)
- R vs H1: same quality (within noise), 167.72x the cost, 7.37x the wall time (quality diff +0.0 pts, run spread 2.4)
- informative (S1 mean < 95%): False

| Arm | X1-semver | X2-constrained-writing | X3-dates-zones | X4-sql-streaks | X5-duration-parser | X6-counting |
|---|---|---|---|---|---|---|
| S1 | 9.0 | 6.0 | 7.0 | 5.0 | 6.0 | 6.0 |
| O | 9.0 | 7.0 | 7.0 | 5.0 | 7.0 | 6.0 |
| H1 | 9.0 | 6.5 | 7.0 | 5.0 | 5.0 | 6.0 |
| A | 9.0 | 6.0 | 7.0 | 5.0 | 6.0 | 6.0 |
| R | 9.0 | 6.5 | 7.0 | 5.0 | 5.0 | 6.0 |

### Spend

| Part | $ |
|---|---|
| A | 0.14 |
| B | 2.78 |
| B/X | 4.01 |
| C | 6.09 |
| C/frozen | 6.02 |
| pilot | 0.38 |
| pilot/frozen | 0.92 |
| probe | 0.00 |
| **total** | **20.33** |
