---
title: "Light, dark and system themes"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13]
branch: feat/16-themes
---

# Light, dark and system themes

**Goal.** Theme modes without a wrong-theme flash.

**Specs:** 01, 12 (in `docs/specs/`). **Depends on:** #13 Design tokens.

## Scope
- Light / dark / system, persisted, applied before first paint
- Theme control in the header

## Acceptance criteria
- [ ] Smoke test: the theme persists across reload with no flash
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
