# Spec 29 — Link previews (Open Graph), titles and meta descriptions

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-22).** Written from his two messages of 2026-12-22: “Design aussi pour la V2 et prévoit l'implémentation de l'open graph” and “Fait bien les meta description title pour le SEO” (README decision 82). Reading of the pack, not confirmed by him: draw what a shared link shows and say how to build it, without code for now. The title and the description of the home page were redone in V1 the same day (issue #189, README decision 77); this spec gives the rules for every public view of the V2 and writes no new text. It builds on what exists: the tags of Spec 15 (#42) and the sharing images of the brand kit (Spec 27, #139). Items marked **Recommendation (V2)** are this spec’s own choices. Visual reference: `docs/mockup/v2/`, page “V2 : partage” (five boards).

## Final need
A link to the site says what it leads to before anyone clicks. In a LinkedIn post, a message, Slack or a Google result, the reader sees the right title, a sentence that describes the page and a picture that looks like the site. A link to a project shows that project. A link to the private area shows nothing.

## What exists (V1)
- Home page, each locale: `<title>`, meta description, `og:type`, `og:site_name`, `og:title`, `og:description`, `og:image` (1200 × 630, with its width, height and alternative text), the Twitter card `summary_large_image`, `rel="me"` links (`app/composables/useHomeSeo.ts`); canonical, `hreflang`, `og:url` and `og:locale` come from the locale head (`app/app.vue`). `test/e2e/seo.spec.ts` checks them on the generated HTML.
- One sharing image per locale, `public/og/og-<locale>.png`, drawn by the brand kit (Spec 27, #139).
- Legal notice: title and description, `noindex`, no sharing title, description or image. Error pages: title, `noindex`.
- **The gap this spec closes:** the landing page is prerendered once (decision 32). A deep link (`?project=<id>`, `?step=<id>`, Spec 02) opens the right modal in the browser, but the HTML a crawler receives is the landing page’s: every shared link shows the home preview, whatever it points to.

## Which link shows what (Must)
| Link | Title | Description | Image | In search engines |
|---|---|---|---|---|
| Home, `/` and `/en` | the home title (V1, #189) | the home description (V1, #189) | the site image of the locale | indexed |
| Home with a project open, `?project=<id>` | `<project title> — <project kind> · <name>` | the project’s `summary` | **the project’s own image** | not indexed on its own: its canonical is the home page (Spec 15) |
| Home with a step open, `?step=<id>` | `<step title> · <name>` | the step’s `summary` | the site image | as above |
| Home with an image open, `?project=<id>&image=<n>` | as the project | as the project | the project’s image | as above |
| Legal notice | `<page title> · <name>` | its lead sentence | the site image | `noindex` (Spec 17) |
| Error pages | `<error title> · <name>` | none | none | `noindex` |
| Objection page, `/opposition/<token>` (Spec 22) | the page’s heading, nothing about the recipient | none | none | `noindex` |
| Private area, `/admin/**` (Spec 21) | a neutral title | none | none | `noindex`, never linked |
| CV files, `/cv/**` (Spec 23) | the title property of the PDF | none | none | his call (open questions) |

- An unknown or invalid id shows the home preview, as the page itself falls back to the landing page (Spec 02).
- A section anchor (`/#projects`) never reaches the server: it shows the home preview.
- `?interest=<id>`, if added later (Spec 02), follows the rule of a step.

## Tags (Must)
- **One place sets them.** **Recommendation (V2):** a single composable for every public view (it takes over `useHomeSeo`), so that no view can miss a tag.
- Every public view that has a preview carries: `<title>`, the meta description, `og:type` (`website`), `og:site_name` (the name), `og:title`, `og:description`, `og:url`, `og:locale` and its alternate, `og:image` with `og:image:width`, `og:image:height`, `og:image:type` and `og:image:alt`, then `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image` and `twitter:image:alt`. No `twitter:site`: `social.yaml` holds no X account.
- **`og:title` is the title without its “ · `<name>`” ending** (Apple asks for no site name in `og:title`; `og:site_name` carries it). The home title is the name itself and stays whole.
- **`og:url` is the address of the view**, with its `project` or `step` parameter and nothing else; the canonical stays the home page (Spec 15). The two differ on purpose: a platform groups shares by `og:url` and reads that address again, so pointing it at the home page would bring the home preview back. No tracking parameter, ever (WhatsApp asks for an undecorated address; Spec 17).
- Addresses are absolute and derive from the one base URL (Spec 15).
- **The tags are in the HTML the server sends:** none of these crawlers runs JavaScript. They sit before any inlined style or script in `<head>`: Slack fetches as little of the page as it can, WhatsApp reads the first 300 KB. **Recommendation (V2):** every sharing tag within the first 32 KB of the page, checked in CI.
- **Should:** in the browser, the document title follows the open modal and comes back when it closes, so that the tab, the history and a bookmark name the view.

- **As built (#256):** `usePageSeo(view)` writes the title and every tag from one list, `sharingTags` in `shared/seo.ts`, right after the title (they end about 4 KB into the page); `useHomeView` gives it the open project or step, so the tab follows the modal. `test/e2e/link-previews.spec.ts` checks the served HTML.

## Titles and meta descriptions (Must)
- One title and one description per public view and per locale; no two views share the same text.
- Every text comes from the content files or from the i18n keys and says what the view holds. Nothing is written for a search engine only, and no list of keywords (GLOBAL, content policy; Google asks for the same).
- **Home:** owned by V1 (issue #189, README decision 77: name, role and city in the title; role, city and studies in the description; since 2026-12-24 it no longer gives the engineering degree as obtained, decision 91). This spec does not restate its wording.
- **Inner views:** the specific part first, then “ · `<name>`”: `MonOrga — Application web interne · Arthur Hamelin`. The project’s `title` and `kind`, the step’s `title`, the page’s heading: all exist already.
- **Lengths (Recommendation (V2)):** 60 characters at most for a title, between 120 and 160 for a description (the range Spec 15 gives the home page). Google states no limit for either and cuts to the width of the device; these thresholds are the pack’s own, chosen so that a text is rarely cut. The indexed pages (the two home pages) **must** meet them. The views that are not indexed on their own (a project, a step) **should**: beyond them the build lists the view and goes on, because a project summary is written for its card, not for a snippet.
- A long summary is left whole in the tags: each platform cuts it its own way.
- Private screens and the objection page: a neutral title on what an anonymous request receives (see “What exposes nothing”).

## Sharing images (Must)
- **Site image** (exists): one per locale, from the brand kit (Spec 27).
- **Project image (new, Recommendation (V2)):** one per project and per locale. The scene of the site image, same shapes at the same places; the project’s `title` in the title typeface where the name stands, its `kind` where the role stands, the name as a small signature in the sea. A title or a kind too long for its place shrinks (from 102 px down to 66 px for the title, from 50 px down to 36 px for the kind, on the 1200 px image); if it still does not fit, the build fails and names the project: no silent cut. With the content of 2026-12-22 every project fits, in both languages.
- **Never a screenshot in a sharing image, for any project (Must).** MonOrga is restricted content, and one family of images is recognised before it is read.
- No third-party logo, no date. Two lines of text and the signature at most, large: an image is often shown very small (Apple advises against text in preview images for that reason), so nothing needed is said by the image alone.
- **1200 × 630 px, PNG, 300 KB at most each.** WhatsApp ignores an image over 600 KB; the two images of today weigh about 150 KB.
- One alternative text per image and per locale: the existing key for the site image; `<title>, <kind>. <name>.` for a project image, composed from the content.
- One image serves light and dark applications: no dark variant.
- **How they are made (Recommendation (V2)):** by the drawing code of the brand kit (Spec 27; as built in #139, `assets/brand/build.py` composes the SVG and `render.cjs` turns it into PNG), fed with `content/projects.yaml`: 18 files for 9 projects today, under `public/og/`. A check in CI fails when an image no longer matches the title and the kind it was drawn from, so that a change of content cannot ship with an old image; the production guard (Spec 14) fails when one is missing.
- **As built (#257, decision 110):** `share()` of `assets/brand/build.py` draws `public/og/project-<id>-<lang>.png` for every project (20 today, about 150 KB each), by day only, and stops on a text that does not fit at the smallest size. `render.cjs` writes the title and the kind in the PNG itself (its `Title` text); `modules/content-guard/shareImages.ts` compares it with `projects.yaml` and checks the size and the weight, in the unit tests and in every production build.
- The pages themselves never request these images: the weight and the budgets of the public pages do not change (Spec 18).

## Deep links: serving the right preview (Must)
- **Need:** a request for `/?project=<id>`, `/?step=<id>` or their `/en` forms is answered with the landing page whose `<head>` carries the tags of that view. The body is the landing page’s, the canonical is the home page.
- **Constraints:** the public pages stay prerendered (decision 32) and nothing renders the landing page per request; the address scheme of Spec 02 does not change, so links already shared keep working; the budgets of Spec 18 hold.
- **Recommendation (V2):** at build, one variant of the landing page’s HTML is written per project, per step and per locale (9 projects and 11 steps today, so 40 files), each with the head of its view. A small server handler answers a landing request whose query names a known id with that variant, and every other request as today. No database, no outgoing call, no template rendered at request time. How the variants are produced was left to a short trial (see “As built”).
- **Security:** the id is looked up, exact match, in the list built from the content; nothing from the query string is ever written into the HTML; an unknown id gets the plain landing page; the handler never redirects. A variant keeps the landing page’s scripts, so its CSP stays valid (Spec 19), checked on one variant by the existing Playwright test.
- Cache: a variant is HTML and follows the landing page’s rule (`no-cache`, Spec 19).
- **As built (#256, decision 109):** the trial kept the rewriting of the prerendered page. `modules/link-previews.ts` writes one page per project, step and language under `_previews/` once the home page is prerendered (42 today; 14 MB on the disk with their compressed forms), changes the title and the tags and nothing else, and stops the build if one of them is missing or there twice. `server/link-previews.ts` finds the file of a request in the list made at build, after the language redirect and the route rules, and Nitro serves it as it serves the home page (compression, `ETag`, same headers and CSP). An address with both a known project and a known step shows the project. The files asked directly answer with `X-Robots-Tag: noindex`. The build lists the views whose texts are outside the advised lengths.
- **Not kept:** a path per project (`/projets/monorga`). It would be a separate content page, which Spec 02 rules out (“opening a detail view uses a modal, not a separate content page”), and it would change the addresses.

## What exposes nothing (Must)
- **Private area** (`/admin/**`, `/api/admin/**`, Spec 21): no Open Graph or Twitter tag, no description, no image, no structured data. What an anonymous request receives carries no title, tag or text that depends on the address asked: a link to an application pasted in a chat must not reveal that it exists, nor a company or a person. The headers of Spec 19 apply (`X-Robots-Tag: noindex, nofollow, noarchive`, `no-store`, `no-referrer`); the area is in no sitemap and in no public link.
- **`robots.txt` protects nothing here:** Slack’s crawler states that it does not honour it. The protection is the sign-in and the absence of tags.
- **Objection page** (`/opposition/<token>`, Spec 22): `noindex`, neutral title, no sharing tag, the same answer for a known and an unknown token. A preview fetch is a `GET` and changes nothing: the objection needs the button.
- **The site never fetches a preview itself:** an offer address pasted in an application is stored and never requested (Spec 28); no screen of the area unfurls a link.
- **CV files and the brand kit** are files: no tag. A CV keeps its title and its language in the PDF properties (Spec 23).
- The outreach e-mails (Spec 22) link to the site with one fixed UTM tag, the same in every e-mail (decision 120, Spec 17); `og:url` and the canonical never carry it.

## Checks (Must)
In CI, on the built output and in both locales:
- every row of the table above: the expected tags are present and not empty; titles and descriptions are unique across the views; lengths are met on the home pages and listed elsewhere;
- every `og:image` exists, is a PNG of 1200 × 630 px and 300 KB at most, and has its alternative text;
- one project link and one step link asked through the server: the head is the view’s, the body the landing page’s, the canonical the home page, `og:url` the link itself; an unknown id gets the home head;
- `/admin` (area on) and `/opposition/<anything>`: no `og:` or `twitter:` tag, no description;
- the sharing tags sit within the first 32 KB of each page;
- Lighthouse SEO stays at 100 (Spec 15).

By Arthur, before the launch and after a change of title or image (manual, outside CI): LinkedIn’s Post Inspector on the home page and on one project link; the same links pasted in WhatsApp, Messages and Slack. Slack keeps a preview about 30 minutes; LinkedIn is reported to keep it about a week, and its Post Inspector refreshes it.

## Sources (read 2026-12-22)
Official pages:
- Google Search Central, “Influencing your title links in search results” (updated 2025-12-10) and “Control your snippets in search results” (updated 2026-04-20): no length limit for a title or a meta description, both cut to the device width; unique descriptions; `og:title` is one of the sources of a title link.
- Meta, “Link previews” of the WhatsApp Business Platform (updated 2026-05-21): `og:title`, `og:description`, `og:url` and `og:image` in `<head>`, within the first 300 KB; image under 600 KB, 300 px wide or more; an undecorated `og:url`.
- Meta, “Images in Link Shares”: at least 1200 × 630 px advised, a ratio close to 1.91:1, 8 MB at most; `og:image:width` and `og:image:height` let the crawler show the image at the first share.
- Apple, TN3156 “Create rich previews for Messages” (2024-04-30): no site name in `og:title`; avoid text in preview images; images 900 px wide or more; no JavaScript is run; the page is limited to 1 MB.
- Slack, “Unfurling links in messages” and its crawler page: Open Graph and Twitter card tags, fetched with range requests, cached about 30 minutes, `robots.txt` not honoured.

Not confirmed on an official page (LinkedIn’s help page refuses automated reading; X removed most of its card documentation): LinkedIn, 1200 × 627 px, 1.91:1, 5 MB, a cache of about a week; X, an image near 2:1, 5 MB at most, falling back on the Open Graph tags when its own are missing. The image and the tags above satisfy these figures; **check both with the real link before the launch.**

## Not in this round
- A page per project or per step.
- An image per step, per post (`posts.yaml` is empty) or per language beyond French and English; dark variants.
- Images drawn at request time by a service; video previews.

## Data expected
No new content field and no new text: `projects.yaml` (`title`, `kind`, `summary`), `path.yaml` (`title`, `summary`), `profile.yaml`, and the i18n keys that exist (the home texts of #189, the page headings, the image’s alternative text).

## Open questions (ask Arthur)
- **An image per project** (recommended), per step too, or the site image for every link.
- **The CV files in search engines:** kept out with `noindex` (**Recommendation (V2)**: the site is the entry, and eight near-identical files would compete with it) or indexed.
- The signature of a project image: his name alone (drawn in the mockup) or his name and the address of the site.
- The wording of the home title and description, merged in V1 on 2026-12-22 (README decision 77): his to confirm there.

## Acceptance criteria
- A link to the home page, pasted in LinkedIn, WhatsApp, Messages and Slack, shows the title, the description where the application shows one, and the site image, in the language of the link.
- A link to a project shows that project’s title, summary and image; a link to a step shows its title and summary with the site image; an unknown id shows the home preview. The addresses of Spec 02 are unchanged.
- No two public views share a title or a description; the home pages meet the length thresholds.
- Every sharing image is 1200 × 630 px, 300 KB at most, holds no screenshot and has an alternative text; changing a project title changes its image at the next release.
- A link to the private area or to an objection page shows nothing but its address, signed in or not.
- The public pages keep their weight and their budgets; Lighthouse SEO is 100.

## Dependencies
Specs 02, 05, 06, 14, 15, 17, 18, 19, 21, 22, 23, 27, 28.
