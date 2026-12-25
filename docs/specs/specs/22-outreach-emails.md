# Spec 22 — Outreach e-mails: contacts, templates, sending

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-21).** Written from his message of 2026-12-21: “je veux que tu fasses les mails de démarchage, avec un joli HTML et un framework de mailing front, en tout cas avec un benchmark”, managed from the private area “avec une db de manière efficace et rapide”. On 2026-12-22 he asked to see the V2 as a tool to apply (“Vois vraiment la partie deux comme un outils de gestions pour postuler”, decision 79): the e-mails now belong to an application (Spec 28), which changed the sections “Templates”, “Law” and “Managing it, fast” that day; the mail boards of the mockup still show the first footer. Items marked **Recommendation (V2)** are this spec’s own choices. Visual reference: mockup V2, pages “V2 : e-mails” and “V2 : espace privé”.

## Final need
From the private area (Spec 21), Arthur writes to the people of his applications (Spec 28: recruiters, managers, companies he approaches) an e-mail that looks like his site, sent after he read it, to apply, to follow up or to thank. Each e-mail belongs to one application, and the area shows at a glance which application waits for a follow-up.

## Principles
- **He reads every mail before it leaves (Must).** Nothing is sent automatically, a follow-up is proposed and never sent on its own, and a mail goes to one person at a time.
- **Few mails, well aimed.** This is one-to-one writing, not a campaign tool: 20 mails a day at most (**Recommendation (V2)**), enforced by the server.
- **Privacy as on the site:** no tracking pixel, no tracked link, no personal identifier in a link. Whether someone answered is a status Arthur sets himself.
- Never invent facts: the facts of a mail come from the content files (Spec 14); the free paragraphs are typed by Arthur.

## Templates (Must)
Four templates, each in French and English, chosen by the contact’s language. The composer proposes the one that fits the application (Spec 28): `application` or `first-contact` by its kind before it is sent, `follow-up` after, `thank-you` after an interview.

| Id | When | Content |
|---|---|---|
| `application` | Answer to a published offer (application of kind `offer`; added on 2026-12-22) | Greeting, the job and the reference of the offer in the subject and the first line, the text of the cover letter of the application as its body (decided by Arthur on 2026-12-22: “Texte dans l’e-mail, CV joint”; “Reprendre le texte de la lettre” copies its paragraphs, which he can still edit; with no letter he types two or three paragraphs), the “En bref” block, which he can switch off when the letter already says it, the CV attached, signature |
| `first-contact` | First mail of a spontaneous application: no offer, he approaches the person | Greeting, two or three paragraphs by Arthur, the “En bref” block, one button to the site, the CV link, signature |
| `follow-up` | Seven days or more after a mail left unanswered; **two follow-ups at most**, then the area proposes to close the application as “sans réponse” (Spec 28) | A short reminder, the same button, signature |
| `thank-you` | After a call or an interview | Thanks, what was agreed (typed), the CV in both formats (Spec 23), signature |

