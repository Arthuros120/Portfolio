# Spec 13 — Accessibility, responsive, accessibility panel

## Final need
Accessibility is a first-class feature, **designed in from the start** (tokens, components, content), not a polish pass. Layout is mobile-first.

## Visual result
- Comfortable reading measure; no horizontal page scroll.
- Discrete **accessibility control** in the header opening a small panel (**Must**) with:
  - dyslexia-friendly font toggle (**Recommendation:** Atkinson Hyperlegible, lighter than OpenDyslexic)
  - text size adjust, three steps (100, 112.5 and 125 %). **Three named choices (Arthur, 2026-12-24: “le menu accesibilité est pas claire pour les tailles de police”; decision 99):** as built, three round buttons held an “A” of 13, 17 and 22 px, which read as the same letter three times. The choices now sit side by side under the title “Taille du texte” / “Text size”, each a labelled box: an “A” that grows clearly from one box to the next (14, 21 and 30 px in the mockup), a name (“Normale”, “Grande”, “Très grande” / “Normal”, “Large”, “Extra large”) and the percentage. The current choice is filled with the primary colour and carries `aria-pressed="true"`; the group takes its name from the title; each box is at least 44 px high. Boards `EtatAccessibilite`, `MobileAccessibilite`. **Validated by Arthur as drawn on the mockup (2026-12-24, decision 100):** the three boxes and their names. (2026-12-16, Arthur: an “A” of growing size so that the steps can be told apart; the names and the percentage complete it.)
  - stronger contrast mode (**Should**)
  - reduce motion toggle that mirrors `prefers-reduced-motion` (**Recommendation**)
- Panel closes neatly; choices persist across visits (**Must**) and apply before first paint (no flash), like the theme. Its behaviour is **validated by Arthur (2026-12-16)**; its trigger looks selected while it is open (Spec 01).
- **Text size reflows the layout (Must, Arthur 2026-12-16, following the mockup’s recommendation):** at a larger step the page reorganises as it does under browser zoom (the header folds into its menu earlier, grids lose columns): no two-line header, no horizontal scroll. Media queries do not follow a font size set by the page, so this needs container queries or an equivalent (**Recommendation**).
- **Stronger contrast (accepted by Arthur, 2026-12-16):** texts, borders and underlined links change; the drawn scene keeps its palette, since everything it says also exists as text.
- **No sentence about storage in the panel (Arthur, 2026-12-16)**; a “Réinitialiser les réglages” / “Reset settings” action takes its place (**Recommendation**, mockup v3). Storage is explained in the legal notice (Spec 17).

## Built in from day one (Must)
- Panel options work by switching design tokens (Spec 12), not per-component code.
- The dyslexia font is **self-hosted, subsetted, and loaded only when the toggle is on** (no cost for other visitors; Spec 18).
- Every component is built and reviewed in all panel combinations from its first version.

## Interactions & states
- Full keyboard use of nav, modals, timeline controls, tooltips, lightbox, panel.
- Meaningful landmarks/headings; controls named.
- Animations (boat, wind gusts, wake, enlargements) disable under reduced motion while functions remain.

## Mobile / touch / keyboard
- Test common widths (320, 375, 768, 1024, 1440; the mockup draws 1280, 834 and 390 px, and **320 px is checked at implementation**, Arthur 2026-12-16); touch targets ≥ 44 px; sticky header does not hide section titles under anchors (`scroll-margin-top`).

## Acceptance criteria
- WCAG AA target on primary UI.
- **Lighthouse Accessibility = 100** and no axe violations on the landing in both locales and themes (Spec 18).
- Panel usable with keyboard; settings persist.
- Each text size choice shows its name and its percentage, and the current one is told apart without relying on the size of the letter.
- Timeline, projects, contact usable without a mouse.

## Dependencies
Specs 01, 02, 04, 07, 12, 18.
