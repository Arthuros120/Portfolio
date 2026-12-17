---
title: "Add lint, formatting and typecheck"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [1]
branch: chore/02-lint-typecheck
---

# Add lint, formatting and typecheck

**Goal.** Make code style and types checkable by one command each.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #1 Scaffold the Nuxt app.

## Scope
- `@nuxt/eslint` (flat config) and a formatter
- `pnpm lint`, `pnpm format`, `pnpm typecheck` (vue-tsc)
- `.editorconfig` kept consistent with the formatter

## Acceptance criteria
- [ ] `pnpm lint` and `pnpm typecheck` pass on a clean checkout
- [ ] A type error fails `pnpm typecheck`
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
