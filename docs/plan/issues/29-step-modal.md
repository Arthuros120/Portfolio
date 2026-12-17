---
title: "Step details modal"
labels: [phase-2, feature]
milestone: "Phase 2 — Boat scene"
depends_on: [28]
branch: feat/29-step-modal
---

# Step details modal

**Goal.** Everything about one step.

**Specs:** 04, 06, 20 (in `docs/specs/`). **Depends on:** #28 Step list under the scene.

## Scope
- Title, organisation, place, dates with their precision, summary, details, keywords
- The step's recommendations (quote, letter link or “lettre sur demande”)
- “Learn more” from the scene opens the same modal

## Acceptance criteria
- [ ] Deep link `?step=<id>` opens it; Back closes it
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
