---
title: "Dependabot and secret scanning"
labels: [phase-0, chore]
milestone: "Phase 0 — Foundation"
depends_on: [1]
branch: chore/12-repo-security
---

# Dependabot and secret scanning

**Goal.** Keep dependencies and secrets in check for the public repository.

**Specs:** 15 (in `docs/specs/`). **Depends on:** #1 Scaffold the Nuxt app.

## Scope
- Dependabot for npm and GitHub Actions
- Secret scanning and push protection enabled (repository setting, documented)
- `.env.example` only if a variable is needed

## Acceptance criteria
- [ ] No secret in the history; Dependabot opens its first PRs
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
