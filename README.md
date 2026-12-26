# Portfolio — Arthur Hamelin

Personal portfolio of Arthur Hamelin, full-stack developer, built as a static Nuxt site and published at `https://arthurhamelin.fr`.

Install [mise](https://mise.jdx.dev), run `mise install` (Node and pnpm versions from `mise.toml`), then `pnpm install`, then `pnpm dev` (development server) or `pnpm generate` (static output in `.output/public`).

## Repository layout

| Path | Content |
|---|---|
| `app/` | Nuxt application (pages, components, styles, app config) |
| `app/components/` | Components by domain: `layout/` (header, footer, menus), `scene/` (boat scene), `waves/` (section waves, sea crossing), `steps/`, `projects/`, `skills/`, `about/`, `recommendations/`, `posts/`, `contact/`, `legal/`, `errors/`, `shared/`; Nuxt names them by file name alone |
| `app/composables/` | Composables by role: `content/` (what pages read from `content/`), `navigation/` (anchors, modals, links), `layout/` (header dock, accessibility settings), `scene/`; auto-imported from every folder, like `app/utils/` |
| `app/scene/` | Boat scene on a canvas, in layers that only import the ones before them (ESLint checks it): `core/` (constants, maths, palette, layout, types), `model/` (content turned into stops, timeline and mini-map), `simulation/` (what moves), `draw/` (each part of the picture), `engine/` (host, worker, frame loop) |
| `app/assets/scss/` | Global SCSS and `_mixins.scss`, the patterns that several components share |
| `app/assets/svg/` | Static drawings as SVG files (boat, page bands, contact port, icons), inlined by `nuxt-svgo` and optimised at build; `scripts/page-bands.mjs` writes `bands/` from the mockup |
| `content/` | Site content in YAML, read with Nuxt Content (`content.config.ts`) and validated at build time (`shared/content/schemas.ts`, `modules/content-guard/`) |
| `server/api/admin/`, `server/utils/`, `server/repositories/` | Private area: routes, sign-in and session, database queries |
| `server/database/` | Private area: tables (`schema.ts`), migrations, client, made-up data of the mockup (Spec 21) |
| `shared/admin/` | Private area: what its server and its screens share |
| `modules/` | Local Nuxt modules, added by Nuxt itself: content validation and placeholder guard, content transforms, static error pages, chunk hints, e2e fixtures |
| `config/` | The long settings of `nuxt.config.ts`: security headers, inline scripts, sitemap date |
| `docs/specs/` | Specification pack (French notice `README.md`, `GLOBAL.md`, `AGENTS.md`, `specs/01` to `specs/20`) |
| `docs/plan/` | Development plan (`PLAN.md`) and one file per issue (`issues/`) |
| `docs/mockup/` | Site mockup v10: board files, canvas layout and the boat scene source |
| `assets/illustrations/` | Illustrations exported from the mockup (SVG and PNG, light and dark) |

## Working on it

Read `AGENTS.md` first.

## Git hooks

`pnpm install` sets up the [Husky](https://typicode.github.io/husky/) hooks:

- **pre-commit** runs `lint-staged`: ESLint fixes and checks the staged files only (a few seconds).
- **pre-push** runs the unit tests, the type check, the preview build, which lists the placeholders left, and the Playwright suite on it (under 2 minutes), through Turborepo.

CI runs the same checks, so do not skip the hooks as a habit.

## Turborepo

[Turborepo](https://turborepo.dev) (`turbo.jsonc`) runs the checks and keeps their results in `.turbo/cache` (local, no account): a check whose files did not change since it last passed is replayed instead of run, so pushing only documentation takes about a second.

- `pnpm turbo run lint typecheck test`: any `package.json` script that has a task in `turbo.jsonc`; `--force` ignores the cache.
- A plain `pnpm <script>` never uses the cache. Neither do the release and preview images: Docker always builds the site anew.
- An environment variable that changes a build must be listed in its task's `env`; Turborepo hides the others from it.

## Tests

- `pnpm test`: unit tests (Vitest, `test/unit/`).
- `pnpm test:server`: tests of the private area (`test/server/`), each file in a new database of the PostgreSQL below, and the e-mails through its Mailpit; not in a hook, run in CI.
- `pnpm cv:print`: prints the eight CVs of a build made with `PRINT_PAGES=true` to `.cv/` and checks them (Spec 23; needs Chromium and poppler, `brew install poppler`). A strict `pnpm build` needs these files.
- `pnpm test:e2e`: Playwright smoke suite (`test/e2e/`) against the Nitro server (`node .output/server/index.mjs` on port 4173, as the image runs it); build it first with `pnpm build:preview`. Chromium locally (`pnpm exec playwright install chromium` once), Chromium and WebKit in CI.
- `pnpm mockup:render`: writes the image of every board of the mockup in `.mockup/reference/` (`docs/mockup/reference/README.md`); names of boards after it draw only those.
- `pnpm test:mockup`: compares the site with the boards of its mockup, measures then pixels (Spec 18, “Mockup fidelity”); build the site first, as for the e2e suite. The images board, site, difference are written in `.mockup/report/`. Also run in CI.
- `pnpm lighthouse`: Lighthouse CI on the static landing with the Spec 18 budgets (`lighthouserc.cjs`), median of 3 mobile runs; also run in CI. Not in a hook (too slow). The budgets may only be tightened, unless Arthur agrees otherwise.

## Private area

Sign-in by passkey, or by password and six-digit code (Spec 21), on `http://localhost:3000` only: a passkey is bound to its domain. `pnpm dev` switches the area on with the database below and development values, with a session cookie that Safari keeps over plain HTTP; a build has it off unless it is given `NUXT_DATABASE_URL`, `NUXT_APP_SECRET`, `NUXT_IP_HASH_KEY` and `NUXT_SUPPRESSION_KEY`. The e-mails of the area never leave the machine: `pnpm dev` gives them to the Mailpit below, which shows them on `http://localhost:8025` with what each mail app will not understand in them. The browser tests of the area are skipped when no PostgreSQL runs on the machine; CI always runs them.

## Database

The private area (Spec 21) keeps its data in PostgreSQL; the public site never reaches it. Every command takes the database of `compose.yaml` unless told otherwise.

- `docker compose up -d`: a PostgreSQL on this machine, and a Mailpit for the e-mails. `pnpm db:migrate` creates its tables, `pnpm db:seed` empties it and fills it with the made-up data of the mockup (refused in production and on any other machine).
- After a change of `server/database/schema.ts`: `pnpm db:generate` writes the migration, committed with it; CI fails when it is missing. A migration already merged is never edited.
- The server reads the address in `NUXT_DATABASE_URL`, the migrations in `MIGRATION_DATABASE_URL`: two accounts, because the site must not be able to change the tables.

## Placeholder guard

Content may hold `[PLACEHOLDER]` and `[TO PROVIDE]` while it is being written (Spec 14).

- `pnpm dev` and `pnpm generate:preview` (`ALLOW_PLACEHOLDERS=true`) list them in the build output; in dev a badge in the corner of the page counts them.
- `pnpm generate` is the production build: it fails, naming the file and field of each marker left in rendered content (hidden path steps excepted) and each missing CV file. Never use `ALLOW_PLACEHOLDERS` for a release.
- Every build fails on a public recommendation letter whose PDF is missing. A recommendation needs the date of its author's written agreement (`consent`), so none can be committed before it exists.

## Release

Only Arthur releases (Spec 15). Merge `dev` into `main`, then tag `main` with a version and push the tag:

```sh
git tag v1.0.0 && git push origin v1.0.0
```

`.github/workflows/release.yml` checks the code, builds the image with the strict placeholder guard, checks it running
(`scripts/check-image.sh`) and pushes `ghcr.io/arthuros120/portfolio:<version>` and `:sha-<commit>`. To publish an
existing tag again, run the workflow by hand with that tag. The repository variable `UMAMI_WEBSITE_ID` turns analytics
on; without it the site ships without them. Pull requests and branch pushes build the image but never push it.

## Security

- Never commit a secret; the site needs none (no `.env`).
- Dependabot (`.github/dependabot.yml`) opens weekly pull requests to `dev` for npm packages (minor and patch grouped) and GitHub Actions.
- **Repository settings (owner):** in Settings → Code security, keep *Secret scanning* and *Push protection* enabled, and turn on *Dependabot alerts*. In Settings → Branches, require the `checks` status check on `dev` and `main`.

## Licence

All rights reserved: the repository is public to be read, not reused. No part of it, code included, may be copied, modified, published or deployed without Arthur Hamelin's written permission. See [`LICENSE`](LICENSE).
