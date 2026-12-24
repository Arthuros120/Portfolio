---
title: "Dashboard"
id: V2-24
issue: 242
labels: [phase-3, feature]
milestone: "Lot 2"
depends_on: [V2-22, V2-23]
branch: feat/242-dashboard
---

# Dashboard

**Goal.** What do my applications need from me today?

**Specs:** 21, 28. **Depends on:** V2-22 Application sheet, V2-23 Contacts: list, sheet, export, deletion.
**Boards:** `AdminTableau`, `AdminSombre`, `AdminMobile`.
**Needs from Arthur:** follow-up rhythm.

## Scope
- “À relancer”: sent seven days ago or more with no answer, the oldest first, two follow-ups at most, then the proposal to close. “Réponses et entretiens”, counts by status, e-mails of the day, state of the CVs, data about to be deleted.
- `followUpState(application, now): 'none' | 'due' | 'propose-closing'`, pure, days counted in Paris time.

**Files:** `app/pages/admin/index.vue`, `server/api/admin/dashboard.get.ts`, `shared/admin/followUps.ts`, `test/unit/followUps.test.ts`

## Acceptance criteria
- [ ] One query for the screen, answered in under 200 ms with 500 applications and the database awake.
- [ ] `followUpState` tested on the 6th, 7th and 8th day, after one and two follow-ups, and across a change of clocks.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/242-dashboard` to `dev`, titled in Conventional Commits and ending with `(#242)`.
