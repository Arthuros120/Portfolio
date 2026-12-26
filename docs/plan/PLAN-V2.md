# Development plan of the V2 (Lot 2)

48 issues in nine phases, for Specs 21 to 30. **One issue = one branch = one pull request to `dev`**, merged in the order of the dependencies, as for the V1 (`PLAN.md`). Specs: `docs/specs/`. Mockup: `docs/mockup/v2/`.

Status: **validated by Arthur on 2026-12-24, Specs 21 to 29 with it** (README decision 95), and published the same day: issues #219 to #263, milestone “Lot 2”. The same evening he validated Spec 30 and the new boards of the site (decisions 97, 99 and 100): V2-46 to V2-48 were added and V2-41 became the “Ressources” screen. `V2-01` to `V2-48` are the numbers of this plan; the tables give those of GitHub. The points he still has to decide are in “Decisions expected from Arthur”.

## What Arthur asked for (2026-12-24)
- “Rajoute une grosse partie d'optimisation […] le site rame trop, c'est pas normal”: phase 1, with Safari on his Mac as the device of reference (his answer the same day).
- “Rajoute un contrôle qualité […] afin que ce soit comme sur la maquette V2, pas comme pour la V1 où on s'est foirés”: phase 0, a gate on every screen of every phase, and a last check in phase 8.

## Why the V1 drifted from its mockup, and what changes
| What happened | What the V2 does |
|---|---|
| The boards of the site do not draw outside the canvas: `support.js` is missing from the repository, `Main` shows its variables instead of the page. Nobody could look at the reference while coding. | Reference images made by a command (V2-01). 60 of the 62 boards of `docs/mockup/v2/boards/` draw without that file (checked); the other two are saved, once drawn, with those of the site. |
| The issues named their specs, never their boards. | Each issue with a screen lists its boards, and the coverage table below shows that none is forgotten. |
| The first side-by-side comparison came after four phases, when Arthur said the colours were wrong (decision 43). | The comparison runs on every pull request (V2-02). |
| The tokens had the right values but were used in the wrong places, then the blue was written in a form that a Mac shows brighter (decision 89). | CI measures the colour, size, type and position of the elements themselves, not only the tokens. |
| States without a board were invented while coding. | They are drawn and validated first (V2-03). |

**The rule:** a difference with the board is fixed, or accepted by Arthur in writing. Never by the author of the pull request alone. Arthur looks himself at three moments: the first screen (V2-19), the end of each phase, and the final page (V2-42).

## What was measured (2026-12-24)
On the build of `dev` (`777ccd1`), in a cloud container **without a graphics card**. The counts hold everywhere; the durations are pessimistic and serve to compare, not to predict what his Mac does. V2-06 measures his Mac.

| Finding | Figure | Issue |
|---|---|---|
| Scrolling restyles the whole page at each frame, because of the small boat docked under the header | 1,107 elements restyled per frame, 66 with a trial fix | V2-07 |
| The same defect in the engine of Safari, over 91 scroll frames | 2.7 s spent, 0.15 s with the trial fix; median frame from 96 to 50 ms | V2-07 |
| Simulated phone, first scroll of the page | Main thread 96 % busy, 60 tasks over 50 ms, the longest 518 ms | V2-07, V2-13 |
| The scene follows the display: twice the frames planned on a 120 Hz display | 60 per second at rest instead of 30 (read in the code) | V2-08 |
| In the engine of Safari, the pixels drawn cost more than the code | Median frame at rest from 148 ms to 41 ms when the resolution is halved | V2-09 |
| The page works during a crossing although the scene is drawn in a worker | Simulated phone: main thread 81 % busy, 6 ms of style per frame | V2-10 |
| Closing a step window in the engine of Safari on CI | Over 5 s at times; 0.3 s in my test at the port, so the cause is still to find | V2-11 |

The scene at rest at the bottom of the page is not a problem: it stops when it is out of view.

## Smoothness budgets (Recommendation, Arthur may change them until V2-14)
Added to the Lighthouse budgets of Spec 18, which do not see scrolling nor sailing.

