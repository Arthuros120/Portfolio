---
title: "Schemas of projects, skills, interests and posts"
labels: [phase-0, feature]
milestone: "Phase 0 — Foundation"
depends_on: [4]
branch: feat/06-section-schemas
---

# Schemas of projects, skills, interests and posts

**Goal.** Give every remaining section its typed content file.

**Specs:** 05, 07, 08, 10 (in `docs/specs/`). **Depends on:** #4 Content loader and base schemas.

## Scope
- `projects.yaml` (rich text, video, images, restricted flag for MonOrga)
- `skills.yaml` (groups, monochrome logo key, detail on demand)
- `interests.yaml`, `posts.yaml` (pinned and recent)
- Placeholder values only

## Acceptance criteria
- [ ] Each file validates; an empty optional list is valid and will hide its section
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
