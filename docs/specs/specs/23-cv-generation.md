# Spec 23 — CV generated from the content files

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-21).** Written from his message of 2026-12-21: “la génération automatique du CV en te basant sur les infos dans les contents, et fais deux générations, une avec le style du site bien marqué et une pour les ATS, avec un autre type de variante en 1 page obligatoire et l’autre en plusieurs pages”. It replaces the hand-made PDF of Spec 16 (“he will produce the CV himself later”). On 2026-12-22 he asked for a sentence near the skills (“Et peut tu mettre dans le cv une mention plusieurs techno ect.. qui dit que c’est le paradigme a comprendre et pas un langage par exemple”, README decision 80): section “Skills note”. Items marked **Recommendation (V2)** are this spec’s own choices. Visual reference: mockup V2, page “V2 : CV”.

## Final need
The CV is no longer a file Arthur redraws: it is built from the same YAML files as the site, so the site and the CV never disagree. Each build gives two styles, each in two lengths, in French and in English.

## The eight files (Must)
| Style | Length | French | English |
|---|---|---|---|
| Site | One page | `arthur-hamelin-cv-fr.pdf` | `arthur-hamelin-cv-en.pdf` |
| Site | Full | `arthur-hamelin-cv-complet-fr.pdf` | `arthur-hamelin-cv-full-en.pdf` |
| ATS | One page | `arthur-hamelin-cv-ats-fr.pdf` | `arthur-hamelin-cv-ats-en.pdf` |
| ATS | Full | `arthur-hamelin-cv-ats-complet-fr.pdf` | `arthur-hamelin-cv-ats-full-en.pdf` |

- A4 portrait, at the public address `/cv/<file>` while they are offered (decision 105). The one-page site style keeps the names of Spec 16: it stays the file behind “Télécharger le CV”.
- **Never invent facts (Must):** every line comes from `profile.yaml`, `path.yaml`, `skills.yaml`, `projects.yaml`, `contact.yaml`, `interests.yaml` and the CV block below. A placeholder (`[TO PROVIDE]`) reaching a CV fails the production build (Spec 14).
- **A degree is stated only once obtained (Must, Arthur, 2026-12-24: “Enlève diplôme d’ingénieur en poche, J'attend d'avoir mon Toeic pour le confirmer”):** an education step is printed as a degree only when `path.yaml` marks it `awarded: true`. Without the mark the CV prints the step’s own title, its school and its dates as studies, and no line, heading, pill or summary calls it a degree or him a graduate. Today that is the engineering course at Polytech Nantes: the studies stay on every CV, and the degree comes back when Arthur confirms it. The build stops when a text of one of the eight CVs names a degree outside the steps so marked (`shared/cv/degree.ts`). The same rule binds the e-mails (Spec 22), the letters (Spec 26) and the descriptions (Spec 29).
- **Privacy (Must, as Spec 16):** no postal address, no personal phone number, no birth date; the public contact e-mail, the city, the site, LinkedIn and GitHub. 
- **Photo (Arthur, 2026-12-26: “rajoute la posibilité de mettre une photo”, decision 116):** optional, `photo` in `cv.yaml`, a file of `public/about/` or `null` (the default). It stands in a circle at the left of the name, on the first page of the style of the site; the ATS style never has one. The print draws it again at the size of the paper, so what the camera wrote in it (place, date, device) is not in the PDF.
- **Information of the PDF (Must, Arthur, 2026-12-26: “fait attention au metadata faut que ce soit propre a la generation”):** title, author, subject (role and city), keywords (the tools of the one-page file), language, and the site as the creator. Nothing names the tool or the machine that printed the file, not even in a former version kept inside it; the build checks it.

## Site style (Must)
“Le style du site bien marqué”: someone who saw the site recognises it on paper.
- The sea band at the top of the first page with the sailing boat and the wave line, the name in the title typeface, the role under it; the headline (two lines) right under the band.
- Sky blue for section titles and links, the accent yellow only on the “currently” marker, pill labels for the keywords, the thin wave line between sections.
- Two columns on the first page: the path on the left (experience, education, projects), a side column on the right (contact and availability, skills by family, languages, interests). The following pages of the full version open with a thin strip (name, role, the boat) and run their content in two balanced columns.
- A last line at the bottom of each page: the site address, and the date of the build on the one-page file (“Mis à jour le …”) or the name and “1 / 2” on the full one.
- Nothing is closer than 10 mm to an edge of the paper, so a home printer cuts nothing.
- **Recommendation (V2):** 10 pt on the one-page file, 9.5 pt on the full one (the floor, see below); labels never under 9 pt.
- Drawings are vector (the scene’s own shapes), so the file stays light and sharp in print; pale tints only, to spare ink.
- Links are real links (site, e-mail, LinkedIn, GitHub, each project that has an address).

