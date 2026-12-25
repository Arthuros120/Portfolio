# Spec 27 — Brand kit

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-22).** Written from his message of 2026-12-22: “créer aussi un kit de marque avec bannière et tout pour LinkedIn par exemple”. Items marked **Recommendation (V2)** are this spec’s own choices. No mockup board yet: the visuals are drawn and validated in the mockup first.

## Final need
Wherever Arthur appears (LinkedIn, GitHub, an e-mail, a document), people recognise the site: same boat, same sea, same colours, same title typeface. The kit gives ready-to-upload files and the short rules to use them.

## Content of the kit
| Item | Size | Formats |
|---|---|---|
| LinkedIn profile banner | 1584 × 396 px | PNG, French and English |
| LinkedIn post image | 1200 × 627 px | PNG, empty template and one example |
| GitHub social preview | 1280 × 640 px | PNG |
| Sharing image of the site (Open Graph, #139) | 1200 × 630 px | PNG, French and English |
| Profile picture frame | 800 × 800 px | PNG; the photo is Arthur’s |
| Mark: the sailing boat | vector | SVG and PNG; light, dark, one colour |
| Wordmark: name in the title typeface | vector | SVG and PNG; light, dark, one colour |
| Business card, front and back (added 2026-12-24) | 85 × 55 mm, plus 3 mm of bleed on each side | PDF for the printer (vector, trim box set), PNG and SVG; one card for both languages |
| E-mail signature | 600 px wide at most | HTML and plain text |
| Usage sheet | A4, one or two pages | PDF |

Sizes are to be checked against each platform’s own help pages when implementing: they change.

**V2 (Spec 29, validated on 2026-12-24):** the sharing images gain one image per project and per locale, drawn with the same shapes. Their rules (size, weight, text, no screenshot, alternative text) and the tags that point to them are in Spec 29.

## Visual rules (Must)
- Everything comes from the scene and the tokens (Specs 04, 12): sky and slate, the accent for light only, Chewy for the name. No new colour, shape or typeface (one exception: the contact lines of the business card, below); no grain, no neon, no stock picture.
- **LinkedIn banner:** the boat at sea, the name’s role line and the site address. The profile photo covers the lower left corner, and phones crop the edges: the text stays in the centre right, and nothing needed sits in those zones.
- Text on an image is short and meets the AA contrast. Each image comes with its alternative text, in French and in English.
- **Never invent facts (Must):** the role and the availability come from the content files. **Recommendation (V2):** no date on the banner, so it does not go out of date.
- **Business card (validated by Arthur, 2026-12-24):** one card for French and English. Both sides show the same night of the scene, on the same horizon. The front holds the name, the role in both languages, the boat and the moon. On the back, the lighthouse throws the QR code of the site on the sky, in a round pool of light; beside it, the site address, the public e-mail, the LinkedIn address and the city. **Must:** keep the art direction of the site (a plain version without the scene was rejected), one scene only, no animals. The name, the role and the site address are in Chewy, the contact lines in Figtree so that they read well at this size. Text and QR code stay at least 4 mm inside the cut, and the QR code is read by a decoder before the files are delivered. Arthur wants his phone number on the printed card: it is given when the PDF is made (`CARD_PHONE`) and never written in the repository.
- Nothing suggests an endorsement by Enedis or another company: no third-party logo.

## How it is built
- **Recommendation (V2):** as the CVs (Spec 23): pages of the app reachable only in a build that asks for them, captured by Playwright’s Chromium. One source per drawing, no new dependency, and a change of token or role updates the whole kit.
- The files are an artefact of the build, not part of the public pages, which gain no weight. The private area (Spec 21) offers them for download, one by one or as a ZIP, on its screen “Ressources” (Spec 30, asked by Arthur on 2026-12-24).
- Uploading them to LinkedIn or GitHub stays a manual step, by Arthur: no connection to these accounts.

- **As built (#259):** the scripts of `assets/brand/` (Python for the drawings, Chromium for the PNG and the PDF), run by hand, with their files in `assets/brand/kit/`: Spec 30, “As built”. GitHub’s size was checked on its help page on 2026-12-25; LinkedIn’s help pages refuse automated readers, so its two sizes are still to be read there by hand.

## Open questions (ask Arthur)
- The sentence on the banner, if any besides the role and the address.
- Instagram and the DJ activity: same kit, or out of it.
- A public page for the kit, or the private area only (**Recommendation (V2)**).

## Acceptance criteria
- Each file has the size of the table and is under 1 MB.
- The LinkedIn banner stays readable on a computer and on a phone, with the profile photo in place (checked by Arthur on his profile).
- A change of role in the content files changes the images at the next build.
- No file of the repository holds a postal address or a phone number (only the PDF of the business card handed to Arthur has the number); the public pages keep their weight.

## Dependencies
Specs 03, 04, 10, 12, 14, 15, 21, 23, 29, 30.
