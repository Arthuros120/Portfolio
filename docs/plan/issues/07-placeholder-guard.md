---
title: "Placeholder guard on content"
labels: [phase-0, feature]
milestone: "Phase 0 — Foundation"
depends_on: [4]
branch: feat/07-placeholder-guard
---

# Placeholder guard on content

**Goal.** Unfinished content can never reach production.

**Specs:** 14 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas.

## Scope
- Scan content and locale files for `[PLACEHOLDER]` and `[TO PROVIDE]`
- Dev / preview: list them in the build output; production: fail with file + field
- Required vs optional fields as in Spec 14; `ALLOW_PLACEHOLDERS=true` for previews only
- Recommendations: entry without consent date, or public letter without its PDF, fails in every build
- Dev-only “placeholder” badge (Recommendation)

## Acceptance criteria
- [ ] A production build with one `[TO PROVIDE]` in a required field fails and names it
- [ ] The same build with optional fields empty succeeds
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
