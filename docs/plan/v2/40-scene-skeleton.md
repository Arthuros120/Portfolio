---
title: "Still scene while the page loads"
id: V2-40
issue: 258
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-09]
branch: feat/258-scene-skeleton
---

# Still scene while the page loads

**Goal.** The first screen shows the port and the moored boat at once.

**Specs:** 04, 24. **Depends on:** V2-02 Compare each screen with its board in CI, V2-09 Draw less in each frame of the scene.
**Boards:** `Chargement`, `ChargementSombre`, `ChargementMobile`.
**Needs from Arthur:** still scene or wave crests.

## Scope
- Gated: Arthur chooses between the wave crests in place and the still scene of the mockup. If he keeps the crests, this issue closes and Spec 24 says so.
- Still scene in the first HTML with the drawings of the engine, boat at the same place, fade of 150 ms.
- It stays when the scene cannot start.

**Files:** `app/components/scene/SceneStill.vue`, `app/components/scene/PathScene.vue`, `test/e2e/scene.spec.ts`

## Acceptance criteria
- [ ] The boat does not move by more than 1 px when the engine takes over, from 320 to 1920 px.
- [ ] 2 KB compressed at most, EcoIndex and largest paint no worse; otherwise it is removed (Spec 24).
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/258-scene-skeleton` to `dev`, titled in Conventional Commits and ending with `(#258)`.
