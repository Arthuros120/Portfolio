---
title: "CV download"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [4, 17, 25, 38]
branch: feat/39-cv-download
---

# CV download

**Goal.** One-click CV in the visitor's language.

**Specs:** 16 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas, #17 Header and navigation, #25 Hero HTML layer, #38 Contact port.

## Scope
- Static PDF per locale, `download` attribute
- Label with format and size computed at build, update date

## Acceptance criteria
- [ ] Smoke test: the CV link resolves to an existing PDF
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(cv): cV download (#39)`), closing it.
