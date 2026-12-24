---
title: "Open and close windows at once"
id: V2-11
issue: 229
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-06]
branch: perf/229-windows-speed
---

# Open and close windows at once

**Goal.** A step or a project opens and closes in less than 200 ms in Safari on his Mac.

**Specs:** 02, 18. **Depends on:** V2-06 Measure smoothness on a real Safari and in CI.

**Lead, not yet a cause.** On CI, Safari's engine takes more than 5 s to close a step window, and the test now waits up to 25 s. On the port, before any crossing, a test of 2026-12-24 gave 0.3 s: look first at the case with the boat at a step.

## Scope
- Reproduce with a trace, then separate the three suspects: the return in the history (`router.back()`), the scene that starts again at the same moment, the restoring of the focus and the scroll.
- The scene starts again once the closing animation is over.
- Give the test back its default wait.

**Files:** `app/composables/navigation/useDetailModal.ts`, `app/composables/scene/useSceneEngine.ts`, `app/components/steps/StepModal.vue`, `test/e2e/steps.spec.ts`

## Acceptance criteria
- [ ] Opening and closing under 200 ms on his Mac at the port, at step 3 and at the last step.
- [ ] `steps.spec.ts` passes on WebKit in CI with the default 5 s, ten runs in a row.
- [ ] The cause is written in the pull request.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/229-windows-speed` to `dev`, titled in Conventional Commits and ending with `(#229)`.
