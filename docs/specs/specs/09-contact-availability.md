# Spec 09 — Contact (mailto), availability countdown & CV

## Final need
Make contact effortless and state availability clearly, with a light-hearted countdown.

## Visual result
- **Contact is the last section of the page (Arthur, 2026-12-16)**, and the place where the boat arrives: the section shows a **port of the boat scene**, and after the animated travel of Spec 02 the boat sails in and moors there (**Recommendation**, mockup v3, for the drawing; the animated arrival answers his request of 2026-12-16).
- **Full page, no frame (Must, Arthur 2026-12-17: “do not make a framed box, make a full page”).** Nothing boxes the section itself. **Arthur, 2026-12-17 evening, on the mockup v7: in the contact area “the gaps are too large”** (his screenshot, on a wide screen: the port scene stopped short of the screen edges like a pale box, and a tall empty band separated it from the title). **Must:** no large empty gap between the scene and the text, at any screen width. **Recommendation (mockup v8), which replaces the one-screen height of the mockup v4:** the port scene runs from one edge of the screen to the other and grows with the width; the title and the card follow it closely; the section is as tall as its content and the sea darkens towards the footer.
- Clear statement: open to interim, freelance/prestation (micro-enterprise), CDD, CDI. **Recommendation (mockups v5 to v10):** the title “Prochaine escale : chez vous ?”, then two sentences to write (what he is looking for, what he brings, `[TO PROVIDE]`), the availability with its countdown, the four kinds of contract as chips, “Écrivez-moi” above the address, and the CV action with its update date (“Mis à jour le [date]”, Spec 16).
- Availability line: interim until **2 April 2027** (content field-driven).
- Countdown text: the validated wording below (i18n). The wording **Must** fit both employers and freelance clients (avoid “join your team” only).
- Button “Écrire un e-mail” / “Write an e-mail” → `mailto` with **pre-filled subject and body** (fr/en variants).
- “Download CV” action (Spec 16).
- **Public e-mail (Arthur, 2026-12-16):** his usual address, which he chose to publish. It is shown in clear under the button and lives in the content only, never in this pack.
- **Recommendation (mockup v3):** “Écrire un e-mail” opens the `mailto` and shows the pre-filled draft (subject and body) in the page; a **copy the address** button serves visitors without a mail client; a message in a bottle leaves the port as the answer to the click.
- Countdown wording and behaviour **validated by Arthur (2026-12-16)**: “Disponible dans N jours”, then “Disponible dès maintenant” after the date.

- **As built (#38, decision 45):** the section is as tall as its content; the two sentences are `contact.intro`; “Écrire un e-mail” is a real `mailto` link that also shows the draft and sends the bottle; the boat leaves the port when the travel to the contact starts and sails in when it lands (moored without JavaScript and with reduced motion); the Contact button of the final port of call pulses softly.

## Interactions & states
- **No hydration mismatch:** the statically generated HTML shows the **date** (“available from 2 April 2027”); the day count is computed client-side after hydration and replaces or complements it. No build-time day count baked into HTML.
- Day count computed in **Europe/Paris** time zone, whole days, no seconds ticking.
- After the date: show an “available now” message (also the server-rendered fallback logic).
- No contact form, no backend mail API.
- `mailto` subject/body properly URL-encoded.

## Mobile / touch / keyboard
- Mailto button is a normal focusable link.
- The port, the boat and the bottle are decorative: hidden from assistive technology, still under reduced motion (the boat is already moored).
- Countdown not in a live region (no repeated announcements).

## Reduced motion
- No digit-slot spinning animations.

## Data expected
- `availability.until` (ISO date), `availability.openTo` list
- `contact.email` (given by Arthur on 2026-12-16; blocked in production while a placeholder, Spec 14)
- `contact.subject` / `contact.body` per locale

## Acceptance criteria
- No form posts anywhere.
- Countdown correct across locales and around midnight Paris time; “available now” after the date.
- No console hydration warning on this section.
- Production build fails if the email is still a placeholder (Spec 14).

## Dependencies
Specs 01, 03, 11, 14, 16.
