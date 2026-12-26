# Spec 30 — Resources

> Status: **V2 (Lot 2), written on 2026-12-24 from Arthur’s message of that day: “et dans la partie admin, rajoute une partie ressource avec toutes les ressources”. Validated by him the same evening, as drawn on the board `AdminRessources` of the V2 mockup (README decision 100).** Items marked **Recommendation (V2)** are this spec’s own choices. This screen replaces the brand kit screen that Specs 21 and 27 announced without drawing it.

## Final need
From the private area (Spec 21), Arthur finds every file that carries his image, and downloads the one he needs in two clicks: a banner for LinkedIn, the print file of his business card, a CV, a drawing of the site for a slide. One place, instead of the repository, a ZIP on his Mac and the CV screen.

## What “all the resources” covers
**Reading of this spec, validated by him with the board (2026-12-24).** He wrote “toutes les ressources” right after asking for business cards in the brand kit; the list below is every family of files the project already makes.

| Family | Content | Source |
|---|---|---|
| Brand kit | LinkedIn banner, sharing image, avatar, logo, boat alone, post ground, video-call ground, each in its languages and themes | Spec 27, `assets/brand/` |
| Business card | one card for both languages, front and back (Spec 27); print PDF with bleed, PNG, SVG | asked by Arthur on 2026-12-24 for the brand kit (Spec 27) |
| CVs | the eight generated files | Spec 23 |
| Illustrations of the site | the 30 drawings of `assets/illustrations/`, light and dark, SVG and PNG | export of 2026-12-17 |

- **Not there: the cover letters.** No PDF of a letter is kept (Spec 26); each prints from its own screen. One line of the screen says so, with a link to “Lettres”.
- Not there either: the content of the public site (project captures and videos, recommendation letters) and what is typed in the area (applications, contacts, e-mails).
- **Could, later:** the e-mail signature and the usage sheet of Spec 27, when they exist. They are two more rows of the list, with nothing to build on the screen.

## Screen “Ressources” (Must)
Route `/admin/ressources`; entry “Ressources” in the menu of the area, between “CV” and “Sécurité”; French only, as the area. Board: `AdminRessources`.

- **One group per family**, in the order of the table: its title, how many resources it holds, its cards.
- **Card of a resource:** a preview, its name, the name of the file the buttons give, its size (pixels, or millimetres for print), and one button per format (PNG, SVG, PDF). A button is a plain link with `download`: no menu, no dialog.
- **Two settings at the top, for the whole screen:** the language of the files (“Français”, “English”) and their theme (“Clair”, “Sombre”). They change which file each button gives and the file name shown. A resource without that variant ignores the setting: the business card is one card for both languages and has one theme. **Recommendation (V2):** they are kept for the visit only, with no stored preference. The LinkedIn banner has one more option on its card, “Avec l’adresse du site”.
- **The whole kit in one ZIP:** “Tout le kit (ZIP)” on the title line of the brand kit; the business card is in it. **Recommendation (V2):** no ZIP for the other families: the CVs are four clicks away, and nobody needs the 30 drawings at once.
- **CVs:** four rows for the chosen language (style, length, file name, pages), one “PDF” button each, and a link to the screen “CV”, which keeps the build checks (Spec 23).
- **Illustrations:** four sub-groups picked by a row of buttons (“Pièces de la scène” 9, “Centres d’intérêt” 5, “Bandeaux de page” 6, “Projets” 10); one small card per drawing, with SVG and PNG.
- **The screen changes nothing:** no upload, no rename, no delete. To change a visual, its source changes and a release ships.
- A file of the list that the build did not produce keeps its card, with “Fichier absent de cette version” in place of the buttons.
- Phone: the same content in one column, two for the small cards; the two settings stay at the top. Touch targets of 44 px (Spec 13).
- Each button names its resource and its format for a screen reader (“Télécharger la bannière LinkedIn en PNG”); each preview has a short alternative text; the two settings are groups of pressed buttons.

