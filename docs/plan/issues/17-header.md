---
title: "Header and navigation"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13, 15]
branch: feat/17-header
---

# Header and navigation

**Goal.** Calm, obvious navigation.

**Specs:** 01, 16 (in `docs/specs/`). **Depends on:** #13 Design tokens, #15 French and English, language detection.

## Scope
- Sticky header with sober liquid glass, `~/arthur-hamelin` wordmark
- Direct links to the main anchors, the others in a “Plus” menu (mockup v10)
- Mobile menu; CV link on desktop, in the menu on mobile
- Trigger looks selected while its menu is open

## Acceptance criteria
- [ ] Keyboard complete, visible focus, 320 px without horizontal scroll
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
