# Spec 12 — Design system & micro-interactions

## Final need
One coherent visual language across the landing page, defined first in the **mockup** (Claude Design) and then implemented with Nuxt UI tokens.

## Visual result
- **Premium, Apple-level finish** across the site: precise typography, spacing, easing, and detail; nothing cheap or templated.
- Palette: primary **sky**, neutral **slate** (Nuxt UI config).
- Buttons: **pill-shaped**, as in the first versions (confirmed by Arthur, 2026-12-17: he prefers the style of the mockup v3). The rounded blocks on a solid edge of the mockup v4 are dropped.
- Typography: sentence case everywhere; at most two self-hosted, subsetted `woff2` families (Spec 18).
- **Title typeface (Arthur, 2026-12-17): he likes Chewy** and asked to be offered several typefaces to try. The mockup v5 sets titles in **Chewy** and offers, as settings of each board: Fredoka, Baloo 2, Lilita One, Grandstander, Caveat Brush, and Newsreader 500 italic (the title face of the mockup v3). The final pick is his. **Arthur, 2026-12-17 22:16: “add to the font test Happy Monkey, Monkisa, Great Feeling Sans, next to Chewy”.** The typeface board of the mockup now opens with these title candidates beside Chewy, with Figtree as text. Happy Monkey is on Google Fonts under the OFL and is also offered in the title setting. Monkisa (NoFeelingStudio) and Great Feeling Sans (Subectype) are free for personal use only and are not on Google Fonts: their cards wait for the font files, and a professional portfolio needs their commercial licence before either can be chosen (Great Feeling Sans sells one on Creative Market; for Monkisa, ask its author).
- **Text typeface:** the system stack, as in the mockup v3 (the style he prefers), until he picks another. **Arthur, 2026-12-17: “propose several typefaces that can go well with Chewy for normal text, on a board”.** The mockup v6 has that board in its design system: nine candidates with the same content in each (the system stack, Figtree, DM Sans, Rubik, Nunito, Lexend, Atkinson Hyperlegible, Plus Jakarta Sans, Literata), also offered as a setting of each board. **Recommendation (mockup v6):** Figtree, then Rubik: Chewy is heavy and very round, and needs a plain, calm text face next to it. The pick is his. With the system stack, the title face is the only web font of the site; a text face adds a second one (Spec 18 budgets).
- All these typefaces are published under free licences (to verify at implementation: Chewy under Apache 2.0, the others under the OFL), except Monkisa and Great Feeling Sans (above). They are self-hosted and subsetted, never loaded from a CDN (Spec 17).
- Monospace, from the system stack: the `~/arthur-hamelin` wordmark, and the small lowercase labels of the scene and of the step cards (Spec 04), as in the mockup v3; no monospace label above the section titles. When the dyslexia font is on (Spec 13) it replaces the title face too.
- Surfaces: flat, with borders of one pixel, as in the mockup v3. **Shadows (Recommendation, mockup v9):** only on what floats (the modals, the hovered step card), and a faint sea-tinted one under the cards that have a border (projects, interests, tools, posts); none under the recommendations (Must, Spec 20). **Liquid glass:** on the sticky header and its menus only; the modals are solid paper since the mockup v9 (Spec 02). **Forbidden:** neon glow, heavy multipoint shadows, “AI slop” chrome.
- Consistent spacing rhythm; cards share radii/borders.

## Style direction (Arthur, 2026-12-17)
Two messages of the same day.
- **On the mockup v3:** he likes the Chewy typeface and the style of the Duolingo website, **“but keep our colours and work a bit more on the colours”**; the aim is to look **less “AI”**.
- **On the mockup v4**, which answered with round, thick shapes, buttons and cards on a solid edge and a night band: **“the style is too much copied from Duolingo, I do not like it”**; **“for now I preferred the style of V3”**; **“the idea of the accent is a good idea, but then carry it into the scene”**, respecting the scene’s design.

**Must:** the style is the one of the mockup v3 and of the scene (Spec 04): pill buttons, cards with a one-pixel border, text in the system stack until he picks another, sky and slate; shadows only as stated under Surfaces. Nothing is borrowed from another brand: no mascot, typeface, colour, shape or layout.

How the mockup v5 applies it (**Recommendation (mockup v5)**, waiting for his review):
- **The accent is the colour of light**, in the scene and on the site alike. In the scene: the sun, the lamp and the beam of the lighthouse, the lit windows, the lamps of lit buoys and ports and their rays (Spec 04). On the site: the availability dot, the “in progress” mark, the video mark, the pinned posts, the sun and the lighthouse lamp of the Contact port, the lit window of the shop and the light of the turntable in the interest vignettes (mockup v10), and one button at most per page (“Écrire un e-mail”). Yellow (`#ffc233`) by default; the mockup also offers coral and “none” (sky only). The pick is his.
- **Colours worked from the scene.** Still sky and slate only. Sections alternate between white and a very light sky wash, separated by a **wave line**; the sea starts at the Contact section and the footer is deep blue. No night band.
- Title typeface, text typeface and accent colour are tokens: changing one changes the whole site.

