---
title: "Port the canvas engine of the boat scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [80, 81, 82, 83]
branch: feat/23-scene-engine
---

# Port the canvas engine of the boat scene

**Goal.** Bring the scene of the mockup / prototype v19 into the site without redrawing it.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #80 Scene engine core and sea, #81 Sky, coast and far landscape of the scene, #82 Sailboat, sailor and wind of the scene, #83 Life in the sea of the scene.

## Scope
- Parent issue: the port is delivered by #80, #81, #82 and #83, one PR each (split decided by Arthur, 2026-12-18), because the source is about 175 KB of compact code
- Start from `docs/mockup/scene-source/` (copy and adapt, do not rewrite), bringing it up to the code standards while porting (names, JSDoc, file length, complexity, colours as tokens)
- Client-only component, script loaded after first paint
- About 30 fps at rest, paused off-screen, behind a modal and in a hidden tab
- Reduced motion: still picture

## Acceptance criteria
- [ ] Scene script ≤ 50 KB compressed
- [ ] Visual parity with the mockup checked by Arthur
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
No PR of its own: closed by hand once #80, #81, #82 and #83 are merged.
