---
title: "Playwright harness on the static output"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [9]
branch: chore/10-playwright-harness
---

# Playwright harness on the static output

**Goal.** Prepare the smoke suite and its first test.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #9 CI: checks on every pull request.

## Scope
- Playwright, Chromium locally (WebKit in CI, Should), served from the static output
- First test: landing renders in fr and en with no console error
- Added to pre-push and CI

## Acceptance criteria
- [ ] `pnpm test:e2e` passes locally and in CI
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
