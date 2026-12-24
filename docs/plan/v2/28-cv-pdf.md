---
title: "Print and check the eight files in CI"
id: V2-28
issue: 246
labels: [phase-4, feature]
milestone: "Lot 2"
depends_on: [V2-27]
branch: feat/246-cv-pdf
---

# Print and check the eight files in CI

**Goal.** Eight correct PDF files at each build, or no build.

**Specs:** 15, 23. **Depends on:** V2-27 CV pages in the two styles.

## Scope
- `scripts/cv/print.mjs`: prints with Playwright's Chromium, tagged, with title, author and language, then writes `public/cv/` and `cv-manifest.json` (pages, weight, date of the build).
- `scripts/cv/check.mjs`: the checks of Spec 23. The text is read back with `pdftotext`, already on the CI machine or installed there: no new dependency.
- The image receives the files made by the same workflow; it contains no browser.

**Files:** `scripts/cv/print.mjs`, `scripts/cv/check.mjs`, `Dockerfile`, `.github/workflows/checks.yml`, `.github/workflows/release.yml`, `.github/workflows/preview.yml`

## Acceptance criteria
- [ ] One more line in a one-page file fails the build, with the height it overflows by.
- [ ] Eight files of 300 KB at most; ATS headings, titles, dates and keywords found in order; no telephone number, postal address or placeholder.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/246-cv-pdf` to `dev`, titled in Conventional Commits and ending with `(#246)`.