## ATS style (Must)
For the software that reads CVs before a person does: the same facts, nothing a parser can trip on.
- **One column**, top to bottom. No table, no text box, no column, no icon, no drawing, no image, no header or footer area holding content.
- **Standard headings**, in this order. French: “Profil”, “Expérience professionnelle”, “Formation”, “Compétences”, “Projets”, “Langues”, “Centres d’intérêt”. English: “Profile”, “Professional experience”, “Education”, “Skills”, “Projects”, “Languages”, “Interests”.
- Each experience on predictable lines: the job title alone on its line; then `organisation, city | dates` on the next, dates as `MM/YYYY – MM/YYYY` (“aujourd’hui” / “present” for a running one); then the bullets. A step or a degree kept to one line reads `title, organisation, city | dates`.
- Reverse chronological order, by start date. Bullets are plain “•”. Black text on white, one embedded typeface (the site’s accessible one, Atkinson Hyperlegible, **Recommendation (V2)**), 10.5 pt or more. The only decoration is a thin rule under each heading, drawn as a border and never as an image.
- Contact on plain lines at the top; addresses written in full (`https://arthurhamelin.fr`), since a parser may drop the link behind a word.
- The keywords of each step (`keywords` in `path.yaml`) and the tool names (`skills.yaml`) appear as words, spelled as recruiters search them.

## Skills note (Must, asked by Arthur on 2026-12-22)
One sentence right under the heading “Compétences” / “Skills”, before the families, in the two styles, the two lengths and the two languages. It says that he works across several technologies and that what he relies on is the paradigms, not one language in particular.
- The text is his and lives in `cv.yaml` (`skillsNote`, French and English), 110 characters at most: one line in the ATS style, four in the side column of the site style. Left empty, nothing is printed; a placeholder fails the build like any other.
- **Recommendation (V2), the wording proposed to him, his to change:** “À l’aise sur plusieurs technos : je m’appuie sur les paradigmes, pas sur un langage en particulier.” / “Comfortable across several technologies: I rely on paradigms, not on one particular language.”
- Plain text in the ATS style, a line of its own (a parser reads it as a sentence of the skills section); italic in the site style, in the ink of the text and never in a paler tint.
- It counts in the one-page rule below (item 6). On the mockup the one-page site style holds it by tightening the line spacing of the side column, the type staying at 10 pt.

## One page, guaranteed (Must)
- The one-page files have **exactly one page in both languages, or the build fails**. The failure says by how much the content overflows; nothing is cut silently and the type never shrinks below its floor (9.5 pt for the site style, 10.5 pt for the ATS style).
- What goes on the page is chosen by rule, not by hand each time:
  1. steps marked `highlight: true`, first: title, organisation, dates and three bullets at most (its summary when a step has no details yet), then its keywords as pills in the site style;
  2. other steps with `it: true`, and his own business: one line each;
  3. student jobs: grouped on one line with their years;
  4. education: the degrees, one line each; the keywords of the highest degree as pills in the site style;
  5. projects: the first three of `projects.yaml`, one line each (title, kind, stack);
  6. skills: the skills note, then the families, the tools in their file order;
  7. languages and interests: one line each.
