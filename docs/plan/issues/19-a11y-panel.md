---
title: "Accessibility panel"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13, 14, 17]
branch: feat/19-a11y-panel
---

# Accessibility panel

**Goal.** The panel designed from day one.

**Specs:** 13 (in `docs/specs/`). **Depends on:** #13 Design tokens, #14 Self-hosted title and text fonts, #17 Header and navigation.

## Scope
- Header control opening a small panel: dyslexia font (loaded on demand), text size with reflow, stronger contrast, reduced motion
- Settings persisted and applied before first paint
- “Réinitialiser les réglages” action, no sentence about storage
- Works by switching tokens, not per component

## Acceptance criteria
- [ ] Dyslexia font downloaded only when switched on
- [ ] Panel usable with the keyboard
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
