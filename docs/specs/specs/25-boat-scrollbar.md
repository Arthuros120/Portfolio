# Spec 25 — The boat as the page’s scrollbar

> Status: **validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-21); one point decided the same day: the boat comes on top of the browser’s scrollbar (decision 70).** Written from his message of 2026-12-21: “Dans la V2 fait en sorte que le bateau qui défile soit comme un ascenseur de la page, il permet de monter et descendre de droite à gauche comme l’ascenseur d’une page, si ça pouvait être l’ascenseur cela serait cool”. V2. The mockup V2 (page “V2 : ascenseur”) gives the look. Items marked **Recommendation (V2)** are this spec’s own choices: follow them unless he says otherwise.

## Final need
The small boat that follows the page under the header (Spec 12, “The boat that follows the page”) stops being a picture of the scroll position and becomes a way to change it: pulling it to the right goes down the page, to the left goes back up, as a scrollbar would.

**Reading (Recommendation (V2), not confirmed by him):** “le bateau qui défile” is that docked boat, not the sailing boat of the scene (Spec 04), which keeps its own travel between steps.

## What does not change (Must)
- At rest the docked line and its boat are the ones of V1: same place, same size, same colours, and nothing moves by itself (“pas de régression physique”). A visual comparison of the docked header against V1 guards it.
- The boat still follows the page when the reader scrolls with the wheel, the keyboard, a finger or an anchor link, with the same mapping as Spec 12: the start of the line at docking, its end at the bottom of the page.
- The rules of docking (when the line docks, what undocks it, the thin band below 40rem) stay those of Spec 12.

## The control (Must)
- **Pull the boat.** With a mouse, a pen or a finger the boat is dragged along the line and the page follows at once, without easing: the position of the boat is the share of the page, by the mapping above read the other way. Grabbing the boat never makes the page jump. The pointer is captured for the time of the drag, so the drag goes on outside the line; releasing leaves the page where it is.
- **Click or tap the line.** The page goes to the place clicked and the boat sails there. This is also the way to use it without dragging (WCAG 2.2, 2.5.7). The move is smooth, or immediate under reduced motion.
- **Direction:** right is down the page, left is up, in both languages.
- **Hit area:** 44 px by 44 px around the boat for a finger, 24 px at least for a mouse (WCAG 2.2, 2.5.8), and never over a control of the header. On the phone band, which touches the top of the screen, the area grows downwards.
- **Phones:** the line stops 24 px before each edge of the screen, away from the “previous page” gesture of the system; a sideways move on the band pulls the boat, a vertical one scrolls the page as usual (`touch-action: pan-y`).
- **Keyboard: nothing new.** Space, Page Up, Page Down, Home, End and the arrows scroll the page as the browser does, and the boat follows. Like the browser’s own scrollbar, the boat takes no place in the tab order.
- **Assistive technology:** the line stays decorative and hidden, as in V1; headings, landmarks and the menu are the ways to move. No `role="scrollbar"`: an exposed scrollbar would have to be operable from the keyboard and would add a tab stop to every page for no gain.
- **Without JavaScript** the line does not dock (V1) and nothing is offered to drag; the page scrolls with the browser’s bar.

## Section marks (Should, Recommendation (V2))
- While the pointer is over the line, during a drag and under a finger, a small buoy marks where each section of the page starts, and a label under the boat names the section it is in (“Projets”). At rest they are not shown.
- The names are those of the menu, through the i18n keys already used there. The positions are read from the page, not typed.
- The label never leaves the screen and never covers a control of the header.

## The browser’s own scrollbar (Must)
**Decided by Arthur (2026-12-21, decision 70): the boat comes on top of the browser’s scrollbar, which stays.** His wish was that the boat be the scrollbar (“si ça pouvait être l’ascenseur”); asked on a card with both ways and what each implies, he chose “En plus de la barre du navigateur”.

- The browser’s bar is never hidden, restyled or resized by this feature. Nobody loses a habit, there is nothing to restore in special cases, and on macOS, iOS and Android the browser’s bar is already hidden at rest, so the boat is what is seen there.
- **Not chosen, kept for the record:** hiding the browser’s bar on the pages that have the docked line. What it would have implied:
  - With a mouse on Windows or Linux the bar on the right is gone: the reader has to find the boat. Wheel, keyboard and touch are unchanged.
  - The browser’s bar coming back by itself while the line is not docked (top of the page), without JavaScript, in the forced colours mode of the system, and through a setting of the accessibility panel (Spec 13).
  - Hiding and showing it without moving the page sideways.
  - Pages without the docked line (legal notice, error pages) and scrolling areas inside the page (modals) keep their bar.

## Performance (Must)
- No new dependency; a few pointer listeners, attached only while the line is docked.
- While dragging, one scroll write per animation frame at most; nothing is read from the layout inside the pointer handler.
- Budgets of Spec 18 unchanged; the interaction stays under the 200 ms of a good INP.

## As built (#255)
- `useHeaderDock.ts` still places the line and the boat; `BoatScrollbar.vue`, whose code is loaded when the line first docks, lies over it and `useBoatScrollbar.ts` turns the pointer into a place in the page.
- A press on the boat keeps the gap between the pointer and the boat, so taking it moves nothing. A press beside it sails there with the browser’s own smooth scrolling, which any wheel, key or finger stops; a move of the finger after that press pulls the boat.
- Pulling the boat, or pressing the line, ends a travel of the scene in progress.
- On phones the line and its boat now start 24 px from each edge, at rest too: the only change to the V1 at rest, asked by “Phones” above.
- The area of the line is 24 px high for a mouse, less above when a control of the header is closer (very large text): the boat keeps its 44 px for a finger, below the line.
- Section marks and label are built, shown as described above (README decision 111, to be confirmed by Arthur).

## Data expected
- No content file. Labels from the menu’s i18n keys.

## Open questions (ask Arthur)
- The section marks and the label: wanted, or the bare line.
- The reading of “le bateau qui défile” above.

## Acceptance criteria
- Dragging the boat from one end of the line to the other scrolls the whole page; releasing it leaves the page there (Playwright, mouse and touch, 320 px to 1920 px).
- A click at a point of the line brings the page to that share of its length, within 1 %.
- At rest the docked header is identical to V1 (visual comparison, light and dark).
- Wheel, keyboard and anchor links still move the boat; the tab order of the page has no new stop; axe finds nothing.
- Under reduced motion nothing glides.
- The browser’s scrollbar is there and works as before on every page, with and without JavaScript.

## Dependencies
Specs 01, 04, 12, 13, 18.
