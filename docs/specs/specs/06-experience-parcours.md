# Spec 06 — Path content (single data source)

## Final need
Present Arthur’s path (education + experience) clearly, from **one single, simple data source** that feeds the boat scene (Spec 04), the step list under it, and the structured data read by search engines. Adding or removing a step means editing **one entry in one file**, nothing else.

## Data model (Must)
One file, `content/path.yaml`. No second list, no cross-file references to keep in sync. It feeds the boat scene (Spec 04), the step list, the step modal and the structured data (see Semantic web below).

```yaml
# illustrative shape only: every value below is a placeholder
path:
  - id: apprenticeship-example       # readable slug, unique, used in ?step=<id>
    kind: job                        # education | student-job | internship | job | business
    title: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    short: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }   # mini-map label, 14 characters max
    organization:
      name: "[TO PROVIDE]"
      url: "[TO PROVIDE]"            # optional, official site only
    place:
      city: "[TO PROVIDE]"
      country: FR                    # ISO 3166-1 alpha-2
    start: "[TO PROVIDE]"            # YYYY-MM or YYYY
    end: "[TO PROVIDE]"              # YYYY-MM | YYYY | present; omitted = one-date milestone
    sector: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    scene: grid                      # sector illustration key of Spec 04
    it: true                         # optional, IT step (laptop on the boat)
    keywords: { fr: ["[PLACEHOLDER]"], en: ["[PLACEHOLDER]"] }
    summary: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    details: { fr: ["[PLACEHOLDER]"], en: ["[PLACEHOLDER]"] }   # optional, short lines for the modal
    awarded: true                    # education only, optional: the diploma was obtained
    highlight: true                  # optional, emphasised step
    hidden: false                    # optional, kept in the file but rendered nowhere
```

### Fields
| Field | Required | Rule |
|---|---|---|
| `id` | yes | Lowercase slug, unique, stable once published (deep links). |
| `kind` | yes | Drives the marker of Spec 04 and the label (“Formation”, “Job étudiant”, “Stage”, “Emploi”, “Entreprise”, via i18n). `job` steps are ports with a crew; `business` is Arthur’s own activity (his DJ business). |
| `title` | yes | fr + en. For education: the diploma or programme name. |
| `start` | yes | Month precision when known, year otherwise. Shown with the precision given. |
| `end` | no | `present` = ongoing. Omitted = a milestone at one date (e.g. a diploma obtained). |
| `short` | no | Defaults to `organization.name`, cut by the design, never by the data. |
| `organization` | no | Omitted for `business` steps without a trade name (rendered as “À mon compte” / “Self-employed” via i18n). |
| `place` | no | City + country. **No postal address** in this file. |
| `sector`, `scene` | no | `scene` is a key from a closed list owned by Spec 04 (today: `school`, `food`, `diy`, `software`, `plant`, `grid`, `club`, `abroad-city`). Unknown key fails the build. Education steps default to `school`. |
| `it` | no | Defaults to `false`. |
| `keywords`, `summary`, `details` | no | Same number of entries in fr and en. |
| `awarded` | no | Only for `education`. Needed to state a diploma in the structured data; never inferred from dates. |
| `highlight`, `hidden` | no | Default `false`. |
| `recommendations` | no | List of recommendations given at that step (quote, letter, author as they chose to appear, role, consent date). Shape and rules owned by **Spec 20**; stored here so that a step and its recommendations stay one edit. |

### Derived, never stored
- **Order:** by `start`, then `end`. No `order` field.
- **Period and overlaps:** from `start` / `end`; the scene’s lanes and the parallel-period rings of Spec 04 are computed.
- **Abroad:** `place.country` differs from `FR`.
- **Crew on the pier:** every `job` step.
- **Current position:** steps whose `end` is `present`.
- The **starting point** and the **final port of call** of Spec 04 are not path entries: their texts live in the i18n files, and the target roles shown at the port of call come from the profile file (Spec 03).

### Validation (Must)
- Schema validated at build (Spec 14): unknown field, unknown `kind` or `scene`, bad date, `end` before `start`, duplicate `id` or missing locale fail the build.
- Placeholders follow the guard of Spec 14: allowed in development, a production build fails on any marker in a rendered step. A `hidden: true` step is not rendered, so it does not block.
- Recommendations (Spec 20): an entry without `consent`, without both `quote` and `letter`, or with `letter: public` and no existing file fails the build. A hidden step hides its recommendations too.

