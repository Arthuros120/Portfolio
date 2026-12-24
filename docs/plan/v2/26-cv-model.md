---
title: "CV data and selection rules"
id: V2-26
issue: 244
labels: [phase-4, feature]
milestone: "Lot 2"
depends_on: []
branch: feat/244-cv-model
---

# CV data and selection rules

**Goal.** The content of a CV is chosen by rule, from the content files.

**Specs:** 14, 23. **Depends on:** nothing.
**Needs from Arthur:** headline, spoken languages, skills note.

## Scope
- `cv.yaml` takes the shape of Spec 23 (`headline`, `skillsNote`, `languages`, `onePage`); `file` and `updated` go; `offered` stays until Arthur brings the download back (decision 88).
- `buildCv(content, { style, length, locale }): CvDocument`, pure: the seven rules of the one-page version, everything for the full one, `awarded: true` needed to name a degree.
- `CV_FILES`: the eight variants, their id and their file name, the only list used by the build, the area and the mails.

**Files:** `shared/content/cv.ts`, `shared/cv/buildCv.ts`, `shared/cv/files.ts`, `content/cv.yaml`, `test/unit/cv.test.ts`

## Acceptance criteria
- [ ] The Polytech course is never called a degree while it has no `awarded: true`, in the eight documents.
- [ ] Each of the seven rules has its test; a placeholder fails the strict build.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/244-cv-model` to `dev`, titled in Conventional Commits and ending with `(#244)`.
