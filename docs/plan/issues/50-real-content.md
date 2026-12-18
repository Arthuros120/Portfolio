---
title: "Fill the real content"
labels: [phase-6, docs]
milestone: "Lot 1"
depends_on: [46]
branch: docs/50-real-content
---

# Fill the real content

**Goal.** Replace the placeholders with Arthur's content.

**Specs:** 14, 20 (in `docs/specs/`). **Depends on:** #46 Complete the smoke suite.

## Scope
- Texts, photos, project media, CV PDFs, OG images, posts, recommendations with written consent

## Acceptance criteria
- [ ] Production build passes the guard with no marker left
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `docs(real): fill the real content (#50)`), closing it.
