---
title: "Render the mockup boards as reference images"
id: V2-01
issue: 219
labels: [phase-0, chore]
milestone: "Lot 2"
depends_on: []
branch: chore/219-mockup-render
---

# Render the mockup boards as reference images

**Goal.** Anyone, and CI, turns a board of the mockup into an image with one command. In V1 nobody could: the boards of the site need the canvas runtime (`support.js`, absent from the repository), so developers worked from the source text and from memory.

**Specs:** 12, 18. **Depends on:** nothing.

## Scope
- `scripts/mockup/render.mjs`: opens each board of `docs/mockup/v2/boards/` that needs no runtime in Playwright's Chromium at the size given by `canvas.json`, scale 2, writes `.mockup/reference/<board>.png`. Checked on 2026-12-25: 60 of the 62 boards of this folder draw without the runtime (no `{{…}}` left in them).
- Fonts: Chewy and Atkinson Hyperlegible come from the `@fontsource` packages, by intercepting the Google Fonts request, so the render needs no network and never changes.
- The 34 boards of the site, `EtatProjets` and `MobileProjets` do need the runtime (they hold `{{…}}`): their images are exported once from the canvas (light, dark, phone) and committed as lossless WebP in `docs/mockup/reference/`, with the canvas version and the date.
- A board with several states starts with the real screen (`data-mockup="screen"`); its annex (`data-mockup="annex"`) and the “maquette” notes are left out (`docs/mockup/v2/README.md`, decision 101).
- The annotation lines of the boards (the dashed “maquette” label and its sentence) are masked in both images.

**Files:** `scripts/mockup/render.mjs`, `docs/mockup/reference/`, `package.json` (`mockup:render`), `.gitignore` (`.mockup/`)

## Acceptance criteria
- [ ] `pnpm mockup:render` writes 60 images at the sizes of `canvas.json`, with no failed request; two runs give identical files.
- [ ] A board that still shows `{{` or a missing font fails the command and names the board.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/219-mockup-render` to `dev`, titled in Conventional Commits and ending with `(#219)`.
