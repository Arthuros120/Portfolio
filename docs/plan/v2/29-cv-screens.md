---
title: "CV on the site and in the area"
id: V2-29
issue: 247
labels: [phase-4, feature]
milestone: "Lot 2"
depends_on: [V2-19, V2-28]
branch: feat/247-cv-screens
---

# CV on the site and in the area

**Goal.** Download the right CV from the site, check the eight from the area.

**Specs:** 16, 21, 23. **Depends on:** V2-19 Shell of the area and sign-in screens, V2-28 Print and check the eight files in CI.
**Boards:** `AdminCV`, `EtatCV`.
**Needs from Arthur:** bring the download back.

## Scope
- Area: the four variants of a language side by side, pages, weight, checks, download.
- Site: “Télécharger le CV” and “Autres formats”, plain links that work without JavaScript. Shown only when Arthur has said yes (`offered: true`).
- `noindex` header on `/cv/**` (recommendation of Spec 29).

**Files:** `app/pages/admin/cv.vue`, `app/components/contact/CvFormats.vue`, `nuxt.config.ts`, `test/e2e/cv.spec.ts`

## Acceptance criteria
- [ ] With `offered: false`, no public page names a CV file; the area still shows them.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/247-cv-screens` to `dev`, titled in Conventional Commits and ending with `(#247)`.
