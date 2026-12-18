---
title: "Feed the scene from `path.yaml`"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [87, 88, 89]
branch: feat/24-scene-data
---

# Feed the scene from `path.yaml`

**Goal.** The scene draws what the content says. Split into #87 (markers), #88 (period lines) and #89 (sector islands), one PR each.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #80 Scene engine core and sea, #81 Sky, coast and far landscape of the scene.

## Scope
- Markers by kind (three buoys, ports with crew, the moored business boat)
- Period lines with their ends (trap, anchor, bollard), numbers, parallel periods, “today” lines
- Sector islands, school and graduate cap, abroad skyline; accent colour on lights only

## Acceptance criteria
- [ ] Adding or removing a step in `path.yaml` updates the scene with no code change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
No PR of its own: closed by hand once #87, #88 and #89 are merged.
