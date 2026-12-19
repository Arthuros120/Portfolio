# Spec 08 — About & interests (including professional DJ)

## Final need
Humanize the profile: sailing and other interests, plus professional DJ identity.

## Visual result
- **Title (Must, Arthur 2026-12-17, his words):** “En dehors du code et de la gestion de projet”.
- **Photos (Must, Arthur 2026-12-16 and 2026-12-17):** photos of Arthur in this section, **several, as a carousel**, `[TO PROVIDE]`, optimised at build, each with a real text alternative. **Recommendation (mockup v4):** three photos, previous and next buttons, a “1 / 3” counter, swipe on touch screens, no autoplay; with one photo only, the controls disappear. **On phones the carousel is centred horizontally** (his comment of 2026-12-17: “align it horizontally on smartphone”, read as centred).
- The “About” text is written by Arthur later (`[TO PROVIDE]`).
- Interest cards: sailing, combat sports (jiu-jitsu, boxing), climbing, **entrepreneurship** (it replaces video games, Arthur 2026-12-17), DJ.
- **Each card has one simple illustration (Arthur, 2026-12-17, after four tries: the climbing scene of the mockup v3 was poor; he was told that the v4 scenes “still look too AI”; the v8 windows on the sea and the v9 ink stamps did not satisfy him; 21:48: “a simple illustration, little information, like the detail of the boat for example”).** **Must:** simple, little information, not a generic flat vector icon. **Recommendation (mockup v10; my reading of “the detail of the boat”: the scene’s sailing boat drawn alone, as on the Illustrations board):** one object per card, drawn like the scene’s sailing boat: flat fills in the boat’s colours (mainsail, jib, hull, window, so they follow the theme), no outline, no text, no scenery, the accent colour only where there is light; the same frame for the five, so they share one scale, on a pale wash panel. Objects: the sailing boat; a boxing glove; a carabiner; a small shop with a striped awning (entrepreneurship); a turntable seen from above, with plinth, record, tone arm and a lit light (redrawn after his “not a fan” of 22:13). On hover or focus of the card the object lifts slightly and the boat rocks; nothing moves by itself. The earlier tries are described in the README, decisions 26 to 28.
- DJ presented as **professional** (Arthur has made it a profession; the club is **Warehouse Nantes**, given by Arthur on 2026-12-16). The DJ activity appears twice, as an interest card here and as a step of the path, the card linking to the step: **kept (Arthur, 2026-12-16)**. **Recommendation (mockups v4 to v10):** the DJ card spans the grid, with its sentence (“DJ professionnel : j’en ai fait un métier, jusqu’à mixer au Warehouse, à Nantes.”, to validate), a link to its step and a link to the Instagram account.
- Optional future media (posters, night photos) as `[TO PROVIDE]` assets — not required to ship the section shell.

- **Built (#35):** the about text and the photos are fields of `content/interests.yaml` (`about`, `photos`: a list of `{ image: /about/…, alt }`, or `[TO PROVIDE]`, then three dashed frames stand in). The carousel is a scroll-snapped strip with two buttons (focusable at either end, `aria-disabled`) and a live “1 / 3” counter; photos load lazily. The DJ card is the one with a `step`: its step link opens the step's details. The section hydrates at the first pointer, focus or key on it (Spec 18).

## Interactions & states
- Mostly static; cards may open a short modal if longer stories are added later.

## Mobile / touch / keyboard
- Responsive card grid; illustrations decorative with adjacent text (no information carried by a drawing alone).
- The carousel works with the keyboard (its buttons), announces the position as text, and does not trap the page scroll on touch screens.

## Data expected
- Interest entries with title + blurb placeholders.
- DJ fields: status professional, club name, link to the DJ Instagram account (Spec 10), genres `[PLACEHOLDER]` if needed.

## Acceptance criteria
- Section renders with placeholders in development without looking broken; production follows the placeholder guard (Spec 14).
- No private life details.
- fr/en keys complete.

## Dependencies
Specs 11, 12, 14.
