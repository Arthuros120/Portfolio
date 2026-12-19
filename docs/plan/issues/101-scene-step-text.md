---
title: "Step text beside the boat"
labels: [phase-3, feature]
milestone: "Lot 1"
depends_on: [26, 27, 29]
branch: feat/101-scene-step-text
---

# Step text beside the boat

**Goal.** The current step is written next to the boat, as real HTML, the moment it arrives.

**Specs:** 04, 13 (in `docs/specs/`). **Depends on:** #26 Scene navigation and accessibility, #27 Mini-map, legend and big wave, #29 Step details modal. **Found missing on 2026-12-19:** Spec 04's "Banner format" (Must) had no issue; #30 places the big bubble under this text on wide screens.

## Scope
- In the sky beside the boat from about 75rem; in the text zone under the mini-map below that
- Kicker with the step type and its position ("step 3 of 11"), title, organisation, dates, place, parallel periods; keywords on wide screens only
- "Learn more" opens the step details (`?step=<id>`); the port to come shows its invitation and the contact action
- Changes when the boat arrives at a stop, leaves the sky to the name on the way back to the departure; two title lines at most, never over the sea

## Acceptance criteria
- [ ] Every fact of the text is in the step list too (the canvas and this layer add none)
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from its branch to `dev`, titled in Conventional Commits (e.g. `feat(scene): write the current step beside the boat (#101)`), closing it.

