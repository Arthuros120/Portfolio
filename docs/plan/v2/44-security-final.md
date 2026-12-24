---
title: "The big security review"
id: V2-44
issue: 262
labels: [phase-8, chore]
milestone: "Lot 2"
depends_on: [V2-25, V2-42]
branch: chore/262-security-final
---

# The big security review

**Goal.** No critical or high finding is open when the area is switched on.

**Specs:** 21. **Depends on:** V2-25 Retention of personal data, V2-42 Final comparison with the mockup.

## Scope
- The review of Spec 21, “Security review with Fable”, on the release candidate running locally with made-up data: every line of its list gets a verdict.
- Fixes in pull requests of their own, then a second pass on what changed.

**Files:** `docs/security/`

## Acceptance criteria
- [ ] Report in `docs/security/`; no critical or high finding open; each medium or low one fixed, or accepted in writing by Arthur.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/262-security-final` to `dev`, titled in Conventional Commits and ending with `(#262)`.
