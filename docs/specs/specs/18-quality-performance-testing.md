# Spec 18 — Quality doctrine, performance & GreenIT budgets, testing

## Final need
The site is **fast, light, and simple**, and stays that way. Performance is a **hard requirement**: budgets below are acceptance criteria for every feature, checked automatically.

## Doctrine (Must)
- **Simple code, no needless complexity.** Small readable components, explicit props, no generic frameworks-within-the-framework, no premature abstraction. Prefer deleting code to adding options.
- **Do not reinvent the wheel.** Use, in this order: platform features (HTML, CSS), Nuxt / Nuxt UI built-ins, official Nuxt modules, then a well-maintained small library. Custom implementations of modals, tooltips, i18n, image optimisation, SEO tags, or history management are not accepted without a written reason.
- **Code standards (Arthur, 2026-12-18, README decision 34).** Simple code is also documented code:
  - names are real words, never a single letter (loop variables, arrow-function parameters and destructured values included);
  - every function has a JSDoc block: purpose, parameters, return value;
  - comments explain why (a constraint, a workaround, a spec rule), never what the next line does;
  - in a class, public methods come before private ones;
  - 500 lines at most per file, cyclomatic complexity of 15 at most per function;
  - no hard-coded colour in components, pages or styles: design tokens or the Nuxt UI theme (tests asserting token values excepted);
  - user-visible text through i18n keys, never written in a component;
  - pull request titles in Conventional Commits, in English (`feat(scene): port the canvas engine (#23)`): PRs are squash-merged, so the title is the commit.
  ESLint enforces names, file length and complexity (`id-length` with the only exceptions `t`, vue-i18n's translation function, and `x`, `y`, canvas coordinates; `max-lines`; `complexity`) and JSDoc on every named function (`jsdoc/require-jsdoc`, from `eslint-plugin-jsdoc` that `@nuxt/eslint` already ships; inline callbacks excepted); a Vitest test fails on a colour literal in `app/components` and `app/pages`.
- **Every dependency is justified** (what it replaces, its weight). No animation library for what CSS can do.
- **GreenIT:** minimise bytes, requests, DOM size, and CPU work. Static first, JavaScript only where interaction needs it. No autoplay media, no polling, no third-party scripts except Umami (Spec 17).

## Performance budgets (Must, mobile, Lighthouse default throttling)
| Metric | Budget |
|---|---|
| Lighthouse Performance | ≥ 95 |
| Lighthouse Accessibility | 100 |
| Lighthouse Best Practices | 100 |
| Lighthouse SEO | 100 |
| Largest Contentful Paint | ≤ 1.8 s |
| Cumulative Layout Shift | ≤ 0.05 |
| Total Blocking Time | ≤ 150 ms |
| JavaScript on first load (compressed) | ≤ 220 KB (raised from 150 KB with Arthur’s agreement, 2026-12-18, README decision 30) |
| Total first-load transfer (compressed, above the fold) | ≤ 500 KB |
| Requests on first load | ≤ 30 |

These are starting budgets: they may only be **tightened**, or loosened with Arthur’s explicit agreement.

### Smoothness budgets (#232)
Lighthouse sees neither scrolling nor sailing. Every pull request on the public site keeps these budgets; they are part of the definition of done.

| Measure | Budget | Checked by |
|---|---|---|
| Interval between frames while scrolling or sailing, 95th percentile | 18 ms | `pnpm perf:safari`, on Arthur’s Mac |
| Frames over 50 ms in the six scenarios of `docs/perf/BASELINE.md`, first load excepted | 0 | `pnpm perf:safari` |
| Opening or closing a window | 200 ms | `pnpm perf:safari` |
| Frames of the scene per second, at rest and under way, on every display | 30 and 60 | CI: `test/perf`, `test/unit/pace.test.ts` |
| Elements restyled per scroll frame and per frame of a crossing | 80 and 40 | CI: `test/perf` |
| Renders of the scene component during a crossing of one step | 4 | CI: `test/perf` |
| Longest task of the first scroll on a phone, processor slowed four times, best of three runs | 100 ms | CI: `test/perf` |
| Paints at rest at the bottom of the page, in 3 s | 0 | CI: `test/perf` |
| EcoIndex of the home pages | B | the pull request |

If the site lags for Arthur, his impression wins over the figures.

The first hydration is kept short: the header, the step list and the footer are server-rendered as usual but hydrate in tasks of their own, once the browser is idle or at the first interaction with them (`app/utils/hydrateWhenIdle.ts`, README decision 37). Nuxt UI generates CSS only for the components the app uses, without its prose theme.

## GreenIT target
- **Blocking time (#147, decision 59):** the page's first `Intl` formatter loads the browser's locale data, about 35 ms at 4× CPU, and it used to run inside the first hydration's long task (the hero's availability line). A head script pays it in a `setTimeout` task of its own, under the 50 ms that count as blocking; the CSP allows it by hash like the other inline scripts (Spec 19).
- **EcoIndex grade A target, B minimum** on the landing page (measured with the EcoIndex CLI or GreenIT-Analysis).
- **Measured (#49, 2026-12-19, decision 57):** EcoIndex 5.9 formula (`ecoindex_compute`) on the Nitro server, 1920×1080, after load, 3 s, scroll to the bottom, 3 s; `data:` images not counted as requests. Before compression: landing 1 032 DOM nodes, 28 requests, 1 251 KB, **D (47)**. With `nitro.compressPublicAssets` (Brotli and gzip written at build): landing 1 032 nodes, 28 requests, 332 KB, **D (55)**; `/en` the same; legal notice 256 nodes, 29 requests, 309 KB, **A (81)**. The landing misses the B minimum on its DOM size alone (path section 422 nodes, skills 205, projects 163): at 28 requests and 332 KB it would need about 500 nodes for B. **Arthur, 2026-12-19:** the landing ships at D for v1; issue 146 lightens its HTML after the release (B minimum stays the target). Later that evening he brought #146 forward to regain margin under the TBT budget. With the scene's chrome created on departure and each step card's hidden facts in one line (decision 58), the landing has 818 nodes, 28 requests and 330 KB: **C (60)**. Reaching B means taking visible content out of the first screen, which is his call. **2026-12-21 (Arthur asked for a better EcoIndex and a skeleton, decision 62):** no chunk is prefetched (each hint was a head node and, for a chunk used later, a second request), the component styles inlined in the head are merged into one element, and the step, project and skill cards lose their wrapper and decorative elements (numbers and cue pills drawn in CSS): 648 nodes, 16 requests, 279 KB, **C (68)**. With 16 requests and 279 KB, B needs at most about 560 nodes. With the projects behind “Voir tous les projets” (decision 63): 544 nodes, **B (71)**; the real about text and photos will add a few. Without prefetch, Lighthouse counts the page's own chunk as script (it filed the prefetched 27 KB under “other”): 232.5 KB, over the 220 KB budget; Arthur kept the budget (decision 64) and the first JavaScript lost the accessibility settings, Nuxt UI's toaster, the app manifest and the code of the tools and about sections (loaded at first interaction): **215.7 KB**.
- **Measured (#231, 2026-12-26, decision 119):** the content added since (90 tools, more steps and projects) had brought the landing back to 809 nodes, 21 to 23 requests, 352 KB, **C (61)**. Decorative elements are now drawn by the style sheet (waves, marks, glyphs, dots, the networks' marks), the tools' marks are one image and the code of the cookie notice, the docked boat's scrollbar and the tools section comes with the page instead of in requests of its own: 562 nodes (SVG content not counted), 15 requests, 346 KB, **B (70.6)** on `/` and `/en`. The margin is thin, one more tool costs two nodes and about 0.1 point: production adds the Umami request. The longest task of the first scroll on a phone (CPU slowed 4 times) is 73 to 87 ms.
- Images: AVIF/WebP via build-time optimisation, responsive sizes, explicit width/height, lazy below the fold.
- Fonts: system stack or ≤ 2 self-hosted subsetted `woff2` families, `font-display: swap`; dyslexia font loaded only on demand (Spec 13).
- Icons bundled, only those used.
- Hashed assets cacheable long-term (headers settled in Spec 15’s open topic).
- Animations pause when off-screen (`useOutOfView`); `backdrop-filter` used sparingly.
- **Nothing decorative repaints the page (#230):** an endless animation moves `transform`, `translate`, `rotate`, `scale` or `opacity` only, never a shadow, a mask or a size. `test/perf/animations.spec.ts` reads the built style sheets, and at rest at the bottom of the page nothing is painted for 3 s (`test/perf/restyle.spec.ts`).

## Testing (Must)
### Playwright (simple)
- One small smoke suite, Chromium only locally (CI **Should** add WebKit for Safari/iOS behaviour), running against the production static output.
- Covers the critical paths only, roughly 10 tests:
  1. Landing renders in fr and en, no console errors.
  2. Anchor nav reaches each section.
  3. Deep link `?project=<id>&image=<n>` opens modal + lightbox; Back closes lightbox, then modal.
  4. Timeline: keyboard step change (extended once Spec 04 is defined).
  5. Theme persists across reload.
  6. Language detection redirects once; manual switch overrides and persists (Spec 11).
  7. Mailto link has the expected address and encoded subject.
  8. CV link resolves to an existing PDF.
  9. No request to third-party domains except Umami in production mode; no non-functional cookie.
  10. Accessibility scan with `@axe-core/playwright`: no violations on the landing, both themes.
- Tests are short, readable, and avoid brittle selectors (use roles and labels, which also validates accessibility).
- **As built (#46):** 1 `landing.spec.ts`, 2 `anchors.spec.ts`, 3 `projects.spec.ts`, 4 `scene.spec.ts`, 5 `theme.spec.ts`, 6 `i18n.spec.ts`, 7 `contact.spec.ts`, 8 `cv.spec.ts`, 9 `privacy.spec.ts` (Umami is off in the preview build CI tests, so no third-party request at all), 10 `axe.spec.ts` (WCAG 2.2 AA tags, both themes, both languages). The other specs cover the sections, the legal notice, the errors, SEO and the CSP.

### Mockup fidelity (Lot 2)
Asked by Arthur on 2026-12-24 (README decision 95): the V2 looks like its mockup, and the public site is brought back to its own. A screen that drifts from its board cannot be merged without someone seeing it.

- **The board is drawn beside the site**, by the same browser, on the same machine and with the same fonts (`scripts/mockup/boards.ts`; the boards that need the design canvas are saved in `docs/mockup/reference/`). `pnpm mockup:render` writes their images.
- **`test/mockup/manifest.ts` holds one entry per board**: the address, the theme, what opens the state shown, the elements compared, the share of pixels allowed to differ. A pull request that builds or changes a screen adds or updates its entries.
- **Two checks** (`pnpm test:mockup`, job `mockup` of the CI):
  1. **Measures**, element by element: position and size within 2 px; typeface, size, weight, line height, radius, border, text colour and ground exactly equal. On a board that shows other states under its screen, only `data-mockup="screen"` counts. Colours are read as painted, in sRGB hex; one that a wide-gamut screen would show more vivid than its hex is refused (decision 89).
  2. **Pixels**, of the whole screen: at most 2 % may differ. A screen that starts above states its own ceiling, which can only go down.
- **A difference is fixed, or accepted by Arthur in writing**, quoted with its date. The author of the pull request never accepts one alone. `docs/mockup/AUDIT-V1.md` lists the differences he accepted and those waiting for their issue, one row each with its kind (wanted, content, planned, defect) and its reason; `test/mockup/audit.ts` says which measures each row explains. A difference without a row fails, and a row that explains nothing any more must go, so that what is fixed cannot come back.
- The images “board, site, difference” are in the artifact `mockup` of the run, and in the pull request.
- Every board of the coverage table of `docs/plan/PLAN-V2.md` ends up compared. Until its issue is done a missing one is listed in the run; `MOCKUP_COVERAGE=strict` makes it fail, for the release of the V2 (issue 263).
- Out of these checks: motion, and the drawing of the boat scene, seen by eye.

### Husky git hooks
- **pre-commit:** `lint-staged` (ESLint + formatter on staged files only). Must stay fast (a few seconds).
- **pre-push:** typecheck, placeholder guard (report mode), static build, Playwright smoke suite. Target under ~2 minutes; if it grows beyond that, trim tests rather than skip the hook.
- **Turborepo** (`turbo.jsonc`, decision 67) runs the pre-push checks and those of CI, and replays the ones whose files did not change since they last passed. Lighthouse always measures again, and the release and preview images are always fresh builds.
- Hooks must not be bypassed as a habit; CI runs the same checks anyway.

### Lighthouse CI
- `@lhci/cli` (Lighthouse CI) in GitHub Actions against the static output (its own build, without the e2e test pages), mobile preset, several runs median, **assertions on the budgets above**; a regression fails the pipeline.
- **Recommendation:** also a local script (`pnpm lighthouse`) for checking before pushing; not in a git hook (too slow).

## Definition of done (every feature)
Lint, typecheck, placeholder guard, build, Playwright, and Lighthouse budgets pass; works in fr/en, light/dark, keyboard only, reduced motion, 320 px width; the code follows the code standards above (doctrine); the PR title is in Conventional Commits. **Lot 2:** the `mockup` job passes on the boards of the issue (“Mockup fidelity” above); a pull request that touches the private area, the database, the sending of mails, the CI or `infra/` also carries its security review, and the area is switched on only after the big one (Spec 21, “Security review with Fable”).

## Dependencies
GLOBAL; applies to all specs; Specs 13, 14, 15, 17.