- **“En bref” block:** three facts read from the content files (current role and employer from `path.yaml`, his studies, the main stack from `skills.yaml`); the studies line names a degree only when its step is marked `awarded: true` (Spec 23; Arthur, 2026-12-24). The composer shows which file each comes from; a fact that is still a placeholder blocks the send (the guard of Spec 14).
- **Free paragraphs are plain text** (line breaks kept, links typed as addresses): no HTML and no Markdown from the form, so nothing typed or pasted can inject markup.
- **Footer (Must, see “Law”), by the kind of the application, computed by the server and never chosen in the form:** an answer to an offer ends with his signature and a link to the legal notice; a spontaneous application adds why the person receives it (the source of the address, from the contact sheet) and a link to object; an application for a `freelance` mission adds his status and SIRET from `legal.yaml`, since he then writes as a business.
- **CV attached (Must for `application`, possible on the others):** one of the eight files of Spec 23, chosen in the composer by its variant (style and length; the language follows the mail). Arthur, 2026-12-22: “Le cv peut être l’un des modèle”, read as any of the four variants (site or ATS style, one page or full), picked for each application; the one-page site style is proposed first (**Recommendation (V2)**). The file is read by the server from the files of the running release: an id from a fixed list, never a path or a file from the form. 300 KB at most (the bound of Spec 23), outside the 100 KB of the HTML. The mail keeps the link to the CV too, and the sheet of the application records which file left. The CV is the only attachment: the site attaches no cover letter (his choice of 2026-12-22, Spec 28).
- **Board `MailCandidature` (2026-12-25, README decision 101, validated by Arthur the same day):** the first line is a short reference line (the job and the reference of the offer) above the paragraphs of the letter; one sentence says that the CV is attached, and the link to the CV stays; the board shows “En bref” switched off, the letter saying the same; the three footers are drawn under the mail.
- **The text of a letter in a mail follows the rules of its export (Spec 26):** the copy is refused while a field of the letter is in square brackets, or while a draft by the language model is not marked as re-read.
- **As built (issue 249):** one component, `server/emails/OutreachMessage.vue`, lays out the four templates, which differ only by what `server/utils/mailDocument.ts` makes them say; the text version comes from the same object. The words that Arthur does not type are in `i18n/locales/mail.fr.json` and `mail.en.json`, read by the server alone. While the site offers no CV (`content/cv.yaml`, `offered: false`), the mails show no link to one. Issue 249’s own choices, to confirm with Arthur: the tools of “En bref” are TypeScript, Nuxt, Vue.js, PostgreSQL and Docker, those of the mockup; a source that starts with “sur”, “dans”, “via”… completes “J’ai trouvé votre adresse …”, any other wording follows a colon.
- Subject of 60 characters at most, a preview line (preheader) of 90 at most, both editable.

## Look (Must)
The mail is recognisably the site: the sea band with the sailing boat at the top, titles in the title typeface, the sky blue of the links, the accent yellow on the one button, pill shapes, a deep-blue footer.
- One column, 600 px wide at most, fluid under it; readable at 320 px.
- Layout in tables with `role="presentation"`, styles inline, no JavaScript, no form, no video, no background image.
- Text is text: 16 px for the message and 14 px at least for the footer, contrast of 4.5:1 at least, `lang` set, links that say where they go, a button 44 px high at least.
- **Typefaces:** Chewy for the title where the mail app loads web fonts (Apple Mail), else a rounded system fallback; the text in the system stack, as on the site.
- **Images:** the band is one PNG at twice its size (the scene’s drawing, exported from the mockup), served by the site under `/mail/`, with `width`, `height` and an empty `alt` (decoration). 30 KB at most for all the images of a mail. With images blocked the mail keeps all its meaning. A phone gets a narrower band and the night its own drawings, where the app reads `<picture>`; elsewhere the day image shows. `scripts/mail-images.mjs` draws them all from the boards. The files keep their names for ever, since the mails already sent point to them.
- **Dark mode:** `color-scheme: light dark` and a `prefers-color-scheme` block give the night palette of the site where the app supports it; elsewhere the light version must survive an automatic inversion (no text baked in an image, no transparent logo on a forced background).
- HTML of 100 KB at most (Gmail cuts a message at 102 KB).
- A **text version** always travels with the HTML (`multipart/alternative`), written to be read as is.

## Framework (benchmark of 2026-12-21)
Versions and dates read on the npm registry that day. Stack fit counts most: the site is Vue and Nuxt, and the doctrine says “don’t reinvent the wheel” and “no new dependency of significant weight”.

