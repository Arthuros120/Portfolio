---
title: "Recommendations section"
labels: [phase-3, feature]
milestone: "Phase 3 — Page sections"
depends_on: [5, 22]
branch: feat/36-recommendations
---

# Recommendations section

**Goal.** “Paroles d'équipage”, before the posts.

**Specs:** 20 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #22 Section wave line with the docking boat.

## Scope
- One card per recommendation: quote or letter, author as they chose, role, step
- Public PDF letter link or “lettre sur demande”; crew members without cap; no shadow
- Section hidden when the list is empty

## Acceptance criteria
- [ ] Consent date never in the output
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
