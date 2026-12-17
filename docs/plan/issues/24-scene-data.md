---
title: "Feed the scene from `path.yaml`"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [5, 23]
branch: feat/24-scene-data
---

# Feed the scene from `path.yaml`

**Goal.** The scene draws what the content says.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #23 Port the canvas engine of the boat scene.

## Scope
- Markers by kind (three buoys, ports with crew, the moored business boat)
- Period lines with their ends (trap, anchor, bollard), numbers, parallel periods, “today” lines
- Sector islands, school and graduate cap, abroad skyline; accent colour on lights only

## Acceptance criteria
- [ ] Adding or removing a step in `path.yaml` updates the scene with no code change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
