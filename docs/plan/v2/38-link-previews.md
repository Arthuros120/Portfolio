---
title: "Previews of a link to a project or a step"
id: V2-38
issue: 256
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: []
branch: feat/256-link-previews
---

# Previews of a link to a project or a step

**Goal.** A shared link shows what it leads to.

**Specs:** 02, 15, 29. **Depends on:** nothing.
**Boards:** `PartageApercus`, `PartageProjet`, `PartageGoogle`, `PartagePrive`.

## Scope
- **Half a day of trial first:** write the variants by rewriting the `<head>` of the prerendered page (preferred: the scripts and their hashes do not change), and measure what 40 files add to the image.
- `usePageSeo(view)` replaces `useHomeSeo` and serves every public view.
- Handler that answers `/?project=<id>` and `/?step=<id>` from a fixed list; it runs after the language redirect of decision 55 and keeps the query.

**Files:** `modules/link-previews.ts`, `server/link-previews.ts`, `app/composables/content/usePageSeo.ts`, `shared/seo.ts`, `test/e2e/link-previews.spec.ts`

## Acceptance criteria
- [ ] The checks of Spec 29, in both languages; an unknown id gets the home page and nothing from the address is written in the HTML.
- [ ] LinkedIn, WhatsApp, Messages and Slack are tried by hand once online.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/256-link-previews` to `dev`, titled in Conventional Commits and ending with `(#256)`.
