---
title: "Fix the differences found on the public site"
id: V2-05
issue: 223
labels: [phase-0, feature]
milestone: "Lot 2"
depends_on: [V2-04]
branch: fix/223-site-fixes
---

# Fix the differences found on the public site

**Goal.** The public site matches its boards, the differences Arthur keeps excepted.

**Specs:** 12. **Depends on:** V2-04 Compare the public site with its 34 boards.

## Scope
- One commit per section, in the order of the page. If the audit holds more than about fifteen defects, this issue is split by section before starting.
- Each defect fixed becomes a measure in the manifest, so it cannot come back.

**Files:** decided by the audit; no new component expected

## Acceptance criteria
- [ ] Every row marked “defect” is closed and the `mockup` job passes on the 34 boards, the “planned” rows excepted.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `fix/223-site-fixes` to `dev`, titled in Conventional Commits and ending with `(#223)`.