## Maritime direction across the page (Must, Arthur 2026-12-16)
Arthur’s words: keep the maritime art direction, less of an “AI”, very generic effect, more reminders of the scene, more illustrations and animations, and carry the work done on the scene into the rest of the site.
- **Section titles keep the sea thread.** Titles of the mockups v4 and v5: “Toutes les étapes”, “Ce que j’ai mené à bon port… ou pas” (Arthur, 2026-12-17: add “ou non” or something like it, because not everything will have reached port; exact wording his), “Mes outils de bord”, “En dehors du code et de la gestion de projet” (**his words**, 2026-12-17), “Paroles d’équipage”, “Carnet de bord”, “Prochaine escale : chez vous ?”.
- **Subtitles are catchphrases (Must, Arthur 2026-12-17).** A sentence under a title never explains how the interface works: “the user must understand it without having to read”. It presents the theme, in the maritime voice, or it is absent. It says something concrete, in words Arthur would use, not a maxim (Arthur, 2026-12-24, decision 84). Current sentences, to confirm: “Du fast-food à la gestion de projet, toutes mes escales.” (step list), “Certains naviguent encore, d’autres sont restés à quai.” (projects), “La caisse à outils que j’embarque à chaque traversée.” (tools, kept by Arthur on 2026-12-24), “Je laisse la barre à celles et ceux qui ont navigué avec moi.” (recommendations), “Ce que je note en cours de route, à lire sur LinkedIn.”
- **Reminders of the scene (Recommendation, mockup v3):** a wave line with the small boat opens each section; crew members of the scene stand next to the recommendations, **without a cap: the cap is Arthur’s alone** (Spec 20); the Contact section is a port where the boat arrives, and a bottle leaves with the message (Spec 09); each error page has its own sea illustration (Spec 15); the travel to Contact and back crosses the sea (Spec 02).
- **The boat that follows the page (Arthur, 2026-12-17, on the wave line with the small boat of the mockup v6: “good idea”).** **Must:** the first time the reader comes across that line, it sticks to the header; from then on the boat is seen moving forward according to how far down the page the reader is. **Recommendation (mockup v7):** the line that opens the first section docks under the header when the page brings it there, its boat shrinking to about half its size as it arrives, and stands in for the header’s bottom border; the boat’s position is the share of the page scrolled since that point (start of the line at docking, end of the line at the bottom of the page) and the part of the line behind it takes the primary colour; once docked there is one line only, the lines that open the later sections are not shown; scrolling back above the first section undoes all of it. Nothing moves by itself: line and boat follow the scroll position, so reduced motion changes nothing here. Below 40rem the header does not stay on screen: the line docks at the top of the screen, on a thin band of its own. The line is decorative and hidden from assistive technology; it never covers a control of the header. **Check at implementation:** anchor targets land below the docked line. **V2 (Spec 25, awaiting Arthur’s review):** the boat can be pulled and the line clicked, as a scrollbar of the page; at rest nothing described here changes.
- **Textures and opacity (Arthur, 2026-12-17 evening, on the mockup v7: “work on the textures” to get away from “flat design”, “and the opacity”; 21:10, on the grain of the mockup v8: the noise texture “looks like the screen is just dirty”).** **Must:** the site no longer reads as flat colour areas, and there is **no noise or grain** anywhere, neither on the grounds nor over the scenes. Texture comes only from what is drawn and from opacity. **Recommendation (mockups v8 and v9):** drawn textures inside the scenes and illustrations, the hero scene included: short **foam strokes** under the wave crests, **hatching** on the shaded side of hills and rocks as on a sea chart, two **pale rings** around the sun, a **haze** on the horizon; opacity used for depth (the haze, the rings, the sea of the contact that darkens towards the footer); shadows as stated under Surfaces. The exported illustration files carry the same drawn textures. Drawn textures must not lower text contrast (Spec 13) nor cost scroll performance (Spec 18).
- **Illustrations must be good (Arthur, 2026-12-17: he found an interest illustration of the mockup v3 poor).** Each one has one clear subject and is not an assembly of basic shapes (the page bands are small scenes; the interest vignettes are one simple object each, Spec 08); the mockup’s drawings show the intent and are redrawn with care for the site.
- Illustrations are drawn for this site, as inline SVG that takes the tokens (both themes, stronger contrast). They are decorative and hidden from assistive technology: what they say also exists as text.
- **Arthur, 2026-12-17, on the error pages of the mockup v5:** their illustrations “do not render well and look cheaper than the scene”; “you are on the right track, it is the execution that is not good”. **Must:** an illustration is made of the scene’s own shapes and palette (its wave rows, boat, buoys, lighthouse, pier and harbour office, crew, clouds, gulls; Spec 04), at the scene’s level of finish, and its light takes the accent colour. **Recommendation (mockup v6):** the page illustrations (the four error pages, the legal notice, the contact) are full-width bands of the scene, placed under the header; the page rises onto the band through the wave line of the sections; on a phone the band keeps a fixed height and its subject stays in the middle.
- **Must (Arthur, 2026-12-17): all the illustrations are gathered on one page of the design system**, each under the name of its file, and exported. The mockup v6 has that board (30 drawings: six page bands in both themes, five interests, ten project placeholders, nine pieces of the scene) and exports each one as a flat, self-contained SVG and as a PNG, in the light and the dark theme. The site keeps one source per illustration; the export is a frozen copy.
- **Motion answers an action** (a travel, an arrival, a message sent). No entrance animation on every section while scrolling, no hover effect on every card.
- **Not generic.** Avoid the marks of a templated page: a small uppercase or monospace label above every title, facts strung together with middle dots, an arrow glued to link texts, one card style repeated for every kind of content, stock illustrations.

