---
title: "Deny by default, headers and limits"
id: V2-18
issue: 236
labels: [phase-2, feature]
milestone: "Lot 2"
depends_on: [V2-17]
branch: feat/236-guard
---

# Deny by default, headers and limits

**Goal.** A route of the area cannot be left open by oversight, and the public pages do not change by one byte.

**Specs:** 19, 21. **Depends on:** V2-17 Sign-in by passkey and sessions.

## Scope
- `server/middleware/admin.ts`: refuses everything under `/admin` and `/api/admin` but the explicit allow-list; same origin and JSON required on every change; body of 100 KB at most.
- `defineAdminHandler(options, handler)`: checks the session again, validates body, query and parameters with strict `zod` schemas, asks for a fresh session when `fresh: true`. Every handler of the area goes through it.
- Headers and nonce of Spec 19 on `ssr: false` pages; hashes if `nuxt-security` gives no nonce there (point left open by Spec 21).
- Rate limits; the client address as Scaleway gives it.
- Neutral title, no sharing tag, same anonymous answer for every address (Spec 29).

**Files:** `server/middleware/admin.ts`, `server/utils/defineAdminHandler.ts`, `config/security.ts`, `test/server/routes.test.ts`, `test/e2e/public-weight.spec.ts`

## Acceptance criteria
- [ ] The test reads the list of routes from the build: every route of `/api/admin` answers 401 without a session, and a route that does not use `defineAdminHandler` fails.
- [ ] The files, bytes, requests and cookies of the public pages are the same with and without the area.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/236-guard` to `dev`, titled in Conventional Commits and ending with `(#236)`.
