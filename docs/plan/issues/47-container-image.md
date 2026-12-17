---
title: "Container image"
labels: [phase-5, chore]
milestone: "Phase 5 — Delivery"
depends_on: [45]
branch: chore/47-container-image
---

# Container image

**Goal.** A minimal image serving the static output.

**Specs:** 15, 19 (in `docs/specs/`). **Depends on:** #45 CSP and security headers.

## Scope
- Smallest maintained official static server image
- Security and cache headers of Spec 19
- Error pages wired

## Acceptance criteria
- [ ] Image builds in CI; headers checked against a running container
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
