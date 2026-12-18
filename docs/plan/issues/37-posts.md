---
title: "LinkedIn posts as static cards"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [6, 22]
branch: feat/37-posts
---

# LinkedIn posts as static cards

**Goal.** Posts without iframes.

**Specs:** 10 (in `docs/specs/`). **Depends on:** #6 Schemas of projects, skills, interests and posts, #22 Section wave line with the docking boat.

## Scope
- Three pinned and three recent, no duplicate
- Section hidden when empty

## Acceptance criteria
- [ ] No request to LinkedIn
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(posts): linkedIn posts as static cards (#37)`), closing it.
