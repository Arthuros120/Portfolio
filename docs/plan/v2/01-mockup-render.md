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
- `scripts/mockup/render.mjs`: opens each board of `docs/mockup/v2/boards/` that needs no runtime in Playwright's Chromium at the size given by `canvas.json`, scale 2, writes `.mockup/reference/<board>.png`. Checked on 2026-12-24: 51 of the 53 boards of this folder draw without the runtime (no `{{…}}` left in them).
- Fonts: Chewy and Atkinson Hyperlegible come from the `@fontsource` packages, by intercepting the Google Fonts request, so the render needs no network and never changes.
- The 34 boards of the site, `EtatProjets` and `MobileProjets` do need the runtime (they hold `{{…}}`): each is saved once **as the canvas drew it**, as a page without script, in `docs/mockup/reference/`, with the canvas version and the date. A page and not an image, as first planned: text uses the system font, so an image made elsewhere never matches the site drawn on the machine of CI, and its elements could not be measured (V2-02). `Polices` is left out: a comparison of typefaces, settled.
- The annotation lines of the boards (the dashed “maquette” label and its sentence) are hidden.

**Files:** `scripts/mockup/render.mjs`, `docs/mockup/reference/`, `package.json` (`mockup:render`), `.gitignore` (`.mockup/`)

## Acceptance criteria
- [ ] `pnpm mockup:render` writes the image of every board but `Polices` at the size of `canvas.json`: 86 boards, and the unfolded state of two of them, with no failed request; two runs give identical files.
- [ ] A board that still shows `{{` or a missing font fails the command and names the board.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/219-mockup-render` to `dev`, titled in Conventional Commits and ending with `(#219)`.
