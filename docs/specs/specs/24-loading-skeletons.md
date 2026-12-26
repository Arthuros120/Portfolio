# Spec 24 — Loading skeletons

> Status: **validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-21).** Written from his message of 2026-12-21: “Pense à faire dans la V1 et à l’inclure dans la V2 un skeleton pendant le chargement de la scène et des éléments afin de gagner du temps de chargement et l’EcoIndex”. The V1 thread implements it; this spec and the mockup V2 (page “Chargement”) give the look and the rules. Items marked **Recommendation (V2)** are this spec’s own choices.

## Final need
The page shows its shape at once: while the boat scene and the heavier parts load, a quiet drawing holds their place, so the first screen comes sooner, nothing jumps, and the first HTML is lighter (fewer nodes for the EcoIndex, Spec 18).

## What gets a skeleton (Must)
- **The boat scene.** Before its engine has drawn a frame, the band shows a still version of itself: the sky, the horizon, the three bands of sea, the departure port and the sailing boat moored, in the scene’s own flat shapes and colours (light and night). When the engine is ready the canvas replaces it in a short fade; the boat is at the same place in both, so nothing moves. The commands of the scene (arrows, mini-map, “Naviguer”) appear as pale pills of their final size and are not focusable until they work.
- **As built (#258, Arthur, 2026-12-26, decision 115):** the still scene replaces the wave crests of V1 (decisions 62 and 64). It is laid out by the engine’s own rules, not by the drawing of the board: sky, five rows of waves, bare pier with its pennant, moored boat, and the rising sun on wide screens by day. The hills, the lighthouse, the clouds and the helmsman come with the fade. The boat always first rests on a crest, so that its place is known before the engine runs. At the port the only command is “Naviguer”: it is a pale pill, out of the tab order, until the engine has drawn; the arrows and the mini-map do not exist yet (issue 146). Measured on the built home page (Chromium, processor slowed four times, 15 loads each): 1.6 KB more once compressed, largest paint 340 ms against 332, no layout shift, the same 832 nodes once the scene runs, EcoIndex 59.8 before and after. `aria-busy` is on the drawing alone, so that the name and its links are never announced as loading.
- The tools and “about” sections hydrate at the first interaction, and nothing is rendered late behind grey shapes yet.
- **The parts below the first screen** that the V1 thread chooses to render late (**Recommendation (V2):** tools, projects, interests, recommendations, publications; their measure decides). Each keeps its real title and wave line; its cards are grey shapes of the final size.
- **The private area** (Spec 21): tables and counts while the database answers, which is where a wait can really last.

## What never is a skeleton (Must)
- The name, the role, the hero sentence and the contact actions: real text in the first HTML (largest paint, SEO).
- **The step list of the path** (Spec 06): it stays in the HTML as today. It is the content search engines read, and what a visitor without JavaScript keeps.
- Structured data, titles of sections, the header and the footer.

## Look (Must)
- Shapes drawn with the tokens of the design system (the elevated surface and the border colour), same radius as the thing they stand for: a card for a card, a pill for a button, lines for text (the last one shorter). No grain or noise (rejected by Arthur, Spec 12), no gradient sweep.
- **Recommendation (V2):** one slow breath of opacity on the shapes (CSS only, 1.6 s), none under “reduce motion” or with the accessibility panel’s motion switch on (Spec 13). The still scene does not move at all.
- **No layout shift:** a skeleton has exactly the box of what replaces it, at every width. The CLS budget of Spec 18 is unchanged and tested with slow loading.
- The swap is a fade of 150 ms, instant under “reduce motion”.

## Behaviour (Must)
- Skeletons are HTML and CSS of the first response: no script draws them, no image is requested for them. Budget: 2 KB compressed at most for all of them.
- A region that loads carries `aria-busy="true"` and one visually hidden status (“Chargement…” / “Loading…”); the shapes are hidden from assistive technologies. The status is removed with the skeleton.
- If the scene cannot start (no JavaScript, an error, a very old browser), its still drawing simply stays: it is a complete picture, and the step list under it works. Without JavaScript the “Naviguer” button is not shown, since it would never work.
- A late part renders when it nears the viewport, or at once when an anchor or the menu points to it, so that a link never lands on a skeleton.

## Measure (Must)
The pull request that adds them gives, before and after, on the landing page: nodes in the first HTML, EcoIndex score and grade, total blocking time, largest contentful paint and layout shift (same method as decision 57). A skeleton that gains nothing is removed.

## Acceptance criteria
- With the network slowed, the first screen shows the header, the name and the still scene, and nothing jumps when the scene starts (Playwright, light and dark, 320 px to 1920 px).
- With JavaScript off, the still scene and the step list are there; no shape stays grey forever in a part that could not load without script: such a part shows its content in the HTML instead.
- Budgets of Spec 18 met, EcoIndex not worse than before.
- axe finds nothing; the status is announced once per region.

## Dependencies
Specs 04, 06, 12, 13, 18, 21.
