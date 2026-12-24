---
title: "Show both languages in the header"
id: V2-46
issue: 273
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-02]
branch: feat/273-language-control
---

# Show both languages in the header

**Goal.** A visitor sees at once which language they read and which one a click leads to.

**Specs:** 01, 11, 12, 13. **Depends on:** V2-02 Compare each screen with its board in CI.
**Boards:** `EtatAccessibilite`, `MainSombre`, `Tablette`.

## Scope
- "FR" and "EN" side by side in one group named "Langue" / "Language". The current one is filled, is not a link and carries `aria-current="true"`; the other is a real link to the equivalent page, with `lang`, `hreflang` and the language's own name.
- Today it is one button that calls `setLocale`. The link must still store the choice in the cookie, so that detection never runs again, and keep the query and the anchor.
- The "Langue" row of the phone menu does not change.

**Files:** `app/components/layout/LangSwitch.vue`, `i18n/locales/fr.json`, `i18n/locales/en.json`, the e2e test of the language

## Acceptance criteria
- [ ] The link works without JavaScript; with it, the choice survives a reload.
- [ ] An open details window (`?project=`, `?step=`) stays open in the other language.
- [ ] Target of 44 px; the header stays on one line from 75rem, in both languages and at the three text sizes.
- [ ] The three boards pass the gate.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/273-language-control` to `dev`, titled in Conventional Commits and ending with `(#273)`.
