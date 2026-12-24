---
title: "Final smoothness check"
id: V2-43
issue: 261
labels: [phase-8, chore]
milestone: "Lot 2"
depends_on: [V2-14, V2-42]
branch: chore/261-perf-final
---

# Final smoothness check

**Goal.** The V2 has made nothing slower.

**Specs:** 18, 21. **Depends on:** V2-14 Lock the smoothness budgets and check with Arthur, V2-42 Final comparison with the mockup.

## Scope
- The six scenarios in Safari on his Mac, compared with those of V2-14, and the private screens with 500 applications and 300 contacts.

**Files:** `docs/perf/`

## Acceptance criteria
- [ ] Every smoothness budget is met; no scenario is more than 5 % slower than after phase 1.
- [ ] An answer of `/api/admin` takes less than 200 ms, database awake.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/261-perf-final` to `dev`, titled in Conventional Commits and ending with `(#261)`.
