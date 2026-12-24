---
title: "Applications: data and list"
id: V2-21
issue: 239
labels: [phase-3, feature]
milestone: "Lot 2"
depends_on: [V2-19]
branch: feat/239-applications
---

# Applications: data and list

**Goal.** Create an application in one line and find it again.

**Specs:** 28. **Depends on:** V2-19 Shell of the area and sign-in screens.
**Boards:** `AdminCandidatures`, `AdminCandidaturesMobile`, `AdminVide`.
**Needs from Arthur:** the six statuses.

## Scope
- `shared/admin/applications.ts`: `applicationStatus` (`to-prepare`, `sent`, `answered`, `interview`, `offer`, `closed`), `applicationOutcome`, `sentBy`, the `zod` schemas with the bounds of Spec 28, and `applicationInput`.
- `server/repositories/applications.ts`: `listApplications(filter)`, `getApplication(id)`, `createApplication(input)`, `updateApplication(id, patch)`, `setStatus(id, status, outcome?)`, `addEvent(id, event)`, `deleteApplication(id)`. Each change of status adds its event in the same transaction.
- Filter by status, search by job or company, sort by next action, keyset pagination, quick add, keys `C` and `/`.
- The address of an offer: `http:` or `https:` only, never requested by the server.

**Files:** `shared/admin/applications.ts`, `server/repositories/applications.ts`, `server/api/admin/applications/`, `app/pages/admin/candidatures/index.vue`, `test/server/applications.test.ts`

## Acceptance criteria
- [ ] A job title and a company are enough to create one, shown under “À préparer”.
- [ ] `javascript:` and `file:` addresses are refused; creating and opening an application sends no outgoing request.
- [ ] One query for the list (counted in the test).
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/239-applications` to `dev`, titled in Conventional Commits and ending with `(#239)`.
