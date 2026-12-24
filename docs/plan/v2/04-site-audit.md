---
title: "Compare the public site with its 34 boards"
id: V2-04
issue: 222
labels: [phase-0, chore]
milestone: "Lot 2"
depends_on: [V2-02]
branch: chore/222-site-audit
---

# Compare the public site with its 34 boards

**Goal.** Know exactly where V1 differs from the mockup, instead of finding out one complaint at a time.

**Specs:** 01 to 20. **Depends on:** V2-02 Compare each screen with its board in CI.

## Scope
- Manifest entries for the boards of the site: `Main`, `MainSombre`, `Tablette`, the phone boards, the states and windows, the legal page and the error pages. They are the boards of 2026-12-24 evening (decision 99).
- `docs/mockup/AUDIT-V1.md`: one row per difference, with the image, the measure, and its kind: wanted (decision of the README quoted), content (real texts replacing the examples), planned (the language control, the text sizes and the unfolding of the projects: V2-46, V2-47, V2-48), or defect.
- The boat scene is compared at rest, at the port and at three steps, with a fixed simulation time.
- Arthur reads the list once and says which differences he keeps.

**Files:** `test/mockup/manifest.ts`, `docs/mockup/AUDIT-V1.md`

## Acceptance criteria
- [ ] Every board of the site has its result; no difference is left without a kind.
- [ ] No visual change in this pull request.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/222-site-audit` to `dev`, titled in Conventional Commits and ending with `(#222)`.
