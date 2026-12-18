---
title: "Markers of the steps in the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [5, 82]
branch: feat/87-scene-markers
---

# Markers of the steps in the scene

**Goal.** Each step of `path.yaml` has its marker in the sea, as in the mockup.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #82 Sailboat, sailor and wind of the scene. **Part of:** #24 Feed the scene from `path.yaml` (split proposed on 2026-12-18, like #23).

## Scope
- Three buoys by kind of step (turret for education, drum and pennant for a student job, cone and lamp for an internship) and the business's skiff, numbered, white ahead of the boat, blue once passed or current; their lamps blink once passed
- Ports for the jobs: pier on piles, harbour office with the step number and its lamp, crew that greets the boat; bare departure pier with its mast; dashed port to come with the reader
- Mooring lines at a pier, cast off when the wind rises
- A click on a marker sails to its stop

## Acceptance criteria
- [ ] Adding or removing a step in `path.yaml` adds or removes its marker with no code change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): draw the markers of the steps (#87)`), closing it.
