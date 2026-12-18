---
title: "Container image"
labels: [phase-5, chore]
milestone: "Lot 1"
depends_on: [45]
branch: chore/47-container-image
---

# Container image

**Goal.** A minimal image running the Nitro server (decision 32: hybrid rendering, public pages prerendered).

**Specs:** 15, 19 (in `docs/specs/`). **Depends on:** #45 CSP and security headers.

## Scope
- Nitro `node-server` output on the smallest maintained official Node image, non-root, read-only file system
- Server-side language redirect of `/` (Spec 11), then remove the client plugin
- Security and cache headers of Spec 19
- Error pages wired

## Acceptance criteria
- [ ] Image builds in CI; headers checked against a running container
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
