# Site mockup V2 (2026-12-21; cover letters, applications and link previews added on 2026-12-22; finishing touches, resources screen and review of the controls of 2026-12-24; the screens that were missing, 2026-12-25)

Visual reference of the V2 (Lot 2): loading skeletons, outreach e-mails, the private area, the generated CVs, the cover letters,
the boat scrollbar and the link previews. Live canvas: <https://claude.ai/artifact/H7hirMR3wGDJZhcPorkUjW> (private to Arthur). The behaviour is in
Specs 21 to 26 and 28 to 30. The brand kit (Spec 27) has no board of its own on this canvas: its files show on `AdminRessources`.

Status: **validated by Arthur on 2026-12-24** (`docs/specs/README.md`: decision 95 for the V2 as planned, decision 100 for
the resources screen and the review of the controls; the earlier decisions are 66, 69 to 74, 78 to 80, 82 and 90 to 92).
The nine boards of 2026-12-25 (the screens that were missing, decision 101) were **validated by Arthur the same day**.
His open calls are in the open topics of that README. Choices marked **Recommendation (V2)** in the specs are the specs'
own: follow them unless he says otherwise.

## What the canvas holds

The V2 canvas is a **new file**: the mockup of the site (version 11) copied board for board, plus seven pages.

| Page of the canvas | Boards | Spec |
|---|---|---|
| V2 : chargement | `Chargement`, `ChargementSombre`, `ChargementMobile` | 24 |
| V2 : e-mails | `MailPremierContact`, `MailRelance`, `MailMerci`, `MailTexte`, `MailSombre`, `MailAnglais`, `MailMobile`, `MailCandidature`, `Opposition`, `OppositionFaite` | 22 |
| V2 : espace privé | `Connexion`, `ConnexionMobile`, `ConnexionMotDePasse`, `AdminTableau`, `AdminSombre`, `AdminCandidatures`, `AdminCandidature`, `AdminContacts`, `AdminChargement`, `AdminContact`, `AdminMail`, `AdminEnvoi`, `AdminMobile`, `AdminCV`, `AdminSecurite`, `AdminRessources`, `Installation`, `AdminErreur`, `AdminVide`, `AdminCandidaturesMobile`, `AdminCandidatureMobile`, `AdminContactMobile`, `AdminMailMobile` | 21, 22, 23, 28, 30 |
| V2 : CV | `CvSite`, `CvSiteComplet1`, `CvSiteComplet2`, `CvAts`, `CvAtsComplet1`, `CvAtsComplet2`, `CvAtsComplet3`, `EtatCV` | 16, 23 |
| V2 : lettres | `AdminLettres`, `AdminLettre`, `AdminLettreIA`, `AdminLettreMobile`, `LettreSite`, `LettreSobre`, `LettreAnglais` | 21, 26 |
| V2 : ascenseur | `Ascenseur`, `AscenseurMobile`, `AscenseurEtats`, `AscenseurChoix` | 12, 25 |
| V2 : partage | `PartageImages`, `PartageApercus`, `PartageProjet`, `PartageGoogle`, `PartagePrive` | 15, 27, 29 |
| Système de design (existing page, one board added) | `Couleurs` | 12 |
| États et fenêtres (existing page, two boards added) | `EtatProjets`, `MobileProjets` | 05 |

- `boards/`: the 63 new boards, one self-contained HTML file each (`*.dc.html`), and `canvas.json`, the index of the
  whole V2 canvas (97 boards, 11 pages, the notes). Open a board in a browser to look at it.
- The 34 boards of the site are not duplicated here: `../boards/` holds them as of version 10. On the canvas they are
  those of version 11, unchanged but for four texts of the legal page, brought in line with decisions taken since (the
  language cookie is named `lang` and lasts one year; the host is Scaleway SAS, with no known phone number). The scene
  and its physics are untouched, the character at a buoy excepted (finishing touches of 2026-12-24, below).

## Finishing touches of 2026-12-24

Arthur’s asks of that day (README decisions 90 to 92), applied to the canvas by text replacement:

