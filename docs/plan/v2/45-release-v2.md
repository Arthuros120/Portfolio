---
title: "Release and switch on"
id: V2-45
issue: 263
labels: [phase-8, chore]
milestone: "Lot 2"
depends_on: [V2-43, V2-44]
branch: chore/263-release-v2
---

# Release and switch on

**Goal.** The V2 online, step by step, with a way back.

**Specs:** 15, 21. **Depends on:** V2-43 Final smoothness check, V2-44 The big security review.

## Scope
- Order: secrets, database, migrations, image with the area off, check of the public site, then `enable_private_area = true`, setup of two passkeys, setup token removed, one real e-mail to himself.
- With the image that opens the area: `outreach: true` and a new `updated` date in `content/legal.yaml`, once Arthur has read the texts of the legal notice (#251).
- Way back: put the previous image tag again; migrations only add, so the previous version keeps working.
- Each step that touches production is started or approved by Arthur.

**Files:** `infra/README.md`, `docs/plan/PLAN-V2.md`

## Acceptance criteria
- [ ] `/admin/setup` answers 404 after the setup; HTTP Observatory is still A+; the public pages weigh the same as before the switch.
- [ ] The V2 specs lose their “awaiting review” status and the plan is marked as done.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/263-release-v2` to `dev`, titled in Conventional Commits and ending with `(#263)`.
