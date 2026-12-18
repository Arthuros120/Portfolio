---
title: "Draw the scene in a worker"
labels: [phase-3, chore]
milestone: "Lot 1"
depends_on: [82]
branch: perf/91-scene-worker
---

# Draw the scene in a worker

**Goal.** Keep the boat scene within the total blocking time budget of Spec 18 on slow phones.

**Specs:** 04, 18, 19 (in `docs/specs/`). **Depends on:** #82 Sailboat, sailor and wind of the scene. **Part of:** #23 Port the canvas engine of the boat scene.

## Why
Lighthouse on PR #90 measured 676 ms of total blocking time against 150. Each frame of the canvas drawn on the main thread blocked it for 8 to 12 ms on an emulated phone; on a slower CI runner most frames became long tasks. `dev` was already at the limit (220 to 450 ms with an 8x CPU slowdown).

## Scope
- The engine touches no DOM: size, visibility, pointer type and colour tokens come from the page
- `SceneHost` on the page: reads the tokens, measures the box, watches visibility, sends the calls
- `worker.ts`: runs the engine on the `OffscreenCanvas` the page transfers; main-thread fallback without `OffscreenCanvas`
- Spec 04 (rendering), Spec 19 (`worker-src 'self'`), README decision 35

## Acceptance criteria
- [ ] Same picture and motion as before; no main-thread task over 8 ms from the scene once it runs
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; code standards of Spec 18

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (`perf(scene): draw the scene in a worker (#91)`), closing it.
