---
title: "A sharing image per project"
id: V2-39
issue: 257
labels: [phase-7, feature]
milestone: "Lot 2"
depends_on: [V2-38]
branch: feat/257-project-images
---

# A sharing image per project

**Goal.** The preview of a project shows that project.

**Specs:** 27, 29. **Depends on:** V2-38 Previews of a link to a project or a step.
**Boards:** `PartageImages`.
**Needs from Arthur:** an image per project or not.

## Scope
- `assets/brand/build.py` draws one image per project and per language from `projects.yaml`; type size reduced down to the floor of Spec 29, then the build fails.
- A stamp of the title and kind each image was drawn from; CI fails when it no longer matches.

**Files:** `assets/brand/build.py`, `assets/brand/render.cjs`, `public/og/`, `modules/content-guard/`

## Acceptance criteria
- [ ] 1200 × 630 px, 300 KB at most, no screenshot in any image; changing a title without redrawing fails CI.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/257-project-images` to `dev`, titled in Conventional Commits and ending with `(#257)`.
