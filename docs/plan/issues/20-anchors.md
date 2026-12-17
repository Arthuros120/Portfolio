---
title: "Anchors and animated travel"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [17]
branch: feat/20-anchors
---

# Anchors and animated travel

**Goal.** Section anchors, and the animated travel to Contact and back to the scene.

**Specs:** 02, 12 (in `docs/specs/`). **Depends on:** #17 Header and navigation.

## Scope
- Hash reserved for anchors; scroll with header offset
- Animated travel to `#contact` and back to the scene (Must), instant with reduced motion

## Acceptance criteria
- [ ] Smoke test: anchor navigation reaches each section
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
