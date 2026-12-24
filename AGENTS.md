# AGENTS.md

Instructions for whoever works on this repository, human or AI agent (`CLAUDE.md` is a symbolic link to this file).

1. Read `docs/specs/AGENTS.md` fully: it holds the rules, the doctrine and the open topics. Then `docs/specs/README.md`, `docs/specs/GLOBAL.md` and `docs/specs/specs/` in order.
2. Work from `docs/plan/PLAN.md` (V1) and `docs/plan/PLAN-V2.md` (V2): one issue, one branch, one pull request, in dependency order.
3. The mockup in `docs/mockup/` is the visual reference; the specs are the behavioural reference. If they conflict, ask Arthur.
4. Talk to Arthur in French. Code, specs and issues are in English.
5. Never push a release, publish the image or deploy without Arthur's explicit request. Never commit secrets.
6. Follow the code standards below in every change, and bring the code you touch up to them.

## Code standards

They complement the doctrine of `docs/specs/AGENTS.md`: keep the code simple, and still document it.

- **Names are real words**, never a single letter: `step`, `index`, `locale`, `entry`, not `s`, `i`, `l`, `e`, including
  arrow-function parameters, loop variables and destructured values.
- **Every function has a JSDoc block**: composables, helpers, plugin functions, functions inside `<script setup>`, test
  helpers. It states the purpose, the parameters and the return value; keep it up to date when the function changes.
- **Comments explain why** (a constraint, a workaround, a spec rule), never what the next line does.
- In a class, public methods come before private ones.
- No file over 500 lines; cyclomatic complexity of 15 at most per function.
- A component whose styles grow long keeps them in a `.scss` file beside it (`<style lang="scss" scoped src="./Name.scss">`),
  so the `.vue` file stays its logic and markup.
- **No hard-coded colour** in components or styles: use the design tokens of `app/assets/css/main.css` or the Nuxt UI
  theme. Tests that assert token values may hold the expected colours.
- User-visible text goes through i18n keys (`i18n/locales/`), never written in a component.
- Git: branch `<type>/<issue>-<name>` from `dev`, pull request to `dev`; `dev` goes to `main` through a pull request
  only. Pull requests are squash-merged, so their title is the commit message: write it in Conventional Commits
  (`feat(modal): add the detail modal (#71)`), in English.
