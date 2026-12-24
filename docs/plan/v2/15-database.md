---
title: "Database, schema and migrations"
id: V2-15
issue: 233
labels: [phase-2, feature]
milestone: "Lot 2"
depends_on: []
branch: feat/233-database
---

# Database, schema and migrations

**Goal.** The tables of the V2, typed, with migrations that run before the new image starts.

**Specs:** 21, 22, 26, 28. **Depends on:** nothing.

## Scope
- `drizzle-orm` with `pg`; `drizzle-kit` in development. Client `useDatabase()`: TLS checked, connection timeout 10 s.
- Tables of Spec 21, plus `applications`, `application_contacts`, `application_events` (Spec 28), `letters`, `letter_blocks` (Spec 26). `mails.application_id` and `letters.application_id` are `not null`; one letter at most per application; the deletion rules of Spec 28 are carried by foreign keys.
- Indexes named by Specs 21 and 28.
- Local and CI: PostgreSQL in a container of the same major version as Scaleway's. Seed `server/database/seed.ts` with the made-up data of the boards, shared with the fixtures of V2-02; it refuses to run when `NODE_ENV` is `production`.

**Files:** `server/database/schema.ts`, `server/database/client.ts`, `server/database/migrations/`, `server/database/seed.ts`, `drizzle.config.ts`, `compose.yaml`, `.github/workflows/checks.yml`, `test/server/schema.test.ts`

## Acceptance criteria
- [ ] A mail or a letter without an application is refused by the database.
- [ ] Deleting a contact deletes its mails and letters and keeps the application; deleting an application deletes its trail, mails and letter.
- [ ] Migrations apply to an empty database and a second run does nothing.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/233-database` to `dev`, titled in Conventional Commits and ending with `(#233)`.
