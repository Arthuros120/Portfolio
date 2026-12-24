---
title: "CV pages in the two styles"
id: V2-27
issue: 245
labels: [phase-4, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-26]
branch: feat/245-cv-pages
---

# CV pages in the two styles

**Goal.** The CV of the mockup, drawn from the content.

**Specs:** 12, 23. **Depends on:** V2-02 Compare each screen with its board in CI, V2-26 CV data and selection rules.
**Boards:** `CvSite`, `CvSiteComplet1`, `CvSiteComplet2`, `CvAts`, `CvAtsComplet1`, `CvAtsComplet2`, `CvAtsComplet3`.

## Scope
- Components `CvSheet`, `CvSiteHeader`, `CvAtsHeader`, `CvSection`, reused by the letters (V2-35). Pages reachable only in a build that asks for them (pattern of decision 36).
- Print style: A4, 10 mm of margin, no entry split across two pages, vector drawings.
- The gate compares the layout with the real content: positions of the blocks, type and colours. The texts differ from the board where the content has changed since.

**Files:** `app/components/cv/`, `app/pages/print/cv/[variant].vue`, `app/assets/scss/_print.scss`, `modules/print-pages.ts`

## Acceptance criteria
- [ ] The seven boards pass the measures of the gate.
- [ ] No type under the floors of Spec 23.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/245-cv-pages` to `dev`, titled in Conventional Commits and ending with `(#245)`.
