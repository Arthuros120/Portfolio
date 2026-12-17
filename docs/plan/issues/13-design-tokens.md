---
title: "Design tokens"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [1]
branch: feat/13-design-tokens
---

# Design tokens

**Goal.** One coherent visual language, driven by tokens.

**Specs:** 12 (in `docs/specs/`). **Depends on:** #1 Scaffold the Nuxt app.

## Scope
- Colours (sky / slate, light washes, deep footer blue), accent colour token (default yellow)
- Radii, one-pixel borders, the few shadows allowed, spacing rhythm, motion easing
- Light and dark values; no noise or grain anywhere
- Pill buttons through Nuxt UI config

## Acceptance criteria
- [ ] Changing one token changes the whole site
- [ ] Contrast AA in both themes
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
