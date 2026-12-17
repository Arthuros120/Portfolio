---
title: "Structured data generated from content"
labels: [phase-4, feature]
milestone: "Phase 4 — Annex pages, SEO, privacy, security"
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
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
