# Spec 26 — Cover letters

> Status: **V2 (Lot 2), awaiting Arthur’s review (2026-12-22).** Written from his message of 2026-12-22: “dans la v2 prend en compte la création de lettre de motivation”, after the one of 2026-12-18 recorded in Spec 21. Items marked **Recommendation (V2)** are this spec’s own choices. No mockup board yet.

## Final need
From the private area, Arthur writes a cover letter for one offer, starting from what the site already knows about him, and downloads it as a PDF that matches his CV.

## Behaviour (Must)
- A “Lettres” screen in the private area lists the letters; “Nouvelle lettre” opens the composer. A letter can also start from a contact sheet (Spec 22), which fills in the company, the person and the language.
- Arthur types or picks: the company, the position, the person addressed (optional), the language (French or English), the reason for this company. He then picks the steps and projects to put forward, from `path.yaml` and `projects.yaml`.
- The composer lays out a draft from a template: opening, what he brings (the chosen steps, in the words of the content files), why this company (his own text), closing. Every paragraph stays editable, with the preview beside it.
- **Never invent facts (Must):** the draft only holds the content files and what Arthur types. A part left empty shows a visible placeholder, and the PDF cannot be made while one remains.
- **One page, A4.** An overflow is reported and never cut silently; the type does not shrink below 10 pt.
- Two styles, as the CVs (Spec 23): the site style and a plain one for application forms. Text can be selected; title, language and author are set.
- **Privacy (Must, as Spec 16):** no postal address nor phone number by default. A letter is not public, so he may type them into one letter; they are never saved in the repository.

## How it is built
- The PDF is made on request, unlike the CVs, which are built in CI. **Recommendation (V2):** a page with a print stylesheet, saved with the browser’s own “Save as PDF”: no new dependency and no browser in the production image. Limit: the file name and the document details depend on the browser.
- The letter reuses the components and the print styles of the CVs.

## Storage (Must)
- Table `letters`: contact (optional), company, position, language, style, content, state (`draft`, `final`), created, updated. Same access control, audit and deletion rules as the mails (Spec 21).
- **Recommendation (V2):** the text is stored, not the PDF. Deleting a contact deletes its letters; a letter with no contact is deleted after three years without a change.

## Open questions (ask Arthur)
- Drafts proposed by an AI model from the text of the offer: not included. It would add a provider, a key, a cost and a data transfer.
- Attaching the letter to an outreach e-mail (Spec 22), or download only.
- A Word version (`.docx`).
- The wording of the French and English templates: his to validate.

## Acceptance criteria
- A letter started from a contact has its company, person and language filled in.
- A placeholder left in the letter blocks the PDF; an overflow is reported.
- The PDF has one page and selectable text in both languages and both styles.
- Without a session, the screen and its routes are refused (Spec 21); public pages get no extra JavaScript.

## Dependencies
Specs 11, 14, 16, 18, 21, 22, 23.
