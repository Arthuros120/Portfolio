---
title: "Path content model (`path.yaml`)"
labels: [phase-0, feature]
milestone: "Phase 0 — Foundation"
depends_on: [4]
branch: feat/05-path-model
---

# Path content model (`path.yaml`)

**Goal.** Define the single data source of the path, as written in Spec 06.

**Specs:** 06, 04, 20 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas.

## Scope
- Schema of `content/path.yaml`: five `kind` values, `start`/`end`/`present`, `scene` closed list, `awarded`, `highlight`, `hidden`
- `recommendations` per step with the Spec 20 shape (consent date never rendered)
- Derived helpers: order, overlaps, current steps, abroad, crew; nothing stored twice
- Placeholder entries only; no invented step

## Acceptance criteria
- [ ] An unknown `scene` key or a duplicate `id` fails the build
- [ ] Unit tests cover ordering and overlap computation
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
