---
title: "Step list under the scene"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [5, 21]
branch: feat/28-step-list
---

# Step list under the scene

**Goal.** The whole path, readable as HTML, right under the hero.

**Specs:** 04, 06 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #21 Modal system with readable URLs.

## Scope
- Cards with the sea band and their summary (mockup v9), clear hover, no boat in the card
- A card opens its step modal (`?step=<id>`)
- Hidden steps never rendered

## Acceptance criteria
- [ ] Every step readable with JavaScript disabled
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
