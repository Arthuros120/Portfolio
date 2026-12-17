---
title: "Add Husky hooks"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [2]
branch: chore/03-git-hooks
---

# Add Husky hooks

**Goal.** Run fast checks before commit and the heavier ones before push.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #2 Add lint, formatting and typecheck.

## Scope
- Husky + lint-staged: pre-commit lints and formats staged files only
- pre-push: typecheck, placeholder guard (report mode), static build; Playwright is added by #10
- README section on the hooks

## Acceptance criteria
- [ ] pre-commit takes a few seconds
- [ ] pre-push stays under about 2 minutes
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
