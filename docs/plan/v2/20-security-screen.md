---
title: "Security screen"
id: V2-20
labels: [phase-2, feature]
milestone: "Lot 2"
depends_on: [V2-19]
branch: feat/v2-20-security-screen
---

# Security screen

**Goal.** Arthur sees who is signed in, with what, and what happened.

**Specs:** 21. **Depends on:** V2-19 Shell of the area and sign-in screens.
**Boards:** `AdminSecurite`.

## Scope
- Passkeys (add, name, remove), open sessions (revoke one, revoke all), last entries of the audit log, number of objections.

**Files:** `app/pages/admin/securite.vue`, `server/api/admin/passkeys/`, `server/api/admin/sessions/`, `server/api/admin/audit.get.ts`

## Acceptance criteria
- [ ] Each change asks for a fresh sign-in and leaves an entry; a session revoked from another browser is refused on its next request.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)
