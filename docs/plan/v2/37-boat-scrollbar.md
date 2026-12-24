---
title: "The boat as a scrollbar"
id: V2-37
issue: 255
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-07]
branch: feat/255-boat-scrollbar
---

# The boat as a scrollbar

**Goal.** Pull the small boat to travel through the page, beside the browser's own bar.

**Specs:** 12, 25. **Depends on:** V2-02 Compare each screen with its board in CI, V2-07 Stop restyling the whole page at each scroll frame.
**Boards:** `Ascenseur`, `AscenseurMobile`, `AscenseurEtats`.
**Needs from Arthur:** section marks.

## Scope
- `useBoatScrollbar(line, boat)`: drag with captured pointer, click on the line, one scroll write per frame, listeners only while the line is docked. It uses the positions kept by V2-07 and reads no layout.
- Section marks and label, shown while hovering and dragging.
- Hit areas and gesture rules of Spec 25. `AscenseurChoix` is the record of the choice made (decision 70): nothing to build from it.

**Files:** `app/composables/layout/useBoatScrollbar.ts`, `app/components/layout/AppHeader.vue`, `test/e2e/boat-scrollbar.spec.ts`

## Acceptance criteria
- [ ] The acceptance criteria of Spec 25, in Chromium and WebKit, with mouse and touch.
- [ ] The smoothness budgets hold while dragging.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/255-boat-scrollbar` to `dev`, titled in Conventional Commits and ending with `(#255)`.
