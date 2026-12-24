---
title: "Write, check and send an e-mail"
id: V2-32
issue: 250
labels: [phase-5, feature]
milestone: "Lot 2"
depends_on: [V2-22, V2-23, V2-28, V2-30, V2-31]
branch: feat/250-composer
---

# Write, check and send an e-mail

**Goal.** From the application to a sent e-mail, without a mistake of recipient.

**Specs:** 22, 28. **Depends on:** V2-22 Application sheet, V2-23 Contacts: list, sheet, export, deletion, V2-28 Print and check the eight files in CI, V2-30 Test send and mail transport, V2-31 The four e-mail templates.
**Boards:** `AdminMail`, `AdminEnvoi`, `AdminMailMobile`.
**Needs from Arthur:** daily cap.

## Scope
- Composer with the real rendering (computer, phone, dark, text) in a sandboxed frame, template proposed from the state of the application, CV chosen in `CV_FILES`, test send to his own fixed address.
- `sendApplicationMail(mailId, session)`: every refusal of Spec 22, the daily cap counted in the same transaction as the send, then status `sent`, CV recorded, event added.
- A send that may have left is never tried again by itself: the row is `sending` before the call to the server, and stays there for Arthur to decide if the answer is lost.
- `List-Unsubscribe` headers on the mails that carry the objection link only.

**Files:** `server/api/admin/mails/`, `server/utils/sendApplicationMail.ts`, `app/pages/admin/candidatures/[id]/ecrire.vue`, `test/server/sendApplicationMail.test.ts`, `test/e2e/admin-mail.spec.ts`

## Acceptance criteria
- [ ] Refused, one test each: no fresh sign-in, contact of another application, address on the objection list, 21st mail of the day, two sends at once at the 20th, placeholder left, CV given by a path.
- [ ] A double click sends one e-mail.
- [ ] The confirmation shows the recipient in full and both addresses.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/250-composer` to `dev`, titled in Conventional Commits and ending with `(#250)`.
