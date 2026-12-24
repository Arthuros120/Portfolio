# Site mockup V2 (2026-12-21; cover letters, applications and link previews added on 2026-12-22; finishing touches, resources screen and review of the controls of 2026-12-24)

Visual reference of the V2 (Lot 2): loading skeletons, outreach e-mails, the private area, the generated CVs, the cover letters,
the boat scrollbar and the link previews. Live canvas: <https://claude.ai/artifact/H7hirMR3wGDJZhcPorkUjW> (private to Arthur). The behaviour is in
Specs 21 to 26 and 28 to 30. The brand kit (Spec 27) has no board of its own on this canvas: its files show on `AdminRessources`.

Status: **validated by Arthur on 2026-12-24** (`docs/specs/README.md`: decision 95 for the V2 as planned, decision 100 for
the resources screen and the review of the controls; the earlier decisions are 66, 69 to 74, 78 to 80, 82 and 90 to 92).
His open calls are in the open topics of that README. Choices marked **Recommendation (V2)** in the specs are the specs'
own: follow them unless he says otherwise.

## What the canvas holds

The V2 canvas is a **new file**: the mockup of the site (version 11) copied board for board, plus seven pages.

| Page of the canvas | Boards | Spec |
|---|---|---|
| V2 : chargement | `Chargement`, `ChargementSombre`, `ChargementMobile` | 24 |
| V2 : e-mails | `MailPremierContact`, `MailRelance`, `MailMerci`, `MailTexte`, `MailSombre`, `MailAnglais`, `MailMobile`, `Opposition`, `OppositionFaite` | 22 |
| V2 : espace privé | `Connexion`, `ConnexionMobile`, `AdminTableau`, `AdminSombre`, `AdminCandidatures`, `AdminCandidature`, `AdminContacts`, `AdminChargement`, `AdminContact`, `AdminMail`, `AdminEnvoi`, `AdminMobile`, `AdminCV`, `AdminSecurite`, `AdminRessources` | 21, 22, 23, 28, 30 |
| V2 : CV | `CvSite`, `CvSiteComplet1`, `CvSiteComplet2`, `CvAts`, `CvAtsComplet1`, `CvAtsComplet2`, `CvAtsComplet3`, `EtatCV` | 16, 23 |
| V2 : lettres | `AdminLettres`, `AdminLettre`, `AdminLettreIA`, `LettreSite`, `LettreSobre`, `LettreAnglais` | 21, 26 |
| V2 : ascenseur | `Ascenseur`, `AscenseurMobile`, `AscenseurEtats`, `AscenseurChoix` | 12, 25 |
| V2 : partage | `PartageImages`, `PartageApercus`, `PartageProjet`, `PartageGoogle`, `PartagePrive` | 15, 27, 29 |
| Système de design (existing page, one board added) | `Couleurs` | 12 |
| États et fenêtres (existing page, two boards added) | `EtatProjets`, `MobileProjets` | 05 |

- `boards/`: the 53 new boards, one self-contained HTML file each (`*.dc.html`), and `canvas.json`, the index of the
  whole V2 canvas (87 boards, 11 pages, the notes). Open a board in a browser to look at it.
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

## Reading the boards

- People, companies and addresses in the private area and in the e-mails are **made up** (`Entreprise A`,
  `camille.martin@entreprise-a.example`). The sender `bonjour@arthurhamelin.fr` is the address Arthur chose on 2026-12-21: a
  separate OVHcloud mailbox with an address at the root of the domain (decisions 71 and 73); the
  answers go to his public contact address (Spec 22, decision 66).
- The CV boards are A4 pages (794 × 1123 px). They show the public contact e-mail only: no phone number, no postal
  address, no birth date (Spec 23). The headline and the spoken languages are placeholders, to be provided in `cv.yaml`.
- The mail footer shows `[statut]` and `[SIRET]`: both come from `legal.yaml` at send time. The mail boards were drawn on
  2026-12-21 and still show that first footer on every e-mail; since Spec 28 the footer follows the kind of the
  application (Spec 22, “Law”), and the template `application` (answer to an offer, CV attached) is not drawn yet.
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
