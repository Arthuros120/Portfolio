---
title: "Sign-in by passkey and sessions"
id: V2-17
issue: 235
labels: [phase-2, feature]
milestone: "Lot 2"
depends_on: [V2-15]
branch: feat/235-auth
---

# Sign-in by passkey and sessions

**Goal.** Arthur signs in with Touch ID or Face ID; nobody else can.

**Specs:** 21. **Depends on:** V2-15 Database, schema and migrations.
**Needs from Arthur:** session lengths.

## Scope
- The seven flows and every setting of Spec 21, “Authentication system, end to end”, with `nuxt-auth-utils` and `@simplewebauthn`.
- `server/utils/session.ts`: `createSession(event, passkeyId): Promise<void>`, `requireSession(event): Promise<Session>`, `requireFreshSession(event): Promise<Session>` (check less than 5 minutes old), `revokeSession(id)`, `revokeAllSessions()`.
- `server/utils/audit.ts`: `writeAudit(event, action: AuditAction, target?: string, result?: 'ok' | 'refused'): Promise<void>`.

**Files:** `server/api/admin/auth/`, `server/utils/session.ts`, `server/utils/audit.ts`, `server/utils/clientAddress.ts`, `test/server/auth.test.ts`, `test/e2e/admin-auth.spec.ts`

## Acceptance criteria
- [ ] With the virtual authenticator of Chromium: setup, sign-in, sign-out, adding and removing a passkey.
- [ ] Refused, one test each: answer sent twice, challenge older than 5 minutes, other origin, token already used, last passkey removed, counter going backwards, session of 12 h 01, session idle for 2 h 01, revoked session.
- [ ] Without the setup token, `/admin/setup` answers 404.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/235-auth` to `dev`, titled in Conventional Commits and ending with `(#235)`.