- **As built (#244, decision 103):** 87 tools (2026-12-24) do not fit on one page, so `onePage.skills` names those that stay, in the order of `skills.yaml`; the full version holds them all. A highlighted step that has details prints them without its summary.
- **As built (#245, decision 104):** the sheets are filled in the browser, block by block, because only it knows how tall a text is; a step or a project is never cut between two sheets, and a section that goes on is marked “(suite)” in the style of the site and repeats nothing in the plain one. The tools the side column cannot hold go to the end of the full version. On one page, the plain style writes the keywords of the highlighted steps but not those of the degree, with lines 1 px closer and a bottom margin of 10 mm. The page says it is filled with `data-state="ready"` and by how much it overflows with `data-overflow`: the print script of #246 reads both.
- The CV block of `cv.yaml` can override the rule (which steps, how many bullets, which projects, which tools) for the one-page files. Dropping an item there is how Arthur makes room; the build tells him when he must.

## Full version (Must)
- Everything, in reverse chronological order by start date: each step with its summary and all its details, each degree with its details, each project with its summary and stack, every skill family, the interests.
- As many pages as needed (with the content of 2026-12-21: two in the site style, three in the ATS style). An entry is never split across two pages; the name and the page number (“1 / 2”) are on each page of the site style; the ATS style repeats nothing and has no page header or footer.

## How it is built (Must)
- **In CI, by the browser already used for the tests.** The CVs are pages of the app with a print stylesheet (`@page` A4, margins, `break-inside`), reachable only in a build that asks for them (the pattern of the e2e fixture pages, decision 36). After the build, a script opens each one in Playwright’s Chromium and prints it to PDF (tagged PDF, document title, language and author set), then writes the eight files and their sizes. **No new dependency, no browser in the production image, nothing generated on request** (**Recommendation (V2)**).
- The same components draw the CV previews of the private area (Spec 21): what he sees there is what the build prints.
- **Checks in CI (Must):** page count of each file; the eight files exist and weigh 300 KB or less; text can be selected; for the ATS files, the text extracted from the PDF holds the headings in order, every step title, every date and every highlighted keyword; no placeholder.
- **As built (#246, decision 105):** `pnpm cv:print` serves the build of `.output` (made with `PRINT_PAGES=true`), prints the files to `.cv/files/` with `.cv/data/cv-manifest.json` (pages, weight, date), then checks them; `.cv/` is never committed. The information of the file is replaced after the print, Chromium naming itself there (#319). For the ATS files, the text read back with `pdftotext` must be the whole text of the page, letter for letter and in order, which holds the headings, titles, dates and keywords. `modules/cv-files.ts` packs the files in the server for the private area, and gives them their public address only with `offered: true`. A strict build without the eight files fails.
- A change of content changes the CVs at the next release: no step for Arthur besides editing the YAML.

## On the public site (Spec 16)
- “Télécharger le CV” keeps downloading the one-page site style of the active language.
- **Recommendation (V2):** beside it, “Autres formats” opens a short list of the three other files with their weight (“Version complète”, “Version ATS, 1 page”, “Version ATS complète”), each a plain link with `download`. No JavaScript needed to download.
- The contact card shows the date of the build as “Mis à jour le …”, read from the build rather than typed.

## In the private area
- Screen “CV”: the four variants side by side for a language, their page count and weight, the content checks (placeholders left, overflow), and the download links. It shows the files of the running release; it does not edit them. The same files are listed, without the checks, on the screen “Ressources” (Spec 30).
- **As built (#247, decision 106):** `GET /api/admin/cvs` gives the files of the running version with the text each was printed from, so the previews are the same components as the PDFs; `GET /api/admin/cvs/<id>` sends one, the id being one of the eight. The checks shown are those the build has passed, since it stops otherwise.
- The cover letters (Spec 26) are drawn with the components and the two styles of the CVs, so a CV and its letter read as a pair.
- An application records which of the eight files he sent and the date of its build (Spec 28); the composer of the e-mails attaches one of them (Spec 22).
- **Could, later:** a CV tailored to one job offer (steps and keywords chosen for it) from the sheet of an application. Not in this round: it needs generation on request (Spec 26, “From the letter to the PDF”, compares the ways to do it).

## Data expected
```yaml
# cv.yaml, illustrative shape only
offered: false                            # the public download (Spec 16)
headline: { fr: "…", en: "…" }            # two lines under the name
photo: null                               # or /about/<file>, style of the site only
skillsNote: { fr: "…", en: "…" }          # one sentence under “Compétences”; proposed wording above
languages:                                # spoken languages
  - { name: { fr: "Français", en: "French" }, level: { fr: "…", en: "…" } }
onePage:
  bullets: 3
  steps: []                               # empty: the rule above
  projects: []
  skills: []                              # empty: every tool
```
The rules live in `shared/cv/buildCv.ts`, the eight ids and file names in `shared/cv/files.ts` (`CV_FILES`), the words that are not content (headings, “present”) in `i18n/locales/cv.*.json`, apart from the site’s so that no public page downloads them.

The `file` and `updated` keys of today’s `cv.yaml` disappear: paths follow the table above, the date is the build’s.

## Open questions (ask Arthur)
- The headline under his name: proposed on 2026-12-25 from his December CV and `contact.yaml`, in `cv.yaml`; his spoken languages come from that same CV. Validated by Arthur on 2026-12-26 (“CV parfait”).
- The wording of the skills note, in French and in English, and whether the same sentence goes on the skills section of the site (Spec 07): not asked, not done.
- A Word version (`.docx`) of the ATS style: some recruiting tools ask for it. Not planned; say if needed.
- Whether the photo is printed for good: the setting is off until he says so.
- The CV files in search engines or not (Spec 29; its recommendation: kept out with `noindex`, the site being the entry).

## Acceptance criteria
- Editing a step in `path.yaml` changes the four CVs of each language at the next build, with no other action.
- The one-page files have one page in French and in English; an overflow fails the build with a clear message.
- The skills note is printed under the skills heading of the eight files, in the language of the file (test on the extracted text).
- The ATS files pass the text-extraction check; copied into a plain text editor they read in order.
- No private address, phone number or placeholder in any file (test on the extracted text).
- Each file is 300 KB or less, opens with its title and language set, and its links work.

## Dependencies
Specs 06, 11, 12, 14, 15, 16, 18, 21, 26, 28, 29.
