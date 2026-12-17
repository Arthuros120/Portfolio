---
title: "CSP and security headers"
labels: [phase-4, feature]
milestone: "Phase 4 — Annex pages, SEO, privacy, security"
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
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
