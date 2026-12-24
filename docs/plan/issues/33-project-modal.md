---
title: "Project modal and lightbox"
labels: [phase-4, feature]
milestone: "Lot 1"
depends_on: [32, 21]
branch: feat/33-project-modal
---

# Project modal and lightbox

**Goal.** Rich project details with media.

**Specs:** 05, 02 (in `docs/specs/`). **Depends on:** #32 Projects grid, #21 Modal system with readable URLs.

## Scope
- Rich text with headings, video, image gallery
- Lightbox driven by `&image=<n>`; Back closes the lightbox, then the modal

## Acceptance criteria
- [ ] Smoke test: deep link `?project=<id>&image=<n>`
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(project): project modal and lightbox (#33)`), closing it.
