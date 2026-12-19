---
title: "Container image"
labels: [phase-6, chore]
milestone: "Lot 1"
depends_on: [45]
branch: chore/47-container-image
---

# Container image

**Goal.** A minimal image running the Nitro server (decision 32: hybrid rendering, public pages prerendered).

**Specs:** 15, 19 (in `docs/specs/`). **Depends on:** #45 CSP and security headers.

## Scope
- Nitro `node-server` output on the smallest maintained official Node image, non-root, read-only file system
- Server-side language redirect of `/` (Spec 11): moved to issue 137 (decision 53)
- Security and cache headers of Spec 19
- Error pages wired

## Acceptance criteria
- [ ] Image builds in CI; headers checked against a running container
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `chore(container): container image (#47)`), closing it.
