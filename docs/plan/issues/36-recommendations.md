---
title: "Recommendations section"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [5, 22]
branch: feat/36-recommendations
---

# Recommendations section

**Goal.** “Paroles d'équipage”, before the posts.

**Specs:** 20 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #22 Section wave line with the docking boat.

## Scope
- One card per recommendation: quote or letter, author as they chose, role, step
- Public PDF letter link or “lettre sur demande”; crew members without cap; no shadow
- Section hidden when the list is empty

## Acceptance criteria
- [ ] Consent date never in the output
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(recommendations): recommendations section (#36)`), closing it.