- **Character at a buoy.** On the 31 boards that run the scene, the person who recommends him sits against the buoy’s
  mast, knees up and legs around it, and waves when the boat arrives (against the tower of a buoy with a light; drawn
  standing, then astride with a long arm, redrawn after each of his messages); the small bubble follows in the swell, leaves the pole visible and
  wraps instead of being cut on a phone. Specs 04 and 20. `../boards/` and `../scene-source/` carry the same change.
- **Colours.** New board `Couleurs` on the page “Système de design”: every value of the interface, of the blue scale and of
  the scene, by day and by night, read from the tokens the staging site served that day, and a swatch that shows on a
  wide-gamut screen why the site looks more vivid than the mockup. Spec 12, “Colour reference”.
- **Degree.** No board gives the engineering degree as obtained any more (CVs, letters, e-mails, link previews, the
  Polytech step); the studies stay. Spec 23.

## Resources screen (2026-12-24)

Arthur’s ask of that day, right after asking for business cards in the brand kit: “et dans la partie admin, rajoute une
partie ressource avec toutes les ressources” (Spec 30, README decision 97). **Validated by him the same evening (decision 100).**

- **`AdminRessources`** (page “V2 : espace privé”): every file to download in one place. Four groups: the brand kit (seven
  visuals, and the whole kit as one ZIP), the business card (front and back, print PDF), the CVs of the chosen language,
  and the illustrations of the site (30 drawings in four sub-groups, the pieces of the scene shown). Two settings at the
  top choose the language and the theme of the files. A line says why the cover letters are not there.
- The previews are the real drawings: the brand kit, the business card Arthur picked on 2026-12-24 (one card for both
  languages: night front, lighthouse back, without his phone number), and `assets/illustrations/`.
- The menu of the 14 other boards of the private area gains the entry “Ressources”, between “CV” and “Sécurité”, by text
  replacement; nothing else changes on them. `AdminMobile` has no menu list and is untouched.
- “Toutes les ressources” is these four families, and not the cover letters: validated with the board.

## Language control, text sizes, projects unfolding (2026-12-24, evening)

Arthur’s review of that day, with two captures of the live site: “revois aussi le bouton pour changer de langue
apparament c'est pas clair”, “le menu accesibilité est pas claire pour les tailles de police”, “retravaille l'anim quand
on déplie les projets”, “revois si les outils sont dans les bonne catégories” (README decisions 98 and 99).
**Validated by him the same evening (decision 100).**

- **Language control** (Specs 01, 11): “FR” and “EN” side by side in the header, the current language filled and not a
  link, the other one the link. The phone keeps the “Langue” row of its menu. Seen on every board with the desktop or
  tablet header, for instance `EtatAccessibilite`, `MainSombre`, `Tablette`.
- **Text size** (Spec 13): three labelled boxes, the letter growing clearly, a name and the percentage, the current one
  filled. Boards `EtatAccessibilite`, `MobileAccessibilite`.
- **“Voir tous les projets”** (Spec 05): the grid shows its first row and the button; the area opens over 0.45 s while
  the cards rise one after the other; reduced motion shows everything at once. Two new boards on the page “États et
  fenêtres”, **`EtatProjets`** (1280 × 1320) and **`MobileProjets`** (390 × 844), replay the movement in a loop; the
  button also works on the home boards.
- **Tool groups** (Spec 07): the nine groups of decision 98, in its order.
- The boards of the site are one template: the four changes are the same exact text replacements in each of them, on the
  canvas and in `../boards/` (which holds them, as before; only the two new boards are added here).

## Screens the mockup did not show yet (2026-12-25, issue 221)

Arthur started the development of the V2 on 2026-12-25 (“Commence le développement de la V2”). The specs described states
that no board showed; they are drawn before the code so that no screen is invented while coding (README decision 101).
**Validated by Arthur on 2026-12-25** (his answer: “Oui, je valide les neuf”). Nothing is redrawn: each board is cut from the existing ones.

A board that shows several states starts with the real screen, at its size, in its main state (`data-mockup="screen"`,
with a fixed height); the other states follow in an annex under a dashed line (`data-mockup="annex"`), at their real
size. The annex and the “maquette” notes are not part of the screen: leave them out when a screen is compared with its board.