| Measure | Budget | Where |
|---|---|---|
| Interval between frames while scrolling, sailing or dragging, 95th percentile | 18 ms or less | Safari on his Mac |
| Frames over 50 ms in the six scenarios | 0, first load excepted | Safari on his Mac |
| Opening or closing a window | 200 ms or less | Safari on his Mac |
| Frames of the scene at rest / under way | 30 / 60 per second at most, on every display | CI |
| Elements restyled per scroll frame / per crossing frame | 80 / 40 at most | CI |
| Longest task during the first scroll, processor slowed four times | 100 ms or less | CI |
| Paints at rest at the bottom of the page | 0 in 3 s | CI |
| EcoIndex of the home pages | B or better | Pull request |

## Rules
- Definition of done of Spec 18 on every pull request, the code standards included. Private screens are in French only (Spec 21).
- **Mockup:** the `mockup` job passes on the boards of the issue, and the side-by-side images are in the pull request.
- **Smoothness:** from V2-14 on, the smoothness budgets are part of the definition of done.
- **Security:** a pull request that touches `server/`, the area, the database, the mails, CI or `infra/` carries its security review (Spec 21). A critical or high finding blocks the merge.
- Copy and adapt what exists (components, drawings, mockup), never start again from nothing.
- Never real data in a test, a fixture or an image: made-up contacts only.
- Production, release, DNS and any real e-mail: started or approved by Arthur.
- A change of behaviour updates its spec in the same pull request, with its line in `docs/specs/README.md`.
- Milestone **Lot 2**; labels `phase-0` to `phase-8`, and `feature`, `chore` or `docs`.
- Branches carry the GitHub number of the issue, as `AGENTS.md` asks.

## Order
Phases 0 and 1 come first and can ship alone (v1.1.0). The private area (phases 2 to 6) and the new features of the public site (phase 7) can then go side by side. V2-07 can start at once: it waits for nothing.

```mermaid
flowchart LR
  P0[0 Mockup gate] --> P1[1 Smoothness]
  P0 --> P2[2 Foundations]
  P1 --> R1([v1.1.0])
  P2 --> P3[3 Applications]
  P0 --> P4[4 CVs]
  P3 --> P5[5 E-mails]
  P4 --> P5
  P5 --> P6[6 Letters]
  P1 --> P7[7 Public features]
  P6 --> P8[8 Final checks]
  P7 --> P8
  P8 --> R2([v2.0.0])
```

## Shared names
Used by several issues; the issue that creates each is in brackets.
- `server/database/schema.ts`, `useDatabase()` [V2-15]; `server/repositories/<domain>.ts` for every query, never SQL in a route.
- `requireSession`, `requireFreshSession`, `writeAudit` [V2-17]; `defineAdminHandler` [V2-18].
- `shared/admin/<domain>.ts`: types and `zod` schemas, read by the server and the screens [V2-21 and after].
- `AdminPage`, `AdminTable`, `AdminField`, `AdminConfirm`, `AdminEmpty`, `AdminSkeleton` [V2-19].
- `CV_FILES`, `buildCv` [V2-26]; `sendMail` [V2-30]; `renderMail`, `footerFor` [V2-31]; `letterIssues` [V2-34].

## What is easy to forget
Each point has its test in the issue named.
- A double click on “Envoyer”, or a lost answer of the mail server: one e-mail, never two (V2-32).
- A connection lost while writing a letter: the text is not lost (V2-35).
- The session that ends in the middle of a form: what was typed stays, and comes back after the sign-in (V2-19).
- A backup restored after an objection: the person must not come back (V2-25).
- A change of clocks between a send and its follow-up date (V2-24).

## Phase 0: Mockup fidelity gate

