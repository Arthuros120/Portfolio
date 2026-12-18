---
title: "Bring the code up to the code standards"
labels: [phase-2, chore]
milestone: "Lot 1"
depends_on: []
branch: refactor/78-code-standards
---

# Bring the code up to the code standards

**Goal.** Bring the code of phases 0 and 1 up to the code standards of Spec 18 (root `AGENTS.md`, README decision 34), and add the guards that keep it there.

**Specs:** 18 (in `docs/specs/`). **Depends on:** nothing open.

## Scope
- Pure refactor, area by area (composables, plugins, `shared/content`, `modules`, components, pages, tests): real-word names, JSDoc on every function, comments that say why, colour literals replaced by tokens
- No change of behaviour or rendering
- Guards: ESLint native rules `id-length` (min 2, exceptions agreed with Arthur), `max-lines` (500), `complexity` (15) on the whole project; JSDoc required through `eslint-plugin-jsdoc` (once Arthur agrees to the dependency); a Vitest test next to `tokens.test.ts` that fails on a `#hex` or `rgb(` in `app/components` and `app/pages`
- The inline accessibility script of `nuxt.config.ts` counts in bytes: its naming is Arthur's choice

## Acceptance criteria
- [ ] `lint` passes with the new rules on the whole project, `typecheck`, `test`, `generate:preview`, `test:e2e` pass; Lighthouse budgets unchanged
- [ ] No visual change (same screenshots before and after)
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (`refactor: bring the code up to the code standards (#78)`), closing it.