## Where the files come from (Must)
- **One list, written at build:** for each file its identifier, family, title, variant (language, theme, option), format, size in pixels or millimetres, weight and place. The screen and the download route read this list and nothing else. **Recommendation (V2):** the scripts that make the files write the list, so that a visual added to the kit appears on the screen without touching the screen.
- **Previews:** one small image per resource (**Recommendation (V2):** WebP, 480 px wide at most), written at build and named in the list. A card never loads the full file to show it. Each preview has its `width` and `height`, and loads lazily below the fold (Spec 24: nothing moves when it arrives).
- The kit, the cards and the illustrations are artefacts of the build and stay **out of `public/`**, as Spec 27 asks: the public pages keep their weight and no public address serves them. The CVs and the two sharing images keep their public place (Specs 16, 23 and 29); their rows link to it.
- The ZIP of the kit is written at build too: no archive is made on request, and no new dependency comes with it.
- **Phone number of the business card (Spec 27).** Arthur wants his number on the printed card; it is given when that PDF is made and never written in the repository, so the files of the build carry no number. **Recommendation (V2):** the screen serves the card of the build, without the number, and the PDF with his number stays the one made for him outside the site. Serving it here would mean giving the number to the build as a secret and keeping it in the container image: his call.
- **To check when implementing:** how the files reach the container image without being inlined in the server’s JavaScript, and what they add to its size (kit and cards about 6 MB, twice with the ZIP; illustrations about 5.5 MB, measured on 2026-12-24).

## As built (#259)
- **The files of the kit are in the repository**, in `assets/brand/kit/`, as those of the illustrations: drawn by the three scripts of `assets/brand/`, which need Python and a browser, neither of which the build of the image has. A test fails when the role or the city of the content no longer is the one drawn, and when a kit was drawn with the phone number.
- **The list** is made at build by `modules/resources` from the names of the files and from `assets/brand/resources.yaml`, which gives the order and the titles. A visual added to the kit takes one line there, and nothing on the screen; without it, the build stops.
- **In the image**, the files stand beside the code of the server (`.output/server/resources`), never in it nor in its public folder. They add 26 MB, measured on 2026-12-25: 9 MB for the kit, as much for its ZIP, 6 MB for the illustrations, 1 MB for the small pictures.
- The kit has the seven visuals of the board, then those of Spec 27 it did not draw: post image and its example, GitHub preview, photo frame, logo and boat in one colour, e-mail signature (HTML and text), usage sheet. Their look is to be validated by Arthur.
- The PNG and SVG of the business card hold both sides; each side alone is in the ZIP.
- The two files of an illustration have the same name in the repository: the theme is added to the name shown and saved (`scene-voilier-clair.svg`).
- An HTML file is an attachment too, for the reason given for an SVG.

## Downloads (Must)
- `GET /api/admin/resources` gives the list; `GET /api/admin/resources/<identifier>` gives one file. Both sit behind the session, like every route of the area (Spec 21, deny by default), and the test that lists the routes of `/api/admin` covers them.
- **The identifier is looked up in the list, never joined to a path.** An unknown identifier answers 404. Nothing typed by the user reaches the file system.
- Answer: `Content-Disposition: attachment` with the file name of the list, the content type of the list (`image/png`, `image/svg+xml`, `application/pdf`, `application/zip`, `image/webp` for a preview, shown inline), `X-Content-Type-Options: nosniff` and the headers of the area (Spec 19). An SVG is always an attachment: opened as a page of the site, an SVG could run a script.
- **Why behind the session, when the repository is public:** not for secrecy, but so that no public address, search index or cache holds these files, and so that the area keeps a single rule.
- **To know:** `Cache-Control: no-store` applies here as in the whole area, so the previews are fetched again at each visit of the screen. Accepted for one reader, rather than a second cache rule.
- **Recommendation (V2):** a download is not written to the audit log. These files say nothing about anyone else; the log stays for sign-ins, sends and exports of contacts.

## Settled with the board (Arthur, 2026-12-24, decision 100)
He validated the screen as the board `AdminRessources` draws it, which settles the four questions this spec asked:
- “Toutes les ressources” is these four families; the cover letters are not there.
- The illustrations of the site are among the resources.
- One ZIP, for the brand kit only.
- The business card of this screen is the one without his phone number.

What the board does not show stays this spec’s own choice (**Recommendation (V2)**): how the files are listed at build and served behind the session.

## Acceptance criteria
- Every file of the list downloads from the screen, under the name the card shows, in each language and theme it exists in.
- Without a session, both routes answer 401; an identifier outside the list answers 404; no address under `public/` serves a file of the kit, a card or an illustration.
- A visual added to the brand kit shows on the screen at the next build, with no change to the screen.
- The screen passes the mockup gate against `AdminRessources` (plan of the V2), and axe finds nothing (Spec 13).
- The public pages keep their weight, their Lighthouse budgets and their JavaScript (Spec 18).
- No file served by the screen holds a postal address or a phone number (Spec 27).

## Dependencies
Specs 13, 16, 18, 19, 21, 23, 24, 26, 27, 29.
