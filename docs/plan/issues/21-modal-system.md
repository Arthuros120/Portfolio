---
title: "Modal system with readable URLs"
labels: [phase-1, feature]
milestone: "Phase 1 — Shell"
depends_on: [13, 15]
branch: feat/21-modal-system
---

# Modal system with readable URLs

**Goal.** Detail views open in modals whose state lives in the URL.

**Specs:** 02 (in `docs/specs/`). **Depends on:** #13 Design tokens, #15 French and English, language detection.

## Scope
- Solid-paper dialog with the sea band (mockup v9), built on Nuxt UI / native dialog
- Query parameters `?project=`, `?step=`, `&image=`; push a history entry, Back closes
- Escape, close button and outside click close; focus returns to the trigger
- Scene animation pauses while a modal is open (hook for #23)

## Acceptance criteria
- [ ] Deep link opens the modal on load; Back restores scroll and focus
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
