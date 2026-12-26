# Spec 28 — Applications: the private area as a tool to apply

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-22).** Written from his message of 2026-12-22: “Vois vraiment la partie deux comme un outils de gestions pour postuler” (README decision 79). Reading of the pack, not confirmed by him: “la partie deux” is the V2, so the private area. It is built with small changes on what Specs 21, 22, 23 and 26 already describe: nothing of them is thrown away, the application becomes what holds them together. The same day, on the card “Choisir comment part la lettre quand tu postules par e-mail depuis le site”, he chose **“Texte dans l’e-mail, CV joint”**. Items marked **Recommendation (V2)** are this spec’s own choices. Visual reference: mockup V2, page “V2 : espace privé”, boards “Candidatures : la liste” and “Fiche d’une candidature”.

## Final need
The private area is first the place where Arthur runs his job search. Each position he aims at is one **application**, followed from the offer he spotted to the final answer, and what he produces for it hangs on it: the CV he sent, the cover letter, the e-mails, the people he talked to, the interviews. Opening the area answers one question: what do my applications need from me today?

## Principles
- **The application is the central object (Must).** A contact, a cover letter and an e-mail are no longer tools of their own: a letter and an e-mail always belong to one application and are reached from it; a contact is a person of one or several applications.
- **He does the applying (Must).** The site never applies by itself: it sends nothing without his confirmation (Spec 22), reads no mailbox, visits no job board and fills no careers-site form. It prepares, reminds and keeps track; a status changes when he acts.
- **Fast to feed (Must).** An application is created in one line, with a job title and a company; the rest can wait.
- **Never invent facts** (GLOBAL content policy): what is said about him comes from the content files; offers, companies and people are typed or pasted by him.
- **Not a recruiting suite:** no scoring, no statistics beyond the counts by status, no sharing. One person uses it.

## What an application holds (Must)
| Part | Content |
|---|---|
| The job | Title, company, place (a city or “remote”), contract (`cdi`, `cdd`, `freelance`, `interim`: the four of his availability line), and its kind: `offer` (he answers a published offer) or `spontaneous` (no offer, he approaches the company) |
| The offer | For the kind `offer`: its reference, its address, where he found it, and its text, pasted (optional, plain text, 20,000 characters at most). Offers disappear from the web: the pasted text is what he re-reads before an interview, and what the letter draft of Spec 26 reads |
| The people | No, one or several contacts (Spec 22), one of them the main one. An application sent through a form may have none |
| The documents | The cover letter of the application (Spec 26, optional, one at most) and the CV he sent: which of the eight files (style, length, language) and the date of the build that made it (Spec 23). The file itself is not copied: the CVs change with each release, so the sheet records which one left |
| How it left | `site-mail` (an e-mail sent from the area, Spec 22), `own-mail` (from his own mailbox), `form` (a careers site or a job board), `linkedin`, `other`. Only `site-mail` is done by the site; he records the others in one click |
| The trail | Dated events, newest first: created, sent, follow-up, answer received, interview (date and time, by phone, by video or on site, with whom, a note), offer received, closed. An e-mail sent from the area and a letter exported add their own event |
| What comes next | A next action in a few words and its date; notes in plain text (professional data only: no private address, no personal phone number) |

- **An application sent by e-mail from the area (decided by Arthur on 2026-12-22):** the text of its cover letter is the body of the e-mail and the CV is attached (Spec 22, template `application`). The CV attached is whichever of the four variants he picks for that application (“Le cv peut être l’un des modèle”, the same day). The site makes and attaches no PDF of the letter, so no headless browser runs in production; for a careers site, the letter is saved as a PDF from the print view (Spec 26).
- The address of an offer is stored and shown as a link (`http:` or `https:` only, `rel="noopener noreferrer"`). **The server never requests it (Must):** no preview, no fetch of the offer, so an address typed or pasted can make the server call nothing.

## Statuses (Must)
Six, in French in the screens, set by him:

