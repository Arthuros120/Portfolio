---
title: "Infrastructure of the private area"
id: V2-16
issue: 234
labels: [phase-2, chore]
milestone: "Lot 2"
depends_on: [V2-15]
branch: chore/234-infra-private
---

# Infrastructure of the private area

**Goal.** Everything the area needs at Scaleway is written, planned and switched off.

**Specs:** 15, 21, 22. **Depends on:** V2-15 Database, schema and migrations.
**Needs from Arthur:** database asleep or awake.

## Scope
- Database: `min_cpu` as Arthur decides (0 by default). A second IAM key for the migrations; the key of the site reads and writes only.
- Check what the database credential really allows. If Scaleway gives no finer right than read and write, the “insert only” of `audit_log` is carried by a trigger that refuses `UPDATE` and `DELETE`, and the limit is written in Spec 21.
- The secrets of Spec 21 in Secret Manager, given to the container; how to rotate each in `infra/README.md`.
- `modules/email` leaves the root of the domain (it would clash with the mailbox) or goes, if V2-30 sends the alerts through the mailbox.
- Migration step in the release workflow, before the image is deployed, behind the approval of the `production` environment.

**Files:** `infra/modules/database/`, `infra/modules/site/`, `infra/environments/production/`, `infra/README.md`, `.github/workflows/release.yml`, `.github/workflows/terraform.yml`

## Acceptance criteria
- [ ] With `enable_private_area = false`, the production plan shows no change.
- [ ] With `true`, the plan is read by Arthur; nothing is applied by this issue.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/234-infra-private` to `dev`, titled in Conventional Commits and ending with `(#234)`.
