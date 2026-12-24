# Spec 15 — SEO, errors, security headers, build & publication CI

## Final need
Production-ready static output, solid SEO, friendly errors, and CI that builds, checks, and publishes a versioned container image to GHCR. The hosting itself is Terraform code in `infra/` (decision 38, issue #106).

## Rendering (Must, decision 32)
- Hybrid: public pages prerendered at build through `routeRules` (`prerender: true`), the rest served by the Nitro server. A CI check fails if a public route is missing from the prerendered output.
- Private area (Spec 21): `noindex`, disallowed in `robots.txt`, out of the sitemap.

## SEO (Must)
- Per locale: `<title>`, meta description, `lang` on `<html>`.
- `hreflang` alternates for `fr`, `en`, and `x-default` (pointing to the French root); self-referencing canonical per locale.
- Canonical URL **ignores modal query parameters** (`?project=`, `?image=`, `?step=`): the landing is the indexed page; deep links remain shareable.
- Key content (hero, project titles and summaries, path, skills) is present in the **statically generated HTML**, not injected client-side only.
- Open Graph + Twitter card tags per locale; OG image 1200×630 per locale (`[TO PROVIDE]`, static file, blocked in production by Spec 14 if missing).
- Structured data (**Must**, semantic web): JSON-LD `WebSite` + `ProfilePage` + `Person`, with Arthur’s education, jobs, own business, skills and projects, **generated at build from the content files** as defined in **Spec 06** (Semantic web). No invented data, no hand-written JSON-LD.
- The site’s public base URL is one configuration value: **`https://arthurhamelin.fr`** (chosen by Arthur, 2026-12-14; the `www` form redirects to it); canonical, `hreflang`, Open Graph URLs, sitemap and JSON-LD identifiers all derive from it. One URL form only (trailing slash policy fixed once, the other form redirects).
- Meta description per locale from the profile content (120 to 160 characters: role, city, studies; no degree stated as obtained until Arthur confirms it, decision 85), title pattern `Arthur Hamelin — <role> à <city>` (decision 77); `<link rel="me">` for each social profile.
- `sitemap.xml` carries `lastmod` from the content’s last change; `robots.txt` points to it and allows everything except error and preview pages.
- `sitemap.xml` (both locales, with alternates) and `robots.txt` generated at build. Prefer the official Nuxt SEO modules over custom code.
- Semantic headings (one `h1`), descriptive link texts, `alt` on images.
- **As built (#42, decision 49):** `@nuxtjs/robots` and `@nuxtjs/sitemap` with `site.url` from `shared/seo.ts`; `hreflang` and canonical from Nuxt i18n's `useLocaleHead` (the canonical drops every query); one sitemap per locale under `sitemap.xml` / `sitemap_index.xml`, `lastmod` from the last commit touching `content/`, the legal notice left out by a `robots: false` route rule; title, description, Open Graph, Twitter and `rel="me"` tags in `app/composables/content/useHomeSeo.ts`; OG images at `public/og/og-<locale>.png`, drawn by the brand kit (`assets/brand/`, decision 81) and required by the production guard. `test/e2e/seo.spec.ts` checks the generated HTML of both locales, `robots.txt` and the sitemaps.
- Legal notice page and error pages: `noindex`.
- **Recommendation:** once the domain is live, verify it in Google Search Console and Bing Webmaster Tools by DNS record (no verification file or meta tag in the repo) and submit the sitemap. That is Arthur’s action, outside CI.
- Performance budgets of Spec 18 are part of SEO (Core Web Vitals). **Lighthouse SEO = 100.**
- **V2 (Spec 29, awaiting Arthur’s review, 2026-12-22):** a shared link to a project or to a step shows the preview of that view (its title and description, and for a project its own image) while its canonical stays the home page; the rules for titles and meta descriptions cover every public view; the private area and the objection page expose nothing. Until he validates it, the lines above stand.

## Errors
- Error pages on-brand (sober, sailing-compatible), in the active language, with a pill button home.
- **Must (Arthur, 2026-12-16): the 404 of the mockup is validated, and the 500 and the other error pages exist too, each with a different illustration.** Mockup v3 draws four: 404 “Cap perdu”, 500 “Avarie à bord”, 403 “Eaux réservées”, 503 “En cale sèche”. Their titles and sentences are **Recommendation** until he reviews them. **Arthur, 2026-12-17: the idea of each drawing is right, its execution was not** (“cheaper than the scene”, Spec 12). The mockup v6 redraws the four as bands of the scene: 404, the sun turned compass with a restless needle, a wake going in circles, a buoy that lost its number; 500, a storm, the boat heeling with torn sails, a lifebuoy in the water; 403, a line of floats across the way and a no-entry sign on its buoy, the lighthouse island behind; 503, the boat ashore on its stands, sails furled, a crew member painting the hull. **Arthur, 2026-12-17 evening, on the 500 scene of the mockup v6: the rain “falls too linear and logical” and the lightning “does not render well”.** **Must:** the rain is irregular and the lightning looks like lightning, not like an icon. Mockup v7: three layers of drops scattered at random (lengths, slant and speed differ with depth, the nearest layer passes in front of the boat), small splashes on the water; a thin forked bolt comes out of the cloud, strikes the water behind the boat, fades and strikes again, the sky lighting up with it. With reduced motion the bolt is drawn and nothing moves.
- **As built (#41, decision 48):** in-app 404 in `app/error.vue`; static `errors/<lang>/<code>.html` (404, 500, 403, 503 × fr, en) written at build by `shared/errors/staticPages.ts`, self-contained (inline CSS and SVG, no script, dark theme from the system preference); the server maps the status codes to them (issue 47).
- Each page says what happened and what to do (reload on 500, retry later on 503, the contact address on 500), without apology or jargon.
- **Recommendation:** the 404 and 500 are rendered by Nuxt itself on the server (decision 32); for when the server is down, 503 and a 500 fallback are also generated They are generated as **self-contained static files** (styles and illustration inline, no script, no request to the rest of the site), one per locale, and kept for a front proxy or CDN if one is added (the Scaleway Serverless Container of `infra/` has none in front of it).

## Security headers & CSP
Defined in **Spec 19** (two-layer CSP via `nuxt-security` + headers set by the image's web server, cache headers, Playwright CSP check). The image built here must serve those headers; the host (Scaleway Serverless Container, `infra/`) only terminates TLS and must not override them.

## Container image & CI
- GitHub Actions: install, lint, typecheck, placeholder guard (production mode), static build, Playwright, Lighthouse CI (Spec 18), then build the image.
- Image: the Nitro `node-server` output on the smallest maintained official Node image (**Should**: distroless or alpine), non-root user, read-only file system; prerendered files served by Nitro, long cache headers on hashed assets (decision 32).
- Tags: semantic version + commit SHA (not `latest`-only **Should**).
- **As built (#47, decision 53):** `Dockerfile` in two stages, `nuxt build` (Nitro `node-server`, public pages prerendered) then `node:26-alpine` with `.output` only, user `node`, health check on `/robots.txt`; runs with `--read-only` (a tmpfs on `/tmp`). Cache rules in `routeRules`: `/_nuxt/**` one year `immutable`, pages `no-cache`, `/cv`, `/projects`, `/about`, `/og` one day. `server/error-pages.ts` answers 403, 5xx and 503 with the static pages of #41 (`no-store`), before Nuxt's handler; the 404 stays Nuxt's. The `image` job of `checks.yml` builds the image without pushing it and runs `scripts/check-image.sh` against it. The server-side language redirect of `/` moved to issue 137.
- **Publication only when Arthur explicitly asks:** triggered by a version tag he creates or a manual workflow dispatch; pull requests and branch pushes run checks but never publish.
- **As built (#48, decision 56):** `.github/workflows/release.yml`, on a `vX.Y.Z` tag or a manual run on an existing tag only; lint, typecheck, unit tests, strict image build, `scripts/check-image.sh`, then push of that same image to `ghcr.io/arthuros120/portfolio` as `:<version>` and `:sha-<commit>`. Optional repository variable `UMAMI_WEBSITE_ID`.
- Dependency audit and secret scanning before release (**Recommendation:** GitHub Dependabot + secret scanning, already free for public repos).
- No Compose/orchestration config in this repository.

## Acceptance criteria
- Unknown paths show a branded 404 in the active language.
- The build outputs the 404, 500, 403 and 503 pages for both locales; each shows its own illustration and is `noindex`.
- Built pages of both locales: one `h1`, canonical, `hreflang` trio, OG tags and a JSON-LD graph that validates with no error; checked in CI on the generated output.
- CI green on lint, typecheck, guard, build, Playwright, Lighthouse.
- Publishing happens only on Arthur’s explicit trigger.
- No secrets in repo history.

## Dependencies
Specs 01, 11, 14, 17, 18.
