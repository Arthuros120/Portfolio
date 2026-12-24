# AGENTS.md — Instructions for whoever works on this portfolio

This file is for the next contributor, human or AI agent (`CLAUDE.md` is a symbolic link to it). Read it fully before doing anything.

## Context
- Personal portfolio of **Arthur Hamelin**, full-stack developer. Owner and sole decision-maker: Arthur.
- This folder holds the **specification pack**, not the code. It describes the final need; you choose how to slice the work.
- Talk to Arthur in **French**. Specs and code are in **English**.

## Read order
1. `README.md` (French notice, decision list, open topics)
2. `GLOBAL.md` (vision, doctrine, stack, content policy)
3. `specs/01` → `specs/30`, in order

## Workflow
1. **Mockup before code.** The pack first goes to Claude Design for a mockup. Do not start implementing UI before Arthur has validated the mockup. The mockup is the visual reference; the specs are the behavioural reference.
2. **Small, reviewable increments** (one feature or spec per branch/PR), each meeting the definition of done (Spec 18).
3. **Never publish** the container image or deploy without Arthur’s explicit request (Spec 15).

## Doctrine (non-negotiable)
- **Performance is a hard requirement.** Budgets in Spec 18 are acceptance criteria, enforced by Lighthouse CI.
- **GreenIT:** fewer bytes, requests, and JavaScript. Static first.
- **Simple code, and documented.** If a component needs a comment to explain its cleverness, simplify it; then still give every function its JSDoc, real-word names and comments that say why (code standards, Spec 18).
- **Don’t reinvent the wheel.** Platform features → Nuxt / Nuxt UI → official modules → small maintained library → custom code (with a written reason).
- **Accessibility from day one**, including the accessibility panel (Spec 13).
- **Privacy by design:** no third-party embeds, no consent-requiring cookies, Umami Cloud (Hobby) only (Spec 17).

## Content rules
- Never invent facts: projects, dates, employers, metrics, quotes, contacts.
- Use `[PLACEHOLDER]` / `[TO PROVIDE]` for missing content; the production guard (Spec 14) blocks them from shipping. Never weaken or bypass that guard to make a release pass.
- MonOrga (Enedis) is restricted public content: no internal screenshots or confidential details.
- Never commit secrets. The public contact e-mail (2026-12-16) and the phone number of the legal notice (2026-12-17) are the ones Arthur chose to publish; like the legal address they live in the content files only, and the phone number is shown nowhere but the legal notice.

