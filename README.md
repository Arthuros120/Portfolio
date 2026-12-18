# Portfolio — Arthur Hamelin

Personal portfolio of Arthur Hamelin, full-stack developer, built as a static Nuxt site and published at `https://arthurhamelin.fr`.

Run `pnpm install`, then `pnpm dev` (development server) or `pnpm generate` (static output in `.output/public`).

## Repository layout

| Path | Content |
|---|---|
| `app/` | Nuxt application (pages, components, styles, app config) |
| `content/` | Site content in YAML, validated at build time (`shared/content/schemas.ts`, `modules/content/`) |
| `docs/specs/` | Specification pack (French notice `README.md`, `GLOBAL.md`, `AGENTS.md`, `specs/01` to `specs/20`) |
| `docs/plan/` | Development plan (`PLAN.md`) and one file per issue (`issues/`) |
| `docs/mockup/` | Site mockup v10: board files, canvas layout and the boat scene source |
| `assets/illustrations/` | Illustrations exported from the mockup (SVG and PNG, light and dark) |

## Working on it

Read `AGENTS.md` first.

## Git hooks

`pnpm install` sets up the [Husky](https://typicode.github.io/husky/) hooks:

- **pre-commit** runs `lint-staged`: ESLint fixes and checks the staged files only (a few seconds).
- **pre-push** runs `pnpm test` (unit tests), `pnpm typecheck` and `pnpm generate` (under 2 minutes). The placeholder guard and the Playwright smoke suite join it with their issues.

CI runs the same checks, so do not skip the hooks as a habit.