## Tokens (Must)
- Colours (including the accent, the band wash and the deep footer blue of the mockup v5), radii, spacing, font families (titles and text), and font scale are **CSS variables / Nuxt UI theme tokens**, so that theme modes and the accessibility panel (Spec 13: dyslexia font, text size, contrast) work by switching tokens, not by per-component overrides.
- Sizes in `rem` so text scaling works everywhere.

- **Blue scale in sRGB hex (2026-12-24, issue 205, decision 89):** after Arthur's "Spécifie bien les couleurs car mon développement réel ne rend pas pareil", the `sky` scale is pinned in `main.css` (`@theme static`) to the mockup's hex (50 `#f0f9ff` to 950 `#052f4a`; 700 `#0069a8` for links and the primary button). Tailwind wrote it in `oklch()`, six steps outside sRGB, so wide-gamut screens (Mac, iPhone) showed them brighter than the sail. A unit test holds the values. The full colour reference lives in the V2 spec work (PR 163).

## Styles and icons (Must, Arthur 2026-12-18: “ressembler à la maquette dans les icônes mais aussi les couleurs ; CSS personnalisé en SCSS, propre”)
- Colours: the tokens of `app/assets/css/main.css` are the mockup’s (`t-light`, `t-dark`, high contrast); one deliberate gap: muted text is slate-600 on light grounds (mockup slate-500) to stay AA on the washed sections.
- Icons: the mockup’s, i.e. Lucide (stroke 2) everywhere, social links included (`lucide:linkedin`, `github`, `instagram`, not the filled brand logos); a drawing Lucide lacks lives in `app/assets/icons/` as the local `site` collection (the accessibility button: a person in a circle). Brand logos (`simple-icons`) only where the mockup shows logos (tools, Spec 07).
- Custom CSS is SCSS: `app/assets/scss/` (partials) and `<style lang="scss" scoped>` in components, nested, with variables for repeated values. Tailwind 4 does not run through Sass, so its entry, `@theme` and the tokens stay in `main.css`, and SCSS blocks use the CSS variables (`--ui-*`, `--site-*`), never `@apply`.

## Colour reference (Arthur, 2026-12-24: “Spécifie bien les couleurs car mon developpement réel erend pas pareil”)
The board **“Couleurs de référence”** of the mockup (page “Système de design”) holds every value: the roles of the interface in both themes, the eleven steps of the blue scale and the 78 colours of the scene by day and by night, each under the name of the site token that carries it.

**What was found (2026-12-24, staging site against the mockup, token by token):**
- The **values are the same.** The 78 scene tokens of each theme (`--scene-day-*`, `--scene-night-*`) and the whole slate scale are, hex for hex, values of the mockup. One gap is deliberate: muted text (see “Styles and icons”).
- The **writing differs.** Nuxt UI and Tailwind 4 serve the `sky` scale as `oklch()`, and six of its steps lie slightly **outside sRGB**. A browser on a wide-gamut screen (Display P3: a Mac, an iPhone) shows them more saturated than the hex value of the mockup; on an sRGB screen they are identical. The scene is painted on its canvas from hex tokens, so on such a screen the blue of the buttons, links and mini-map is no longer the blue of the sail, which the mockup shows as one colour.