| Id | Label | Meaning |
|---|---|---|
| `to-prepare` | À préparer | Spotted; nothing sent yet |
| `sent` | Envoyée | The application left |
| `answered` | Réponse reçue | Someone answered; a next step is to arrange |
| `interview` | Entretien | One interview at least is planned or done |
| `offer` | Proposition | They made an offer |
| `closed` | Close | Over, with its outcome: `accepted`, `refused` (by them), `declined` (by him), `no-answer`, `withdrawn` |

- **Recommendation (V2):** these six and these outcomes; his call.
- Sending the first e-mail of an application from the area sets it to `sent` and records the CV that was attached. Every other change is his click (“Marquer…”); any status can be set by hand, forwards or back, and each change adds an event.
- **“Annuler”.** After a change of status, a line at the bottom of the screen says it (“Marquée : Proposition.”) and offers “Annuler” for eight seconds; it waits while the pointer or the focus is on it. “Annuler” removes the event and gives the application back its status, its outcome and its next action, and what a first sending recorded. The server takes back only the last step of the trail, written by a change of status less than ten minutes ago, never one an e-mail of the site wrote; otherwise it answers 409 and the line says it is too late. The date of the last exchange with the person is not moved back. The other actions have no “Annuler” yet; a deletion keeps its confirmation.
- **A follow-up is an event, not a status.** Seven days after an application was sent with no answer, it shows under “À relancer”; two follow-ups at most (Spec 22); seven days after the second, the area proposes to close it as “sans réponse”. Nothing is sent and nothing closes on its own.
- **The statuses of the contacts disappear** (the six of the first version of Specs 21 and 22): the contacts table shows the status of the person’s latest application.

