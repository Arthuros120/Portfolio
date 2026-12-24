---
title: "Recommendation bubbles in the scene"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [24, 29]
branch: feat/30-scene-bubbles
---

# Recommendation bubbles in the scene

**Goal.** The characters of the port speak.

**Specs:** 04, 20 (in `docs/specs/`). **Depends on:** #24 Feed the scene from `path.yaml`, #29 Step details modal.

## Scope
- Animated “...” bubble, invitation to click, big bubble attached to the speaker, keyboard and touch equivalents
- Two recommendations go to two different characters; a character without a port grips the buoy
- Fix from Spec 04: the character holds the buoy's flag pole

## Acceptance criteria
- [ ] No cap on any character but Arthur's sailor
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(scene): recommendation bubbles in the scene (#30)`), closing it.
