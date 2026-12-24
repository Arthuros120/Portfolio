---
title: "Keep the page idle while the boat sails"
id: V2-10
issue: 228
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-06]
branch: perf/228-scene-page-work
---

# Keep the page idle while the boat sails

**Goal.** During a crossing, the page only moves two layers. Today a simulated phone spends 81 % of its main thread there, about 6 ms of style per frame.

**Specs:** 04, 18. **Depends on:** V2-06 Measure smoothness on a real Safari and in CI.

**Cause.** the worker sends its status at each frame, and `PathScene` renders again each time for `portShift`, `portPresence` and `progress`.

## Scope
- The status is split: `SceneStatus` (stop, target, busy, speakers…) stays reactive and changes a few times per crossing; `SceneMotion` (`portShift`, `portPresence`, `progress`) is written directly on the elements that move, as `transform` and `opacity`, outside Vue.
- The mini-map moves its boat with `transform`.
- `speakers` is computed on arrival, not at each frame.

**Files:** `app/scene/core/types/view.ts`, `app/scene/engine/engine.ts`, `app/composables/scene/useSceneEngine.ts`, `app/components/scene/PathScene.vue`, `app/components/scene/SceneMinimap.vue`

## Acceptance criteria
- [ ] `PathScene` renders at most four times during a one-step crossing (test with an `onUpdated` counter).
- [ ] At most 40 elements restyled per frame during a crossing.
- [ ] Focus, announcements and the name fading at the port behave as before (`scene.spec.ts` unchanged and green).
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/228-scene-page-work` to `dev`, titled in Conventional Commits and ending with `(#228)`.
