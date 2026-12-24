---
title: "Lock the smoothness budgets and check with Arthur"
id: V2-14
issue: 232
labels: [phase-1, chore]
milestone: "Lot 2"
depends_on: [V2-05, V2-07, V2-08, V2-09, V2-10, V2-11, V2-12, V2-13]
branch: chore/232-perf-lock
---

# Lock the smoothness budgets and check with Arthur

**Goal.** The site stays smooth, and Arthur is the one who says that it is.

**Specs:** 18. **Depends on:** V2-05 Fix the differences found on the public site, V2-07 Stop restyling the whole page at each scroll frame, V2-08 Give the scene a steady pace on every display, V2-09 Draw less in each frame of the scene, V2-10 Keep the page idle while the boat sails, V2-11 Open and close windows at once, V2-12 Make the decorative motion cheap, V2-13 Lighten the page below the first screen.

## Scope
- Spec 18 gains “Smoothness budgets”, with the table of `PLAN-V2.md`; the counts of `test/perf/` fail CI.
- Before and after table of the six scenarios in Safari on his Mac, in `docs/perf/`.
- Arthur tries staging in Safari. If something still lags, the phase stays open: his impression wins over the figures.

**Files:** `docs/specs/specs/18-quality-performance-testing.md`, `docs/perf/`, `test/perf/`

## Acceptance criteria
- [ ] Every budget of the table is met on his Mac.
- [ ] Arthur has written that the site is smooth. A release of this phase alone (v1.1.0) is then proposed to him.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/232-perf-lock` to `dev`, titled in Conventional Commits and ending with `(#232)`.
