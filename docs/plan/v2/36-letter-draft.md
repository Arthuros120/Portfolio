---
title: "First draft by a language model"
id: V2-36
issue: 254
labels: [phase-6, feature]
milestone: "Lot 2"
depends_on: [V2-35]
branch: feat/254-letter-draft
---

# First draft by a language model

**Goal.** A first draft that Arthur corrects, never a letter sent as is.

**Specs:** 21, 26. **Depends on:** V2-35 Letter editor and print view.
**Boards:** `AdminLettreIA`.
**Needs from Arthur:** provider and budget.

## Scope
- `buildDraftRequest(offer, facts, locale): DraftRequest`, pure, built from the offer and the content files only.
- One call from the server, no tool, answer handled as plain text; 20 drafts a day counted in a transaction; entry in the audit log without the content.
- Banner “à relire” and box to tick before any export. Without a key the button is absent.
- Read again the prices, the retention of the provider and the current model on the day of the work.

**Files:** `server/utils/letterDraft.ts`, `server/api/admin/letters/[id]/draft.post.ts`, `test/server/letterDraft.test.ts`

## Acceptance criteria
- [ ] The request never holds the name, the address or the notes of a contact, nor anything of `legal.yaml`.
- [ ] A refusal, a cut answer and a timeout leave the letter as it was.
- [ ] An offer that contains instructions gives plain text and nothing else.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/254-letter-draft` to `dev`, titled in Conventional Commits and ending with `(#254)`.
