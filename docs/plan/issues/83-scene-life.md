---
title: "Life in the sea of the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [82, 87]
branch: feat/83-scene-life
---

# Life in the sea of the scene

**Goal.** The discreet fauna of the mockup, kept subtle.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #82 Sailboat, sailor and wind of the scene, #87 Markers of the steps in the scene. **Part of:** #23 Port the canvas engine of the boat scene (split decided by Arthur, 2026-12-18).

## Scope
- Fish shoals and their jumps, the whale and its calf at rest, dolphins on long moves
- The seal on its rock, the cormorant near the beacon, the turtle abroad, the bottle at the last port
- Nothing of it in reduced motion

## Acceptance criteria
- [ ] Fauna matches the mockup and never competes with the boat
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): add the life in the sea (#83)`), closing it.
