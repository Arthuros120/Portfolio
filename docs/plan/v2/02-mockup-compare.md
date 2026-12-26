---
title: "Compare each screen with its board in CI"
id: V2-02
issue: 220
labels: [phase-0, chore]
milestone: "Lot 2"
depends_on: [V2-01]
branch: chore/220-mockup-compare
---

# Compare each screen with its board in CI

**Goal.** A screen that drifts from the mockup cannot be merged without someone seeing it. This is the quality control Arthur asked for on 2026-12-24.

**Specs:** 12, 13, 18. **Depends on:** V2-01 Render the mockup boards as reference images.

## Scope
- `test/mockup/manifest.ts`: one entry per pair, `{ board, url, viewport, theme, state, fixture, pairs, maxDifference }`. `fixture` seeds the same made-up data as the board (Entreprise A, Camille Martin…), with the clock set to the date of the board, so that texts and counts match.
- Two checks per entry, in a Playwright project `mockup` (Chromium, `playwright.mockup.config.ts`, so that the smoke suite of the pre-push hook stays short):
  1. **Measures.** For each pair (selector in the board, role on the site): position and size within 2 px, and equal font family, size, weight, line height, radius, border, text colour and ground colour. Colours are compared as sRGB hex values, exactly. This is what catches “the tokens are right, their use is wrong” (decision 43) and the `oklch` drift (decision 89).
  2. **Pixels.** `toHaveScreenshot` against the reference of V2-01, `maxDiffPixelRatio` 0.02 to start with, the drifts being proved on the sign-in board. The value can only go down.
- Only the screen part of a board is compared, never its annex: its height in `canvas.json` counts the annex, so the size comes from the `data-mockup="screen"` element.
- `.mockup/report/<board>.png`: board, site and difference side by side. CI uploads them; the pull request shows them.
- Pull request template with a “Mockup” section: boards concerned, the side-by-side images, the list of differences. A difference is either fixed or accepted by Arthur, quoted with its date; the author never accepts one alone.
- Spec 18 gains “Mockup fidelity (Lot 2)” with these rules, and the definition of done refers to it.

**Files:** `test/mockup/manifest.ts`, `test/mockup/compare.spec.ts`, `test/mockup/fixtures/`, `playwright.mockup.config.ts`, `.github/workflows/checks.yml` (job `mockup`), `.github/pull_request_template.md`, `docs/specs/specs/18-quality-performance-testing.md`, `docs/specs/README.md`

## Acceptance criteria
- [ ] Proved on a deliberate drift: a button 4 px too tall, a colour one step off and a missing border each fail, and the message names the element, the expected value and the value found.
- [ ] A board listed in the coverage table of `PLAN-V2.md` with no manifest entry is reported until its issue is done, and fails the release (V2-45).
- [ ] The job takes less than 5 minutes.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `chore/220-mockup-compare` to `dev`, titled in Conventional Commits and ending with `(#220)`.
