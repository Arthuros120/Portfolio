---
title: "Scene on narrow and short screens"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [26, 27]
branch: feat/31-scene-narrow
---

# Scene on narrow and short screens

**Goal.** Same metaphor on every width.

**Specs:** 04, 13 (in `docs/specs/`). **Depends on:** #26 Scene navigation and accessibility, #27 Mini-map, legend and big wave.

## Scope
- Under about 800 px: island at its own step only, rising on the other side of the boat
- Short phones keep the same layout; tablet as in the mockup

## Acceptance criteria
- [ ] Checked at 320, 390, 834 and 1280 px, both themes
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): scene on narrow and short screens (#31)`), closing it.
