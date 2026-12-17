---
title: "Release workflow to GHCR"
labels: [phase-5, chore]
milestone: "Phase 5 — Delivery"
depends_on: [47]
branch: chore/48-release-workflow
---

# Release workflow to GHCR

**Goal.** Publish only when Arthur asks.

**Specs:** 15 (in `docs/specs/`). **Depends on:** #47 Container image.

## Scope
- Workflow on a version tag or manual dispatch
- Tags: semantic version + commit SHA
- PRs and pushes never publish

## Acceptance criteria
- [ ] A tag publishes the image; a PR does not
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
