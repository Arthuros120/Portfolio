---
title: "Finish the brand kit and its screen"
id: V2-41
issue: 259
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-03, V2-19]
branch: feat/259-brand-kit
---

# Finish the brand kit and its screen

**Goal.** The whole kit, ready to download from the area.

**Specs:** 21, 27. **Depends on:** V2-03 Draw the screens the mockup does not show yet, V2-19 Shell of the area and sign-in screens.
**Boards:** `AdminKit`.
**Needs from Arthur:** sentence of the banner.

## Scope
- Compare what #139 built with the table of Spec 27 and add what is missing (e-mail signature, usage sheet, GitHub preview…). Check the sizes on the help page of each platform.
- Screen with one download per file and a ZIP written at build. The files stay out of `public/`.

**Files:** `assets/brand/`, `app/pages/admin/kit.vue`, `server/api/admin/brand/[file].get.ts`

## Acceptance criteria
- [ ] Every row of the table of Spec 27 has its file, 1 MB at most; the file asked for is looked up in a fixed list.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/259-brand-kit` to `dev`, titled in Conventional Commits and ending with `(#259)`.