- **`Installation`** (screen: 1280 × 860): `/admin/setup` (Spec 21, flow 1). The layout of the sign-in screen, one field
  for the token, one button. Annex: the refusal (one sentence, which does not say why, and the field emptied) and the passkey created (remove
  the token from the container, add a second passkey, go to the sign-in screen).
- **`AdminErreur`** (screen: 1280 × 800): the session ends while a sheet is being edited. The sign-in opens over the
  screen, the fields keep what was typed, and the save leaves again afterwards. Annex: a failed load (one block in place
  of the content, the menu and the title stay), a failed save (said under its field), a refused send (above the send
  buttons, the mail stays a draft) and one sentence for each reason of Spec 22.
- **`AdminVide`** (screen: 1280 × 800): “Candidatures” on the first day. Neither search nor filters while there is
  nothing to filter, the quick add, and the shared empty piece: the boat at the dock (the drawing at the bottom of the
  menu), one sentence, at most one button. The menu shows no count at zero. Annex: the empty contacts and letters, a
  search with no result (no drawing, the toolbar stays), the two lists of the dashboard on the first day.
- **`MailCandidature`**: the template `application`. Subject and first line carry the job and the reference of the
  offer; the body is the text of the letter (the motivation stays in brackets on the board, as on the letter boards);
  “En bref” is switched off because the letter says the same; the CV is attached and its link stays. Under the mail, the
  footer of each kind of application: an answer to an offer (legal notice only), a spontaneous application (source of
  the address, objection link), a freelance mission (status and SIRET added).
- **Phone boards (390 px):** one column, the top bar of `AdminMobile`, the actions in a grid under the title, no
  keyboard hint.
  - `AdminCandidaturesMobile`: the table becomes one card per application, the titles of the columns as labels, the
    whole card a link; the filters on one scrolling line; the quick add under the list.
  - `AdminCandidatureMobile`, `AdminContactMobile`: the blocks of the computer board, one under the other, in the same order.
  - `AdminMailMobile`: the fields, then the rendering opened on “Téléphone”, then the checks and the send buttons: he
    reads before he sends. The four templates sit on two rows.
  - `AdminLettreMobile`: the fields, the facts to insert, the whole page in small, then the checks and the export.
- On the canvas: seven boards at the bottom of “V2 : espace privé”, `MailCandidature` at the end of the first row of
  “V2 : e-mails”, `AdminLettreMobile` on “V2 : lettres”. `canvas.json` lists 96 boards.

## Password and code (2026-12-26)

Arthur’s ask: a second, strong way to sign in (README decision 122). **`ConnexionMotDePasse`** is new, cut from `Connexion`. The way to it, “Utiliser un mot de passe et un code”, is added to `Connexion`, `ConnexionMobile`,
`Installation` and `AdminErreur`, and a part “Mot de passe et code” to `AdminSecurite`. These boards are in this folder only: the live canvas does not have them yet. **To be confirmed by Arthur.**

## Reading the boards

- People, companies and addresses in the private area and in the e-mails are **made up** (`Entreprise A`,
  `camille.martin@entreprise-a.example`). The sender `bonjour@arthurhamelin.fr` is the address Arthur chose on 2026-12-21: a
  separate OVHcloud mailbox with an address at the root of the domain (decisions 71 and 73); the
  answers go to his public contact address (Spec 22, decision 66).
- The CV boards are A4 pages (794 × 1123 px). They show the public contact e-mail only: no phone number, no postal
  address, no birth date (Spec 23). The headline and the spoken languages are placeholders, to be provided in `cv.yaml`.
- The mail footer shows `[statut]` and `[SIRET]`: both come from `legal.yaml` at send time. The mail boards were drawn on
  2026-12-21 and still show that first footer on every e-mail; since Spec 28 the footer follows the kind of the
  application (Spec 22, “Law”). The template `application` (answer to an offer, CV attached) is drawn since 2026-12-25
  (`MailCandidature`), with the footer of each kind of application under it.
