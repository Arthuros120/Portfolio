---
title: "Self-hosted title and text fonts"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13]
branch: feat/14-fonts
---

# Self-hosted title and text fonts

**Goal.** Load the typefaces Arthur picks, cheaply.

**Specs:** 12, 18 (in `docs/specs/`). **Depends on:** #13 Design tokens.

## Scope
- Title face (Chewy unless Arthur picks another) and text face (system stack or his pick)
- Self-hosted, subsetted `woff2`, `font-display: swap`, at most two families
- Licences checked and noted

## Acceptance criteria
- [ ] No request to a font CDN
- [ ] Fonts within the Spec 18 transfer budget
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
