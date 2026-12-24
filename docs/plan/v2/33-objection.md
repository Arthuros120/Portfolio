---
title: "Objection page and legal notice"
id: V2-33
issue: 251
labels: [phase-5, feature]
milestone: "Lot 2"
depends_on: [V2-23, V2-31]
branch: feat/251-objection
---

# Objection page and legal notice

**Goal.** A person says no in two clicks and is never written to again.

**Specs:** 17, 19, 22. **Depends on:** V2-23 Contacts: list, sheet, export, deletion, V2-31 The four e-mail templates.
**Boards:** `Opposition`, `OppositionFaite`.

## Scope
- `/opposition/<token>` in French and English: a `GET` changes nothing, the button confirms. The one-click request of the mail applications (RFC 8058) is accepted by `POST` on the same address.
- The contact, its mails and its letters are deleted; the keyed hash stays.
- Legal notice: the processing of the contacts, the retention, the rights, the private cookie, the model provider if V2-36 is kept. Text read by Arthur.

**Files:** `app/pages/opposition/[token].vue`, `server/routes/opposition/`, `app/pages/legal.vue`, `config/security.ts`, `test/e2e/opposition.spec.ts`

## Acceptance criteria
- [ ] An unknown token and a used one get the same page and the same status.
- [ ] Opening the link ten times deletes nothing; after the button, a new contact with this address is refused.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/251-objection` to `dev`, titled in Conventional Commits and ending with `(#251)`.
