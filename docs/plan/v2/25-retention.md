---
title: "Retention of personal data"
id: V2-25
issue: 243
labels: [phase-3, feature]
milestone: "Lot 2"
depends_on: [V2-16, V2-23]
branch: feat/243-retention
---

# Retention of personal data

**Goal.** What must be deleted is deleted, without anyone thinking about it.

**Specs:** 21, 28. **Depends on:** V2-16 Infrastructure of the private area, V2-23 Contacts: list, sheet, export, deletion.

## Scope
- `purge(now): Promise<PurgeReport>`: contacts with no exchange for three years, applications three years after their last change, audit entries after twelve months, expired challenges and sessions.
- Started once a day by a cron trigger of Scaleway on a route protected by its own secret, since a container that sleeps has no clock of its own; the result goes to the audit log.
- Restoring a backup is rehearsed once and written in `infra/README.md`: what was deleted after the backup must be deleted again.

**Files:** `server/utils/purge.ts`, `server/api/internal/purge.post.ts`, `infra/modules/site/`, `test/server/purge.test.ts`

## Acceptance criteria
- [ ] Tested the day before and the day after each limit; a second run the same day deletes nothing.
- [ ] Without its secret the route answers 404.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/243-retention` to `dev`, titled in Conventional Commits and ending with `(#243)`.
