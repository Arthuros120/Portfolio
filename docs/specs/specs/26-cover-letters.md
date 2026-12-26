# Spec 26 — Cover letters

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-22).** Written from his message of 2026-12-22: “dans la v2 prend en compte la creation de lettre de motivation”. He had announced them on 2026-12-18 (“le site plus tard me permettra de faire des CV automatiques et lettres de motivation avec une connexion”, README decision 32); the first draft of Spec 21 had left them for later. The same day, on the card “Choisir comment naît une lettre de motivation : premier jet par IA ou paragraphes types ?”, he chose **“Premier jet par IA, relu par toi”** (README decision 78). A shorter draft of this spec, pushed the same morning with Spec 27, is merged into this one. At 12:24 he asked to see the V2 as a tool to apply (decision 79): a letter now belongs to an application (Spec 28). Items marked **Recommendation (V2)** are this spec’s own choices. Visual reference: mockup V2, page “V2 : lettres”.

## Final need
For each application, Arthur gets from the private area (Spec 21) a one-page letter that looks like his CV. It arrives already filled with what does not change from one letter to the next (who he is, his path, the company and the job), he writes what is specific to this application, and it leaves as a PDF that he attaches to an e-mail or uploads on a careers site.

## Principles
- **A letter never starts blank and never leaves without him (Must).** It is pre-filled; Arthur reads and edits it; the export is his gesture, and so is the e-mail of the application that carries its text (Spec 22; his choice of 2026-12-22).
- **Never invent facts** (GLOBAL content policy): what the letter says about him comes from the content files (Spec 14); everything else is typed, or accepted, by him. A field left in square brackets blocks the export, as in the e-mail composer (Spec 22).
- **One page, always** (below).
- **Privacy as on the CVs (Spec 23):** no postal address, no personal phone number, no birth date; the public contact e-mail, the city, the site.
- The person a letter is addressed to is a contact like the others: the personal-data rules of Spec 21 apply to the letter.

## What a letter holds (Must)
| Part | Where it comes from |
|---|---|
| Sender: name, role, city, public e-mail, site | `profile.yaml`, `contact.yaml`; not editable in the letter |
| Recipient: company; the person’s name and role when known; city | The application (Spec 28) and its main contact, or typed |
| Place and date | The city of `profile.yaml` and the day of the export, written in the language of the letter; editable |
| Subject line | “Objet : candidature au poste de …” and the reference of the offer, from the job of the application; editable |
| Greeting | A default per language (“Madame, Monsieur,” / “Dear Hiring Manager,”); editable |
| Body | Three to five paragraphs of plain text (line breaks kept, no HTML, no Markdown) |
| Closing formula, name, “Pièce jointe : CV” | A default per language (“Yours sincerely,” in English); editable. The name is typed text: no image of a handwritten signature (**Recommendation (V2)**) |

- French or English, each with its conventions (date format, greeting, closing, “Objet :” / “Re:”). The language is the contact’s by default.
- A letter belongs to **one application** (Spec 28), which gives it the company, the job title, the reference of the offer and the person; an application has one letter at most.

