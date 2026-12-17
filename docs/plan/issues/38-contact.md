---
title: "Contact port"
labels: [phase-3, feature]
milestone: "Phase 3 — Page sections"
depends_on: [4, 20, 22]
branch: feat/38-contact
---

# Contact port

**Goal.** The page ends where the boat arrives.

**Specs:** 09, 16 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas, #20 Anchors and animated travel, #22 Section wave line with the docking boat.

## Scope
- Full page, no frame, tightened gaps (mockup v8)
- Availability and contract types, pre-filled `mailto`
- The boat arrives, a bottle leaves with the message
- Contact action pulse at the final port of call

## Acceptance criteria
- [ ] Smoke test: mailto address and encoded subject
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
