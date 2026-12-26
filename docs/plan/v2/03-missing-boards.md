---
title: "Draw the screens the mockup does not show yet"
id: V2-03
issue: 221
labels: [phase-0, docs]
milestone: "Lot 2"
depends_on: []
branch: docs/221-missing-boards
---

# Draw the screens the mockup does not show yet

**Goal.** No screen is invented while coding. The specs describe states that no board shows, and those are the ones that would drift.

**Specs:** 21, 22, 28. **Depends on:** nothing.

## Scope
- New boards on the V2 canvas, copied and adapted from the existing ones: `Installation` (setup screen), `MailCandidature` (template `application`, with the footer of each kind of application), `AdminVide` (empty lists, first day), `AdminErreur` (failed request, session ended, send refused), and the phone versions `AdminCandidaturesMobile`, `AdminCandidatureMobile`, `AdminMailMobile`, `AdminLettreMobile`, `AdminContactMobile`.
- The night theme is drawn for the dashboard only: the other screens take the same tokens, checked by the colour measures of V2-02. No extra night board.
- Copied to `docs/mockup/v2/boards/`, `canvas.json` and the README of the mockup updated.

**Files:** `docs/mockup/v2/`

## Acceptance criteria
- [ ] Arthur has validated the nine boards (done on 2026-12-25, decision 101); each has its row in the coverage table of `PLAN-V2.md`.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `docs/221-missing-boards` to `dev`, titled in Conventional Commits and ending with `(#221)`.