Built first, so that every V2 screen is compared with its board before its merge, and the public site is brought back to its own boards.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-01 | #219 | [Render the mockup boards as reference images](v2/01-mockup-render.md) | chore | 12, 18 | nothing | `chore/219-mockup-render` |
| V2-02 | #220 | [Compare each screen with its board in CI](v2/02-mockup-compare.md) | chore | 12, 13, 18 | V2-01 | `chore/220-mockup-compare` |
| V2-03 | #221 | [Draw the screens the mockup does not show yet](v2/03-missing-boards.md) | docs | 21, 22, 28 | nothing | `docs/221-missing-boards` |
| V2-04 | #222 | [Compare the public site with its 34 boards](v2/04-site-audit.md) | chore | 01 to 20 | V2-02 | `chore/222-site-audit` |
| V2-05 | #223 | [Fix the differences found on the public site](v2/05-site-fixes.md) | feature | 12 | V2-04 | `fix/223-site-fixes` |

## Phase 1: Smoothness of the site

Arthur, 2026-12-24: “le site rame trop, c'est pas normal”. Safari on his Mac is the device of reference. It can ship as its own release, before the private area.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-06 | #224 | [Measure smoothness on a real Safari and in CI](v2/06-perf-harness.md) | chore | 18 | nothing | `perf/224-perf-harness` |
| V2-07 | #225 | [Stop restyling the whole page at each scroll frame](v2/07-header-dock.md) | feature | 12, 18 | nothing | `perf/225-header-dock` |
| V2-08 | #226 | [Give the scene a steady pace on every display](v2/08-scene-pace.md) | feature | 04, 18 | V2-06 | `perf/226-scene-pace` |
| V2-09 | #227 | [Draw less in each frame of the scene](v2/09-scene-cost.md) | feature | 04, 18 | V2-08 | `perf/227-scene-cost` |
| V2-10 | #228 | [Keep the page idle while the boat sails](v2/10-scene-page-work.md) | feature | 04, 18 | V2-06 | `perf/228-scene-page-work` |
| V2-11 | #229 | [Open and close windows at once](v2/11-windows-speed.md) | feature | 02, 18 | V2-06 | `perf/229-windows-speed` |
| V2-12 | #230 | [Make the decorative motion cheap](v2/12-decor-cost.md) | feature | 12, 18 | V2-06 | `perf/230-decor-cost` |
| V2-13 | #231 | [Lighten the page below the first screen](v2/13-page-weight.md) | feature | 18, 24 | V2-07 | `perf/231-page-weight` |
| V2-14 | #232 | [Lock the smoothness budgets and check with Arthur](v2/14-perf-lock.md) | chore | 18 | V2-05, V2-07, V2-08, V2-09, V2-10, V2-11, V2-12, V2-13 | `chore/232-perf-lock` |

## Phase 2: Private area: foundations

Database, sign-in, guard and shell. Nothing is reachable in production before phase 8 (`enable_private_area` stays `false`).

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-15 | #233 | [Database, schema and migrations](v2/15-database.md) | feature | 21, 22, 26, 28 | nothing | `feat/233-database` |
| V2-16 | #234 | [Infrastructure of the private area](v2/16-infra-private.md) | chore | 15, 21, 22 | V2-15 | `chore/234-infra-private` |
| V2-17 | #235 | [Sign-in by passkey and sessions](v2/17-auth.md) | feature | 21 | V2-15 | `feat/235-auth` |
| V2-18 | #236 | [Deny by default, headers and limits](v2/18-guard.md) | feature | 19, 21 | V2-17 | `feat/236-guard` |
| V2-19 | #237 | [Shell of the area and sign-in screens](v2/19-admin-shell.md) | feature | 12, 13, 21, 24 | V2-02, V2-03, V2-18 | `feat/237-admin-shell` |
| V2-20 | #238 | [Security screen](v2/20-security-screen.md) | feature | 21 | V2-19 | `feat/238-security-screen` |

## Phase 3: Applications and contacts

