---
title: "Scaffold the Nuxt app"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: []
branch: chore/01-scaffold-nuxt
---

# Scaffold the Nuxt app

**Goal.** Create the application skeleton on the current versions of the stack.

**Specs:** GLOBAL, 12, 18 (in `docs/specs/`). **Depends on:** none.

## Scope
- Nuxt with static generation (`nuxt generate`), TypeScript strict, pnpm
- Nuxt UI + Tailwind CSS, `app.config` with primary `sky`, neutral `slate`
- Move `assets/illustrations/` under the app's assets directory if the Nuxt layout requires it
- Empty landing page with one `h1`, `lang` set
- Scripts: `dev`, `build`, `generate`, `preview`

## Acceptance criteria
- [ ] `pnpm generate` produces a static output that serves the empty landing
- [ ] No pinned version copied from the specs; versions are the latest compatible ones
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