## Screens (Must)
French only, like the rest of the area (Spec 21).
- **Tableau de bord (ergonomics of 2026-12-26, README decision 121):** it answers one question, “what do I do now?”. The title greets him, and one sentence under it gives the day and how many applications need him. Then, in this order: **one thing to do first**, alone in a framed card with the only primary button of the screen (its application, why, “Ouvrir la candidature” and the action); **“Ensuite”**, the other things to do, one line each with its own button; beside it **“À venir”** (the interviews to come: nothing is to be done about them today) and **“Où en sont tes candidatures”** (a bar and a count by status, each leading to its list); last, in small type, the facts that ask for nothing: the e-mails sent today under the cap, the day the CVs were printed, the data about to be deleted, the objection list. The order of what to do: an answer or a proposal to handle first, then the follow-ups (applications sent seven days ago or more with no answer), the oldest first; after two follow-ups the line proposes “Terminer”. With nothing to do, the card says so and offers to add an application. Built with #242: ten lines at most from each source; the days are counted in Paris; each status leads to its list; the people deleted before the end of the month are named, the applications and the letters counted. The CVs are those of the running version, with the day they were printed: a field left to complete blocks the build (Spec 23).
- **Candidatures:** the table of the applications, **in groups by urgency** (ergonomics of 2026-12-26, README decision 121): “À faire maintenant” (the next action is due today or late), “À venir” (it has a day to come), “Quand tu veux” (it has no day), “Terminées”. The list arrives sorted the same way (the closed ones last, then by the date of the next action), so a group never comes twice. Columns: job, company, place and contract; **what is left to do** right after it, on two lines (the action, then its day, in the warning colour when late); status; day and way it left, follow-ups. The main contact is on the sheet. A click anywhere on a line opens its sheet; **a click on the status opens “Où en est cette candidature ?”** (the dialog of the sheet) without leaving the list. Marking “Réponse reçue” or “Proposition” proposes the action “Répondre” for today, so that the application goes up to “À faire maintenant”; he can change it before saving. Filtered by status, searched by job or company. Twenty lines at a time, “Suivantes” adds the next ones under them; the counts of the filters follow the search. The status shown is in the address of the screen (the dashboard leads to it), the words searched never are.
- **Nouvelle candidature (ergonomics of 2026-12-26):** a dialog, opened from the dashboard and from the list by the button or by `C`; it replaces the quick-add line. One column, each name above its field. Two fields are required (job, company); the link of the offer is marked “facultatif”; the rest (place, contract as four buttons, where he found it with four proposed places) is folded under “Ajouter des détails”. Once added, its sheet opens; with “En saisir une autre juste après” ticked, the dialog stays, says what was added and empties its fields. Principles kept from the study of that day: a dialog only for a short task of the current flow, few fields first and the rest on demand, optional fields marked, one column.
- **Fiche d’une candidature (ergonomics of 2026-12-26, README decision 121):** from top to bottom, where it stands, what to do next, then what happened and what it holds.
  - **The crossing:** the wave line under the title is its status. The six statuses stand under it, the boat floats above the one reached and the line behind it is coloured. A click on a status marks it at once when the status says it all (`to-prepare`, `answered`, `interview`, `offer`, and `sent` once it has left), with the next action “Où en est cette candidature ?” would propose. That dialog still opens for what must be told with the status: how it ended (`closed`), how it left (the first `sent`). On a phone only the status reached keeps its name, the others are buoys. The boat sails to its new place, and stands there at once with reduced motion.
  - **The next thing to do:** one framed card, the same as on the dashboard, with the only primary button of the screen and, beside it, what else may have happened. Still to prepare: “Écrire ta lettre”, then “Envoyer ta candidature” once the letter exists (or “Je l’ai déjà envoyée”). Sent: he waits, and the card says from which day he can follow up; after seven days “Relancer…” (“Préparer la relance” opens the composer when the application left by e-mail from the site to someone, otherwise “J’ai relancé” notes a follow-up sent elsewhere); after two follow-ups, “Terminer”; at any time “J’ai eu une réponse”. Answered: the action he noted, or “Répondre”, and “Écrire”. Interview: the card names the next one and asks nothing; after it, a word to write. Proposal: “Donner ta réponse”. Closed: how it ended. The trail no longer carries a proposal: it only tells what happened.
  - **The actions:** “Écrire” opens the composer of Spec 22 with the contact and the right template (`application` or `first-contact` before the sending, `follow-up` after it, `thank-you` after an interview); “Lettre” opens the letter of this application (Spec 26). What is done seldom stands behind “Autres actions” (three dots): “Modifier la candidature”, “Choisir le contact”, “Ajouter un entretien” and, last and apart, “Supprimer la candidature”, which still asks before deleting. The list closes on Escape, on a click elsewhere and when the focus leaves it.
  - **Under them:** “Historique” (the trail), then “Envoi et documents” and “L’annonce”. “Modifier” changes the fields of the offer, the next action and how it left. The notes save themselves. “Contacts…” chooses its people in the book: the first one is the main one, until he makes another the main one. A sending, an answer, a follow-up or an interview noted by hand counts as an exchange with the main one, whose three years start again (Spec 21). “Où en est cette candidature ?” asks what goes with the status: how it left the first time it is sent, how it ended when it closes, and the next action, “Relancer” seven days later after a sending. An interview becomes the next action, and changes the status only while its box is ticked. “Écrire” is there with no person too: the composer then says to add one.