The heart of the V2: Arthur follows his applications.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-21 | #239 | [Applications: data and list](v2/21-applications.md) | feature | 28 | V2-19 | `feat/239-applications` |
| V2-22 | #240 | [Application sheet](v2/22-application-sheet.md) | feature | 28 | V2-21 | `feat/240-application-sheet` |
| V2-23 | #241 | [Contacts: list, sheet, export, deletion](v2/23-contacts.md) | feature | 21, 22, 28 | V2-21 | `feat/241-contacts` |
| V2-24 | #242 | [Dashboard](v2/24-dashboard.md) | feature | 21, 28 | V2-22, V2-23 | `feat/242-dashboard` |
| V2-25 | #243 | [Retention of personal data](v2/25-retention.md) | feature | 21, 28 | V2-16, V2-23 | `feat/243-retention` |

## Phase 4: Generated CVs

Eight files made from the content, never redrawn by hand.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-26 | #244 | [CV data and selection rules](v2/26-cv-model.md) | feature | 14, 23 | nothing | `feat/244-cv-model` |
| V2-27 | #245 | [CV pages in the two styles](v2/27-cv-pages.md) | feature | 12, 23 | V2-02, V2-26 | `feat/245-cv-pages` |
| V2-28 | #246 | [Print and check the eight files in CI](v2/28-cv-pdf.md) | feature | 15, 23 | V2-27 | `feat/246-cv-pdf` |
| V2-29 | #247 | [CV on the site and in the area](v2/29-cv-screens.md) | feature | 16, 21, 23 | V2-19, V2-28 | `feat/247-cv-screens` |

## Phase 5: E-mails

Written from an application, read by Arthur, sent one by one.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-30 | #248 | [Test send and mail transport](v2/30-mail-transport.md) | feature | 21, 22 | V2-16, V2-17 | `feat/248-mail-transport` |
| V2-31 | #249 | [The four e-mail templates](v2/31-mail-templates.md) | feature | 12, 22 | V2-02, V2-03 | `feat/249-mail-templates` |
| V2-32 | #250 | [Write, check and send an e-mail](v2/32-composer.md) | feature | 22, 28 | V2-22, V2-23, V2-28, V2-30, V2-31 | `feat/250-composer` |
| V2-33 | #251 | [Objection page and legal notice](v2/33-objection.md) | feature | 17, 19, 22 | V2-23, V2-31 | `feat/251-objection` |

## Phase 6: Cover letters

One page, pre-filled, read by Arthur.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-34 | #252 | [Letters and base paragraphs](v2/34-letters-list.md) | feature | 26 | V2-21 | `feat/252-letters-list` |
| V2-35 | #253 | [Letter editor and print view](v2/35-letter-editor.md) | feature | 23, 26 | V2-27, V2-32, V2-34 | `feat/253-letter-editor` |
| V2-36 | #254 | [First draft by a language model](v2/36-letter-draft.md) | feature | 21, 26 | V2-35 | `feat/254-letter-draft` |

## Phase 7: New features of the public site

Can start after phase 1, beside the private area.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-37 | #255 | [The boat as a scrollbar](v2/37-boat-scrollbar.md) | feature | 12, 25 | V2-02, V2-07 | `feat/255-boat-scrollbar` |
| V2-38 | #256 | [Previews of a link to a project or a step](v2/38-link-previews.md) | feature | 02, 15, 29 | nothing | `feat/256-link-previews` |
| V2-39 | #257 | [A sharing image per project](v2/39-project-images.md) | feature | 27, 29 | V2-38 | `feat/257-project-images` |
| V2-40 | #258 | [Still scene while the page loads](v2/40-scene-skeleton.md) | feature | 04, 24 | V2-02, V2-09 | `feat/258-scene-skeleton` |
| V2-41 | #259 | [Finish the brand kit and the Resources screen](v2/41-brand-kit.md) | feature | 21, 23, 27, 30 | V2-03, V2-19, V2-28 | `feat/259-brand-kit` |
| V2-46 | #273 | [Show both languages in the header](v2/46-language-control.md) | feature | 01, 11, 12, 13 | V2-02 | `feat/273-language-control` |
| V2-47 | #274 | [Name the three text sizes](v2/47-text-size.md) | feature | 12, 13 | V2-02 | `feat/274-text-size` |
| V2-48 | #275 | [Unfold the projects without a jump](v2/48-projects-unfold.md) | feature | 05, 12, 18 | V2-02, V2-07 | `feat/275-projects-unfold` |

