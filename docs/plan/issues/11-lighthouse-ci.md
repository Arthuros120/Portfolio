---
title: "Lighthouse CI with the Spec 18 budgets"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [9]
branch: chore/11-lighthouse-ci
---

# Lighthouse CI with the Spec 18 budgets

**Goal.** A performance regression fails the pipeline.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #9 CI: checks on every pull request.

## Scope
- `@lhci/cli` against the static output, mobile preset, median of several runs
- Assertions: Performance ≥ 95; Accessibility, Best Practices, SEO = 100; LCP ≤ 1.8 s; CLS ≤ 0.05; TBT ≤ 150 ms; JS ≤ 150 KB; transfer ≤ 500 KB; ≤ 30 requests
- Local `pnpm lighthouse`, not in a hook

## Acceptance criteria
- [ ] Lowering a budget assertion is not possible without Arthur's agreement (noted in the config)
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
