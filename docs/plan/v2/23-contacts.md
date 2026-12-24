---
title: "Contacts: list, sheet, export, deletion"
id: V2-23
issue: 241
labels: [phase-3, feature]
milestone: "Lot 2"
depends_on: [V2-21]
branch: feat/241-contacts
---

# Contacts: list, sheet, export, deletion

**Goal.** The people Arthur writes to, with their rights respected.

**Specs:** 21, 22, 28. **Depends on:** V2-21 Applications: data and list.
**Boards:** `AdminContacts`, `AdminContact`, `AdminContactMobile`.

## Scope
- List with the status of the latest application, quick add with a mandatory source, sheet with the history.
- “Exporter” (JSON: person, mails, letters, applications) and “Supprimer”, both with a fresh sign-in.
- A contact cannot be created with an address present in `suppressions`; the message does not say more.
- Addresses compared in lower case, hashed with `NUXT_SUPPRESSION_KEY`.

**Files:** `shared/admin/contacts.ts`, `server/repositories/contacts.ts`, `server/utils/suppressions.ts` (`isSuppressed(email): Promise<boolean>`, `suppress(email): Promise<void>`), `server/api/admin/contacts/`, `app/pages/admin/contacts/`

## Acceptance criteria
- [ ] The export holds everything kept on the person; after the deletion a search in every table finds nothing of them.
- [ ] Two contacts with the same address in different cases are refused.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/241-contacts` to `dev`, titled in Conventional Commits and ending with `(#241)`.
