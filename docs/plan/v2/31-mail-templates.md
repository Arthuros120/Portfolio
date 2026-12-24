---
title: "The four e-mail templates"
id: V2-31
issue: 249
labels: [phase-5, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-03]
branch: feat/249-mail-templates
---

# The four e-mail templates

**Goal.** E-mails that look like the site and hold in every mail application.

**Specs:** 12, 22. **Depends on:** V2-02 Compare each screen with its board in CI, V2-03 Draw the screens the mockup does not show yet.
**Boards:** `MailPremierContact`, `MailRelance`, `MailMerci`, `MailTexte`, `MailSombre`, `MailAnglais`, `MailMobile`, `MailCandidature`.

## Scope
- `nuxt-email-renderer`; `renderMail(template, data): Promise<{ subject, preheader, html, text }>`.
- The footer is chosen by `footerFor(kind, contract)`: signature and legal notice for an offer; source and objection for a spontaneous application; status and SIRET as well for a freelance mission.
- Band exported from the mockup in `public/mail/`, 30 KB at most.
- **Outlook test before the templates are final.** If classic Outlook breaks them, the work moves to MJML, as decided (decision 74).

**Files:** `server/emails/`, `shared/admin/mails.ts`, `public/mail/`, `i18n/locales/mail.fr.json`, `i18n/locales/mail.en.json`, `test/server/mails.test.ts`

## Acceptance criteria
- [ ] The eight boards pass the gate.
- [ ] CI: each template in both languages, 100 KB at most, no script, images with `alt` and sizes, right footer, text version not empty.
- [ ] Screenshots of Gmail, Apple Mail, Outlook classic, new and web, in light and dark, images blocked, in the pull request. Who takes those of Outlook for Windows is settled with Arthur at the start.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/249-mail-templates` to `dev`, titled in Conventional Commits and ending with `(#249)`.
