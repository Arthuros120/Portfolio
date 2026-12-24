---
title: "Sector islands of the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [81, 87]
branch: feat/89-scene-sectors
---

# Sector islands of the scene

**Goal.** One illustration per economic sector rises behind the steps, as in the mockup.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #81 Sky, coast and far landscape of the scene, #87 Markers of the steps in the scene. **Part of:** #24 Feed the scene from `path.yaml` (split proposed on 2026-12-18, like #23).

## Scope
- Sector islands from the `scene` field of each step, school for education, abroad skyline; islands of running periods stay behind the current one
- Accent colour on lights only

## Acceptance criteria
- [ ] Changing the sector of a step in `path.yaml` changes its island with no code change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): draw the sector islands (#89)`), closing it.
