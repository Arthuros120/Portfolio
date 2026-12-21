# Spec 17 — Legal notice, privacy & analytics (Umami)

## Final need
The site is legally compliant for a French professional publisher, respects visitors’ privacy by design, and gives Arthur simple audience statistics without any consent banner.

## Legal notice (Must)
Because Arthur offers services as a micro-entrepreneur, the site is treated as a **professional** site under French law (LCEN, art. 6-III): a legal notice is mandatory.
- Dedicated lightweight page per locale (accepted exception to the modal rule, as it must be directly linkable), e.g. `/mentions-legales` and `/en/legal-notice`, linked from the footer, `noindex`.
- Content (all from YAML, `[TO PROVIDE]` until filled, blocked in production by Spec 14):
  - Publisher: full name, status (**micro-entrepreneur**, confirmed by Arthur on 2026-12-16), **SIRET** (given by Arthur on 2026-12-16: a content value, not repeated in this pack), contact e-mail (his usual address, Spec 09), **phone number** (Arthur, 2026-12-17: he gave the number to show; a content value, `legal.publisher.phone`, not repeated in this pack)
  - Postal address: **required for a professional publisher**. Decided by Arthur (2026-12-10): it is provided as the `legal.publisher.address` content value (YAML), shown in the legal notice and, since 2026-12-14 (Arthur), also in the structured data of Spec 06; nowhere else on the visible site and not in the CV. It is not repeated in this spec pack.
  - Publication director (Arthur)
  - Host: **Scaleway SAS** (chosen by Arthur on 2026-12-19, decision 38); its address goes in the content, copied from Scaleway's own legal notice; that notice gives no phone, so the page says “Aucun numéro de téléphone connu” (Arthur, 2026-12-21, decision 61)
  - Intellectual property: site content and code licence. The repository **is public** (Arthur, 2026-12-16), and he asked for help with the licence. **Recommendation (mockup v3, to be confirmed by Arthur):** the code under the **MIT** licence (a `LICENSE` file in the repository); texts, photos, illustrations, the CV and the recommendation letters **all rights reserved**; third-party marks stay their owners’ and fonts keep their own licences.
  - Personal data & cookies section (below)
