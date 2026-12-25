# Spec 16 — CV download (PDF)

## Final need
Recruiters can download Arthur’s CV in one click, in the visitor’s language.

## Visual result
- “Download CV” action in the hero (Spec 03), the contact section (Spec 09), and the header (desktop) / menu (mobile) (Spec 01).
- Label includes format and size, e.g. “Download CV (PDF, 180 KB)”, so the user knows what to expect (accessibility + GreenIT).
- **Should** show the CV’s last update date next to the contact action.

## Behaviour
- Static files in the repo, one per locale, e.g. `public/cv/arthur-hamelin-cv-fr.pdf` and `…-en.pdf`. The active locale picks the file; if only one exists, both locales use it and the label says its language.
- Plain link with the `download` attribute and a clear file name; no JavaScript needed.
- File metadata (path, size, update date) declared in YAML; size **Should** be computed at build rather than typed by hand.
- **Optional:** Umami event on download (Spec 17).

- **As built (#39, decision 46):** size read from `public/` at build and shown as “PDF, N ko”; a locale without its own file uses the other one and the label says “PDF en anglais” / “PDF in French”; the contact card shows “Mis à jour le {date}” once `updated` is a date. The e2e build writes a stand-in PDF for the link test; production keeps requiring the real files.
- **Withdrawn for now (Arthur, 2026-12-24, decision 88):** "Retire le téléchargement en attendant": both CVs say he holds the engineering degree, which waits for his TOEIC. `cv.yaml` says `offered: false`: no CV link anywhere (hero, header, phone menu, contact card), the PDFs are out of `public/` so their address answers 404, and neither the strict guard nor the e2e build needs them. They stay in the public repo's git history (not rewritten). To bring the download back: corrected PDFs in `public/cv/`, `offered: true`, `updated` set to their date.

## V2: the files are generated (Spec 23)
- **Arthur, 2026-12-21:** the CV is built from the content files at each build, in a site style and an ATS style, each in one page and in a full version (Spec 23). The download above keeps its place and its file names (the one-page site style); “Autres formats” beside it lists the three other files (**Recommendation (V2)**, mockup V2, board “Télécharger le CV”). Until Spec 23 ships, the rules below stand.
- **Since #244 (decision 103):** `cv.yaml` no longer names files nor dates: the names come from `CV_FILES` (Spec 23), the size and the date from the build (#246, #247). `offered: false` still withdraws the download.
- **As built (#247, decision 106):** the label gives the weight written by the build (“PDF, N ko”), and the contact card the date of that build. To bring the download back, `offered: true` is now the only change: no file to add, no date to type. While it is `false`, no public page names a CV file, not even in its data; the scripts keep the pattern of the names, whose addresses answer 404.

## Content rules (Must)
- **Arthur, 2026-12-16:** he will produce the CV himself later, in the site’s art direction. Until then the CV stays a `[TO PROVIDE]` file. **Arthur, 2026-12-22:** the site now offers a sober one-page CV per language, made from his December CV without the postal address, the phone number and the age; the English one is its translation. It stands until the CV in the site’s art direction.
- The public CV **must not** contain a private postal address or personal phone number; e-mail = the public contact e-mail.
- PDF optimised: ≤ 500 KB **Should**, embedded fonts subsetted, text selectable (not a scanned image), document title and language set (accessible PDF basics).

## Data expected
```yaml
# illustrative shape only
cv:
  fr: { file: /cv/arthur-hamelin-cv-fr.pdf, updated: "[TO PROVIDE]" }
  en: { file: /cv/arthur-hamelin-cv-en.pdf, updated: "[TO PROVIDE]" }
```

## Acceptance criteria
- Download works in both locales, on mobile and desktop, keyboard only.
- Production build fails if no CV file exists (Spec 14).
- Playwright checks that the link resolves to an existing PDF (Spec 18).

## Dependencies
Specs 01, 03, 09, 11, 14, 17, 18.
