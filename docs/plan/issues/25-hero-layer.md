---
title: "Hero HTML layer"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [23, 15]
branch: feat/25-hero-layer
---

# Hero HTML layer

**Goal.** Identity, actions and the start control over the scene.

**Specs:** 03, 04 (in `docs/specs/`). **Depends on:** #23 Port the canvas engine of the boat scene, #15 French and English, language detection.

## Scope
- Name, role line, Contact and Download CV actions in the sky; name stays at the departure port
- “Naviguer” under the moored boat, pulse 1 → 1.14 every 3 s until first interaction
- Fix from Spec 04: “Naviguer” centred between the boat bottom and the hero bottom at every size

## Acceptance criteria
- [ ] The `h1` and all texts are in the static HTML
- [ ] Lighthouse LCP within budget with the scene
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
