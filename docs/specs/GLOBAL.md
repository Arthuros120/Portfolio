# GLOBAL — Arthur Hamelin portfolio (final need)

## Purpose
Personal portfolio for **Arthur Hamelin**, full-stack developer (backend-leaning), aimed equally at recruiters/employers and freelance clients. The site must feel sober, professional, memorable, and highly polished in **form, design, interaction, and responsive behaviour**, while staying **fast, light, and simple to maintain**. Copy and media will be filled later; the implementation must not invent real claims.

## Workflow
1. **Mockup first:** this pack is the input for a design mockup (Claude Design). Arthur validates the mockup before implementation starts.
2. **Implementation:** follow `AGENTS.md`, then this file, then `specs/` in numeric order. The validated mockup is the visual reference; this pack is the behavioural reference. If they conflict, ask Arthur.

## Product shape (non-negotiable)
- **Single landing page** with in-page **anchor sections**.
- Richer content opens in **modals / dialogs**, not in separate content pages. Accepted exceptions: the legal notice page (Spec 17) and error pages (Spec 15).
- When a modal opens, the **URL and browser history** update with **readable query parameters** (e.g. `?project=monorga&image=2`) so share / back / forward work (Spec 02). The URL hash is reserved for section anchors.
- Navigation is calm, obvious, and detail-obsessed (UX is part of the product).

## Section map (anchors)
Labels are i18n keys; French UI is primary.
1. Hero (top): **the boat scene** of the path timeline (Spec 04) with Arthur’s identity, **Contact** and **Download CV** actions (Spec 03)
2. Path / experience: the **step list**, directly under the scene (decided by Arthur, 2026-12-13; Specs 04, 06)
3. Projects
4. Skills
5. About / interests (sailing, combat sports, climbing, games, professional DJ)
6. Recommendations (short quotes and letters, also spoken at the ports of the boat scene; section hidden when the list is empty; Spec 20)
7. LinkedIn posts (static cards, three pinned and three recent; section hidden when the list is empty; Spec 10)
8. Contact, **last** (availability + mailto + CV; the boat arrives at a port; Spec 09)

**Order (Arthur, 2026-12-16):** the page ends on Contact; the posts come before it.
**Tone (Arthur, 2026-12-16):** the French copy addresses the visitor with **“vous”** everywhere, the bubbles of the boat scene included (Specs 04, 20).

Footer: social links, legal notice link, copyright.

No dedicated “freelance services” section. Instead, a clear statement of openness to **interim, freelance/prestation (micro-enterprise), fixed-term (CDD), and permanent (CDI)** contracts, visible in hero and/or contact.

## Engineering doctrine (applies to every spec)
- **Performance is a hard requirement**, not a polish pass. Budgets in Spec 18 are acceptance criteria.
- **GreenIT:** ship the least code, requests, and bytes that deliver the need. No feature is free.
- **Simple code:** readable components, no clever abstractions, no premature generalisation. A newcomer should understand a component in one read.
- **Do not reinvent the wheel:** use Nuxt UI components, official Nuxt modules, and platform features (native `<dialog>` semantics, CSS, `mailto`) before writing custom code. Add a dependency only when it removes more complexity than it brings.
- **Accessibility from day one** (Spec 13): designed in, not retrofitted.
- **Privacy by default:** no cookies requiring consent, no third-party iframes, cookieless analytics only (Spec 17). Only strictly necessary cookies: the language (Spec 11) and, in the private area, the session (Spec 21).

## Design direction
- **Premium quality bar: Apple-level design and motion.** Sober, clear, professional; nothing that looks cheap or templated.
- Light “dev” personality, carried by the `~/arthur-hamelin` wordmark (Spec 01); mockup v3 drops the other monospace accents (**Recommendation**, Spec 12). The **boat scene is the site’s flagship element and opens the page as the hero** (Specs 03, 04).
- Sea / sailing mood as a subtle theme, strongest in the path timeline, which is also the hero (Spec 04): a **minimalist, stylised** scene with graphic charm and a lively sea, where the **wind** pushes a sailboat, in the site’s palette and premium finish.
- **Must (Arthur, 2026-12-16): the maritime art direction is kept and carried through the whole page**, not only the hero: section titles, illustrations and animations recall the boat scene (Spec 12). The site must not look generic or “AI-made”.
- **Must (Arthur, 2026-12-16): every move to the Contact anchor, and every return to the scene, is animated** as a reminder of the scene (Spec 02).
- Nuxt UI primary **`sky`**, neutral **`slate`**, **pill** buttons.
- **Style (Arthur, 2026-12-17):** the style he prefers is the one of the **mockup v3**: pill buttons, one-pixel borders, system text, sky and slate, with the **Chewy** typeface for titles. The mockup v4, inspired by the Duolingo website at his request, was judged **too close to a copy** and is dropped. He keeps one idea from it: **an accent colour, carried into the boat scene** in keeping with the scene’s design; the mockup v5 makes it the colour of light (Specs 04, 12). Never a copy of another brand; the aim stays to look less “AI”.
- Theme modes: **light / dark / system (auto)**, persisted, no wrong-theme flash.
- Micro-interactions: sober **liquid glass** on the header only (modals are solid paper since the mockup v9); **no neon glow**, no heavy drop shadows, no noise or grain texture.

