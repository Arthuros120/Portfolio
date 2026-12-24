---
title: "Unfold the projects without a jump"
id: V2-48
issue: 275
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-07]
branch: feat/275-projects-unfold
---

# Unfold the projects without a jump

**Goal.** "Voir tous les projets" opens smoothly instead of pushing the page down at once.

**Specs:** 05, 12, 18. **Depends on:** V2-02 Compare each screen with its board in CI, V2-07 Stop restyling the whole page at each scroll frame.
**Boards:** `EtatProjets`, `MobileProjets`.

## Scope
- Centred button with a chevron. The area opens over 0.45 s, the cards rise one after the other (0.5 s, 70 ms apart, 24 px), focus on the first new card at once and without scrolling.
- Cards move with `transform` and `opacity` only. The height is the one layout animation. If it breaks the smoothness budgets in Safari on his Mac, keep the rise of the cards alone (Spec 05).
- No movement with reduced motion, nor when a link opens a hidden project.
- The boards replay the movement in a loop: the gate compares the state before and the state after, never a frame in between.

**Files:** `app/components/projects/ProjectGrid.vue`, its `.scss`, the e2e test of the projects

## Acceptance criteria
- [ ] The sections below never jump: no layout shift counted after the click (CLS 0).
- [ ] No frame over 50 ms in Safari on his Mac.
- [ ] Reduced motion: every card in place at once, focus on the first new one.
- [ ] The two boards pass the gate, before and after.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/275-projects-unfold` to `dev`, titled in Conventional Commits and ending with `(#275)`.
