---
title: "Finish the brand kit and the Resources screen"
id: V2-41
issue: 259
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-03, V2-19, V2-28]
branch: feat/259-brand-kit
---

# Finish the brand kit and the Resources screen

**Goal.** Every file that carries Arthur's image, downloaded in two clicks from the area.

**Specs:** 21, 23, 27, 30. **Depends on:** V2-03 Draw the screens the mockup does not show yet, V2-19 Shell of the area and sign-in screens, V2-28 Print and check the eight files in CI.
**Boards:** `AdminRessources`.
**Needs from Arthur:** sentence of the banner.

## Scope
- Compare what #139 built with the table of Spec 27 and add what is missing (e-mail signature, usage sheet, GitHub preview…). Check the sizes on the help page of each platform.
- One list written at build (identifier, family, variant, format, size, weight, preview); the screen and the route read nothing else, so a visual added to the kit appears without touching the screen.
- Screen: brand kit, business card, the eight CVs, the 30 illustrations; language and theme chosen once at the top; ZIP of the kit made at build. The files of the kit, the card and the illustrations stay out of `public/`.
- `GET /api/admin/resources` and `/api/admin/resources/<identifier>`: identifier looked up in the list, never joined to a path; every file an attachment, SVG included.
- Measure what these files add to the container image before choosing how they reach it.

**Files:** `assets/brand/`, `modules/resources.ts`, `app/pages/admin/ressources.vue`, `server/api/admin/resources/`, `test/e2e/admin-resources.spec.ts`

## Acceptance criteria
- [ ] The board passes the gate; every file of the list downloads under the name its card shows.
- [ ] 401 without a session, 404 for an unknown identifier, no public address for a file of the kit, a card or an illustration.
- [ ] No file served holds a phone number or a postal address.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/259-brand-kit` to `dev`, titled in Conventional Commits and ending with `(#259)`.
