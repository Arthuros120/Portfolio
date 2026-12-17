---
title: "Umami Cloud analytics"
labels: [phase-4, feature]
milestone: "Phase 4 — Annex pages, SEO, privacy, security"
depends_on: [1]
branch: feat/44-umami
---

# Umami Cloud analytics

**Goal.** Cookieless analytics only.

**Specs:** 17 (in `docs/specs/`). **Depends on:** #1 Scaffold the Nuxt app.

## Scope
- Umami Cloud script in production only
- Optional events (CV download, mailto)

## Acceptance criteria
- [ ] Smoke test: no third-party request except Umami, no non-functional cookie
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
