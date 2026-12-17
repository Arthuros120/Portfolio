---
title: "Section wave line with the docking boat"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13, 17]
branch: feat/22-wave-line
---

# Section wave line with the docking boat

**Goal.** The boat that follows the page.

**Specs:** 12 (in `docs/specs/`). **Depends on:** #13 Design tokens, #17 Header and navigation.

## Scope
- Wave line with a small boat opening each section
- The first one docks under the header; its boat moves with the scroll progress
- Phone placement as in the mockup v7
- Static with reduced motion

## Acceptance criteria
- [ ] No layout shift (CLS budget kept)
- [ ] No scroll listener work outside `requestAnimationFrame`
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
