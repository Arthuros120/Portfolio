---
title: "Give the scene a steady pace on every display"
id: V2-08
issue: 226
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-06]
branch: perf/226-scene-pace
---

# Give the scene a steady pace on every display

**Goal.** The scene draws 30 frames per second at rest and 60 at most under way, whatever the display.

**Specs:** 04, 18. **Depends on:** V2-06 Measure smoothness on a real Safari and in CI.
**Needs from Arthur:** lower the sharpness of the scene when a machine cannot follow.

**Cause.** At rest the engine skips every other frame of the display. On a 120 Hz display that makes 60 frames per second at rest and 120 during a crossing: twice the work Spec 04 plans.

## Scope
- `tick` decides from the time elapsed, not from a count of frames: 33 ms at rest, 16 ms under way, with a tolerance of 2 ms so that a 60 Hz display does not fall to 20.
- The simulation keeps its real time: a crossing lasts the same on every display.
- Protection: when the median of the last 60 draws goes over 12 ms, the scene goes down one step of resolution (2, 1.5, 1) and stays there for the visit. Never up again, so nothing flickers.

**Files:** `app/scene/engine/engine.ts`, `app/scene/engine/pace.ts` (`shouldDraw(elapsed: number, calm: boolean): boolean`, `nextResolution(durations: number[], current: number): number`), `test/unit/pace.test.ts`

## Acceptance criteria
- [ ] Unit tests of `shouldDraw` at 60, 90 and 120 Hz: 30 draws per second at rest, 60 at most under way.
- [ ] A crossing lasts 1.7 s at 60 and at 120 Hz.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/226-scene-pace` to `dev`, titled in Conventional Commits and ending with `(#226)`.
