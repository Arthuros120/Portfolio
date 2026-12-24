---
title: "Application sheet"
id: V2-22
issue: 240
labels: [phase-3, feature]
milestone: "Lot 2"
depends_on: [V2-21]
branch: feat/240-application-sheet
---

# Application sheet

**Goal.** Everything about one application on one screen.

**Specs:** 28. **Depends on:** V2-21 Applications: data and list.
**Boards:** `AdminCandidature`, `AdminCandidatureMobile`.

## Scope
- The offer and its text, how it left, the people, the documents, the trail, the next action, the notes.
- “Marquer…”, “Entretien”, “Supprimer” (fresh sign-in). “Écrire” and “Lettre” are shown once V2-32 and V2-35 exist.
- Rules of the statuses in one pure function, `nextStatus(application, event)`: only the first e-mail sent from the area changes a status by itself.

**Files:** `app/pages/admin/candidatures/[id].vue`, `app/components/admin/applications/`, `shared/admin/statusRules.ts`, `test/unit/statusRules.test.ts`

## Acceptance criteria
- [ ] Every status can be set by hand, forwards and back, and leaves an event.
- [ ] An offer text holding HTML is shown as text.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/240-application-sheet` to `dev`, titled in Conventional Commits and ending with `(#240)`.
