---
title: "Period lines of the steps in the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [87]
branch: feat/88-scene-periods
---

# Period lines of the steps in the scene

**Goal.** The steps that last stretch a line in the sea to where they end.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #87 Markers of the steps in the scene. **Part of:** #24 Feed the scene from `path.yaml` (split proposed on 2026-12-18, like #23).

## Scope
- Period lines with their ends (trap of the fisherman, anchor, bollard), numbers beside the ends, parallel periods side by side, “today” lines for running periods

## Acceptance criteria
- [ ] The lines follow the dates of `path.yaml` with no code change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): draw the period lines of the steps (#88)`), closing it.
