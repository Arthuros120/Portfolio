---
title: "CV download"
labels: [phase-3, feature]
milestone: "Phase 3 — Page sections"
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
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
