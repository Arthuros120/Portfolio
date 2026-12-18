---
title: "Error pages"
labels: [phase-5, feature]
milestone: "Lot 1"
depends_on: [13, 15]
branch: feat/41-error-pages
---

# Error pages

**Goal.** 404, 500, 403 and 503, each with its illustration.

**Specs:** 15, 12 (in `docs/specs/`). **Depends on:** #13 Design tokens, #15 French and English, language detection.

## Scope
- In-app 404 in the active language
- 500, 403, 503 as self-contained static files per locale (inline styles and SVG, no script)
- The 500 storm with irregular rain and a forked bolt; still with reduced motion
- All `noindex`

## Acceptance criteria
- [ ] Build outputs the eight files (4 pages × 2 locales)
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(error): error pages (#41)`), closing it.
