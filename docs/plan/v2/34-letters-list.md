---
title: "Letters and base paragraphs"
id: V2-34
issue: 252
labels: [phase-6, feature]
milestone: "Lot 2"
depends_on: [V2-21]
branch: feat/252-letters-list
---

# Letters and base paragraphs

**Goal.** A letter never starts blank.

**Specs:** 26. **Depends on:** V2-21 Applications: data and list.
**Boards:** `AdminLettres`.
**Needs from Arthur:** default greetings and formulas.

## Scope
- `server/repositories/letters.ts`: create from an application, duplicate, delete, base paragraphs. `[entreprise]` and `[poste]` replaced on creation.
- `letterIssues(letter): LetterIssue[]`, pure: brackets left, draft not re-read, over one page. The export and the copy into an e-mail both read it.
- Table, filter by state, search by company, tab of the base paragraphs.

**Files:** `shared/admin/letters.ts`, `server/repositories/letters.ts`, `server/api/admin/letters/`, `server/api/admin/letter-blocks/`, `app/pages/admin/lettres/index.vue`, `test/unit/letterIssues.test.ts`

## Acceptance criteria
- [ ] A new letter opens with the company, the job, the person, the language and the default paragraphs.
- [ ] An application cannot have two letters.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/252-letters-list` to `dev`, titled in Conventional Commits and ending with `(#252)`.
