---
title: "Structured data generated from content"
labels: [phase-5, feature]
milestone: "Lot 1"
depends_on: [5, 6, 42]
branch: feat/43-json-ld
---

# Structured data generated from content

**Goal.** Search engines understand the person, path, skills and projects.

**Specs:** 06, 15 (in `docs/specs/`). **Depends on:** #5 Path content model (`path.yaml`), #6 Schemas of projects, skills, interests and posts, #42 SEO tags, sitemap and robots.

## Scope
- JSON-LD `WebSite` + `ProfilePage` + `Person` with education, jobs, business, skills, projects
- Generated at build from content, never hand-written; address from the legal content

## Acceptance criteria
- [ ] The graph validates with no error in CI
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px; code standards of Spec 18 (real-word names, JSDoc on every function, comments that say why, ≤ 500 lines per file, complexity ≤ 15, no hard-coded colour, texts in i18n)

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (e.g. `feat(json): structured data generated from content (#43)`), closing it.
