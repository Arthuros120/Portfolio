# Spec 05 — Projects grid, detail modal, image bento

## Final need
Projects appear as a responsive card grid. A card opens a **detail modal** with long description and an image **bento**. Same interaction pattern for every project, including restricted ones.

## Visual result
- **Section title (Arthur, 2026-12-17):** it must say that not everything reached port. Mockup v4: “Ce que j’ai mené à bon port… ou pas” (he asked for “ou non” or something like it; exact wording his). The sentence under it presents the theme and does not explain the cards (Spec 12).
- Cards: thumbnail, title, short description, optional stack badges, affordance to open. **Recommendation (mockups v3 to v10):** above the title, the kind of project (“Application web interne”, “Site web”) and a short chip for its frame (“public restreint”, “code public”, “stage à Miami”); a “Vidéo” mark in the accent colour on a project that has one; the stack as small tags; an “Ouvrir le projet” pill.
- The grid wraps on several rows. Arthur asked to see five projects in it (2026-12-16). **Recommendation (mockup v3):** up to three columns on wide screens, one featured project on a wider card. **Built (#32):** the first project of `projects.yaml` is that wide card (two columns from 40rem, drawing beside the text from 64rem); the card shows its project's first visual (an image, or a video's poster), loaded lazily; the `cover` drawing, painted with the theme tokens, stays for the restricted project (no internal screenshot) and for a project without media (issue 173, decision 65).
- Detail modal: long description + bento of mixed-size media.
- **Rich description (Must, Arthur 2026-12-16):** the long description takes **headings and styled text** (paragraphs, lists, emphasis, links), not one flat paragraph. **Recommendation:** Markdown in the content, turned into static HTML at build, no Markdown parser shipped to the browser (Specs 14, 18). **Built (#33):** a Nuxt Content hook turns the Markdown into HTML with micromark at build; raw HTML in the YAML is escaped.
- **Video (Must, Arthur 2026-12-16):** a project can embed a video showing the app or the project (his words: probably generated with Remotion). It is one item of the bento, marked as a video on its tile and on the card of a project that has one.
- **Link to the path:** a project tied to a step names it: “Voir l’étape « Enedis » dans le parcours” / “See the “Enedis” step in the path” (wording reviewed on 2026-12-16 after Arthur’s comment).
- Hover/focus on bento images enlarges subtly; activating opens a fullscreen lightbox (also modal-layered).
- Solid surfaces: the project modal is solid paper, like the step modal (Spec 02, mockup v9); **no glow**.

## MonOrga / restricted public projects
- **Must remain in the grid** (not excluded).
- Framing: project management / missions — not internal implementation secrets.
- **Must not** show confidential application screenshots or internal-only figures.
- **Must (Arthur, 2026-12-16): no employer logo; the bento uses illustrations only, more detailed and clean than those of the mockup.**
- Non-restricted projects **Should** include real screenshots when Arthur provides them.

## Projects to show (Arthur, 2026-12-16)
- **Ce portfolio** (it stays; illustrations and photos to make), **MonOrga** (restricted), **CashBa**, **RunningMap**, **Lifespanning**. Descriptions, stacks and visuals are `[TO PROVIDE]`; nothing may be invented about them.
- Arthur has other projects to bring back later (he named a video-call app with a kiosk, built on the French State’s video-conferencing project). Adding one stays content-only.

## Video rules
- Self-hosted file, **no third-party player or embed** (Specs 10, 17, 19). Native `<video>` with controls, a poster image, `preload="none"`, explicit dimensions; never autoplay with sound.
- It opens in the lightbox like an image and counts in `image=<n>` (Spec 02). Leaving the lightbox stops it.
- Captions or a transcript when it carries speech; a text alternative in every case (Spec 13).
- Weight is budgeted (Spec 18): nothing is downloaded before the visitor asks to play.
- Reduced motion: no autoplay, the poster stays until the visitor plays.

## Interactions & states
- Card activate → project modal, URL becomes `?project=<id>` (Spec 02).
- Image activate → lightbox above, URL becomes `?project=<id>&image=<n>` (1-based position in the bento); Esc/Back closes top layer first.
- Empty media: graceful neutral tiles, not broken images. **Built (#33):** a project without media shows its card drawing in place of the bento.
- **Thumbnails (Arthur, 2026-12-23, issue 193, decision 83):** every project image and video poster is WebP and has a `<name>.thumb.webp` copy beside it, 640 px wide at most, written by `scripts/media-thumbs.sh` (ffmpeg). The modal's tiles show the copy; a card shows it on a 1x screen and the full file on a 2x screen (`srcset`); the lightbox always shows the full file. A unit test fails when a file of `projects.yaml` has no copy.
- **Built (#33):** the lightbox is a dialog nested in the project's, on the dark theme; its arrows (buttons and ←/→) change `image` without adding history entries, so Back closes the lightbox, then the project.
- Images are optimised at build (modern formats, explicit dimensions, lazy-loaded below the fold; Spec 18).

## Mobile / touch / keyboard
- Grid: 1 column mobile → more on larger breakpoints.
- Cards and images operable with keyboard; lightbox traps focus; alt text required.

## Reduced motion
- Disable enlarge animations; lightbox can appear without motion.
- “Voir tous les projets”: every card is in place at once, the area does not animate; the focus still moves to the first new card.

## Data expected
```yaml
# illustrative shape only
projects:
  - id: monorga
    restricted: true
    title: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    summary: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    kind: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }    # optional: what it is, above the title
    frame: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }   # optional chip; a restricted project shows its lock instead
    cover: waiting   # card drawing until real visuals: directory, sailboat, booking or waiting
    description: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }   # rich text (Markdown)
    stack: []
    step: null   # optional: id of the path step it belongs to (Spec 06)
    media: []    # images and videos, in bento order; public-safe only when restricted
                 # a video: { video: /projects/…, poster: /projects/…, captions: … }
```
Do **not** ship fake “example apps” presented as Arthur’s real work. If temporary layout fixtures are needed during development, mark them `[PLACEHOLDER — layout fixture]`; the production placeholder guard (Spec 14) blocks them from shipping.

- **Show all (Arthur, 2026-12-21, decision 63):** the grid shows its first row (the wide card and the project beside it; the card offered three, two keep the row whole on wide screens); a “Voir tous les projets (n)” button shows the others and moves the focus to the first of them. A link to a hidden project's details shows them all. Without JavaScript the hidden projects are listed (title and summary) in a `noscript` element, one element only when scripts run. Every project stays in the structured data (Spec 06). Reason: fewer elements on the first page, EcoIndex B (Spec 18).
- **Unfolding (Arthur, 2026-12-24: “retravaille l'anim quand on déplie les projets”; decision 99).** As built, the hidden cards appeared at once and the rest of the page jumped down by the height of a row. Now:
  - the button is centred under the first row, with a chevron pointing down; on activation it goes away;
  - the grid’s area **opens over 0.45 s**, so the sections below slide down instead of jumping, while the new cards **rise one after the other**: 0.5 s each, 70 ms apart, 24 px of travel with a slight overshoot, opacity from 0 to 1, easing `cubic-bezier(.2, .8, .2, 1)`;
  - the focus goes to the first new card at once, without scrolling the page;
  - the cards animate `transform` and `opacity` only. The height of the area is the one layout animation: it plays once, on a user action, and stays under 0.5 s, the window in which a shift that follows an input does not count in CLS (Spec 18). If it costs frames on a real device (quality gate of the V2 plan), the fallback is the rise of the cards alone;
  - a link to a hidden project’s details shows them all without the movement.
  - **As built (#275):** the area starts from the height it had with the button, so nothing below jumps at the first frame; the browser's scroll anchoring is off while the area opens, because a recent Safari sometimes moved the page by the button's height; with reduced motion the class of the movement is not even set.
  Boards `EtatProjets` and `MobileProjets` replay the movement in a loop; the button also works on the home boards. **Validated by Arthur as drawn on the mockup (2026-12-24, decision 100):** the movement, its durations and the chevron.

## Acceptance criteria
- Grid + modal + bento/lightbox behaviours work end-to-end.
- Restricted flag changes content rules without changing the interaction pattern.
- No confidential internals.
- Adding a project is content-only (YAML + assets).

## Dependencies
Specs 02, 11, 12, 14, 18.
