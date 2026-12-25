# Spec 03 — Hero (the boat scene is the hero)

> **Decision (Arthur, 2026-12-13):** the boat scene is the site’s flagship element and **is** the hero. There is **no code snippet** in the hero. This spec covers only the identity layer and the actions placed on the scene; the scene, the boat, the wind and the timeline mechanics are defined in **Spec 04**.

## Final need
First screen: the visitor (recruiter or freelance client) sees the boat scene at once and knows within seconds who Arthur is. The first gesture of the site is raising the wind: the voyage through Arthur’s path starts right there, without jumping to another section.

## Visual result
- The path scene (Spec 04) opens the page, full-bleed, directly under the header, at its **starting step** (boat moored at the departure point).
- **Identity layer in the sky**, on the side where the scene leaves calm space:
  - Role and city on one line, in plain sentence case, without monospace or middle dot (**Recommendation (mockup v3):** “Développeur full-stack à Nantes”), i18n
  - Name: **Arthur Hamelin** (the page’s only `h1`)
  - Short presentation sentence: `[PLACEHOLDER]` until Arthur replaces it; it may invite the visitor to raise the wind. **Wording since 2026-12-24 (decision 84):** “Mon parcours se visite en bateau, une escale par étape.”, to confirm
  - Pill CTAs: “View projects” (anchor to projects), “Contact me” (the animated travel to the Contact section, Specs 02, 09; Arthur, 2026-12-16), “Download CV” (Spec 16; button validated by Arthur, 2026-12-16). Final hierarchy comes from the mockup; the sail control below stays the most visible action of the first screen.
- **Sail control (Must, Arthur 2026-12-13):** the scene’s start control is labelled **“Naviguer” / “Sail”** (not “Lever le vent”), sits under the moored boat and is the primary action of the first screen. It briefly grows then returns to its normal size to invite the click; the exact attention cue and its reduced-motion behaviour are defined in Spec 04. **Hint (mockup; brought back with the other differences on Arthur’s “Tout corriger”, 2026-12-25, README decision 105):** “Le vent se lève là où vous cliquez.” (“touchez” on a touch screen) stands beside the pointer that the demonstration draws (Spec 04), as long as the demonstration lasts. Nothing shows it in reduced motion, where there is no demonstration. The starting place is named “Port de départ” in the scene.
- Availability line (one line, same data as Spec 09) under the CTAs: **kept (Arthur, 2026-12-16)**, on wide screens; on phones the Contact section carries it.
- Text sits on flat sky areas of the scene with AA contrast in both themes (day scene in light theme, night scene in dark theme, Spec 04). No text over the sea, the boat, or busy scene elements.
- No compass, no second boat, no extra decorative motion beyond what the scene already does.

## Interactions & states
- Raising the wind from the starting step moves the boat to the first path step **in place**.
- **Identity after departure (Must, Arthur 2026-12-13):** the name **stays at the departure port**. The identity layer belongs to the starting place, like the harbour’s sign: when the boat leaves, the name and the sail control slide away with the pier and fade out by mid-crossing, and are not shown at other steps; sailing back to the start brings them back. “Contact me” and “CV” keep a permanent home in the header from 75rem (Specs 01, 16), so they stay reachable during the voyage. Exact look of the sign and its parallax plane come from the playable prototype and the mockup.
- Proposal being prototyped with Spec 04: at the quay the scene shows only the identity layer and the sail control (no mini-map, legend or arrows); they appear at the first gust, when the step text comes in.
- The identity layer replaces the starting step’s own text in Spec 04; the starting step has a single sail control. The identity block never sits behind the sails at rest.
- CTAs work in both themes and both languages.
- The production placeholder guard (Spec 14) ensures the contact e-mail and CV exist before release, so no disabled CTA ships.

## Mobile / touch / keyboard
- Below the scene’s wide layout breakpoint (75rem, Spec 04), the identity layer sits in a zone at the **top of the banner** and the scene plays below it. On phones with a short visible height the hero may exceed the first screen: name, CTAs and sails must stay visible; “Naviguer” may need a slight scroll. The scene’s height on phones is Spec 04’s. CTAs wrap and stay 44px high.
- Reading and tab order: header, role line, name, sentence, CTAs, sail control, then the scene’s own controls (Spec 04).

## Reduced motion
- Same identity layer, which simply disappears (no scroll) when leaving the start and reappears on return; the scene follows Spec 04 (static illustration, instant step change, visible notice that animations are off).

## Performance
- The hero is the LCP area. The identity text **must** be server-rendered HTML that paints before the scene’s drawing code runs; the scene must not delay or shift it (Spec 18). No large image required.

## Data expected
- `name`, `role`, `location`, `summary` (`[PLACEHOLDER]` allowed in dev)
- CTA labels; availability fields shared with Spec 09; CV file per locale (Spec 16)

## Acceptance criteria
- On first load, the boat scene and Arthur’s identity are both visible above the fold, desktop and mobile.
- Identity is communicated without invented biography claims.
- CTAs reach the projects anchor, the Contact section (animated travel) and the CV; the sail control starts the voyage from the starting step.
- Correct in light/dark and fr/en; text AA on the scene in both themes.

## Dependencies
Specs 01, 04 (scene, wind, timeline, anchors), 09, 11, 12, 16, 18.
