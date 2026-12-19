# Spec 10 — Social links & LinkedIn posts

## Final need
Show GitHub, LinkedIn, Instagram (professional DJ), and a curated area of selected LinkedIn posts, **without any third-party embed** (privacy, performance, GreenIT).

## Visual result
- Icon + text links in footer and contact.
- LinkedIn posts area: **static cards** built from YAML: title, short excerpt, date, optional thumbnail, “Read on LinkedIn” link.
- **Three pinned and three recent (Must, Arthur 2026-12-16).** Pinned: his two latest posts at launch and the post announcing this portfolio. Recent: the three latest posts that are not pinned. **A post never appears twice.** A pinned card carries the word “Épinglé” / “Pinned” for assistive technology: a pin icon alone is not enough.
- Section hidden entirely when the list is empty (no empty shell in production).
- **As built (#37, decision 44):** section title “Carnet de bord” / “Logbook”, headings “Épinglés” / “Derniers posts”; pinned posts as cards (thumbnail beside the title when there is one), recent posts as rows (date, title, excerpt). Both lists newest first; a post whose date is still a marker goes last. The menu link to the section is hidden with it.

## Privacy rules (Must)
- **No LinkedIn iframe / official embed, no Instagram embed, no third-party script.** These set cookies or trackers and would require a consent banner under GDPR / CNIL rules.
- Thumbnails, if any, are **self-hosted** images copied into the repo (only images Arthur owns or may reuse), optimised at build.
- External links open LinkedIn in a new tab with `rel="noopener noreferrer"` and an accessible label indicating it leaves the site.
- No cookie is set by this section.

## Interactions & states
- Cards are links (whole card clickable, one focus stop).
- Optional Umami event on outbound click (Spec 17).

## Mobile / touch / keyboard
- Cards stack on mobile; keyboard reachable; visible focus.

## Data expected
```yaml
# illustrative shape only
social:
  github: https://github.com/Arthuros120
  linkedin: https://www.linkedin.com/in/arthur-hamelin          # given by Arthur, 2026-12-16
  instagram: https://www.instagram.com/la_couleuvre_night/     # DJ account, given by Arthur, 2026-12-16
linkedinPosts:                 # empty array allowed
  - id: example-post
    url: "[TO PROVIDE]"
    date: "[TO PROVIDE]"
    title: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    excerpt: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    image: null
    pinned: false                # true for the three pinned posts
```
- Unfilled optional social links are **hidden** in production rather than shown as placeholders (Spec 14).

## Acceptance criteria
- No request to linkedin.com, instagram.com or other social domains on page load (verifiable in the network panel / Playwright).
- Site works with only GitHub filled.
- Cards keyboard accessible.
- The recent list is computed at build: the latest three by date among the posts that are not pinned; the build fails on a duplicated id or url.

## Dependencies
Specs 09, 11, 14, 17, 18.
