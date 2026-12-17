---
title: "Legal notice page"
labels: [phase-4, feature]
milestone: "Phase 4 — Annex pages, SEO, privacy, security"
depends_on: [4, 18]
branch: feat/40-legal
---

# Legal notice page

**Goal.** A legal page with the same care as the rest.

**Specs:** 17 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas, #18 Footer.

## Scope
- Page with its band (the harbour office), fields read from `legal.yaml`
- Storage of preferences and Umami explained
- `noindex`

## Acceptance criteria
- [ ] Phone number shown here and nowhere else
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
