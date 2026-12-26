# Smoothness: before and after phase 1

What phase 1 of the V2 (#225 to #231) changed. The method and the figures before are in `docs/perf/BASELINE.md`, the budgets in Spec 18.

## Safari on Arthur's Mac, 2026-12-26
Same MacBook Air M2, macOS 27.3, Safari 27.3, 60 Hz, on mains power. Staging, before at `b389b21` (one clean run), after at `5a87828` (two runs, at 15:55 Paris time). #225 was already in the “before”. Safari stayed uncovered, but the Mac was busier after than before: a load of about 12 at the start and 6 at the end, against 2.7.

| Scenario | Frames per second | 95th percentile | Longest frame | Frames over 50 ms |
|---|---|---|---|---|
| `rest` | 60, then 59.2 and 60 | 18, then 18 and 17 ms | 43, then 128 and 43 ms | 0, then 2 and 0 |
| `step` | 60, then 60.1 and 60.1 | 19, then 18 and 17 ms | 29, then 26 and 29 ms | 0, then 0 and 0 |
| `hop` | 59.8, then 58.6 and 59.2 | 19, then 18 and 18 ms | 39, then 111 and 64 ms | 0, then 1 and 1 |
| `scroll` | 60, then 60 and 59.5 | 18, then 17 and 17 ms | 34, then 42 and 38 ms | 0, then 0 and 0 |
| `step-window` | 58, then 57.3 and 57.2 | 19, then 19 and 21 ms | 80, then 80 and 83 ms | 1, then 2 and 1 |
| `project-window` | 58.2, then 57 and 57 | 21, then 20 and 18 ms | 54, then 72 and 98 ms | 1, then 3 and 3 |

| Duration, in ms | Before | After, two runs |
|---|---|---|
| Crossing of one step, long hop | 1,937, 4,864 | 1,964 and 1,950, 4,849 and 4,866 |
| Step window: opens first, then again | 196, 29 | 147 and 65, 41 and 34 |
| Step window: closes first, then again | 305, 257 | 191 and 191, 155 and 167 |
| Project window: opens first, then again | 83, 35 | 107 and 113, 51 and 50 |
| Project window: closes first, then again | 253, 231 | 187 and 170, 180 and 164 |
| One frame of the scene: port, step 3, crossing | 0.92, 0.82, 0.87 | 1.02, 0.77, 0.78 |

## Budgets
| Budget | Result |
|---|---|
| 95th percentile of 18 ms or less while scrolling or sailing | Met |
| No frame over 50 ms in the six scenarios | **Not met:** 8 and 5 per run, 2 before. Most come with the windows, where the first opening draws the window. The load of the Mac may add to them; nothing proves it |
| A window opens and closes in 200 ms or less | Met, 191 ms at most |

The two runs agree within 10 % on the frames per second, the crossings and every closing. The first opening of a step does not (147 and 65 ms), nor do the longest frames.

**The scene costs the same in Safari as before.** #227 halves its cost in Chromium without a graphics card (`scripts/perf/scene-compare.mjs`), but the Mac already drew a frame in under 1 ms: the halving asked for in the issue is not reached there.

## Counts in Chromium
1440 × 900, the first scroll apart: a phone with the processor slowed four times.

| Count | Before | After | Budget |
|---|---|---|---|
| Elements restyled per scroll frame | 1,107 before #225, then 34 | 23 | 80 |
| Elements restyled per frame of a crossing | 160 | 11 | 40 |
| Frames drawn per second by the scene at rest | 42 | 30 | 30 |
| Paints at rest at the bottom of the page, in 3 s | 0 | 0 | 0 |
| Longest task of the first scroll | 518 ms before #225 | 55 to 80 ms | 100 ms |
| EcoIndex of the home pages | 61 (C) | 70.6 (B) | B |