| Step | Reference (sRGB hex) | Written by the site today | Inside sRGB | Used for |
|---|---|---|---|---|
| sky-50 | `#f0f9ff` | `oklch(97.7% 0.013 236.62)` | yes (to the rounding) | |
| sky-100 | `#dff2fe` | `oklch(95.1% 0.026 236.824)` | yes | |
| sky-200 | `#b8e6fe` | `oklch(90.1% 0.058 230.902)` | yes | |
| sky-300 | `#74d4ff` | `oklch(82.8% 0.111 230.318)` | **no** | |
| sky-400 | `#00bcff` | `oklch(74.6% 0.16 232.661)` | **no** | accent, links and sail in the dark theme |
| sky-500 | `#00a6f4` | `oklch(68.5% 0.169 237.323)` | **no** | accent, sail (`--site-sail`) |
| sky-600 | `#0084d1` | `oklch(58.8% 0.158 241.966)` | **no** | ghost boat |
| sky-700 | `#0069a8` | `oklch(50% 0.134 242.749)` | **no** | links, primary button (`--ui-primary`), footer (`--site-deep`) |
| sky-800 | `#00598a` | `oklch(44.3% 0.11 240.79)` | **no** | hovered link |
| sky-900 | `#024a70` | `oklch(39.1% 0.09 240.876)` | yes | |
| sky-950 | `#052f4a` | `oklch(29.3% 0.066 243.157)` | yes | |

- **Must:** a colour is specified by its **sRGB hex value**, in the mockup and in the specs. The interface roles:

| Role | Light | Dark | Site token |
|---|---|---|---|
| Page ground | `#ffffff` | `#0f172b` | `--ui-bg` |
| Tag ground, hover | `#f1f5f9` | `#1d293d` | `--ui-bg-elevated` |
| Tinted ground | `#f3faff` | `#121f36` | `--site-tint` |
| Chip | `#e4f3ff` | `#152b45` | `--site-chip` |
| Light band of a section | `#e6f4ff` | `#14263f` | `--site-wash` |
| Card border | `#e2e8f0` | `#1d293d` | `--ui-border` |
| Marked border | `#cad5e2` | `#314158` | `--ui-border-accented` |
| Tinted border | `#a3d0f3` | `#275d81` | `--site-stage-border` |
| Muted text | `#45556c` (mockup `#62748e`: the deliberate gap) | `#90a1b9` | `--ui-text-muted` |
| Body text | `#314158` | `#e2e8f0` | `--ui-text` |
| Titles | `#0f172b` | `#ffffff` | `--ui-text-highlighted` |
| Chosen button, tooltip | `#0f172b` | `#ffffff` | `--ui-bg-inverted` |
| Accent, sail | `#00a6f4` | `#00bcff` | `--site-sail` |
| Links, accent text, primary button | `#0069a8` | `#00bcff` | `--ui-primary` |
| Accent of light | `#ffc233` | `#ffc233` | `--site-accent` |
| Footer, ground of the sea | `#0069a8` | `#0a1222` | `--site-deep` |

- The scene colours are not restated here: `app/assets/css/main.css` holds them as hex already, and the board lists them all.
- **Retained on 2026-12-24, as an application of his rule of 2026-12-18** (the site looks like the mockup “dans les icônes mais aussi les couleurs”): the site **pins the `sky` scale to the hex values above**, so that HTML, SVG and canvas show one blue on every screen. Built on the site the same day (issue 205, README decision 89): the scale is declared in `main.css` (`@theme static`) and a unit test holds the values. **Arthur has not answered on this point himself**; it is cheap to undo, and the other choice stays his: keep the wide-gamut blue everywhere, which means repainting the scene and redoing the mockup in it.
- **Must, how to compare:** with the value the browser computes (`getComputedStyle`), or the token source. Never with a colour picker on a screenshot: a capture taken on a Mac is stored in Display P3, where `#00a6f4` reads about `#4aa3ee`.

## Interactions & states
- Hover/focus/active states obvious but calm.
- Modal and menu transitions short (≈150–250 ms) and tasteful, CSS-only where possible.
- Liquid glass (`backdrop-filter`), if used at all, sparingly: it is costly on low-end devices (Spec 18).

## Mockup handoff
- The mockup defines: section layouts at mobile and desktop, both themes, the hero hierarchy, the timeline look, and component states.
- Implementation reuses Nuxt UI components; any custom component needs a reason.

## Mobile / touch / keyboard
- Focus rings always visible and non-destructive to layout.

## Reduced motion
- Global respect for `prefers-reduced-motion`.

## Acceptance criteria
- No one-off colours outside tokens without reason.
- The primary button, a link and the sail of the scene compute to the reference hex of “Colour reference” in both themes; a test holds the expected values.
- Light and dark both pass AA contrast for text and buttons.
- Switching a token (font, size, contrast) updates the whole site.

## Dependencies
Spec 01; consumed by all UI specs; Specs 13, 18.