## Starting points (Must)
1. **From the sheet of an application**, “Lettre”: the company, the job, the person and the language are filled in.
2. **Base paragraphs** (“Paragraphes types”): paragraphs Arthur saves once per language and per part (opening, path, motivation, closing), one marked as the default of its part. A new letter takes the defaults; `[entreprise]` and `[poste]` in a base paragraph are replaced by the company and the job of the letter.
3. **“Dupliquer”** the letter of another application, for a job close to it.
- **How it is built (#252, 2026-12-25; choices to confirm, README decision 108):**
  - The body has one field per part, in the order opening, path, motivation, closing; an empty one is not printed, and a blank line inside a field starts a new paragraph. The motivation has no default: it is written each time.
  - `[poste]` is written inside a sentence as “chef de projet IT”, and “de” is cut before a vowel (“le poste d’ingénieur”). Any other field in brackets stays for him to fill.
  - The first paragraphs, in both languages, come with a migration of the database: production has them from its first day, and he changes them on the screen.
  - A copy is a draft in the same language and style, to read again. Its subject, address, opening and closing take the names of the new application, its greeting is the default one, and the name of the first person becomes `[destinataire]`. “Parcours” is left alone but for that name, since it says who he is. In “Motivation” the company changes and the job becomes `[poste]`.
  - The place and the date are written at the export.
- **How the editor is built (#253, 2026-12-25; choices to confirm, README decision 112):**
  - What is typed saves itself, 600 ms after the last key. When the connection is lost, the text stays on the screen, the area says so and tries again by itself; the letter cannot be left while something is unsaved. A text typed over a letter that changed elsewhere since (another tab, a person deleted) is refused: he reads the letter again.
  - The company, the job and the recipient are read from the application and changed there; a draft follows its main person until it leaves. The page shows today’s date; the export writes it.
  - Any change makes an exported or sent letter a draft again. “Marquer envoyée” appears once the letter was exported.
  - Changing the language swaps the default subject, greeting and closing formula; what he wrote is not translated.
  - The first export of a draft adds the step “Lettre de motivation exportée” to its application. The server refuses the export of a letter with a missing recipient or motivation, or a bracket left; only the browser can measure the page, so the print view refuses to print one that is too long.
  - “Lettre” on the sheet of an application, and of a person for the latest application, opens the letter, or creates it first.
  - “Reprendre le texte de la lettre”, in the composer, adds the paragraphs under what is typed, never the subject, the greeting or the closing formula: the e-mail has its own. The letter is marked as sent when it was ready to leave and at least one of its paragraphs (40 characters or more) left unchanged in that e-mail.
- **Should:** a panel “Faits de mon parcours” beside the editor lists facts read from the content files (current role and employer, studies, availability date, the steps of `path.yaml` and the projects of `projects.yaml`, the highlighted ones first) with the file each comes from; “Insérer” copies one at the cursor, so he picks what to put forward. It is the letter’s counterpart of the “En bref” block of the e-mails.

## Draft proposed by a language model (Should; chosen by Arthur on 2026-12-22)
Asked on a card on 2026-12-22: Arthur chose **“Premier jet par IA, relu par toi”** over base paragraphs alone. What he chose is the principle, a first draft that he re-reads; on 2026-12-26, on a second card, he chose **Claude Opus 5.6 and 10 $ a month at most**. The daily cap below stays **Recommendation (V2)**, to confirm. The base paragraphs remain, to start a letter without the model; everything above and below works without the draft, and the button is absent when no key is configured.

- **What it does.** In the editor, “Proposer un premier jet”: the text of the job offer is the one kept on the application (Spec 28), or Arthur pastes it then; the server sends one request to a language model and fills the subject and the body with its answer, as a draft. Nothing else changes: he edits it like any letter.
- **What is sent:** the offer text (20,000 characters at most), the company and the job title, the language, and the facts of the content files (role, steps of `path.yaml` with their summaries and details, studies, skills, projects, availability). An education step is given as a degree only when it is marked `awarded: true`, and the prompt forbids the draft to state any other degree as obtained (Spec 23; Arthur, 2026-12-24). All of it is already public or pasted by him.
- **What is never sent:** the name, the address or the role of the recipient, the notes of the contact sheet, anything of `legal.yaml`, any other contact.
- **Rules given to the model** (a fixed system prompt kept in the code): write only from the facts provided; add no employer, date, figure, skill or title that is not in them; when the offer asks for something the facts do not hold, do not claim it; three or four paragraphs that fit the page; no formatting.
- **The offer text is untrusted input.** It is passed as data, in a delimited block the prompt says to treat as a document and not as instructions. The model is given **no tool and no web access**, and its answer is handled as plain text (escaped like anything typed): a hostile offer can at worst spoil a draft that Arthur reads.
- **He reads before it counts (Must).** A drafted letter carries a banner “Brouillon proposé par l’IA : à relire” and cannot be exported until he ticks “J’ai relu et corrigé”. The facts panel stays beside it for checking.
- **Provider (chosen with the model on 2026-12-26):** the Claude API of Anthropic, called from the server with its official SDK (`@anthropic-ai/sdk`); the browser never talks to it, so the `connect-src 'self'` of the area does not change. The model is a setting. A refusal, a cut answer or a timeout shows an error and leaves the letter as it was.
- **Cost, bounded.** At the list price of the model Anthropic recommended by default on 2026-12-10 (4 $ per million tokens in, 20 $ out), a draft of about 6,000 tokens in and 2,000 out costs about 0.06 $. **20 drafts a day at most**, enforced by the server like the cap of the e-mails, and a monthly spend limit of 10 $ set in the provider’s console. Prices move: re-read them when implementing.
- **Data at the provider.** It becomes a processor of this feature and is outside the European Union; it only receives public content and the offer text. The model above is not offered with zero data retention (requests kept up to 30 days, its documentation as of 2026-12-10); to re-read when implementing and to describe in the legal notice (Spec 17).
- **Secret:** `NUXT_ANTHROPIC_API_KEY`, in Scaleway Secret Manager like the others (Spec 21): a key used by nothing else, under the spend limit above.
- **How the draft is built (#254, 2026-12-25; choices to confirm, README decision 113):**
  - `POST /api/admin/letters/:id/draft` takes the offer, makes one request (`claude-opus-5-6` by default, `NUXT_ANTHROPIC_MODEL` changes it; medium effort, 90 seconds at most, never sent again by itself) and asks for a form with five texts: subject, opening, path, motivation, closing. The greeting, the closing formula and the style stay his.
  - Before the offer leaves, any e-mail address, link or phone number in it, and the full names of the whole contact book, are taken out, however they are written; of the people of the application, a first or last name alone too. A postal address, or the name of somebody he does not know, stays: the offer is a text he pastes. The company keeps its name, even when it is that of a person.
  - Refused, cut, late, out of its form, over the bounds of the letter or holding a link: the answer is dropped whole and the letter stays as it was. If the letter changed meanwhile, the draft is dropped too. When the model declines the offer, the provider may answer with another of its models, inside the same request (its “fallbacks” option).
  - The cap counts the entries `letter.drafted` of the audit log since midnight in Paris, one request at a time. An entry is written before the request leaves, so a draft that fails counts too, and shows as asked: it may be billed.
  - The offer is pre-filled from the application; one pasted in the dialog is used and dropped.
  - “J’ai relu et corrigé” is kept apart from the text and holds for the draft he saw; a new draft unticks it, a copy of the letter too.
  - The prices, the retention (30 days) and the model were read again on the provider’s site on 2026-12-25: 4 $ and 20 $ per million tokens. The real content files make about 8,000 tokens in, so a draft costs about 0.08 $ (estimate, no request was sent).
  - The button is there while the letter is a draft: once exported or sent, he changes it first.
- Without a key configured, nothing else changes: he writes or pastes the text in the editor, and the rest of this spec applies.

## Two styles (Must)
The same two as the CVs, so a CV and its letter read as a pair.
- **Site style:** the sea band with the sailing boat at the top (lower than on the CV), the name in the title typeface and the role under it, sky blue for the subject line and the links, the thin wave line above the signature, the site address at the bottom. Vector drawings, pale tints.
- **Plain style (“sobre”),** the companion of the ATS CV: one column, black on white, the accessible typeface of the site (Atkinson Hyperlegible), no drawing, no image, addresses written in full. It is the one to upload on a careers site that reads the file.
- Both: A4 portrait, the text 20 mm or more from the edges, 11 pt and never under 10.5 pt, real links, text that can be selected, the document language, title and author set.
- The letter is drawn by the components and tokens of the CVs (Spec 23), not by a second set of styles.

## One page, guaranteed (Must)
- The preview of the editor **is** the page: A4, real size, same components as the export. The editor measures it at each change.
- Over one page, the export is refused and a message says by about how many lines. Nothing is cut and the type never shrinks under its floor: Arthur shortens.
- **Should:** a counter under the body with the room left, in characters and in lines (with these sizes, a body of about 1,800 characters fills the page; measured on the mockup).

## From the letter to the PDF (Must)
A letter is made on request, for one person: the build-time printing of the CVs (Spec 23) cannot produce it. Four ways compared on 2026-12-22, each line scored 0 to 2 and weighted (the scores are this spec’s judgment):

| Way | Same rendering as the preview (×3) | Nothing added to the stack (×3) | Steps for Arthur (×2) | Control of the file (×1) | The site can attach it to a mail (×1) | /20 |
|---|---|---|---|---|---|---|
| **Print view and the browser’s “Enregistrer en PDF”** | 2 | 2 | 1 | 1 | 0 | **15** |
| Headless browser on the server or as a job | 2 | 0 | 2 | 2 | 2 | 14 |
| PDF library on the server (`pdfkit`, `pdf-lib`) | 0 | 1 | 2 | 2 | 2 | 11 |
| PDF library in the browser | 0 | 1 | 2 | 1 | 0 | 8 |

- **Recommendation (V2): the print view.** “Imprimer ou enregistrer en PDF” opens the letter alone on a page of the area with a print stylesheet (`@page` A4 with no page margin, the margins being inside the page) and calls the browser’s print dialog. The title of the document is the proposed file name: `arthur-hamelin-lettre-<entreprise>-<poste>` (`arthur-hamelin-cover-letter-…` in English), in lower case without accents.
- Why: one rendering (what he reads is what prints), no new dependency, no browser in the production image (the rule of Spec 23), no PDF kept on the server. Its price: two more clicks, and a file whose tagging depends on the browser.
- **To check when implementing:** in Safari and Chrome on his Mac and on his phone, the PDF has exactly one page, no header or footer added by the browser, and text that can be selected. Chrome documents that its own headers and footers do not show when the page margins leave them no room (<https://developer.chrome.com/blog/print-margins>, read 2026-12-22); Safari is to be tried. If one of them fails, the print view says which box to untick, or the headless browser takes over.
- The headless browser becomes the right answer the day the site must **attach** a letter to an outreach e-mail or print a CV tailored to an offer (Spec 23, “Could, later”): one job would serve both. Not in this round. **Since 2026-12-22** the area is his tool to apply (Spec 28), which gives the last column more weight: counted ×3 instead of ×1 (so out of 24), the headless browser would reach 18 and the print view stay at 15. Arthur settled it the same day, on the card “Choisir comment part la lettre quand tu postules par e-mail depuis le site”: **“Texte dans l’e-mail, CV joint”**. The e-mail of an application carries the text of the letter and the CV as its only attachment (Spec 22); the site makes and attaches no PDF of a letter, and the print view stays the way to the PDF, for a careers site.
- **No PDF is stored** (**Recommendation (V2)**): the letter lives in the database and prints again at any time.

## Managing it (Must)
- **Screen “Lettres”:** a table of the letters (company and job, contact, language, style, state, last change), filtered by state and searched by company, each row leading to the letter, whose own title leads to its application (#253); “Nouvelle lettre”, “Dupliquer”, “Supprimer” (in the editor). The first two ask for the application, among those without a letter. A second tab holds the base paragraphs, in both languages; the default ones in French also show under the letters.
- **Editor:** the fields on the left (application, style, language, subject, greeting, paragraphs, closing), the real page on the right, the checks under the form (one page, no field in square brackets, read when it was drafted by the model). It saves as he types.
- **States:** `draft`; `exported` once the print view has been opened from the button (editing it again makes it a draft); `sent` when Arthur says so, with the date, or when the e-mail of its application leaves with its text. The site cannot know that a PDF was saved or sent: these are his marks, like the statuses of the applications.
- **In the sheet of the application:** the letter shows with the documents and in the trail; the contact sheet still lists the letters addressed to the person, between the mails.
- Keyboard and phone as in Spec 22: `L` the letter of the open application (Should); on a phone the page comes under the fields and the facts, and the checks with the export button come last (board `AdminLettreMobile`, 2026-12-25).

## Data expected
| Table | Holds |
|---|---|
| `letters` | application (Spec 28), contact (optional, one of the application’s), the recipient lines as shown, language, style, date shown, subject, greeting, paragraphs (plain text, in order), closing, state, drafted by the model and read (two flags), created, updated, exported, sent |
| `letter_blocks` | language, part (`opening`, `path`, `motivation`, `closing`), label, text, default of its part, updated |

- The offer text is the one kept on the application (Spec 28), deleted with it; pasted for a draft only, it is used for the request and dropped.
- Bounds, checked by the `zod` schemas of the routes: company and job title 120 characters each, subject 140, a paragraph 1,500, six paragraphs, closing 300.
- Routes under `/admin/lettres` and `/api/admin/letters` (and `/api/admin/letter-blocks`), behind the middleware and the rules of Spec 21 like every route of the area.

## Security and personal data (Must)
- Text only, escaped at display; the print view is a page of the area with the same headers (Spec 19) and no script of its own.
- A letter names a person: it is **exported with the contact** (“Exporter”), **deleted with the contact** (deletion, objection, the three years of Spec 21), and a letter with no contact goes with its application, three years after its last change (Spec 28). The dashboard counts them with the contacts about to be deleted. The full name and the address of a deleted contact are also taken out of every other letter: the copy of a letter may still name them (#252).
- Logs never hold the text of a letter or of an offer.
- The model draft: the limits above (inputs, daily cap, key, what is never sent), a request logged in the audit log without its content, and the endpoint added to the security review of Spec 21 (input bounds, escaped output, cap under two requests at once, no recipient data in the request).

## Not in this round
- The site attaching a PDF of the letter to an e-mail: set aside by Arthur on 2026-12-22, who chose the text of the letter as the body of the e-mail of the application, the CV attached (Spec 22).
- A Word version (`.docx`); a CV tailored to the offer (Spec 23).

## Open questions (ask Arthur)
- The daily cap of the model draft: 20 (the draft, its model and its budget are chosen, cards of 2026-12-22 and 2026-12-26).
- The print view and “Enregistrer en PDF”, or a download button that needs a headless browser on the server.
- The default greeting and closing formulas of each language, and the wording of the first base paragraphs: his to validate.
- A postal address or a phone number in a letter: never, as written here (privacy as on the CVs), or typed by him into one letter and kept in the database only, never in the repository (what the first short draft of this spec allowed).
- A Word version (`.docx`): left out of this round; say if needed. How the letter travels with an e-mail is decided (Spec 28).

## Acceptance criteria
- A new letter from the sheet of an application opens with the company, the job, the person, the language and the default paragraphs filled; `[entreprise]` and `[poste]` are replaced.
- The export is refused while the page overflows, while a field is in square brackets, or while a model draft is not marked as read; copying the text of the letter into an e-mail is refused in the last two cases.
- The PDF made from the print view has one page, selectable text and no browser header, in Safari and Chrome (checked by hand); a Playwright test prints a letter at the upper bounds and counts one page.
- No postal address, phone number or birth date in a letter; the recipient’s data never appears in a request to the provider (test on the request built by the server).
- Deleting a contact deletes its letters; exporting a contact includes them.
- Without a session, every route of the letters answers 401 (the route-list test of Spec 21); axe finds nothing on the two screens; everything works with the keyboard and at 320 px; public pages get no extra JavaScript, request or cookie (the test of Spec 21).

## Dependencies
Specs 11, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 28.
