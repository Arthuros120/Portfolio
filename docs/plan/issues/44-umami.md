---
title: "Umami Cloud analytics"
labels: [phase-5, feature]
milestone: "Lot 1"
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
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(umami): umami Cloud analytics (#44)`), closing it.