## Open topics: do not decide alone
| Topic | Status | Spec |
|---|---|---|
| Boat scene | Nothing left open since 2026-12-14: Arthur validated the last decisions (rendering on a single 2D canvas, moored state, narrow screens, big wave, graduate cap). Implement Spec 04 as written; follow its **Recommendation** items unless he says otherwise. | 03, 04 |
| Site mockup v10 | Awaiting Arthur’s review (2026-12-17). The pack was aligned on the mockup v10 the same evening (README decision 29): where a spec and the mockup differ, ask him; the choices he has not confirmed are listed in the README, open topics. The v10 redraws the five interest illustrations as one simple object each, drawn like the scene’s sailing boat (Spec 08: Arthur asked for “a simple illustration, little information”; the objects are **Recommendation (mockup v10)**). The v9 removes the grain (Spec 12: rejected by Arthur), the boat and the hover overlap of the step cards, which get a band of sea and their summary (Spec 04), turns the modals into solid paper with the same band (Spec 02), tries ink stamps for the interests (Spec 08) and drops the shadow under the recommendations (Spec 20); **Recommendation (mockup v9)**. The v8 adds drawn textures (Spec 12), tightens the contact (Spec 09), redraws the five interest illustrations (Spec 08), lays the tools out in columns with eight test tools (Spec 07) and gives the step cards a clear hover and a wave line (Spec 04); all marked **Recommendation (mockup v8)**. The v7 docks the section wave line under the header, its boat following the scroll (Spec 12, **Recommendation (mockup v7)** for the details), and redraws the storm of the 500 page (Spec 15). The v6 redraws the error illustrations and the legal page, gathers every illustration on one design-system board, and proposes text typefaces (**Recommendation (mockup v6)**: Figtree; his pick). He prefers the style of the mockup v3; the style of the mockup v4 is dropped. Items marked **Recommendation (mockup v3)**, **(mockup v4)** or **(mockup v5)** are the mockups’ own choices: follow them unless he says otherwise. The title typeface is his pick (he likes Chewy). | 01, 02, 03, 04, 07, 08, 09, 12, 15, 17, 20 |
| Legal notice: “EI” mention, phone number in the structured data | To confirm with Arthur before launch (the number itself is settled: legal notice only). | 06, 17 |
| V2: private area as his tool to apply, outreach e-mails, generated CVs, cover letters, brand kit, link previews, loading skeletons, boat scrollbar | **Validated by Arthur on 2026-12-24 with the development plan `docs/plan/PLAN-V2.md` (README decisions 66, 69 to 74, 78 to 80, 82, 90 to 92 and 95).** His open calls below stay his: the plan gives the default and the last moment for each. On 2026-12-24 he asked for exact colours and for the character at a buoy to hold the flag pole, then to sit astride the buoy and wave, then to have its legs around the mast instead of a long arm: the mockup has a colour reference board and the new drawing (Specs 12, 04 and 20; the site still draws the character standing); the site’s `sky` scale is pinned to the hex values of the mockup (Spec 12, “Colour reference”: retained from his rule of 2026-12-18, built with issue 205 and confirmed by him the same day). The same day: **no document of the V2 gives the engineering degree as obtained** until he confirms it (Spec 23). Specs 21 to 29 are written and the mockup V2 exists (Spec 27, the brand kit, has no board of its own on it: its files show on `AdminRessources`); they are built from that plan, one issue at a time. Decided on 2026-12-21: the outreach e-mails leave from a separate OVHcloud mailbox, `bonjour@` the domain, an address at the root where iCloud+ keeps receiving, and the answers reach his contact address (Scaleway Transactional Email excludes prospecting); the e-mails are written with `nuxt-email-renderer`, MJML being the fallback if the Outlook test fails (Spec 22); the boat scrollbar comes on top of the browser’s scrollbar, which stays (Spec 25); the authentication system is written end to end and a security review with Fable gates every pull request of Lot 2 and the switch-on of the area (Spec 21). His calls, not yours: the section marks of the boat scrollbar (Spec 25), the database kept asleep or awake, the CV headline and spoken languages, which parts of the landing page load late, the skeleton of the scene (the wave crests built in V1 or the still scene of the mockup V2). The cover letters, asked on 2026-12-22, are Spec 26: he chose the same day the first draft by a language model, re-read by him before any export; his calls there: the provider and the budget of that draft, how the PDF is made (the browser’s print view is the spec’s recommendation), a postal address or a phone number typed into a letter. The brand kit, asked in the same message, is Spec 27, with its own open questions. The same day he asked to see the V2 as a tool to apply: Spec 28 makes the application the central object (the contact, the e-mail, the letter and the CV sent hang on it) with small changes to Specs 21, 22, 23 and 26; he chose the same day that an application sent by e-mail carries the text of its letter as the body, the CV attached, so the site makes no PDF of a letter; his calls there: the reading of “la partie deux”, the six statuses, the lighter footer of an e-mail that answers an offer. He also asked for a sentence on paradigms near the skills of the CVs (Spec 23, “Skills note”): its wording is his to validate. Link previews and the rules for titles and meta descriptions, asked the same day, are Spec 29: a shared link to a project shows that project, the addresses of Spec 02 do not change, the private area shows nothing; his calls there: an image per project or not, the CV files in search engines or not; how the preview of a deep link is served is to be confirmed by a spike. AI-written drafts of the outreach e-mails are not specified. On 2026-12-24, after that validation, he asked for a resources section in the private area (“toutes les ressources”): Spec 30 and the board `AdminRessources` (README decision 97) **await his review**; his call there: what “all the resources” covers (the spec reads it as the brand kit, the business cards, the CVs and the illustrations of the site, not the cover letters). Items marked **Recommendation (V2)** are the specs’ own choices: follow them unless he says otherwise. | 02, 12, 15, 16, 17, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30 |
| Recommendations in a public repository | **TO DEFINE**: how a withdrawn recommendation leaves the repository history. | 20 |

## When to ask Arthur
- Ask for: form/design blockers, open topics above, conflicts between mockup and specs, any budget that cannot be met, any new dependency of significant weight.
- Don’t ask for: routine missing content (use placeholders), implementation details covered by the doctrine.

## Before saying “done”
- `lint`, `typecheck`, placeholder guard, production build, Playwright smoke suite, and Lighthouse budgets pass.
- Checked in fr/en, light/dark, keyboard only, reduced motion, 320 px width.
- Code standards of Spec 18 met (names, JSDoc, why-comments, file length, complexity, no hard-coded colour, i18n texts); PR title in Conventional Commits.
- Lot 2: the security review of Spec 21 (“Security review with Fable”) has run on what you changed, and no critical or high finding is open.
- If you changed a behaviour described here, update the relevant spec in the same change, and record the decision in `README.md`.
