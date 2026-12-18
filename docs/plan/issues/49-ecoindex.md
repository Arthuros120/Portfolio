---
title: "EcoIndex and final performance audit"
labels: [phase-6, chore]
milestone: "Lot 1"
depends_on: [46]
branch: chore/49-ecoindex
---

# EcoIndex and final performance audit

**Goal.** Check the GreenIT target before launch.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #46 Complete the smoke suite.

## Scope
- EcoIndex on the landing (grade A target, B minimum)
- Review of bytes, requests and DOM size

## Acceptance criteria
- [ ] Results recorded in the PR
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `chore(ecoindex): ecoIndex and final performance audit (#49)`), closing it.
