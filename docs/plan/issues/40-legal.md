---
title: "Legal notice page"
labels: [phase-5, feature]
milestone: "Lot 1"
depends_on: [4, 18]
branch: feat/40-legal
---

# Legal notice page

**Goal.** A legal page with the same care as the rest.

**Specs:** 17 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas, #18 Footer.

## Scope
- Page with its band (the harbour office), fields read from `legal.yaml`
- Storage of preferences and Umami explained
- `noindex`

## Acceptance criteria
- [ ] Phone number shown here and nowhere else
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(legal): legal notice page (#40)`), closing it.
