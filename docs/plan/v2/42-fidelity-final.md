---
title: "Final comparison with the mockup"
id: V2-42
issue: 260
labels: [phase-8, chore]
milestone: "Lot 2"
depends_on: [V2-05, V2-20, V2-24, V2-29, V2-33, V2-35, V2-36, V2-37, V2-39, V2-40, V2-41, V2-46, V2-47, V2-48]
branch: chore/260-fidelity-final
---

# Final comparison with the mockup

**Goal.** The V2 looks like its mockup, seen by Arthur and not only by CI.

**Specs:** 12, 13, 18. **Depends on:** V2-05 Fix the differences found on the public site, V2-20 Security screen, V2-24 Dashboard, V2-29 CV on the site and in the area, V2-33 Objection page and legal notice, V2-35 Letter editor and print view, V2-36 First draft by a language model, V2-37 The boat as a scrollbar, V2-39 A sharing image per project, V2-40 Still scene while the page loads, V2-41 Finish the brand kit and the Resources screen, V2-46 Show both languages in the header, V2-47 Name the three text sizes, V2-48 Unfold the projects without a jump.

## Scope
- One page with every board beside its screen, in light and dark, computer and phone, taken from the release candidate.
- Arthur goes through it once; each remark becomes a fix with its measure in the manifest, then the page is made again.
- Colours checked on his Mac, whose display shows more than sRGB: this is where V1 drifted.

**Files:** `scripts/mockup/sheet.mjs`, `test/mockup/manifest.ts`

## Acceptance criteria
- [ ] Every row of the coverage table is green, or accepted by Arthur in writing.
- [ ] Arthur has validated the page.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/260-fidelity-final` to `dev`, titled in Conventional Commits and ending with `(#260)`.
