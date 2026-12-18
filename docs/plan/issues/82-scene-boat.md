---
title: "Sailboat, sailor and wind of the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [80]
branch: feat/82-scene-boat
---

# Sailboat, sailor and wind of the scene

**Goal.** The flagship: the sailboat pushed by the wind, as in the mockup.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #80 Scene engine core and sea. **Part of:** #23 Port the canvas engine of the boat scene (split decided by Arthur, 2026-12-18).

## Scope
- Hull, sails, mooring; the boat leans with the gust and rides the waves
- The helmsman at the tiller, growing from child to adult step by step; cap, graduate cap at education steps, Mac on the cabin at IT steps
- Shade, foam and spray; wind lines of the gusts, headwind and tailwind
- Demo pointer at the start, splash where the water is clicked
- The big wave carrying the boat on multi-step moves

## Acceptance criteria
- [ ] Boat, sailor and wind match the mockup; one interaction moves exactly one step
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): draw the sailboat, the sailor and the wind (#82)`), closing it.
