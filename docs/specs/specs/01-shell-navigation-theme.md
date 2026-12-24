# Spec 01 — Shell, navigation, footer, theme

## Final need
Provide the persistent site chrome: header, main landmark, footer, language control, and theme control. Everything else mounts inside this shell on the single landing page.

## Visual result
- Clean sticky/fixed header. **Light header (Must, Arthur 2026-12-16):** the wordmark, the most interesting sections as direct links, then a **dropdown menu** for the other sections, and the controls; nothing more.
  - Wordmark **`~/arthur-hamelin`** (Arthur, 2026-12-16: the header “with the `~/`”). It leads to the top of the page; its accessible name **Should** be “Arthur Hamelin”.
  - **Recommendation (mockup v3, to be confirmed by Arthur):** direct links Path, Projects, Skills; dropdown “Plus” / “More” with About, Recommendations and Posts; a **Contact** pill; a compact “CV” action; one language button showing the other language; theme control (Light / Dark / System); accessibility panel trigger.
  - The dropdown is a disclosure button with a list of links; it closes with Esc, a click outside or a choice, and does not trap focus.
  - **Open state (Must, Arthur 2026-12-16):** a header control whose menu or panel is open **looks selected** (filled) for as long as it stays open, and exposes `aria-expanded`.
  - Full navigation from 75rem; below, a menu button. **Phone header validated by Arthur (2026-12-16):** wordmark, theme, accessibility, menu; language, Contact and CV are in the menu.
- Footer with copyright line, public social links (GitHub, LinkedIn and Instagram, given by Arthur on 2026-12-16; Spec 10), a “Source code” link (the repository is public, Arthur 2026-12-16), **legal notice link** (Spec 17), sober spacing, sky/slate palette, pill controls.
- Header **Should** expose a compact “CV” action (Spec 16) on desktop; on mobile it lives in the menu. **Validated by Arthur (2026-12-16):** “CV” alone in the header, format and size written in the contact section and the menu; the full label stays its accessible name.
- Accessibility panel trigger (Spec 13) is part of the header controls.
- No clutter, no glow, liquid-glass only if used lightly on header backdrop (**Recommendation:** subtle translucent header on scroll).

## Interactions & states
- Anchor links smooth-scroll to sections; active section state updates while scrolling. The Contact link and the return to the scene are **animated travels** (Spec 02).
- **Back to the scene (Recommendation, mockup v3):** once the visitor has left the scene, a floating “Retour à la scène” / “Back to the scene” button stays within reach; it plays the animated return of Spec 02 and hides at the top of the page.
- Theme and accessibility panels close with Esc or a click outside and do not trap focus; the phone menu does (**validated by Arthur, 2026-12-16**).
- Mobile: collapse links into an accessible menu (button, focus trap while open, Esc closes, restore focus).
- Theme: Light / Dark / System; persist choice; respect system until user overrides; avoid FOUC.
- Language switch keeps the user on the equivalent localized URL, anchor, and open modal query (**Must**, see Spec 11).
- Theme and accessibility preferences are stored in localStorage, the language in the functional cookie `lang` (Spec 11, Spec 17); no consent banner is needed for these.
- Skip-to-content link visible on focus.

## Mobile / touch / keyboard
- Touch-friendly menu toggles (≥44px targets **Should**).
- Full keyboard access: Tab order logical; Esc closes menus; visible focus rings.

## Reduced motion
- Disable smooth scrolling animation when `prefers-reduced-motion: reduce` (jump still works).

## Data expected
- Nav labels via i18n keys.
- Footer strings via i18n.
- Social URLs from content YAML with `[TO PROVIDE]` allowed.

## Acceptance criteria
- Header/footer present; theme modes work and persist across reload.
- Anchor navigation reaches each section on mobile and desktop.
- Keyboard-only users can open/close mobile nav and reach all header controls.
- No hard-coded user-facing strings outside locale/content files.

## Dependencies
GLOBAL, Spec 11 (i18n), Spec 12 (design tokens), Spec 13 (a11y), Spec 16 (CV), Spec 17 (legal).