## Phase 8: Final checks and release

Nothing goes online before the three checks: fidelity, smoothness, security.

| Id | GitHub | Issue | Type | Specs | Depends on | Branch |
|---|---|---|---|---|---|---|
| V2-42 | #260 | [Final comparison with the mockup](v2/42-fidelity-final.md) | chore | 12, 13, 18 | V2-05, V2-20, V2-24, V2-29, V2-33, V2-35, V2-36, V2-37, V2-39, V2-40, V2-41, V2-46, V2-47, V2-48 | `chore/260-fidelity-final` |
| V2-43 | #261 | [Final smoothness check](v2/43-perf-final.md) | chore | 18, 21 | V2-14, V2-42 | `chore/261-perf-final` |
| V2-44 | #262 | [The big security review](v2/44-security-final.md) | chore | 21 | V2-25, V2-42 | `chore/262-security-final` |
| V2-45 | #263 | [Release and switch on](v2/45-release-v2.md) | chore | 15, 21 | V2-43, V2-44 | `chore/263-release-v2` |

## Decisions expected from Arthur
Work goes on with the default; the issue named is the last moment to change it.

| Point | Default | Before |
|---|---|---|
| Smoothness budgets | the table above | V2-14 |
| Lower the sharpness of the scene when a machine cannot follow | yes, by steps, for that visit only | V2-08 |
| Database asleep when idle, or awake all month | asleep (free, a few seconds at the first screen) | V2-16 |
| Session lengths, `/admin` | 12 h, 2 h without activity | V2-17 |
| The six statuses, seven days, two follow-ups, 20 e-mails a day | as in Specs 22 and 28 | V2-21, V2-24, V2-32 |
| CV: headline, spoken languages, sentence on paradigms | none for the first two (the build stops without them); the wording proposed for the third | V2-26 |
| Bring the CV download back on the site | no, until he says so | V2-29 |
| Values shown by his OVHcloud console, state of the free mailbox | none | V2-30 |
| Lighter footer when he answers an offer | as in Spec 22, to confirm: it is a reading of the CNIL, not legal advice | V2-31 |
| Greetings, closing formulas, base paragraphs | proposed, his to validate | V2-34 |
| PDF of a letter: print view or button | print view | V2-35 |
| Model of the first draft and its monthly limit | Claude API, 20 drafts a day | V2-36 |
| Section marks of the boat scrollbar | shown while hovering and dragging | V2-37 |
| A sharing image per project; CV files in search engines | yes; no | V2-39, V2-29 |
| Still scene or wave crests while loading | none | V2-40 |
| Sentence on the LinkedIn banner | role and address only | V2-41 |

## Not in this plan
What the specs leave out of this round: a board of applications with cards to drag, a calendar file, a Word version of the CV, a CV made for one offer, a page per project, e-mails written by a model.

## Coverage of the mockup
Every board of the V2 and the issue that must match it. The nine boards drawn by V2-03 were validated by Arthur on 2026-12-25 (decision 101); several of them hold an annex, which is not compared. The 34 boards of the site belong to V2-04 and V2-05; those listed here carry a change of 2026-12-24 that has its own issue.

