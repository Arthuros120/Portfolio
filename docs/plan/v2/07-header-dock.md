---
title: "Stop restyling the whole page at each scroll frame"
id: V2-07
issue: 225
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: []
branch: perf/225-header-dock
---

# Stop restyling the whole page at each scroll frame

**Goal.** Scrolling no longer costs a style pass over the entire document. This is the largest defect found, and the fix is small.

**Specs:** 12, 18. **Depends on:** nothing.

**Cause.** `useHeaderDock` writes six custom properties on `<html>` at each frame. Custom properties are inherited, so the browser restyles every element of the page, then `getBoundingClientRect` forces the result at once.

## Scope
- The properties `--hp-*` move to the elements that read them: the header, and the first wave line for `--hp-o` (`_sea.scss`). The class `hp-on` stays on `<html>` and is written only when it changes.
- Positions are read when the size of the page changes (`ResizeObserver`), not at each frame: during a scroll the only input is `scrollY`.
- The docked boat and its wave move with `transform` only.

**Files:** `app/composables/layout/useHeaderDock.ts`, `app/components/layout/AppHeader.vue`, `app/assets/scss/_sea.scss`, `test/e2e/wave.spec.ts`

## Acceptance criteria
- [ ] At most 80 elements restyled in a scroll frame (1,107 today, 66 in the trial of 2026-12-24).
- [ ] No `getBoundingClientRect` during a scroll on a page whose size does not change.
- [ ] The docked header is identical, pixel for pixel, at five scroll positions, in both themes, at 390 and 1440 px.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/225-header-dock` to `dev`, titled in Conventional Commits and ending with `(#225)`.
