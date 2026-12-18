---
title: "Scene engine core and sea"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [13, 21, 78]
branch: feat/80-scene-core
---

# Scene engine core and sea

**Goal.** The canvas, its loop and the lively sea of the mockup, ready for the scene's layers.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #13 Design tokens, #21 Modal system with readable URLs, #78 Bring the code up to the code standards. **Part of:** #23 Port the canvas engine of the boat scene (split decided by Arthur, 2026-12-18).

## Scope
- Start from `docs/mockup/scene-source/` (copy and adapt, do not rewrite), brought up to the code standards while porting
- Client-only component, script loaded after first paint; the scene's box is reserved, sky and sea as static background before the first frame
- Sizing and layout of the scene (wide and narrow screens), palette read from design tokens with the day and night mix
- The five rows of waves with their white caps, and the big wave of long moves
- Simulation core: time, camera, one gust one step, chained moves
- About 30 fps at rest, paused off-screen, behind a modal and in a hidden tab
- Reduced motion: still picture

## Acceptance criteria
- [ ] Sea and its motion match the mockup in both themes
- [ ] No layout shift when the scene starts
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): add the scene engine core and the sea (#80)`), closing it.
