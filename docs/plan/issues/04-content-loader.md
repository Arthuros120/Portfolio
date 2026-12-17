---
title: "Content loader and base schemas"
labels: [phase-0, feature]
milestone: "Phase 0 — Foundation"
depends_on: [1]
branch: feat/04-content-loader
---

# Content loader and base schemas

**Goal.** Read typed YAML content at build time and fail on invalid data.

**Specs:** 14, 03, 09, 16, 17 (in `docs/specs/`). **Depends on:** #1 Scaffold the Nuxt app.

## Scope
- `content/` directory, one file per content type
- Zod schemas and a small build-time loader (or Nuxt Content collections if simpler)
- Files: `profile`, `contact`, `availability`, `social`, `legal`, `cv`, filled with `[PLACEHOLDER]` / `[TO PROVIDE]`
- Every text field has `fr` and `en`; a missing locale fails the build

## Acceptance criteria
- [ ] Invalid YAML or a missing required key fails `pnpm generate` and names the file and field
- [ ] Changing a YAML value changes the page after rebuild without component edits
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
