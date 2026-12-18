---
title: "About and interests"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [6, 22]
branch: feat/35-interests
---

# About and interests

**Goal.** “En dehors du code et de la gestion de projet”.

**Specs:** 08 (in `docs/specs/`). **Depends on:** #6 Schemas of projects, skills, interests and posts, #22 Section wave line with the docking boat.

## Scope
- Photo carousel, short text
- Five interest cards, one simple object each (mockup v10)

## Acceptance criteria
- [ ] Carousel keyboard operable, images lazy below the fold
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(interests): about and interests (#35)`), closing it.
