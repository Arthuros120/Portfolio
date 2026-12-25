# Smoothness: the figures before phase 1

What the site did before the changes of phase 1 of the V2 (`docs/plan/PLAN-V2.md`). The counts hold on every machine; the durations only compare with each other on the machine that gave them.

## How to measure
- `pnpm test:e2e --project perf` counts the work of the page in Chromium: elements restyled per frame, forced layouts, paints, frames drawn by the scene. It runs in CI after `pnpm build:preview`.
- `pnpm perf:safari [address] [runs]` plays the six scenarios in the real Safari of a Mac, then measures what the scene of the checkout costs to draw, plane by plane. Once per Mac, tick “Allow remote automation” in Safari (Settings, Developer). Keep the Safari window in front and the screen on: a covered window draws nothing.

| Scenario | What it does |
|---|---|
| `rest` | The scene at rest, 10 s |
| `step` | One step, from the port |
| `hop` | One long hop on the mini-map, from step 1 to the last port |
| `scroll` | From top to bottom, 1,440 px per second |
| `step-window` | Opens and closes the window of step 3, twice |
| `project-window` | Opens and closes the first project, twice |

## Cloud container, no graphics card, 2026-12-24
Build of `dev` at `777ccd1`, before #225.

| Finding | Figure |
|---|---|
| Elements restyled per scroll frame | 1,107 |
| Scroll of 91 frames in the engine of Safari | 2.7 s of style, median frame 96 ms |
| Simulated phone, first scroll | Main thread 96 % busy, 60 tasks over 50 ms, the longest 518 ms |
| Median frame at rest in the engine of Safari, full and half resolution | 148 ms, 41 ms |
| Simulated phone, crossing | Main thread 81 % busy, 6 ms of style per frame |

## Counts in Chromium, 2026-12-25
Build of `dev` at `42b1675`, after #225, 1440 × 900.

| Count | Figure | Budget |
|---|---|---|
| Elements restyled per scroll frame | 32 | 80 |
| Elements restyled per frame of a crossing | 157 | 40 (#228) |
| Paints during a crossing of 119 frames | 627 | none |
| Frames drawn per second by the scene at rest | 42 | 30 (#226) |
| Paints at rest at the bottom of the page, in 3 s | 0 | 0 |

## The scene, plane by plane, 2026-12-25
Chromium with no graphics card, 1440 × 800 at resolution 2, in milliseconds. The sky and the five rows of waves are 80 % of a frame.

| Plane | At the port | At step 3 | Crossing |
|---|---|---|---|
| Whole frame | 20.4 | 20.8 | 23.1 |
| Sky | 6.0 | 6.5 | 6.1 |
| Five rows of waves | 11 | 10.8 | 11.3 |
| Period lines | under 0.1 | 1.7 | 3.0 |

## Safari on Arthur's Mac
To come: see issue #224.