- **The private area as a tool to apply (Spec 28, added on 2026-12-22 at Arthur's request, decision 79).** The menu gains
  “Candidatures” on every board of the area. `AdminCandidatures` is the list (filters by status, quick add in one line),
  `AdminCandidature` the sheet of one application: the offer, how it left and the documents, the trail of its steps. The
  dashboard (`AdminTableau`, `AdminSombre`, `AdminMobile`) lists the applications to follow up, the answers and the
  interviews, and counts the applications by status. The contacts table shows the status of each person's latest
  application; the composer is reached from an application and offers a fourth template. The applications are made up.
- **Skills note on the CVs (decision 80):** `CvSite`, `CvSiteComplet1`, `CvAts` and `CvAtsComplet2` print the sentence on
  paradigms under “Compétences”. Its wording is a proposal. The one-page site style still fits one page: its side column
  is set tighter, the type staying at 10 pt.
- The letter boards (Spec 26, added on 2026-12-22 at Arthur's request) are A4 pages too, in the two styles of the CVs
  (`LettreSite`, `LettreSobre`) and in English (`LettreAnglais`). Their facts are those of the content files; the
  motivation paragraph is left as a bracketed placeholder, which blocks the export until Arthur writes it. The company
  and the recipient are made up. `AdminLettres` is the list with the base paragraphs, `AdminLettre` the editor with the
  real page beside the form, `AdminLettreIA` the same editor with the dialog of the first draft by a language model:
  Arthur chose that draft on 2026-12-22 (“Premier jet par IA, relu par toi”, decision 78). The private area's menu gains “Lettres”
  on every board, and the contact sheet a “Lettre” action.
- The “ascenseur” boards show the docked boat of Spec 12 used as a scrollbar (Spec 25). At rest it is the line of the
  version 11; the buoys and the label appear on hover, while dragging and under a finger. The board `AscenseurChoix`
  compares the boat on top of the browser's scrollbar with the boat in its place: Arthur chose the first (decision 70).
- **Link previews (Spec 29, added on 2026-12-22 at Arthur's request, decision 82).** `PartageImages` shows the two
  sharing images of the brand kit (#139) and the proposal of one image per project, drawn with the kit's own code;
  `PartageApercus` a link to the home page in five applications; `PartageProjet` a link to a project today and in V2;
  `PartageGoogle` the Google result and the title and description of every public view; `PartagePrive` what shows
  nothing. The frames of the applications are simplified drawings, without logos: the real rendering is checked with
  the live link. No text was written for these boards: the home title and description are those of V1
  (issue #189, README decision 77, wording his to confirm), the others come from the content files.

## Ergonomics of 2026-12-26

Arthur’s asks of that day (README decision 121), drawn first as a clickable prototype he validated, then brought to the
boards with the code, one part at a time:

- **The list of the applications** (`AdminCandidatures`, `AdminCandidaturesMobile`, `AdminVide`): the quick-add line is
  gone, “Nouvelle candidature” opens a dialog; the rows stand in groups by urgency, what is left to do comes right
  after the job, the status is a button. “Closes” reads “Terminées”.
- **The dashboard** (`AdminTableau`, `AdminSombre`, `AdminMobile`): “Bonjour Arthur” and one sentence that counts what
  needs him; one thing to do first, framed, with the only primary button; then “Ensuite”, “À venir”, the statuses as
  bars, and the quiet facts in one small line. The four panels are gone.
- **The sheet of an application** (`AdminCandidature`, `AdminCandidatureMobile`, and under the dialog of `AdminErreur`):
  the wave line is the status, with the boat above the step reached; one card says what to do next; “Historique”
  comes first, then the documents and “L’annonce”; three buttons at the top, the third opens the other actions.
- **The frame** (every board of the private area): the side menu names its three groups, “Suivi”, “Documents” and
  “Réglages” (`.mg`); the six phone boards lose the menu button and gain the bar of tabs at their foot (`.tbar`), 64 px
  taller for it. “Plus” opened is not on a board.
- **Not on a board:** the line that follows a change of status (“Marquée : Proposition.” with “Annuler”) and the red
  of “Supprimer la candidature” in “Autres actions” are drawn in the prototype only; they show after a click, which
  no board holds.
