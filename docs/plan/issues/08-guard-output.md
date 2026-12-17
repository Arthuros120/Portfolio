---
title: "Placeholder guard on generated output"
labels: [phase-0, feature]
milestone: "Phase 0 — Foundation"
depends_on: [7]
branch: feat/08-guard-output
---

# Placeholder guard on generated output

**Goal.** No marker reaches search engines through derived data.

**Specs:** 14, 06, 15 (in `docs/specs/`). **Depends on:** #7 Placeholder guard on content.

## Scope
- In production mode, scan the generated HTML, meta tags, JSON-LD and sitemap

## Acceptance criteria
- [ ] A marker injected only in a meta tag fails the production build
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
