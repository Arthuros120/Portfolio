---
title: "CSP and security headers"
labels: [phase-5, feature]
milestone: "Lot 1"
depends_on: [44]
branch: feat/45-security-headers
---

# CSP and security headers

**Goal.** Strict CSP in two layers.

**Specs:** 19 (in `docs/specs/`). **Depends on:** #44 Umami Cloud analytics.

## Scope
- `nuxt-security` for the CSP, headers set by the image's web server (#47)
- Playwright check: no CSP violation

## Acceptance criteria
- [ ] Mozilla Observatory style headers present on the static output
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(security): cSP and security headers (#45)`), closing it.
