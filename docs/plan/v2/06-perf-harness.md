---
title: "Measure smoothness on a real Safari and in CI"
id: V2-06
issue: 224
labels: [phase-1, chore]
milestone: "Lot 2"
depends_on: []
branch: perf/224-perf-harness
---

# Measure smoothness on a real Safari and in CI

**Goal.** A figure before and after each change, on the machine where Arthur sees the problem. Lighthouse is green and says nothing about scrolling or sailing.

**Specs:** 18. **Depends on:** nothing.

## Scope
- `scripts/perf/scenarios.mjs`: six scenarios, the same everywhere: scene at rest 10 s, one step, one long hop on the mini-map, scroll from top to bottom, open and close a step window at step 3, open and close a project.
- `scripts/perf/safari.mjs`: runs them in the real Safari of a Mac through `safaridriver` (WebDriver over plain HTTP, no dependency) and prints JSON: display rate, median and 95th percentile of the frame interval, frames over 50 ms, delay between a click and its effect. Arthur allows remote automation once in Safari (Develop menu).
- `test/perf/restyle.spec.ts`, in CI with Chromium: counts instead of durations, because a shared runner is too irregular. **Elements restyled per scroll frame** (event `UpdateLayoutTree` of a trace), layouts forced by script, frames drawn per second at rest.
- `docs/perf/BASELINE.md`: the figures of 2026-12-24 (table “What was measured” of `PLAN-V2.md`) and those of his Mac.

**Files:** `scripts/perf/`, `test/perf/restyle.spec.ts`, `playwright.config.ts`, `docs/perf/BASELINE.md`, `package.json` (`perf:safari`)

## Acceptance criteria
- [ ] Two runs in a row on his Mac give the same median within 10 %.
- [ ] The baseline of his Mac is recorded before any other issue of this phase is merged, V2-07 excepted.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/224-perf-harness` to `dev`, titled in Conventional Commits and ending with `(#224)`.
