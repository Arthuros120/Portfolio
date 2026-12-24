---
title: "Sky, coast and far landscape of the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [80]
branch: feat/81-scene-sky
---

# Sky, coast and far landscape of the scene

**Goal.** The sky and the far plane of the mockup behind the sea.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #80 Scene engine core and sea. **Part of:** #23 Port the canvas engine of the boat scene (split decided by Arthur, 2026-12-18).

## Scope
- Sky gradient, stars at night, sun or moon (accent colour on lights only)
- Home coast with its blinking lighthouse and its beam at night, hills, wind turbines, islets of the middle distance
- Clouds, gulls and the far boats (two sailing boats and a creel boat)
- Parallax of each plane

## Acceptance criteria
- [ ] Sky and far plane match the mockup in both themes
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): draw the sky, the coast and the far landscape (#81)`), closing it.
