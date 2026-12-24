---
title: "Draw less in each frame of the scene"
id: V2-09
issue: 227
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-08]
branch: perf/227-scene-cost
---

# Draw less in each frame of the scene

**Goal.** Halve the drawing time of a frame in Safari, with the same picture.

**Specs:** 04, 18. **Depends on:** V2-08 Give the scene a steady pace on every display.

**Lead.** in the engine of Safari (without graphics card, so an amplified effect), dividing the resolution by two brings the median frame at rest from 148 to 41 ms: the pixels filled cost more than the JavaScript, which takes 1.5 ms per frame.

## Scope
- First measure the time of each plane of `drawScene` in Safari on his Mac, and start with the dearest.
- Sky, clouds excepted, far hills and haze: drawn once on a canvas of their own and copied, redrawn when the camera, the size or the light changes.
- Each row of waves is filled only as far as the next row covers it, instead of down to the bottom of the canvas: today five shapes overlap over most of the sea.
- Gradients kept per row until the palette or the size changes; `measureText` called once per text and font size; the swell of a crest computed once per crest, not once per point.
- Lowering the resolution below 2 for everyone is not planned: it changes the picture, so it would be Arthur's decision.

**Files:** `app/scene/draw/scene.ts`, `app/scene/draw/layers.ts`, `app/scene/draw/sea/waves.ts`, `app/scene/draw/sky/sky.ts`, `app/scene/draw/periods/periods.ts`, `test/unit/scene.test.ts`

## Acceptance criteria
- [ ] Median drawing time per frame at least halved on his Mac, in Safari, at rest and during a crossing; figures in the pull request.
- [ ] Same picture: at a fixed simulation time, at most 0.1 % of the pixels differ, at the port and at three steps, day and night, at 390 and 1440 px.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/227-scene-cost` to `dev`, titled in Conventional Commits and ending with `(#227)`.
