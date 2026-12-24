---
title: "Name the three text sizes"
id: V2-47
issue: 274
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-02]
branch: feat/274-text-size
---

# Name the three text sizes

**Goal.** The three sizes can be told apart at a glance in the accessibility panel.

**Specs:** 12, 13. **Depends on:** V2-02 Compare each screen with its board in CI.
**Boards:** `EtatAccessibilite`, `MobileAccessibilite`.

## Scope
- Three boxes under "Taille du texte" / "Text size": the growing "A", the name (Normale, Grande, Très grande; Normal, Large, Extra large), the percentage. The current one is filled, with `aria-pressed="true"`.
- The steps (100, 112.5, 125 %) and the stored preference do not change.

**Files:** `app/components/layout/A11ySettings.vue`, `app/assets/scss/_a11y.scss`, `i18n/locales/fr.json`, `i18n/locales/en.json`, `test/e2e/a11y.spec.ts`

## Acceptance criteria
- [ ] A preference stored before the change is still applied.
- [ ] Boxes of 44 px or more, no overflow at 320 px with the largest size, in both languages.
- [ ] The current choice can be told apart without colour; axe finds nothing.
- [ ] The two boards pass the gate.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/274-text-size` to `dev`, titled in Conventional Commits and ending with `(#274)`.
