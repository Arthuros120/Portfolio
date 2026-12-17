---
title: "Mini-map, legend and big wave"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [26]
branch: feat/27-minimap-legend
---

# Mini-map, legend and big wave

**Goal.** Overview of the path and multi-step hops.

**Specs:** 04 (in `docs/specs/`). **Depends on:** #26 Scene navigation and accessibility.

## Scope
- Mini-map above the boat: stops with type icon and short title, year marks, rings and lanes for parallel periods
- Legend (sky on wide screens, strip otherwise); moored state hides mini-map, legend and arrows
- Multi-step hop through the mini-map with the big wave

## Acceptance criteria
- [ ] Mini-map fully keyboard operable
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
