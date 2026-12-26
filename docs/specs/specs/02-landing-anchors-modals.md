# Spec 02 — Landing anchors & modal system

## Final need
The site is one landing experience. Richer views open as modals. URLs are **reproducible, readable, and meaningful**, and history stays coherent.

## Visual result
- One continuous page with clear section anchors.
- Modals: centered or large panel over a dimmed backdrop; no glow edges; clear close control. **Arthur, 2026-12-17 21:10, on the mockup v8: “rework the modals as well”** (his screenshot: the step modal as a pale glass box with a thick blue outline, the page showing through). **Recommendation (mockup v9), replacing the liquid glass:** solid paper, larger radius, no outline but a hairline and one deep soft shadow; the head is a band of sea with a wavy bottom edge, the same as the step cards, holding the kind, the title (title typeface) and the organisation, with the close button as a round white button; dates and place as chips; the recommendations sit in a tinted footer, their quotes as speech bubbles; the backdrop is a night blue with a slight blur. The project modal and the step modal share it. Phones: full screen, as before.
- Focus moves into the modal; background does not scroll.

## URL scheme (Must)
- **Section anchors** use the hash: `/#projects`, `/en#path`. **Confirmed by Arthur (2026-12-16):** the same English ids in both locales, so that switching language keeps the place: `path`, `projects`, `skills`, `about`, `recommendations`, `posts`, `contact`.
- **Modals** use readable query parameters named after what they open:
  - project: `?project=monorga`
  - image inside a project: `?project=monorga&image=2` (1-based position in the project bento)
  - path step: `?step=<id>`
  - interest story (if added later): `?interest=<id>`
- Ids are human-readable kebab-case slugs from YAML (`monorga`, not `p_17`), unique per type, stable over time.
- Locale prefix composes naturally: `/en?project=monorga&image=2`.
- Unknown or invalid ids: do not open anything, remove the invalid parameter with `replace` (no new history entry), no error, no crash.
- Canonical URL of the page ignores modal parameters (Spec 15).
- **V2 (Spec 29, validated on 2026-12-24):** a deep link keeps its address and gains its own preview when it is shared (the title and the summary of the project or of the step, and for a project its own image). Nothing above changes.

## Interactions & states
- **Must:** opening a detail view uses a modal, not a separate content page.
- **Must:** opening a modal pushes a history entry; Back closes it and restores scroll position and focus.
- Forward after Back re-opens it.
- Lightbox above a project modal pushes its own entry; Back closes the top-most layer first.
- Switching image inside the lightbox (next/previous) **replaces** the entry rather than pushing one per image, so Back still closes the lightbox.
- Esc closes; backdrop click closes; explicit close button always present; focus returns to the opener (**validated by Arthur, 2026-12-16**).

## Animated travel to Contact and back to the scene (Must, Arthur 2026-12-16)
- **Every move to the Contact anchor, and every return to the scene, is animated and recalls the boat scene.** This covers every Contact action of the page (header, hero, final port of call, menu, “letter on request”) and the “Back to the scene” control (Spec 01). The other anchors keep the plain smooth scroll of Spec 01.
- **Recommendation (mockup v3):** the sea rises over the page, the boat crosses it, the page moves to its destination behind the sea, then the sea goes down. Towards Contact, the visitor then sees the boat **arrive at the port** of the Contact section (Spec 09). The return plays the other way and ends on the scene, at the top of the page. Duration follows the distance, between about 1.1 s and 2.4 s.
- The destination stays a real link (`#contact`, top of the page): the address bar and the history behave as for any anchor, and the link works without JavaScript.
- Focus lands where the travel ends: on the Contact section’s title, or on the main content at the top of the page. The travel layer is decorative, hidden from assistive technology, and never traps focus or pointer.
- **Should:** a second activation or Esc ends the travel at once, at its destination.
- Reduced motion (system setting or the panel’s toggle, Spec 13): no travel, an instant jump, same focus rule.
- Transform and opacity only, no layout animation, no added library (Spec 18).
- **Built (issue 180, decision 75, mockup board Main `travel` and `.totop`):** the scene's own anchor (`#path`, the “Parcours” link) is a return to the scene too, so it raises the sea as well. On the home page, once the path section is above the screen, a floating “Retour à la scène” pill shows at the bottom right (boat and label; the boat alone on phones, the name kept for assistive technology) and travels back to `#path`. Dialogs and menus open as in the mockup (`.ovl`, `.dlg`, `.pp`): the backdrop fades in and the panel rises a little in 0.16 s; a tool's tip slides up (`.sk-tip`). Everything stops under reduced motion. The header marks the link of the section being read (`.navl.cur`, `aria-current`; “Plus” when the section is under it); the floating return steps aside over the footer, which has its own link.

## Wave between two pages (Must, Arthur 2026-12-26)
- **Arthur's words: “add a wave animation when the page changes”.** The sea of the travels rises over the whole window, the page changes behind it, then the sea falls on the new page.
- **Built (decision 117), to confirm by Arthur:** it plays for every change of address on the public site: home page, legal notice, the way out of an error page, and the change of language. Anchors and dialogs stay on the page and have none; the private area and the pages to print have none.
- The page never changes in plain sight: the navigation waits for the wave (about 0.6 s), while the next page loads. The wave falls (0.6 s) once the new page is painted, or after 5 s on a slow network.
- Every link between two public pages goes through the router (`NuxtLink`): the footer, the header, the phone menu and the wordmark too. A plain link loads the whole site again and shows no wave. The focus then lands on the title the link led to, or on the page's content.
- Back and Forward play it too, except when the browser has drawn its own animation (the swipe of Safari).
- Decorative: hidden from assistive technology, no pointer. Reduced motion (system setting or the panel's toggle, Spec 13): no wave, no wait.
- Transform only, no added library (Spec 18).

## Mobile / touch / keyboard
- Full-screen sheet under a breakpoint (**Recommendation**).
- Focus trap while open; restore focus to opener on close.
- Scrollable modal body without scrolling the page behind.

## Implementation guidance
- Use the Nuxt UI modal/slideover components and the router query; do not build a custom dialog or history manager.

## Reduced motion
- Short opacity/transform transitions; non-essential motion off under reduced motion.

## Acceptance criteria
- A cold deep link (`/en?project=monorga&image=2`) opens the right modal and image after load.
- Back/forward match user expectations; no stuck scroll lock.
- Copying the address bar at any time reproduces the same view.
- Dialog semantics (`role="dialog"`, labelled) for screen readers.
- A Contact action plays the travel and ends on the Contact section with focus on its title; “Back to the scene” ends at the top of the page; under reduced motion both jump at once.
- Between two public pages the wave hides the change, then goes away; under reduced motion the page changes at once.
- Covered by Playwright smoke tests (Spec 18).

## Dependencies
Spec 01; used by Specs 04–10 where details open; Spec 15 (canonical).