| Page of the canvas | Board | Issue |
|---|---|---|
| Site (`docs/mockup/boards/`) | `EtatAccessibilite` | V2-46, V2-47 |
| Site (`docs/mockup/boards/`) | `MainSombre` | V2-46 |
| Site (`docs/mockup/boards/`) | `MobileAccessibilite` | V2-47 |
| Site (`docs/mockup/boards/`) | `Tablette` | V2-46 |
| Système de design | `Couleurs` (measured by the token tests) | V2-05 |
| V2 : CV | `CvAts` | V2-27 |
| V2 : CV | `CvAtsComplet1` | V2-27 |
| V2 : CV | `CvAtsComplet2` | V2-27 |
| V2 : CV | `CvAtsComplet3` | V2-27 |
| V2 : CV | `CvSite` | V2-27 |
| V2 : CV | `CvSiteComplet1` | V2-27 |
| V2 : CV | `CvSiteComplet2` | V2-27 |
| V2 : CV | `EtatCV` | V2-29 |
| V2 : ascenseur | `Ascenseur` | V2-37 |
| V2 : ascenseur | `AscenseurChoix` (record of a decision, nothing to build) | V2-37 |
| V2 : ascenseur | `AscenseurEtats` | V2-37 |
| V2 : ascenseur | `AscenseurMobile` | V2-37 |
| V2 : chargement | `Chargement` | V2-40 |
| V2 : chargement | `ChargementMobile` | V2-40 |
| V2 : chargement | `ChargementSombre` | V2-40 |
| V2 : e-mails | `MailAnglais` | V2-31 |
| V2 : e-mails | `MailCandidature` | V2-31 |
| V2 : e-mails | `MailMerci` | V2-31 |
| V2 : e-mails | `MailMobile` | V2-31 |
| V2 : e-mails | `MailPremierContact` | V2-31 |
| V2 : e-mails | `MailRelance` | V2-31 |
| V2 : e-mails | `MailSombre` | V2-31 |
| V2 : e-mails | `MailTexte` | V2-31 |
| V2 : e-mails | `Opposition` | V2-33 |
| V2 : e-mails | `OppositionFaite` | V2-33 |
| V2 : espace privé | `AdminCV` | V2-29 |
| V2 : espace privé | `AdminCandidature` | V2-22 |
| V2 : espace privé | `AdminCandidatureMobile` | V2-22 |
| V2 : espace privé | `AdminCandidatures` | V2-21 |
| V2 : espace privé | `AdminCandidaturesMobile` | V2-21 |
| V2 : espace privé | `AdminChargement` | V2-19 |
| V2 : espace privé | `AdminContact` | V2-23 |
| V2 : espace privé | `AdminContactMobile` | V2-23 |
| V2 : espace privé | `AdminContacts` | V2-23 |
| V2 : espace privé | `AdminEnvoi` | V2-32 |
| V2 : espace privé | `AdminErreur` | V2-19 |
| V2 : espace privé | `AdminMail` | V2-32 |
| V2 : espace privé | `AdminMailMobile` | V2-32 |
| V2 : espace privé | `AdminMobile` | V2-24 |
| V2 : espace privé | `AdminRessources` | V2-41 |
| V2 : espace privé | `AdminSecurite` | V2-20 |
| V2 : espace privé | `AdminSombre` | V2-24 |
| V2 : espace privé | `AdminTableau` | V2-24 |
| V2 : espace privé | `AdminVide` | V2-21 |
| V2 : espace privé | `Connexion` | V2-19 |
| V2 : espace privé | `ConnexionMobile` | V2-19 |
| V2 : espace privé | `ConnexionMotDePasse` | V2-19 |
| V2 : espace privé | `Installation` | V2-19 |
| V2 : lettres | `AdminLettre` | V2-35 |
| V2 : lettres | `AdminLettreIA` | V2-36 |
| V2 : lettres | `AdminLettreMobile` | V2-35 |
| V2 : lettres | `AdminLettres` | V2-34 |
| V2 : lettres | `LettreAnglais` | V2-35 |
| V2 : lettres | `LettreSite` | V2-35 |
| V2 : lettres | `LettreSobre` | V2-35 |
| V2 : partage | `PartageApercus` | V2-38 |
| V2 : partage | `PartageGoogle` | V2-38 |
| V2 : partage | `PartageImages` | V2-39 |
| V2 : partage | `PartagePrive` | V2-38 |
| V2 : partage | `PartageProjet` | V2-38 |
| États et fenêtres | `EtatProjets` | V2-48 |
| États et fenêtres | `MobileProjets` | V2-48 |