- **Carnet de contacts** and **Lettres** remain as lists, to find a person or a letter; each row leads to its application (a letter opens first, then leads to it: #253). A contact with no application is allowed (someone met, kept for later).
- Keyboard first (Should): `C` new application, `/` search, and on an open sheet `E` write and `L` letter. On a phone the table becomes a list: one card per application with the titles of the columns as labels, the filters on one scrolling line (boards `AdminCandidaturesMobile` and `AdminCandidatureMobile`, 2026-12-25). Since 2026-12-26 a card of the list holds the job, the status and what is left to do, under the name of its group; the status is changed on the sheet.
- **First day (board `AdminVide`, 2026-12-25):** with no application yet, “Candidatures” shows the empty piece of Spec 21 with a button “Ajouter une candidature”, without search or filters; the dashboard says “Rien ne t’attend aujourd’hui” and offers to add the first one.
- **Could, not in this round:** a board with one column per status and cards to drag (a list is faster to scan and to build, and works on a phone); a calendar file (`.ics`) for an interview; a few counts over time (applications sent per week, share of answers).

## What changes in the other specs
- **Spec 21:** the area is presented as the tool of his applications; the screens, the tables and the routes below; the statuses move from the contacts to the applications.
- **Spec 22:** an e-mail belongs to an application; a fourth template, `application`, answers a published offer with the CV attached; the footer depends on the kind of the application; “who the mails are for first” is answered: applying.
- **Spec 23:** the application records which CV was sent; the CV gains the sentence on paradigms (decision 80).
- **Spec 26:** a letter belongs to an application, which gives it the company, the job, the reference and the person; the offer text is read from the application.

## Data expected
| Table | Holds |
|---|---|
| `applications` | job title, company, place, contract, kind, reference, address and source of the offer, offer text, status, outcome, way it left, date sent, CV sent (variant and build date), next action and its date, notes, created, updated |
| `application_contacts` | application, contact, main one or not |
| `application_events` | application, date, type, and what the type needs (the interview’s format and people, the id of the mail or of the letter) |

- `mails` and `letters` (Specs 22 and 26) each gain a mandatory reference to their application.
- Bounds, checked by the `zod` schemas of the routes: job title and company 120 characters each, an address 500, the offer text 20,000, the notes 5,000, a next action 140.
- Indexes on `applications(status, next_action_at)` and `applications(sent_at)`: the dashboard stays one query (Spec 21, “Fast by construction”).
- Routes under `/admin/candidatures` and `/api/admin/applications`, behind the middleware and the rules of Spec 21 like every route of the area; deleting an application asks for a fresh sign-in.

## Personal data and security (Must)
- An application is about a company and a job; the people are its contacts, under the rules of Specs 21 and 22. **Deleting a contact** (his choice, an objection, the three years) deletes the e-mails and the letters addressed to that person; the application stays, without the person, and its trail keeps the dates without the texts. The full name and the address of the person are also taken out of what Arthur typed or pasted on these applications (notes, next action, text of the offer); a first name alone stays, and the dialog says so.
- **Retention:** an application is deleted three years after its last change, with its trail, its e-mails and its letter (the period of Spec 21, to re-check when implementing). The dashboard counts what is about to go.
- “Exporter” on a contact (Spec 21) also lists the applications the person belongs to, by job and company.
- Text only, escaped at display. The offer text is untrusted: it is never rendered as HTML, and it leaves the server only for the letter draft he asks for (Spec 26, where it is passed as data).
- Logs never hold the text of an offer or of a note. The endpoints of the applications join the security review of Spec 21.

## Open questions (ask Arthur)
- The reading of “la partie deux” (the V2), and how far “postuler” goes: jobs only, or freelance missions too (the contract `freelance` covers them here).
- The six statuses, the outcomes, and the follow-up rhythm (seven days, two follow-ups).
- The lighter footer of an e-mail that answers an offer (Spec 22, “Law”): this spec’s reading of the CNIL’s definition, to confirm.
- Keeping the text of an offer until the application is deleted.
- The board by status, the calendar file of an interview, a salary field: say if one is wanted.

## Acceptance criteria
- An application is created with a job title and a company only, in one line, and shows under “À préparer”.
- An e-mail or a letter cannot exist without an application (a constraint of the database, tested).
- Sending the first e-mail of an application sets it to `sent`, records the CV attached and adds the event; no other status changes without his click.
- The e-mail of an application carries the text of its letter and one attachment, the CV; no route of the area makes or attaches a PDF of a letter.
- An application sent seven days ago with no answer shows under “À relancer”; after two follow-ups no third is offered.
- Creating or opening an application makes the server send no request to the address of its offer (test).
- Deleting a contact deletes its e-mails and its letters and leaves the application without the person.
- Without a session, every route of the applications answers 401 (the route-list test of Spec 21); axe finds nothing on the two screens; everything works with the keyboard and at 320 px; public pages get no extra JavaScript, request or cookie.

## Dependencies
Specs 13, 14, 17, 19, 21, 22, 23, 26.