| | Written in | Renders in Nitro on request | Mail-app safety | Latest release | Fit |
|---|---|---|---|---|---|
| **nuxt-email-renderer** 4.2.2 | Vue components (`EHtml`, `EContainer`, `EButton`…) | Yes (`renderEmailComponent`), HTML and text | Good: table components; Outlook to test | 2026-12-19 | Nuxt module, i18n through `@nuxtjs/i18n` (already used), preview in Nuxt DevTools |
| **MJML** 5.4.1 | Its own tags (`<mj-section>`) | Yes (`mjml2html`), or compiled at build | Best: Outlook-safe by construction | 2026-09-10 | A second template language, no Vue, variables by string replacement |
| **Maizzle** 6.4.4 | Vue files and Tailwind | Build first; rendering on request in Nitro not documented | Good, with Outlook components | 2026-12-20 | Vite plugin; heavy (46 dependencies) |
| **React Email** 6.11 | React (JSX) | Yes (`render`) | Good | 2026-12-16 | Brings React into a Vue project: no |
| **jsx-email** 3.2.1 | React (JSX) | Yes | Good | 2026-05-28 | Same objection |
| **vue-email** 0.8 / `@vue-email/components` 0.0.21 | Vue components | Yes | Good | 2024-11-01 | Not released for two years: no |
| Hand-written HTML | Tables by hand | Yes | As good as the author | n/a | No dependency, costly to keep right in six files |

**Decided by Arthur (2026-12-21, decision 74): `nuxt-email-renderer`.** Asked on a card to choose between it and MJML, he took the recommendation of this benchmark. Same language as the site (typed Vue components, the i18n module already in place), rendered by the Nitro server when Arthur previews or sends, HTML and text from one source, alive (released the week of this benchmark). **Fallback: MJML**, to take instead if the Outlook test below fails: its markup is safer in the old Outlook for Windows, at the price of a second template language.

- **Test before the templates are final (Must), which can still send the work to MJML:** the four templates (one with a CV attached) opened in Gmail (web and phone), Apple Mail (Mac and iPhone), Outlook for Windows (classic and new) and Outlook on the web, light and dark, images blocked. Screens kept with the pull request.
- **In CI (Must):** each template rendered in both languages and checked: weight, 600 px, no `<script>`, every image with `alt`, `width` and `height`, the footer lines present, the text version not empty; a snapshot catches an unwanted change.

