# Development plan

Detailed plan of the portfolio, cut into 62 issues (#1 to #50, then #78 for the code standards, #80 to #83 and #91 for the scene engine, #87 to #89 for the scene's content, #101 for the step text beside the boat, #102 for the first load and #106 for the infrastructure, numbered by GitHub). **One issue = one branch = one pull request**, merged in the order of its dependencies. Specs are in `docs/specs/`, the validated mockup in `docs/mockup/`, the illustrations in `assets/illustrations/`.

Status: published on 2026-12-18 as GitHub issues #1 to #50 (same numbers as below), all in the milestone **Lot 1**, which is the first version of the site (v1).

## Rules
- Definition of done of Spec 18 on every PR (lint, typecheck, placeholder guard, build, Playwright, Lighthouse budgets; fr/en, light/dark, keyboard, reduced motion, 320 px; code standards).
- Code standards (root `AGENTS.md`, Spec 18) in every change; the code you touch is brought up to them.
- PR titles in Conventional Commits, in English, ending with the issue number: `feat(scene): port the canvas engine (#23)`. PRs are squash-merged, so the title is the commit message.
- Phase 0 can start now. UI work (phase 1 onwards) waits for Arthur's validation of the mockup v10 (`docs/specs/AGENTS.md`).
- Copy and adapt the mockup's code (scene engine, illustrations) instead of rewriting it, and bring it up to the code standards while porting it: never paste it as is.
- Nothing is published (image, deployment) without Arthur's explicit request.
- A behaviour change updates its spec in the same PR and is recorded in `docs/specs/README.md`.

## Labels and milestones
- Labels: `phase-0` … `phase-6`, and one type: `feature`, `chore`, `docs`.
- One milestone for now: **Lot 1** = the first version of the site (v1), holding all the issues of this plan. **Lot 2** (its plan: [`PLAN-V2.md`](PLAN-V2.md), issues #219 to #263 and #273 to #275) will be the private area of Spec 21 (automatic CVs and cover letters), on the hybrid rendering of decision 32.


## Phase 0 — Foundation

Repository, tooling, content schemas, placeholder guard and CI. No UI: can start before the mockup is validated.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 1 | [Scaffold the Nuxt app](issues/01-scaffold-nuxt.md) | chore | GLOBAL, 12, 18 | — | `chore/01-scaffold-nuxt` |
| 2 | [Add lint, formatting and typecheck](issues/02-lint-typecheck.md) | chore | 18 | #1 | `chore/02-lint-typecheck` |
| 3 | [Add Husky hooks](issues/03-git-hooks.md) | chore | 18 | #2 | `chore/03-git-hooks` |
| 4 | [Content loader and base schemas](issues/04-content-loader.md) | feature | 14, 03, 09, 16, 17 | #1 | `feat/04-content-loader` |
| 5 | [Path content model (`path.yaml`)](issues/05-path-model.md) | feature | 06, 04, 20 | #4 | `feat/05-path-model` |
| 6 | [Schemas of projects, skills, interests and posts](issues/06-section-schemas.md) | feature | 05, 07, 08, 10 | #4 | `feat/06-section-schemas` |
| 7 | [Placeholder guard on content](issues/07-placeholder-guard.md) | feature | 14 | #4 | `feat/07-placeholder-guard` |
| 8 | [Placeholder guard on generated output](issues/08-guard-output.md) | feature | 14, 06, 15 | #7 | `feat/08-guard-output` |
| 9 | [CI: checks on every pull request](issues/09-ci-checks.md) | chore | 15, 18 | #2, #7 | `chore/09-ci-checks` |
| 10 | [Playwright harness on the static output](issues/10-playwright-harness.md) | chore | 18 | #9 | `chore/10-playwright-harness` |
| 11 | [Lighthouse CI with the Spec 18 budgets](issues/11-lighthouse-ci.md) | chore | 18 | #9 | `chore/11-lighthouse-ci` |
| 12 | [Dependabot and secret scanning](issues/12-repo-security.md) | chore | 15 | #1 | `chore/12-repo-security` |

## Phase 1 — Shell

Design tokens, header, footer, themes, i18n, accessibility panel, anchors and the modal system. Starts once Arthur validates the mockup v10.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 13 | [Design tokens](issues/13-design-tokens.md) | feature | 12 | #1 | `feat/13-design-tokens` |
| 14 | [Self-hosted title and text fonts](issues/14-fonts.md) | feature | 12, 18 | #13 | `feat/14-fonts` |
| 15 | [French and English, language detection](issues/15-i18n.md) | feature | 11 | #1 | `feat/15-i18n` |
| 16 | [Light, dark and system themes](issues/16-themes.md) | feature | 01, 12 | #13 | `feat/16-themes` |
| 17 | [Header and navigation](issues/17-header.md) | feature | 01, 16 | #13, #15 | `feat/17-header` |
| 18 | [Footer](issues/18-footer.md) | feature | 01 | #13, #15 | `feat/18-footer` |
| 19 | [Accessibility panel](issues/19-a11y-panel.md) | feature | 13 | #13, #14, #17 | `feat/19-a11y-panel` |
| 20 | [Anchors and animated travel](issues/20-anchors.md) | feature | 02, 12 | #17 | `feat/20-anchors` |
| 21 | [Modal system with readable URLs](issues/21-modal-system.md) | feature | 02 | #13, #15 | `feat/21-modal-system` |
| 22 | [Section wave line with the docking boat](issues/22-wave-line.md) | feature | 12 | #13, #17 | `feat/22-wave-line` |

## Phase 2 — Code standards

Bring the code of phases 0 and 1 up to the code standards (Spec 18, decision 34) and add the automatic guards, before any new feature. Pure refactor: no change of behaviour or rendering.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 78 | [Bring the code up to the code standards](issues/78-code-standards.md) | chore | 18 | — | `refactor/78-code-standards` |

## Phase 3 — Boat scene

The hero: the canvas scene of the path, its HTML layer and the step list (Specs 03, 04, 06).

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 23 | [Port the canvas engine of the boat scene](issues/23-scene-engine.md) (parent, no PR) | feature | 04, 18 | #80, #81, #82, #83 | — |
| 80 | [Scene engine core and sea](issues/80-scene-core.md) | feature | 04, 18 | #13, #21, #78 | `feat/80-scene-core` |
| 81 | [Sky, coast and far landscape of the scene](issues/81-scene-sky.md) | feature | 04, 18 | #80 | `feat/81-scene-sky` |
| 82 | [Sailboat, sailor and wind of the scene](issues/82-scene-boat.md) | feature | 04, 18 | #80 | `feat/82-scene-boat` |
| 91 | [Draw the scene in a worker](issues/91-scene-worker.md) | chore | 04, 18, 19 | #82 | `perf/91-scene-worker` |
| 102 | [Cut the work of the first load](issues/102-first-load.md) | chore | 18 | #28 | `perf/102-first-load` |
| 83 | [Life in the sea of the scene](issues/83-scene-life.md) | feature | 04, 18 | #82, #87 | `feat/83-scene-life` |
| 24 | [Feed the scene from `path.yaml`](issues/24-scene-data.md) (parent, no PR) | feature | 04, 06 | #87, #88, #89 | — |
| 87 | [Markers of the steps in the scene](issues/87-scene-markers.md) | feature | 04, 06 | #5, #82 | `feat/87-scene-markers` |
| 88 | [Period lines of the steps in the scene](issues/88-scene-periods.md) | feature | 04, 06 | #87 | `feat/88-scene-periods` |
| 89 | [Sector islands of the scene](issues/89-scene-sectors.md) | feature | 04, 06 | #81, #87 | `feat/89-scene-sectors` |
| 25 | [Hero HTML layer](issues/25-hero-layer.md) | feature | 03, 04 | #82, #15 | `feat/25-hero-layer` |
| 26 | [Scene navigation and accessibility](issues/26-scene-navigation.md) | feature | 04, 13 | #24, #25 | `feat/26-scene-navigation` |
| 27 | [Mini-map, legend and big wave](issues/27-minimap-legend.md) | feature | 04 | #26 | `feat/27-minimap-legend` |
| 28 | [Step list under the scene](issues/28-step-list.md) | feature | 04, 06 | #5, #21, #78 | `feat/28-step-list` |
| 29 | [Step details modal](issues/29-step-modal.md) | feature | 04, 06, 20 | #28 | `feat/29-step-modal` |
| 101 | [Step text beside the boat](issues/101-scene-step-text.md) | feature | 04, 13 | #26, #27, #29 | `feat/101-scene-step-text` |
| 30 | [Recommendation bubbles in the scene](issues/30-scene-bubbles.md) | feature | 04, 20 | #24, #29 | `feat/30-scene-bubbles` |
| 31 | [Scene on narrow and short screens](issues/31-scene-narrow.md) | feature | 04, 13 | #26, #27 | `feat/31-scene-narrow` |

## Phase 4 — Page sections

Projects, tools, interests, recommendations, posts, contact, CV.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 32 | [Projects grid](issues/32-projects-grid.md) | feature | 05 | #6, #22 | `feat/32-projects-grid` |
| 33 | [Project modal and lightbox](issues/33-project-modal.md) | feature | 05, 02 | #32, #21 | `feat/33-project-modal` |
| 34 | [Tools section](issues/34-skills.md) | feature | 07 | #6, #22 | `feat/34-skills` |
| 35 | [About and interests](issues/35-interests.md) | feature | 08 | #6, #22 | `feat/35-interests` |
| 36 | [Recommendations section](issues/36-recommendations.md) | feature | 20 | #5, #22 | `feat/36-recommendations` |
| 37 | [LinkedIn posts as static cards](issues/37-posts.md) | feature | 10 | #6, #22 | `feat/37-posts` |
| 38 | [Contact port](issues/38-contact.md) | feature | 09, 16 | #4, #20, #22 | `feat/38-contact` |
| 39 | [CV download](issues/39-cv-download.md) | feature | 16 | #4, #17, #25, #38 | `feat/39-cv-download` |

## Phase 5 — Annex pages, SEO, privacy, security

Legal notice, error pages, SEO and structured data, Umami, CSP.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 40 | [Legal notice page](issues/40-legal.md) | feature | 17 | #4, #18 | `feat/40-legal` |
| 41 | [Error pages](issues/41-error-pages.md) | feature | 15, 12 | #13, #15 | `feat/41-error-pages` |
| 42 | [SEO tags, sitemap and robots](issues/42-seo-meta.md) | feature | 15, 11 | #15 | `feat/42-seo-meta` |
| 43 | [Structured data generated from content](issues/43-json-ld.md) | feature | 06, 15 | #5, #6, #42 | `feat/43-json-ld` |
| 44 | [Umami Cloud analytics](issues/44-umami.md) | feature | 17 | #1 | `feat/44-umami` |
| 45 | [CSP and security headers](issues/45-security-headers.md) | feature | 19 | #44 | `feat/45-security-headers` |

## Phase 6 — Delivery

Full test suite, container image, release workflow, infrastructure, real content.

| # | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|
| 46 | [Complete the smoke suite](issues/46-e2e-suite.md) | chore | 18 | #10, #26, #33, #38, #39, #44 | `chore/46-e2e-suite` |
| 47 | [Container image](issues/47-container-image.md) | chore | 15, 19 | #45 | `chore/47-container-image` |
| 48 | [Release workflow to GHCR](issues/48-release-workflow.md) | chore | 15 | #47 | `chore/48-release-workflow` |
| 106 | [Infrastructure as code on Scaleway](issues/106-infrastructure.md) | chore | GLOBAL, 15, 17 | none (applying needs #47, #48) | `chore/106-infrastructure` |
| 49 | [EcoIndex and final performance audit](issues/49-ecoindex.md) | chore | 18 | #46 | `chore/49-ecoindex` |
| 50 | [Fill the real content](issues/50-real-content.md) | docs | 14, 20 | #46 | `docs/50-real-content` |

## Open points that gate some issues
| Point | Gates |
|---|---|
| Mockup v10 validated by Arthur | every issue of phase 1 and after |
| Title and text typefaces, accent colour | #13, #14 |
| Legal notice: host's address and phone (host chosen: Scaleway SAS), “EI” mention, phone in the JSON-LD | #40, #43 |
| Withdrawn recommendation and the repository history | #36 |
| Real content (texts, photos, media, CV, posts, recommendations with consent) | #50 |