## Technical intent
**Stack:**
- Nuxt (Vue) + TypeScript (strict) + Nuxt UI + Tailwind CSS
- **Hybrid rendering (Arthur, 2026-12-18, README decision 32):** one Nuxt app on a Nitro server. Every public page is **prerendered at build** (`routeRules`), so SEO, performance and GreenIT are those of a static site; the server only adds what a static host cannot: the language redirect of the root (Spec 11) and, in a later lot, the **private area** (Spec 21: automatic CVs and cover letters behind a login). Nothing may move a public page off prerendering.
- Content in **YAML**, typed and validated at build; public pages need no runtime database or API
- Nuxt i18n: **fr** (default) + **en**, browser-language detection with redirect, user choice always wins (Spec 11)
- Nuxt Icon with icons **bundled** (no runtime icon CDN)
- Images optimised at build (Nuxt Image or equivalent)
- Contact: **pre-filled `mailto` only**; CV as a static PDF (Spec 16)
- Analytics: **Umami Cloud, Hobby plan**, cookieless (Spec 17)
- Public GitHub repository; no secrets in repo
- CI builds the site, runs quality gates (lint, typecheck, Playwright, Lighthouse) and publishes a versioned container image to GHCR (Nitro `node-server` output, Spec 15)
- **Hosting (Arthur, 2026-12-19, decision 38):** Scaleway in Paris, described as Terraform code in `infra/` of this repository (issue #106): Serverless Container running the GHCR image, domain and DNS at Scaleway (transferred from OVHcloud, whose zone has no ALIAS for the apex and whose external DNS hosting costs about 5 € a month), and for lot 2 a Serverless SQL Database and Transactional Email (not for the outreach e-mails: its rules exclude them, they leave from his own mailbox on the domain, decision 66). Nothing is applied without Arthur's explicit request

**Versions:** inspect the live repository and keep current compatible versions; do not copy pinned versions from documents.

## Content policy
- Placeholders `[PLACEHOLDER]` and `[TO PROVIDE]` are allowed during development and **blocked in production builds** (Spec 14).
- Do **not** invent projects, dates, employers, metrics, quotes, or private contacts.
- Example YAML in specs shows **shape only**.
- **MonOrga (Enedis):** stays in the projects grid as **restricted public** content: project-management framing, public-safe visuals only, **no internal screenshots or confidential internals**; **no employer logo, illustrations only**, detailed and clean (Arthur, 2026-12-16).
- Never publish secrets, and no phone number anywhere but the legal notice (this also applies to the public CV PDF). **Phone (Arthur, 2026-12-17):** he gave the number to show in the legal notice; it is read from the content and never written in this pack (Spec 17). **Contact e-mail (Arthur, 2026-12-16):** the public contact address is his usual address, which he chose to publish; like the other contact details it is read from the content and never written in this pack. The only postal address on the site is the one required in the legal notice (Spec 17): it appears there and in the structured data (Spec 06), nowhere else.

## Quality bars
- WCAG AA target, keyboard complete, visible focus, respectful `prefers-reduced-motion`.
- Mobile-first; comfortable touch targets; no horizontal scroll.
- Performance and GreenIT budgets met (Spec 18).
- Lint, typecheck, Playwright smoke tests, production static build, and Lighthouse assertions pass before a feature is done.

## Open topics
- **Boat scene (Spec 04):** the mechanics are defined (brainstorm with Arthur, 11 to 13 December 2026). Decided on 13 December: the name stays at the departure port once the voyage has started (Specs 03, 04), and the step list sits directly under the scene, ahead of Projects (section map above). Decided on 14 December: the scene is drawn on the prototype’s single 2D canvas, with every piece of information in HTML, and on narrow screens an island is shown at its own step only (Spec 04). Nothing is left open on the scene itself; Arthur still has to provide content (texts of the own-business step, texts of the step details).
- **Domain name:** decided on 14 December 2026: `arthurhamelin.fr`. Canonical URLs, sitemap and structured-data identifiers derive from one base URL setting (Spec 15).
- **Site mockup, version 5 (2026-12-17):** built from Arthur’s reviews of versions 3 and 4 (his eleven comments on version 3 and his messages of that day). His decisions are written in the specs with their date. What the mockups chose by themselves is marked **Recommendation (mockup v3)**, **(mockup v4)** or **(mockup v5)** and waits for his review: header entries, hero role line, licence wording (v3); wording of the catchphrases (v4); which elements take the accent colour in the scene and on the site, its default yellow, the light wash bands (v5). The title typeface is his to pick among those the mockup offers (he likes Chewy). Settled on 2026-12-17: Grok Build replaces Cursor. **Version 6 (same day)** answers his next asks: the Grok Build tile takes the Cursor logo (Spec 07); the error illustrations are redrawn with the scene’s shapes and the legal page is reworked (Specs 12, 15, 17); every illustration is on one board of the design system and exported; a board proposes text typefaces to pair with Chewy. Marked **Recommendation (mockup v6)** and waiting for his review: the text typeface (Figtree advised), the band layout of the page illustrations, the layout of the legal page. **Version 7 (same evening):** the wave line that opens the first section docks under the header and its boat follows the scroll (Spec 12); the rain and the lightning of the 500 scene are redrawn (Spec 15). Marked **Recommendation (mockup v7)**: how the line docks, and its place at the top of the screen on phones. **Version 8 (same evening, his messages of 20:22 and 20:23):** textures and opacity against the flat look (Spec 12), contact gaps tightened (Spec 09), interest illustrations redrawn with the scene’s shapes (Spec 08), tools in several columns with eight tools added to test (Spec 07), step cards with a clear hover and a wave line of their own (Spec 04). Marked **Recommendation (mockup v8)**: every means chosen, his words name the goals only. **Version 9 (his message of 21:10):** grain removed (Spec 12), no boat and no overlap in the step cards, which get a band of sea and their summary (Spec 04), modals in solid paper with the same band (Spec 02), interest illustrations tried again as ink stamps (Spec 08), no shadow under the recommendations (Spec 20); marked **Recommendation (mockup v9)**. **Version 10 (his message of 21:48):** the interest illustrations become one simple object each, drawn like the scene’s sailing boat (Spec 08); marked **Recommendation (mockup v10)**. **Analysis (his message of 22:29, “analyse the mockup, update the spec”):** the pack was read against the mockup v10, spec by spec; texts layered over the versions now state the current mockup (Specs 02, 04, 05, 08, 09, 12), what the mockup showed without the pack saying it was added as **Recommendation** (Specs 03, 05, 09, 12), and the title candidates he asked for at 22:16 are in Spec 12 with their licences. The list of what waits for his decision is in the README, open topics.
- **Legal notice:** the phone number is settled (2026-12-17); the “EI” mention and whether the number goes in the structured data are to confirm (Spec 17).
- **Recommendations in a public repository:** how a withdrawn recommendation leaves the repository history (Spec 20).
- **V2 (Lot 2), 2026-12-21:** private area for Arthur alone, outreach e-mails, CVs generated from the content files, cover letters and a brand kit (both asked on 2026-12-22), loading skeletons, the docked boat as the page’s scrollbar; since 2026-12-22 the private area is first his tool to apply, the application holding the contact, the e-mails, the letter and the CV sent (Spec 28); link previews and the rules for titles and meta descriptions, asked on 2026-12-22 (Spec 29): Specs 21 to 29 and the mockup V2, validated by him on 2026-12-24 with the development plan (README decisions 66, 69 to 74, 78 to 80, 82 and 95). On 2026-12-24 he asked for a resources section in the private area, with every file to download: Spec 30 (README decision 97). The same day he asked for a clearer language control, clearer text sizes in the accessibility panel and a reworked unfolding of the projects (Specs 01, 05, 11 and 13, README decision 99). He validated both the same evening, as drawn on the mockup (README decision 100).

## Legend used in feature specs
- **Must** — validated need
- **Should** — strong expectation
- **Recommendation** — sensible default, not a false validation
- **TO DEFINE** — open decision, do not implement beyond what is stated
- **`[PLACEHOLDER]` / `[TO PROVIDE]`** — content Arthur will supply later