## Visual result
- Chronological steps with kind, title, organisation, date range, place, short summary and keywords.
- `highlight: true` steps are visually emphasised; early student jobs simply stay un-highlighted, or `hidden: true` if Arthur prefers.
- Consistent cards/spacing with the design system.

## Semantic HTML (Must)
- The step list is an ordered list (`ol`) of `article` elements, each with a heading, dates as `time` with a machine-readable `datetime`, and the organisation as text (a link only when `organization.url` is set).
- The list is in the statically generated HTML of each locale (Spec 15), so crawlers and assistive technologies read the whole path without JavaScript.
- The boat scene is drawn on a canvas (Spec 04) and carries no information of its own: the step list and the step details in HTML are the **only indexable source** of the path.

## Semantic web: structured data (Must)
Search engines must read Arthur’s profile and path without anyone typing it twice: the structured data is **generated at build from the content files**, never written by hand.

- **Format:** JSON-LD only (no microdata), one `@graph` per locale page, strings in that page’s language.
- **Nodes and stable identifiers:** `WebSite` (`https://arthurhamelin.fr/#website`), `ProfilePage` for each locale URL with `mainEntity` = the person, `Person` (`https://arthurhamelin.fr/#person`, the same in both locales). The base URL comes from the single setting of Spec 15.
- **Person** (from the profile, Spec 03, and the other content files): `name`, `givenName`, `familyName`, `jobTitle` (the hero role), `description`, `url`, `image` (when a photo exists), `sameAs` (social profiles of Spec 10), `knowsAbout` (skills of Spec 07), `knowsLanguage` (`fr`, `en`), `email` (the public contact address of Spec 09), `telephone` (only when the profile holds a professional number), `address` as a full `PostalAddress`, read from the legal notice value of Spec 17 (`legal.publisher.address`). These contact values are read from the content files only, never written in this pack (Arthur, 2026-12-14).
- **Path mapping** (every rendered step; `hidden` steps are left out):

| `kind` | Property on the Person | Value |
|---|---|---|
| `education` | `alumniOf` | `OrganizationRole` with `startDate`, `endDate`, `roleName` = title, wrapping an `EducationalOrganization` (name, url, locality, country) |
| `education` + `awarded` | `hasCredential` | `EducationalOccupationalCredential` (name = title, `recognizedBy` = the school) |
| `job`, `internship`, `student-job` | `worksFor` | `EmployeeRole` with `roleName`, `startDate`, `endDate` (omitted while ongoing), wrapping the `Organization` |
| `business` | `hasOccupation` | `Role` with `startDate`, `endDate` (omitted while ongoing), wrapping an `Occupation` (name = title, `skills` = keywords, `occupationLocation` = city, `description` = summary) |

- **Projects** (Spec 05): each project is a `CreativeWork` (or `SoftwareSourceCode` when its code is public) with `creator` = the person; restricted projects only carry what the page shows.
- Structured data states **only what the page shows** in that locale. LinkedIn posts carry none. **Recommendations carry none either** (Spec 20): schema.org review types are meant for products and businesses, and a person’s praise of themselves is not eligible for review results; the quotes stay plain HTML (`blockquote` + `cite`).
- **Recommendation:** the official Nuxt SEO schema module, fed by the content files, rather than a custom builder.
- **As built (#43, decision 50):** `shared/content/jsonLd.ts` builds the graph from `profile`, `contact`, `social`, `legal`, `path`, `projects` and `skills`; `nuxt-schema-org` renders it on the two home pages only (`defaults: false`, not reactive, so no client code). Values still holding a marker are left out. Checked by `test/unit/jsonLd.test.ts` and `test/e2e/seo.spec.ts`.

## Interactions & states
- Step selection syncs with the boat (Spec 04).
- Steps with `details` open in a modal `?step=<id>` (Spec 02).

## Mobile / touch / keyboard
- Readable stacked layout; dates never truncated into nonsense; dates formatted per locale.

## Acceptance criteria
- Adding a step = one YAML entry; removing = deleting or `hidden: true`. No component edit, no change to the scene, the list or the structured data.
- Timeline, step list and structured data always show the same steps.
- Every field Spec 04 needs is in this model or derived from it.
- No invented employers/dates in committed content; no diploma stated without `awarded`.
- fr/en parity of keys.
- The generated JSON-LD of both locales validates with no error in the schema.org validator and Google’s rich results test.

## Dependencies
Specs 02, 03, 04, 05, 07, 10, 11, 14, 15, 17, 20.
