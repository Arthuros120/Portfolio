# Spec 20 — Recommendations (scene bubbles, site section, letters)

> **Changes of 2026-12-16 (Arthur):** nothing real is published without each author’s written agreement, now a **Must**; an agreement document exists (see “Agreement document”); the French wording uses “vous”; the section sits before the posts, Contact closing the page.
>
> **Status (2026-12-14):** asked by Arthur on 2026-12-14 and shown in the playable prototype of the boat scene (version 19). **Must** items are his words or his choice of that day. **Recommendation** items are how the prototype answers them: he has seen none of them confirmed one by one, so build them as written unless he says otherwise. The prototype's quotes, names and roles are examples written for the mockup: never reuse them as content.

## Final need
People Arthur worked with recommend him, and the visitor meets these recommendations **in the boat scene and in the site**. A recommendation exists in two forms that can be used **alone or together**: a **short** one (a sentence) and a **long** one (a letter, as a PDF).

## Decisions (Must)
- **In the scene:** speech bubbles on the **characters of a port** who recommend him (Arthur, 2026-12-14).
- **The little characters must look like they are talking** (Arthur, 2026-12-14): a small bubble with an **animated “...”** sits on the character; it is **highlighted to catch the eye: it vibrates, moves, scales up and down**; **hovering it shows a nice full bubble** with the recommendation.
- **The “...” opens on an invitation to click** (Arthur, 2026-12-14, who gave “J’ai un truc à te dire, clique sur moi” as the idea and left the wording free); a click then shows the full bubble.
- **The full bubble must look part of the scene**, attached to the character who speaks (Arthur, 2026-12-14, on version 18 where it sat apart).
- **Two recommendations at one step are carried by two different characters**, one bubble each (Arthur, 2026-12-14). No pager.
- **A step that is not a port can speak too:** a little character **clinging to the step’s buoy**, with the same bubble system (Arthur, 2026-12-14; his example: a recommendation letter at his DIY-store student job).
- **In the site:** the same recommendations, outside the scene (Arthur, 2026-12-14).
- **Two forms, both possible at once:** short quote, long PDF letter, or both for the same author (Arthur, 2026-12-14).
- **Letters:** the full letter is a **public PDF only when its author agrees**. Without that agreement, the link is replaced by the mention “lettre sur demande” / “letter on request” (Arthur's choice, 2026-12-14).

## In the scene (Recommendation)
- A recommendation belongs to **one step** of the path, and each recommendation has **its own speaker**. At a **port** (kind `job`, Spec 04): the crew member next to the harbour office first, then the crewmates on the other side of the pier, in the order of the data. At a **buoy** (any other kind): one character **standing on the buoy**, a hand closed on its **flag pole** (Arthur, 2026-12-14: it “must grip the buoy’s flag pole”; see “Character at a buoy” below); it is drawn only when the step has a recommendation and carries the first one (any other stays in the step details and the section).
- Speakers speak once the boat has arrived (moored at a port, stopped at a buoy). Everything closes as soon as the boat leaves.
- **Small bubble (rhythm of the prototype):** above each speaker’s head, three dots that hop one after the other, in a loop; until the visitor has opened a recommendation once, the bubble also wiggles, tilts and scales between about 0.9 and 1.2, a short burst every 2.8 s.
- **Invitation:** on hover or keyboard focus, the small bubble widens into one line of text instead of the dots; the first speaker also shows it by itself once, about a second after arrival, for about four seconds. Wording of the prototype (**Recommendation**, to adapt in the i18n files): “J’ai deux mots à vous dire. Cliquez !” for a quote, “J’ai une lettre pour vous. Cliquez !” for a letter alone (in “vous” since 2026-12-16, GLOBAL). The bubble opens towards the side away from the boat.
- **Full bubble:** a click, a tap or Enter on the small bubble opens it; it grows out of the speaker, **above their head, its tail on them**, and replaces their small bubble while open. Opening another speaker closes the first. It closes with its close button, Escape (focus returns to the small bubble) or when the boat leaves. The small bubble is a real button with a label naming the author and its expanded state; on opening, focus moves into the full bubble, whose links follow.
- The full bubble is **real HTML text** laid over the scene, not a drawing: a `figure` with the quote in a `blockquote` (or “Lettre de recommandation” when there is only a letter), then the author’s name and role, then the action (“Lire la lettre (PDF)” or “Lettre sur demande”).
- **Placement:** it extends away from the boat (to the left for a speaker left of the boat, to the right otherwise), stays inside the scene and **never covers the step text**. While open it may pass in front of scenery (sails, an island): it is opened by the visitor and closed in one action.
- **No room above the speaker** (very low window): the click opens the step details scrolled to its recommendations instead, and a text link “N recommandation(s)” next to the step’s “En savoir plus” replaces the bubbles.
- The live status line of the scene announces the count (“…, 2 recommandations”). The bubble's links follow the step actions in the tab order. Closing the step details gives the focus back to the link that opened them.
- **Reduced motion:** no hop, no wiggle, no scale: the small bubble is still, the full bubble appears and disappears without animation.
- Style: the tokens of the scene's step text (day/night), 1px border, card radius, no shadow (Spec 12). **Must (Arthur, 2026-12-17 21:10): no shadow under the recommendations** (“remove the ugly shadow underneath” in “Paroles d’équipage”, added by the mockup v8).

## Character at a buoy (Arthur, 2026-12-24)
His words, with a capture of the mockup where the character floated beside buoy 5 and its bubble was cut by the edge of a phone: “retravaille le bonhomme pour faire en sorte qui soit accrhoché au mat de la boué”. It was redrawn standing on the buoy, a hand on the pole. On that drawing, at 14:23: “Fait en sorte qu'il soit a cheval sur la bouée et qu'il fasse coucou”. It was redrawn astride the end of the float, an arm stretched to the pole. On that one, at 14:58: “Pour le bonhome fat en sorte que ces jambe soit autour du mat la ça fait un grand bras”. Third drawing the same day (the 31 boards that run the scene); the site follows it.

- **Must:** the character sits on the buoy **with its legs around the mast** and **waves**; **no long arm** stretched to the mast. By day and by night, on a phone as on a desktop.
- **Readings to confirm with him:**
  - A hand stays on the mast, close by, on a short arm (his first ask).
  - A buoy with a light (education, internship) has a tower and no mast to put legs around: there the character sits on the end of the float, against the tower, feet and hand on it.
- **The drawing (Recommendation, mockup of 2026-12-24, third version):**
  - The shapes of the pier sailor, **without a cap** (the cap is Arthur’s alone), at 0.6 of the boat’s scale, in the first crew colour (`crew-1`).
  - **Seated against the mast**, the torso upright, on the side **away from the pennant**, so the pennant stays readable: on top of the drum at a student job, on the gunwale of the skiff at a business step.
  - **Knees up, legs around the mast:** the thigh rises towards the mast, the knee bends in front of it and the foot rests on the other side. One leg is drawn, in the colour of the hulls (`hull`) like the legs of the pier sailors; the other is behind it.
  - **One hand on the mast**, on a short arm from the near shoulder.
  - **The other arm waves**, with the gesture of the pier sailors (raised by up to 2.55 rad, beating by 0.36 rad at 11 rad/s). It waves for 2.2 s when the boat reaches or passes the buoy, starting 0.3 s after, then for 1.6 s every 5.2 s while the boat stays at this step (first time 3.6 s after the arrival). Between two waves the arm is not drawn, as for the pier sailors. **Reduced motion:** nothing moves; the arm is raised and still at the current step, not drawn elsewhere.
  - **Against a tower** (education, internship): seated on the rounded end of the float, leaning slightly towards the tower, knees up, the foot and the near hand resting on the tower.
  - Drawn in the buoy’s own frame and **after the buoy’s shapes**: it rises, falls and tilts with the buoy, and the leg and the hand pass in front of the mast.
  - The figure, in its own units (origin at the hips, x counted towards the mast, y negative upwards): the pier sailor’s torso, hips at 0 and shoulders at −15.2; shoulder joints at ±3.3, −12.2; head of radius 4.3 centred at −19.6; leg 3 wide; arms 2.9 wide, hands of radius 1.35, the waving arm 8.6 long.
  - The seat of each buoy, in the buoy’s units (x across from the buoy’s axis, y negative above the waterline). **z** is the size of one unit of the figure in those units (0.6 of the boat’s scale divided by the buoy’s scale: about 0.93 on a desktop, 0.57 on a phone): the seat’s x follows it, so the character stays against the mast on a phone, where it is smaller beside the buoy.

| Step kind | Seat x | Seat y | Lean towards the mast | Leg: hip, knee, foot (figure’s units) | Near hand (figure’s units) |
|---|---|---|---|---|---|
| Student job | −5.6 z (mast at 0) | −34, the top of the drum | 0 | (1.2, −1), (5.4, −4.2), (8.2, −0.4) | (5, −10.4) |
| Business (skiff) | −7 − 5.6 z (mast at −7) | −19.9, the gunwale | 0 | same | same |
| Education | −12.5 − 4.9 z | on the float’s rounded end (below) | 0.05 rad | (1.2, −1), (4.8, −4.4), (7, −0.8) | (6.3, −10.2) |
| Internship | −13.8 − 4.9 z | same | 0.05 rad | same | same |

Against a tower, the seat’s y sits 0.4 into the float: −1.4 − √(49 − (x + 13)²) where x is left of −13 (the float’s end is a circle of radius 7), −8.4 otherwise.

- **Its bubble (Recommendation, mockup of 2026-12-24):**
  - The small bubble **follows the character in the swell**, its tail on the head: it starts at the top of the head, 23.1 of the figure’s units above the seat. The buoy rides about 20 px either way around its rest level (measured in the mockup): a bubble that stays still covers the character or drifts off it.
  - It extends **away from the pole** and stops a few pixels past the head: pole, pennant, arm and hand stay visible.
  - The invitation **wraps onto a second line** when the scene is too narrow; it is never cut by the edge of the screen.
  - The edge of the tail takes the colour of the bubble’s border in every state.
  - The full bubble does not move with the swell: it opens above the character, 12 px higher than at a port.
- **As built on the site (issue 205, decision 89):** the pier sailor without a cap, at 0.6 of the boat, in `crew-1`, standing on the float (aboard the skiff, legs hidden by the gunwale, at a business step), leaning against the buoy, the hand closed on the pole, on the side away from the pennant, drawn after the buoy. Grips per buoy from the first drawing of 2026-12-24 (`grip` and `cling`). **The site is to be brought in line with the third drawing above** (`seat` and `ride` in `docs/mockup/scene-source/5-boat.js`). Not done yet: the small bubble following the swell, stopping short of the pole and wrapping on a phone.

## In the site (Recommendation)
- **Step details** (modal of Spec 02): a “recommandations” block after the keywords, listing every recommendation of the step.
- **Step list:** a discreet count on the card of each step that has some.
- **A “Recommendations” section** gathering all of them, placed **after About and before the posts** (Contact closes the page, Arthur 2026-12-16): one card per recommendation (quote or “Lettre de recommandation”, author, role, letter action, link back to its step). The section is **hidden when there is none**. Its title and lead in the prototype (“Paroles d'équipage”) are provisional. **Recommendation (mockup v3):** each card is a speech bubble held by a crew member of the scene, and its link back names the step (“Voir l’étape « Castorama »”). **No cap on these characters (Must, Arthur 2026-12-17):** “the cap is me, it is what represents me best”. The cap belongs to the sailor alone; **Recommendation (mockup v4):** the same holds for the crew drawn in the scene’s ports (Spec 04). The sentence under the title is a catchphrase (Spec 12).
- Everything is in the statically generated HTML of each locale (Spec 15).

- **Built (#36):** `RecommendationsSection.vue` lists every recommendation in the order of the steps, each said by one of the scene's four crew members in turn, with its letter action and the link back to its step (which opens the step details). With none, the section and its menu links are left out. The consent date is dropped at build and never reaches a page.

## Letters (PDF)
- Same pattern as the CV (Spec 16): static file in the repository, plain link, label with format and size (“Lire la lettre (PDF, 120 Ko)”), size **Should** be computed at build.
- A letter is published **as the author gave it**. Before publishing, remove from the PDF any personal phone, personal e-mail, postal address or handwritten signature the author did not explicitly agree to show, with their agreement on the final file.
- “Letter on request” leads to the contact section (Spec 09); no file is shipped.

## Authors: consent and privacy (these are other people’s personal data)
- **Must (Arthur, 2026-12-16: “Rien de réel sans l'accord écrit de chaque auteur”): nothing is published without the author's written agreement**, kept by Arthur outside the repository. The agreement covers: the quote's exact wording, how the author is named, and whether the letter is public.
- The author chooses how they appear: **full name**, **first name and initial**, or **role only**. The data holds only the chosen form.
- An author can withdraw at any time: the entry and the PDF are removed at the next build. The legal notice (Spec 17) says so and gives the contact address.
- No photo of an author **Should** be used. No link to an author's profile unless they ask for it.
- **Public repository (TO DEFINE):** the repository is public (Arthur, 2026-12-16), so a published quote or letter also sits in its history. A withdrawal must remove it from there too: either the recommendations and their letters are kept out of the public repository and brought in at build, or the history is rewritten at each withdrawal. To decide with Arthur before the first real recommendation is committed; until then none enters the repository.

## Agreement document (Arthur, 2026-12-16)
- Arthur asked for a document he can share with each author: it explains the project, offers to leave a short word on the site and, or instead, a recommendation letter (his message says “lettre de motivation”, read here as the recommendation letter), with the letter either **freely accessible** or **shared on request**, and carries an explanation, a signature and his e-mail to ask for removal.
- Drafted on 2026-12-16 as a document of Arthur’s, “Accord pour publier votre recommandation”; he reviews it before sharing it. It is not part of this pack or of the repository.
- What the author chooses there, and what the data must therefore hold: the short word (yes or no) and its exact text; its English translation (yes or no); the letter (freely accessible, on request, none); the form of the name (full name, first name and initial, role only); the role as it must appear; an optional link to their profile.
- An e-mail from the author repeating these choices counts as the written agreement. The `consent` date of the data is the date of that agreement.
- The document promises removal within 30 days at most after a request sent to the contact address (Spec 17).

## Data expected (Recommendation, defined with Spec 06)
Recommendations are stored **in their step's entry** of the single path file (Spec 06), so that a step and its recommendations stay one edit.

```yaml
# illustrative shape only: every value below is a placeholder
    recommendations:
      - quote: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }   # optional, the short form
        author: "[TO PROVIDE]"       # as the author chose to appear; omitted = role only
        role: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }   # required
        letter: public               # optional: public | on-request ; omitted = no letter
        file: /recommendations/example.pdf   # required when letter is public
        lang: fr                     # language of the letter, shown when it differs from the page
        profile: null                # optional: link to the author's profile, only when they asked for it
        consent: "[TO PROVIDE]"      # date of the written agreement, never rendered; required
```

- At least one of `quote` and `letter` is required. `letter: public` without an existing file, or an entry without `consent`, **fails the build** (Spec 14). Placeholders follow the guard of Spec 14.
- A quote is shown in the language it was written in when no translation was approved by its author: never translate an author's words without their agreement.

## Semantics and indexing
- HTML is what counts: `figure` > `blockquote` + `figcaption`, in the section, the step details and the bubble.
- **No star rating, no review rich result:** search engines do not accept reviews of a person, and self-published reviews are not eligible. Do not add rating markup.
- **No structured data for recommendations** (Spec 06): no `Review` or `Recommendation` node in the JSON-LD. The quotes stay plain HTML.

## Acceptance criteria
- A recommendation = one entry under its step; the scene, the step details, the step card and the section all follow, with no component edit.
- On arrival at a step with recommendations, each speaker shows the animated “...” bubble; hover or focus shows the invitation; click, tap or Enter opens the full bubble above that speaker; it never covers the step text; everything disappears when the boat leaves.
- Two recommendations at a port show on two different characters. A buoy step with a recommendation shows the character seated against the buoy’s mast, its legs around it, with no long arm, waving when the boat arrives; its small bubble follows it in the swell, hides neither the pole nor the hand, and is not cut on a phone.
- Tablet and phone show the same bubbles, opened by a tap.
- A letter without the author's agreement is never downloadable; the mention “on request” replaces the link everywhere.
- No recommendation, no section, no bubble, no count: the site shows nothing empty.
- Keyboard complete, visible focus, reduced motion respected (Spec 13).
- Playwright checks that every public letter link resolves to an existing PDF (Spec 18).

## Content to provide (Arthur)
For each recommendation: the author, the step it belongs to, the short sentence and/or the letter, the author's written agreement and how they want to appear.

**Received on 2026-12-14 (two letters, kept outside this pack and outside the repository until cleared):** one for the apprenticeship at the grid operator (signed by two people, dated February 2025, written for another recipient) and one for the DIY-store student job (dated January 2023, a scanned page). No short quote yet. Before either is published: each signatory’s written agreement; for the first, check that a letter addressed to a third party may be shown; remove the direct phone line, the handwritten signatures and the recipient’s details unless agreed; the scanned one needs a text version to be accessible (Spec 16). Arthur will gather the other recommendations later.

## Dependencies
Specs 02, 04, 06, 09, 12, 13, 14, 15, 16, 17, 18.
