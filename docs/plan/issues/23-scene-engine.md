---
title: "Port the canvas engine of the boat scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [13, 21, 78]
branch: feat/23-scene-engine
---

# Port the canvas engine of the boat scene

**Goal.** Bring the scene of the mockup / prototype v19 into the site without redrawing it.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #13 Design tokens, #21 Modal system with readable URLs, #78 Bring the code up to the code standards.

## Scope
- Start from `docs/mockup/scene-source/` (copy and adapt, do not rewrite), bringing it up to the code standards while porting (names, JSDoc, file length, complexity, colours as tokens)
- Client-only component, script loaded after first paint
- About 30 fps at rest, paused off-screen, behind a modal and in a hidden tab
- Reduced motion: still picture

## Acceptance criteria
- [ ] Scene script ≤ 50 KB compressed
- [ ] Visual parity with the mockup checked by Arthur
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): port the canvas engine of the boat scene (#23)`), closing it.
