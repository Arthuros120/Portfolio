---
title: "CI: checks on every pull request"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [2, 7]
branch: chore/09-ci-checks
---

# CI: checks on every pull request

**Goal.** GitHub Actions runs the quality gates on each PR and push.

**Specs:** 15, 18 (in `docs/specs/`). **Depends on:** #2 Add lint, formatting and typecheck, #7 Placeholder guard on content.

## Scope
- Workflow: install (pnpm cache), lint, typecheck, guard (production mode), `nuxt generate`
- Upload the static output as an artifact for later jobs
- Never publishes anything

## Acceptance criteria
- [ ] The workflow is green on `main` and required on PRs
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
