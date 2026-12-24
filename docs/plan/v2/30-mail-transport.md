---
title: "Test send and mail transport"
id: V2-30
issue: 248
labels: [phase-5, feature]
milestone: "Lot 2"
depends_on: [V2-16, V2-17]
branch: feat/248-mail-transport
---

# Test send and mail transport

**Goal.** Prove that the address of the domain can send through OVHcloud while iCloud receives, before writing the rest.

**Specs:** 21, 22. **Depends on:** V2-16 Infrastructure of the private area, V2-17 Sign-in by passkey and sessions.
**Needs from Arthur:** the DNS values of the OVHcloud console.

## Scope
- **First step, before any code:** one message sent by hand with the credentials of the mailbox. If OVHcloud refuses, the issue stops and Arthur chooses again (Spec 22, “Mailbox provider”).
- DNS: OVHcloud added to the SPF record, two DKIM `CNAME`, DMARC at `none` then `quarantine` once the alignment is seen.
- `sendMail(message: OutgoingMail): Promise<{ id: string }>` with `nodemailer`: certificate checked, host and credentials from the configuration. In development and CI the messages are caught locally and never leave.
- Alerts of Spec 21 (new passkey, unknown browser) through this transport.

**Files:** `server/utils/sendMail.ts`, `server/utils/alerts.ts`, `infra/environments/mail/`, `test/server/sendMail.test.ts`

## Acceptance criteria
- [ ] The message received at Gmail and iCloud shows SPF, DKIM and DMARC as passed, and “Reply” opens the contact address of `contact.yaml`.
- [ ] A line break in a header, two addresses in one field or an invalid address are refused.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/248-mail-transport` to `dev`, titled in Conventional Commits and ending with `(#248)`.
