---
title: "SEO tags, sitemap and robots"
labels: [phase-4, feature]
milestone: "Phase 4 — Annex pages, SEO, privacy, security"
depends_on: [15]
branch: feat/42-seo-meta
---

# SEO tags, sitemap and robots

**Goal.** Solid SEO from one base URL setting.

**Specs:** 15, 11 (in `docs/specs/`). **Depends on:** #15 French and English, language detection.

## Scope
- Official Nuxt SEO modules; base URL `https://arthurhamelin.fr`
- Title, description, `hreflang` fr / en / x-default, canonical ignoring modal parameters
- Open Graph and Twitter tags, OG image per locale
- `sitemap.xml` with `lastmod`, `robots.txt`, `rel=me` links

## Acceptance criteria
- [ ] CI checks one `h1`, canonical, hreflang trio and OG tags on both locales
- [ ] Definition of done of Spec 18: lint, typecheck, placeholder guard, build, Playwright and Lighthouse budgets pass; checked in fr/en, light/dark, keyboard only, reduced motion, 320 px

## Pull request
One PR from the branch above, titled like this issue, closing it.
