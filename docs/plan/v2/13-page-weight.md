---
title: "Lighten the page below the first screen"
id: V2-13
issue: 231
labels: [phase-1, feature]
milestone: "Lot 2"
depends_on: [V2-07]
branch: perf/231-page-weight
---

# Lighten the page below the first screen

**Goal.** No long freeze while scrolling the first time, and an EcoIndex back to B.

**Specs:** 18, 24. **Depends on:** V2-07 Stop restyling the whole page at each scroll frame.

**Measured.** longest task 518 ms during the first scroll on a simulated phone, 266 ms without the defect of V2-07. The tools went from 27 to 87 tiles, and the landing from 544 to 797 nodes: EcoIndex C (63) on 2026-12-24, B (71) three days before.

## Scope
- Tools and “about” become interactive in pieces of less than 50 ms, group by group.
- Tools: fewer elements per tile, the marks drawn from one sprite, the groups beyond the first screen of the section drawn when they come near the viewport, their names staying in the HTML.
- `contain-intrinsic-size` set again from the real heights, so that no anchor lands beside its section.

**Files:** `app/components/skills/SkillsSection.vue`, `app/utils/hydrateWhenIdle.ts`, `app/pages/index.scss`, `test/e2e/anchors.spec.ts`

## Acceptance criteria
- [ ] No task over 100 ms during the first scroll, processor slowed four times.
- [ ] EcoIndex B on both home pages, same method as decision 57.
- [ ] Every tool name is in the first HTML; every anchor lands on its title in Chromium and WebKit.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `perf/231-page-weight` to `dev`, titled in Conventional Commits and ending with `(#231)`.
