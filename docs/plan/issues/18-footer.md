---
title: "Footer"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13, 15]
branch: feat/18-footer
---

# Footer

**Goal.** Social links, legal notice link, copyright.

**Specs:** 01 (in `docs/specs/`). **Depends on:** #13 Design tokens, #15 French and English, language detection.

## Scope
- Links read from `social.yaml`; an empty optional link is hidden

## Acceptance criteria
- [ ] Footer matches the mockup in both themes
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
