---
title: "Make the decorative motion cheap"
id: V2-12
issue: 230
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-06]
branch: perf/230-decor-cost
---

# Make the decorative motion cheap

**Goal.** Nothing decorative repaints the page, and nothing moves out of sight.

**Specs:** 12, 18. **Depends on:** V2-06 Measure smoothness on a real Safari and in CI.

## Scope
- Try the page with and without the blur of the header (`backdrop-blur` over an animated canvas). If it costs more than 2 ms per frame in Safari, replace it with a ground colour matched to the mockup, shown to Arthur first.
- Endless animations of `box-shadow` (`step-text-call`) and of `mask-position` (`scene-roll`, `step-roll`) redone with `transform` and `opacity`.
- The contact port, the interests and the bubbles are paused out of view.

**Files:** `app/components/layout/AppHeader.vue`, `app/components/scene/SceneStepText.scss`, `app/components/scene/PathScene.scss`, `app/components/steps/StepList.scss`, `app/components/contact/ContactPort.vue`, `app/components/about/InterestArt.vue`

## Acceptance criteria
- [ ] At rest at the bottom of the page: no paint for 3 s (trace in CI).
- [ ] No endless animation of a property other than `transform`, `translate`, `rotate`, `scale` or `opacity` (test on the built style sheets).
- [ ] `mockup` job unchanged.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/230-decor-cost` to `dev`, titled in Conventional Commits and ending with `(#230)`.
