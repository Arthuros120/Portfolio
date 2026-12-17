---
title: "Port the canvas engine of the boat scene"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [13, 21]
branch: feat/23-scene-engine
---

# Port the canvas engine of the boat scene

**Goal.** Bring the scene of the mockup / prototype v19 into the site without redrawing it.

**Specs:** 04, 18 (in `docs/specs/`). **Depends on:** #13 Design tokens, #21 Modal system with readable URLs.

## Scope
- Start from `docs/mockup/scene-source/` (copy and adapt, do not rewrite)
- Client-only component, script loaded after first paint
- About 30 fps at rest, paused off-screen, behind a modal and in a hidden tab
- Reduced motion: still picture

## Acceptance criteria
- [ ] Scene script ≤ 50 KB compressed
- [ ] Visual parity with the mockup checked by Arthur
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
