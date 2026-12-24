---
title: "Complete the smoke suite"
labels: [phase-6, chore]
milestone: "Lot 1"
depends_on: [10, 26, 33, 38, 39, 44]
branch: chore/46-e2e-suite
---

# Complete the smoke suite

**Goal.** The ten critical paths of Spec 18.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #10 Playwright harness on the static output, #26 Scene navigation and accessibility, #33 Project modal and lightbox, #38 Contact port, #39 CV download, #44 Umami Cloud analytics.

## Scope
- Missing tests among the ten
- `@axe-core/playwright` scan of the landing in both themes

## Acceptance criteria
- [ ] Suite green in CI, under the pre-push time budget
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `chore(e2e): complete the smoke suite (#46)`), closing it.