- **Recommendation:** have the final text checked against the official service-public.fr guidance for professional websites before launch.
- **Layout (Arthur, 2026-12-17, on the mockup v5: the legal page “shows that less effort went into that part, it is a pity”).** **Must:** the page gets the same care as the rest of the site. **Recommendation (mockup v6, to review):** a band of the scene opens the page (the boat moored at the harbour office, Spec 12); three facts come first, each true to the sections below (no tracking cookie, no form, no tracking); publisher and host stand side by side; the licence reads as one row per kind of content (code, texts and images, logos); what stays on the device and what the site counts are two short lists; a table of contents follows the reading on wide screens and becomes a row of links on small ones; the page ends with a way to write to Arthur and a link back home. Headings take the title typeface. The values (registration number, addresses, phone) still come from the content only.
- All legal values are filled at implementation (Arthur, 2026-12-16).
- **As built (#40, decision 47):** `app/pages/legal.vue` with LegalParties and LegalPrivacy; the band is PageBand with the harbour office drawing generated from the mockup; the cookie card names the real cookie, `lang`, one year; the date at the top is `legal.updated`; the host has no phone in the content and the page says that none is known (decision 61).
- **Phone number: settled (Arthur, 2026-12-17).** He gave a number to publish. He wrote only “put my number”; this pack reads it as the answer to the requirement below, so it appears **in the legal notice only**, not in the Contact section, the header, the footer or the CV. Spec 06 puts a `telephone` in the structured data “only when the profile holds a professional number”: whether this number goes there is **to confirm with him**; until then it stays out.
- **“EI” mention (Recommendation, mockup v4, to confirm):** the name is followed by “entrepreneur individuel (EI)”, as the page below asks.
- **Still to check before launch.** Read on 2026-12-16, the official page “Mentions obligatoires sur le site internet d’une entreprise” (entreprendre.service-public.gouv.fr, verified 13 October 2026) lists, for an individual business: the name followed by “entrepreneur individuel” or “EI”, the business address, an e-mail **and a phone number**, the registration number where the activity has one, the VAT number when applicable, and the host’s name, address and phone. It states a fine of up to 75 000 € for an individual business that omits them. That page opens with a notice that it is not written for micro-entrepreneurs while its table has a column for them: confirm on the micro-entrepreneur pages, or with an adviser, before launch.

## Privacy by design (Must)
- No cookie or tracker that requires consent: no third-party embeds (Spec 10), no fonts or icons from CDNs, no social widgets.
- Stored on the device, purely functional (no consent needed, so no banner): theme and accessibility settings in `localStorage`; language in the first-party cookie `lang` (`fr`/`en`, one year, `SameSite=Lax`, `Secure`; Spec 11), set only when the visitor or the detection changes the language. **Cookies section of the legal notice (Arthur, 2026-12-18):** a short table, one row per cookie (name, purpose, lifetime, kind: functional), stating that no tracking or advertising cookie is set and that refusing or deleting it only resets the language. Cookie card as in the mockup v11 (board Legal, section 4, anchor `#cookies`): name, role, lifetime (one year), consent (not asked: the CNIL exempts interface personalisation such as language), recipient (this site only). **First-visit notice (mockup v11, boards EtatCookie and MobileCookie):** bottom left (bottom of the screen on phones), blocks nothing and asks nothing: “Un seul cookie à bord”, one sentence, a “Compris” pill that hides it for good (`localStorage`, not a second cookie) and a “En savoir plus sur ce cookie” link to the cookie card (the mockup’s bare “En savoir plus” fails Lighthouse SEO, link text); drawn as a sea biscuit in the sailing boat’s colours; loaded after mount (no first-load JS). Footer: “Site statique, un seul cookie : votre langue.”
- Personal data processed: none collected by forms (there are none); `mailto` opens the visitor’s own mail client.
- The legal notice explains this in plain language, plus how to contact Arthur about personal data.
- **Authors of recommendations (Spec 20):** their name, role, quote and letter are published only with their written agreement, in the form they chose (full name, first name and initial, or role only). The legal notice states that any author can withdraw at any time by writing to the contact address, and that the entry and its letter are then removed at the next build, **within 30 days at most** (**Recommendation** for the delay).

## Analytics: Umami Cloud, Hobby plan (Must)
- **Umami Cloud** on the free **Hobby** plan, cookieless, no personal data stored, so no consent banner is required. Check the plan’s current quotas (events/month, data retention) when setting it up.
- Script loaded with `defer` / async, only in production builds, never in dev or preview; website ID from build-time config (public value, not a secret).
- **Should** respect “Do Not Track” (Umami option) for extra courtesy.
- Tracked: page views per locale; **optional** custom events kept minimal: CV download, mailto click, project modal opened, outbound social click. No event per scroll or per hover (GreenIT).
- Umami script bundled/self-hosted; data sent directly to Umami Cloud (`https://gateway.umami.is`), allowed in `connect-src` (Spec 19).
- Mentioned in the legal notice’s privacy section.
- **As built (#44, decision 51):** `nuxt-umami` (no script download: the module posts to `https://gateway.umami.is/api/send` itself), enabled only by a production build given `UMAMI_WEBSITE_ID`; `app/plugins/analytics.client.ts` sends page views and the events `cv-download`, `mail` (the contact's button), `project` (with its id) and `social`, with query parameters stripped, and nothing under Do Not Track or Global Privacy Control. `test/e2e/privacy.spec.ts` checks that a preview visit calls no other origin and leaves only the `lang` cookie.

## Acceptance criteria
- Legal notice reachable from every page’s footer in both locales; production build fails if required legal fields are placeholders.
- No cookie set besides the functional `lang` cookie (verified by Playwright: `test/e2e/footer.spec.ts`).
- Umami loads only in production and records page views; site works fully if Umami is blocked.

## Dependencies
Specs 01, 10, 11, 14, 15, 18, 20.
