---
title: "Scene navigation and accessibility"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [24, 25]
branch: feat/26-scene-navigation
---

# Scene navigation and accessibility

**Goal.** One interaction moves the boat one step, by any input.

**Specs:** 04, 13 (in `docs/specs/`). **Depends on:** #24 Feed the scene from `path.yaml`, #25 Hero HTML layer.

## Scope
- Gust raised where the visitor clicks, arrows, anti-spam rules
- Keyboard controls, no global key capture
- Step changes announced to assistive technology; focus never lost at the port

## Acceptance criteria
- [ ] Smoke test: keyboard step change
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): scene navigation and accessibility (#26)`), closing it.
