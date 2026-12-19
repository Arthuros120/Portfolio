---
title: "Cut the work of the first load"
labels: [phase-3, chore]
milestone: "Lot 1"
depends_on: [28]
branch: perf/102-first-load
---

# Cut the work of the first load

**Goal.** Get a clear margin under Spec 18's total blocking time budget (150 ms) on the landing page, with the budgets unchanged.

**Specs:** 18 (in `docs/specs/`). **Depends on:** #28 Step list under the scene.

## Why
PR #100 (#29) failed Lighthouse on CI with 158 ms of total blocking time, and the real content of PR #103 measured 151 ms. A trace showed the cost in one long hydration task. Arthur chose to cut the load work (2026-12-19, "Je réduis l'hydratation").

## Scope
- Header, step list and footer: server-rendered as before, hydrated in their own tasks when the browser is idle or at the first interaction (`app/utils/hydrateWhenIdle.ts`), and hydrated before a language switch or a navigation
- `useContentData` reads the page payload on the client at any time, so late-hydrated components need no `await`
- Nuxt UI: CSS for the components in use only, no prose theme; the unused Toaster is removed
- Spec 18 and README decision 37

## Acceptance criteria
- [x] Same markup, same no-JavaScript page, no hydration mismatch; the language redirect of a first visit still updates the header
- [x] Lighthouse: total blocking time median well under 150 ms with the real content, requests and sizes within budget
- [x] Definition of done of Spec 18

## Pull request
One PR from the branch above to `dev`, titled in Conventional Commits (`perf(page): cut the work of the first load (#102)`), closing it.
