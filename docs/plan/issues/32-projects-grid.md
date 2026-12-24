---
title: "Projects grid"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [6, 22]
branch: feat/32-projects-grid
---

# Projects grid

**Goal.** “Ce que j'ai mené à bon port… ou pas”.

**Specs:** 05 (in `docs/specs/`). **Depends on:** #6 Schemas of projects, skills, interests and posts, #22 Section wave line with the docking boat.

## Scope
- Bento grid from `projects.yaml`: Ce portfolio, MonOrga, CashBa, RunningMap, Lifespanning
- Status mark (in progress) with the accent; MonOrga as restricted public content, illustrations only

## Acceptance criteria
- [ ] Titles and summaries in the static HTML
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(projects): projects grid (#32)`), closing it.
