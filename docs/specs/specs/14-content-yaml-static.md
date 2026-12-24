# Spec 14 — YAML content, static architecture & placeholder guard

## Final need
No backend. All portfolio content is data files read at build time, and **unfinished content can never reach production**.

## Rules
- Content directory of typed YAML (profile, path, skills, projects, interests, social, availability, contact, legal…).
- Schemas defined once (TypeScript types + runtime validation, e.g. Zod or Nuxt Content collections); invalid YAML or missing required locale keys fails the build.
- No secrets, private phones/addresses, or `.env` values in the repo. Value-free `.env.example` only if needed.
- Keep it simple: one file per content type, no CMS, no custom content engine.

## Placeholders
- `[PLACEHOLDER]` / `[TO PROVIDE]` are valid values **during development**, so the form can be built before the content exists.

## Placeholder guard (Must)
- A build-time check scans content files (and locale files) for the markers `[PLACEHOLDER]` and `[TO PROVIDE]`, including layout fixtures.
- **Development / preview builds:** allowed, but listed in the build output; **Recommendation:** a small visible “placeholder” badge in dev mode so they are easy to spot.
- **Production build** (the build used to publish the image, Spec 15): **fails** with a clear list of file + field when any marker remains in content that would be rendered.
- **Optional content** (e.g. Instagram link, LinkedIn posts, DJ club name, extra images) is not a blocker: if empty, the element or section is **hidden** rather than shown. Only **required** fields block. Required at minimum: name, role, summary, contact email, CV file per locale, legal notice fields (Spec 17).
- An explicit override for previews (e.g. `ALLOW_PLACEHOLDERS=true`) **Should** exist; it must never be used by the release workflow.
- Recommendations (Spec 20): in every build, an entry without a consent date, or with a public letter whose PDF file is missing, fails, naming the step and the entry. The consent date is never rendered.
- In production mode the guard also scans the **generated output** (HTML, meta tags, JSON-LD, sitemap), so a marker can never reach search engines through derived data (Spec 06, 15).
- The guard runs locally (Husky pre-push, Spec 18) and in CI.

## Acceptance criteria
- Every public page is prerendered at build (decision 32: hybrid rendering, `routeRules`); the build output is a Nitro server that serves those files (Spec 15).
- Changing a YAML field updates the UI after rebuild without component edits.
- No runtime API for public content. The private area (Spec 21) may read the same YAML on the server.
- A production build with one remaining `[TO PROVIDE]` in a required field fails and names it; the same build with optional fields empty succeeds and hides them.

## Dependencies
GLOBAL; underpins all content-driven specs; Specs 15, 17, 18.
