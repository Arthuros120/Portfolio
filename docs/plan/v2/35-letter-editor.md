---
title: "Letter editor and print view"
id: V2-35
issue: 253
labels: [phase-6, feature]
milestone: "Lot 2"
depends_on: [V2-27, V2-32, V2-34]
branch: feat/253-letter-editor
---

# Letter editor and print view

**Goal.** What Arthur reads is what prints.

**Specs:** 23, 26. **Depends on:** V2-27 CV pages in the two styles, V2-32 Write, check and send an e-mail, V2-34 Letters and base paragraphs.
**Boards:** `AdminLettre`, `LettreSite`, `LettreSobre`, `LettreAnglais`, `AdminLettreMobile`.
**Needs from Arthur:** print view or download button.

## Scope
- Fields on the left, real A4 page on the right with the components of the CVs, saved as he types, facts of his path to insert.
- One page: measured at each change, the message says how many lines are too many.
- Print view of its own and the print dialog of the browser; proposed file name of Spec 26.
- “Reprendre le texte de la lettre” in the composer of V2-32.

**Files:** `app/pages/admin/lettres/[id].vue`, `app/pages/admin/lettres/[id]/imprimer.vue`, `app/components/letters/`, `test/e2e/admin-letters.spec.ts`

## Acceptance criteria
- [ ] The five boards pass the gate.
- [ ] Printed at the upper bounds, the PDF has one page with selectable text. Checked by hand in Safari and Chrome on his Mac: no header added by the browser.
- [ ] A connection lost while typing loses no text: the screen says that it is not saved and tries again.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/253-letter-editor` to `dev`, titled in Conventional Commits and ending with `(#253)`.
