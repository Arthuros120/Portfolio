---
title: "Tools section"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [6, 22]
branch: feat/34-skills
---

# Tools section

**Goal.** “Mes outils de bord”.

**Specs:** 07 (in `docs/specs/`). **Depends on:** #6 Schemas of projects, skills, interests and posts, #22 Section wave line with the docking boat.

## Scope
- Monochrome logos in the site colours, groups kept (AI group included), several columns
- Detail on demand (how, how long): tooltip on desktop, line on phones, pinned by click

## Acceptance criteria
- [ ] Icons bundled, only those used
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(skills): tools section (#34)`), closing it.