## Sending (Must)
- **Not through Scaleway Transactional Email.** Decision 38 planned it for the mails of Lot 2, but its rules exclude this use: “You cannot use Transactional Email to send marketing emails” (Scaleway FAQ, read 2026-12-21). Most sending services say the same of unsolicited mail.
- **Decided by Arthur (2026-12-21, decision 66): a mailbox of his own on the domain, over SMTP, and the answers reach his contact address.** `From` is the address of that mailbox, `bonjour@arthurhamelin.fr` (his choice of 2026-12-21, decision 73: an address at the root of the domain, sent by a separate OVHcloud mailbox and received by iCloud, section “Mailbox provider”), read from the configuration and never typed in the code; `Reply-To` is his public contact address, the one of `contact.yaml`, read from the content and never typed in the code (“il faut qu’il me réponde sur” that address). The mail is really his; the site keeps what was sent (table `mails`), and whether a copy lands in the “Sent” folder of the mailbox over SMTP is checked at the test send. Library: `nodemailer`, behind one small server function so the transport can change.
- **One inbox to read (Must):** what still arrives at the address of the domain (bounces, automatic answers that ignore `Reply-To`, someone who types the address) reaches his iCloud inbox with no forwarding: iCloud+ receives the mail of the domain, and the same address exists there (decision 73).
- A `Reply-To` on another domain than `From` is allowed; the mail-app test list checks that the mail still lands in the inbox and that “Reply” opens the contact address.
- **Consequences for `infra/`:** the domain itself receives its mail at iCloud+ (`infra/modules/mailbox`, issue 171) and those records do not change. The sending mailbox adds, at the root of the domain (decision 73): the verification `CNAME` of OVHcloud, OVHcloud in the SPF record beside iCloud, and its two DKIM `CNAME`; the `MX` do not change. DMARC stays `none` until a test send shows SPF and DKIM aligned, then `quarantine`. Transactional Email stays off, or moves to a subdomain of its own for the alerts of Spec 21: its module writes its own SPF, DMARC and a “blackhole” `MX` at the root of the domain, which cannot live beside those of the mailbox.
- The server refuses a send when: the contact objected or its address is in `suppressions`; the address is not a single valid address; a header would hold a line break; the daily cap is reached; a placeholder remains in the mail; the sign-in is not fresh (Spec 21); the contact is not a person of the application the mail belongs to (Spec 28). Each refusal has its own sentence, shown above the send buttons while the mail stays a draft (board `AdminErreur`, 2026-12-25).
- From the security pass of 2026-12-21 (Spec 21, “Security review with Fable”): the send endpoint takes the id of a stored contact, never an address, and “Envoyer un test” goes to one address fixed in the configuration, his own; the text he types is escaped, the form accepts no HTML; the daily cap is counted in the same transaction as the send, so two sends at once cannot pass it; an image has the same address for every reader, with no identifier of the person in it; the SMTP connection checks the certificate of the server.
- Headers: `From` the mailbox of the domain, `Reply-To` his contact address, `List-Unsubscribe` (the objection link and a `mailto:`) with `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058) on the mails that carry the objection link; an answer to an offer has neither (section “Law”).
- What was sent is stored as sent (table `mails`), so the contact sheet shows the real history. A failed send keeps its error and can be retried by hand.
- Bounces come back to the address, so to his iCloud inbox: he closes the application or changes its contact. No inbox reading by the site.

## Mailbox provider (benchmark of 2026-12-21)
Arthur asked for it (“ta pas fait de benchmark pour la solution d’envoie d’email”). Prices and rules read on the providers’ pages that day; the scores are the pack’s judgment from those pages. Each criterion is scored 0 to 2 and multiplied by its weight, for a total out of 20.

| | Price per month | Rules of the service ×2 | If blocked ×1 | One inbox ×2 | Cost ×2 | Send by the server ×1 | Deliverability ×1 | Europe ×1 | Total |
|---|---|---|---|---|---|---|---|---|---|
| **OVHcloud Zimbra Starter** | 0,36 € incl. VAT | 1 | 2 | 1 | 2 | 2 | 2 | 2 | **16** |
| **iCloud+ Custom Email Domain** | 0,99 € incl. VAT, nothing more for an iCloud+ subscriber | 1 | 0 | 2 | 2 | 1 | 2 | 0 | **13** |
| Infomaniak Service Mail | CHF 2.29 excl. VAT | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 12 |
| Proton Mail Plus | €3.99 to €4.99 | 1 | 2 | 1 | 0 | 2 | 1 | 2 | 11 |

What scores 2: the rules accept a hand-written prospecting mail at low volume; a block stops the sending mailbox and nothing else of his; answers, bounces and sent mails end up in his iCloud inbox; less than 2 € a month; SMTP with credentials and limits far above 20 mails a day; SPF, DKIM and DMARC aligned on the domain; company and servers in Europe.

- **Sending services are out:** their rules refuse prospecting without prior consent, even written by hand. Scaleway Transactional Email (above); Resend: “You are prohibited from sending unsolicited messages of any kind, including cold outreach”; Mailjet and Brevo ask for consent.
- **OVHcloud Zimbra Starter:** 15 GB, hosted in France. SMTP documented (port 465, SSL/TLS, the full address as the identifier; server `ssl0.ovh.net`, as his console gives it on 2026-12-21 for IMAP, POP and SMTP, where the pages read named `smtp.mail.ovh.net`: the host is a setting, never typed in the code), DKIM automatic, a filter forwards what arrives to his contact address. OVHcloud writes that its mailboxes “ne sont pas conçues pour l'envoi de courriers transactionnels ou massifs” and blocks an address whose content or frequency looks suspicious, with no published figure; unblocking goes through a support ticket. Its guide (updated 2026-12-11, read 2026-12-21) accepts a domain name “that is not managed by your OVHcloud account”, checked by a `CNAME` record the console gives, and then asks for two DKIM `CNAME` records. It does not say whether a subdomain can be the e-mail domain: **to confirm in the console before paying** (adding a domain to an organisation costs nothing).
- **iCloud+ Custom Email Domain:** the only one where everything lands in the inbox he already reads. Limits of 1,000 messages and 1,000 recipients a day. SMTP: `smtp.mail.me.com`, port 587, STARTTLS, the iCloud Mail address as user name, an app-specific password. Three points lower its score:
  - No Apple page describes a send made by a server under the address of the domain. User reports say the sign-in fails with the address of the domain as user name and works with the `icloud.com` one; nothing confirms that `From` may then be the address of the domain. **One test send (Must, if chosen), before any code.**
  - The iCloud terms (section V.B) forbid “unsolicited or unauthorized email” and access “through any automated means, like scripts”. A few mails a day, written and reviewed by hand, stay a grey area.
  - A block would hit his Apple account: his iCloud inbox, so the very address the answers go to, and everything attached to the account. Apple is a United States company.
- **Infomaniak Service Mail:** 200 mails per 24 hours, data in Switzerland, forwarding possible. Its rules on prospecting and its SMTP page were not read.
- **Proton Mail Plus:** SMTP by token for the addresses of a custom domain, data in Switzerland. The most expensive; its rules and its forwarding were not read.
- No mailbox scores 2 on the rules: Apple forbids unsolicited mail in general terms, OVHcloud aims at mass mail, and the terms of the other two were not read.

**Decided by Arthur (2026-12-21, decision 71): a separate mailbox at OVHcloud.** He had announced iCloud+ (“Je vais faire ça”) before this benchmark; asked on a card once it was shown to him (“iCloud+ ou une boîte à part ?”), he chose “Boîte à part chez OVHcloud”. A block would stop the sender only, and the contact address keeps receiving the answers. iCloud+, which he set up the same evening, stays the mailbox of the domain itself: it does not send for the site, so its test send is no longer needed.

- **State on 2026-12-21, 22:41:** he is setting up iCloud+ Custom Email Domain on the domain. Apple asks for five records: a verification `TXT`, SPF (`v=spf1 include:icloud.com ~all`), two `MX` (`mx01.mail.icloud.com.` and `mx02.mail.icloud.com.`, priority 10) and a DKIM `CNAME` (`sig1._domainkey`); the list has no DMARC record, to add. The DNS records are handled with the hosting work: `infra/modules/mailbox` and `infra/environments/mail` (issue 171) write the five records and a DMARC record at `p=none`, applied by hand.
- **Where the OVHcloud mailbox lives: decided by Arthur (2026-12-21, decision 73), at the root of the domain.** The domain receives its mail at iCloud, and a domain has one set of `MX` and one SPF record; asked on a card with three ways (“racine du domaine ou sous-domaine ?”), he chose “À la racine, reçue par iCloud”:
  - **At the root of the domain, sent by OVHcloud and received by iCloud (his choice).** The address is `bonjour@arthurhamelin.fr`, the one of the mockup (“Oui parfait”, the same evening, to that proposal), and it also exists at iCloud, so answers and bounces reach his inbox with no forwarding. The domain is added at OVHcloud as an external domain, which its guide describes; OVHcloud joins the SPF record of the domain beside iCloud, its two DKIM `CNAME` are added, the `MX` do not change. At 23:35 that evening his OVHcloud console showed the verification `CNAME` of the domain, to create within 7 days: the external domain is accepted at entry. At 23:44 the record was online and the console saw it, but its verification still failed (“Object is in undesired status”, an error OVHcloud documents nowhere); its guide for the same record on its other e-mail offers says the check is automatic and can take up to 24 hours. OVHcloud does not describe sending while another service receives the mail of the domain: **one test send (Must), before any code.**
  - **Not chosen, on a subdomain** (for example `mail.` before the domain), with its own `MX`, SPF and DKIM, nothing changing at the root. No proof that OVHcloud accepts it: its guide, its FAQ (updated 2026-11-26) and its product page say nothing, and users of its forum answer that it hosts no mailbox on a subdomain (2021 to 2024, about MX Plan).
  - **Not chosen, OVHcloud alone at the root**, the way its guide describes: the `MX` go to OVHcloud, the domain leaves iCloud, and a filter forwards everything to his contact address.
- **Cost:** nothing while the Zimbra Starter account offered with the domain lasts (next point), and nothing to order meanwhile; otherwise a Zimbra Starter account, 0,30 € excl. VAT per month (0,36 € incl. VAT), whose billing period, commitment and cancellation are not stated on the pages read.
- **The account offered with the domain (2026-12-21):** at 23:16 his OVHcloud console listed a free Zimbra Starter account, not configured, linked to the domain, which he bought there. At 23:24 he no longer found it among his e-mail products; at 23:41 the Zimbra page showed it again (Starter, 0 of 1 configured, next due date 14 December 2027), and it is on this service that he added the domain. It may not last: the guide says it “stays free at each renewal, as long as your domain name remains with OVHcloud”, and that when the domain is transferred to another registrar it “is cancelled immediately” if no address was created, and otherwise “becomes paid, at the price of the Zimbra Starter offer”; the domain is transferred to Scaleway (decision 38). So the account may be cancelled or become paid (0,36 € incl. VAT per month): to watch. It is the same offer as the paid one (15 GB; IMAP, POP and SMTP), and no sending limit is printed for either.

- Whatever the provider: the SMTP credentials are a secret of the container (Spec 19, never in the repository), and the `MX`, SPF and DKIM records it gives are written in `infra/`, beside those of the domain’s mailbox (`infra/environments/mail`).

## Law (Must)
Read on cnil.fr on 2026-12-21 (“La prospection commerciale par courrier électronique”):
- Writing to a **professional** needs no prior consent when the subject relates to the person’s profession; the person must be **informed** and able to **object simply and free of charge**.
- Each message must show who sends it and give a simple way to refuse further messages.
- Generic addresses of a company (`contact@…`) are outside these rules, the others are personal data.

So, in the product:
- Only professional addresses, only for a subject tied to the person’s job (a role, a mission). The contact form says so.
- **The source of each address is mandatory** in the contact sheet (where Arthur found it) and is printed in the footer of the first mail of a spontaneous application: this is also the information the GDPR asks for when data does not come from the person (article 14).
- **Objection page:** the link of the footer opens a public page of the site, `/opposition/<token>` (French and English, `noindex`, rendered on request). The page asks to confirm with a button: a `GET` never changes anything, because mail scanners open links. The confirmation deletes the contact and its mails and keeps only a salted hash of the address (Spec 21). The token is random (128 bits or more), stored hashed, and says nothing about the person. The page answers the same for an unknown token, and is rate limited.
  - **As built (#251):** the token is not drawn at random but computed, HMAC-SHA-256 of the contact’s id with `NUXT_SUPPRESSION_KEY` (256 bits): only its hash is stored, and every e-mail to a person must still carry the same working link. The page is a plain form that works without a script, and leads to `/opposition/done`, which holds no token. The one-click `POST` of a mail application (RFC 8058) goes to the same address and gets a plain 200. Any other body is refused. The deletion and the hash are one transaction; the audit log says that somebody objected, never who. The page exists only while the private area is open. **To know:** once a contact is deleted, by Arthur or by the end of the retention, the old link leads to nobody: it answers the same, but the address is not on the list. When Arthur corrects the address of a contact, an objection covers the new one, not the old one.
- The legal notice describes the processing: purpose, legal basis (legitimate interest), data, retention, rights, how to object (Spec 17).
- This is the only form of the public site: `form-action 'self'` on that page only (Spec 19).

**An application is not always prospecting (added on 2026-12-22; this spec’s reading, to confirm, and not legal advice).** The CNIL defines commercial prospecting as “l’envoi de messages destinés à promouvoir, directement ou indirectement, des produits, des services ou l’image d’une entreprise” and adds that the qualification depends “avant tout de son objectif” (<https://www.cnil.fr/fr/communication-electronique-quelles-regles>, read 2026-12-22). That page says nothing of job applications. So the footer follows the kind of the application (Spec 28):
- **Answer to a published offer:** the company asked for applications, and the mail promotes no product or service of a business. A plain signature and the link to the legal notice, which says what he keeps and how to have it deleted; no objection link, no `List-Unsubscribe`, no SIRET. The person keeps every right: “Supprimer” on the contact sheet does it.
- **Spontaneous application:** nobody asked, and the address does not come from the person. The information of article 14 of the GDPR and the right to object apply whatever the name of the message: the source of the address and the objection link stay.
- **Offer of a freelance mission:** he promotes his services as a business, which is prospecting in the CNIL’s sense: the full footer written on 2026-12-21, with his status and SIRET.
- The review before sending, the daily cap and the two follow-ups at most hold for the three.

## Managing it, fast (Must)
- **Dashboard and applications:** Spec 28. The dashboard lists the applications to follow up and the answers to handle; the mails left today under the cap stay on it.
- **Contacts:** a table filtered by the status of the person’s latest application and searched by name or company; quick add in one line (name, address, company, source). A contact has no status of its own since 2026-12-22 (Spec 28). Built with #241: in the order of the names, twenty at a time; the filters are those of the statuses somebody has; the status shown is in the address of the screen, the words searched are not. An address already in the book is refused, whatever its case, and one of the suppression list too, with a sentence that does not say why.
- **Contact sheet:** the person, the source, the notes, the applications the person belongs to, the history of mails as sent and of the cover letters (Spec 26). “Modifier” changes the person and the source of the address; the notes save themselves; the day of the automatic deletion stands under the history.
- **Composer:** opened from an application, which gives the contact, the template and the CV to attach; template and language on the left with the fields, the real rendering on the right (computer, phone, dark, text); “Envoyer un test” sends it to his own address; “Envoyer” asks once to confirm, with the recipient written in full. On a phone (board `AdminMailMobile`, 2026-12-25): one column, the fields, then the rendering opened on “Téléphone”, then the checks and the send buttons, so that he reads before he sends.
- Keyboard first (Should): `C` new application, `N` new contact, `/` search, `E` write from the open application or contact; every action also reachable with the mouse and announced to screen readers (Spec 13).
- Works on a phone: the table becomes a list, the composer stacks the preview under the form.

## Data expected
- Tables `contacts`, `mails`, `suppressions` (Spec 21); each mail refers to its application (Spec 28) and keeps the variant of the CV attached.
- Templates as components in `server/emails/` (**Recommendation (V2)**), their texts in the i18n files.
- Band and signature images exported from the mockup in `public/mail/`.

## Open questions (ask Arthur)
- Who the mails are for first: answered on 2026-12-22 (decision 79), his applications. Open since then: the footer by kind of application (section “Law”). Decided the same day: the text of the cover letter travels in the e-mail of the application, the CV attached (Spec 28).
- The daily cap (20) and the follow-up rhythm (7 days, two follow-ups).

## Acceptance criteria
- A mail cannot leave without a confirmation by Arthur, nor to a person who objected, nor beyond the daily cap (tests on the server function).
- Every mail carries `Reply-To` set to the contact address of `contact.yaml` (test on the headers); the send confirmation shows both addresses.
- Each template passes the CI checks in both languages and the mail-app test list above.
- A mail cannot be created without an application, and its footer follows the kind of that application (tests on the rendered mail: neither objection link nor SIRET on an answer to an offer, the objection link on a spontaneous application, both on a freelance one).
- The CV attached is one of the eight files of the release, chosen by its id (test: a path in the request is refused).
- The objection link works without signing in, in two steps, and the person is never written to again.
- No request to a third party when a mail is opened, except the images served by the site.
- axe finds nothing on the screens; everything works with the keyboard and at 320 px.

## Dependencies
Specs 11, 12, 13, 14, 17, 19, 21, 23, 26, 28.
