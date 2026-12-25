# Audit of the public site against its boards (issue 222)

Measured on 2026-12-25, after the corrections of issue 223, on the 34 boards of the site, by `pnpm test:mockup` (Spec 18, “Mockup fidelity”). The same rows are in `test/mockup/audit.ts`, which says which measures each one explains: a difference that no row explains fails the CI, and so does a row that explains nothing any more. What is fixed therefore leaves both files and cannot come back.

The first comparison found 24 defects, and fixing them showed one more: the scene was laid out as if the mini-map had no height until the first resize. Arthur asked for all of them to be fixed (“Tout corriger”, 2026-12-25, README decision 106). None is left.

Each image shows the board on the left and the site on the right. “(eye)” marks a row that no measure holds.

## Wanted

| Id | What | The site, against the board | Reason | Boards | Image |
|---|---|---|---|---|---|
| W1 | Muted text | slate-600 on the site, slate-500 on the board | Spec 12, one deliberate gap: the board falls under the AA contrast on the washed sections. | Main, Mobile2, Mobile3, EtatContact and 9 more |  |
| W2 | Error pages sent by the server alone (403, 500, 503) | No header, no footer, title in the system typeface, so everything sits higher | Decision 48: one static file, no script, no request. Confirmed by Arthur on 2026-12-25 (decision 106). | Erreur403, Erreur500, Erreur503, MobileErreur | [view](audit-v1/W2.webp) |
| W3 | Download of the CV | Absent from the hero, the menu and the contact card | Decision 88: withdrawn until his TOEIC result. | (eye) | [view](audit-v1/W3.webp) |
| W4 | Height of the contact section | As high as its content; a whole screen on the board | Decision 45, confirmed by Arthur on 2026-12-25 (decision 106). | (eye) | [view](audit-v1/W4.webp) |
| W5 | Recommendations and publications | No section, no entry in the menus | Specs 10 and 20: the site shows nothing empty. They come with the first real one. | (eye) | [view](audit-v1/W5.webp) |
| W6 | Height of the sail button | Lower: halfway between the boat and the bottom of the scene | Spec 04, asked by Arthur on 2026-12-14, after the board. | Main, MainSombre, Mobile | [view](audit-v1/W6.webp) |

## Content

| Id | What | The site, against the board | Reason | Boards | Image |
|---|---|---|---|---|---|
| C1 | Texts | Role, sentences, dates, number of projects and tools, descriptions | The real texts of `content/` replace the examples of the boards, in brackets or not. Text widths and the length of the page follow. | (eye) | [view](audit-v1/C1.webp) |
| C2 | Pictures and videos of the projects | Fewer of them on the site; the “Vidéo” badge, the key figure and the subtitles of the window appear only when the content has them | Same components; `content/` does not hold that material yet. | (eye) | [view](audit-v1/C2.webp) |

## Planned

| Id | What | The site, against the board | Issue | Boards | Image |
|---|---|---|---|---|---|
| P1 | Language control | Only the other language in the header; other shape in the phone menu | #273 | MobileMenu | [view](audit-v1/P1.webp) |
| P2 | Text sizes | Three circles instead of three named boxes | #274 | EtatAccessibilite, MobileAccessibilite | [view](audit-v1/P2.webp) |
| P3 | “Voir tous les projets” | No chevron and no movement | #275 | (eye) | [view](audit-v1/P3.webp) |

## Result of each board

“Measures” counts the measures that differ; “ceiling” is the share of the pixels allowed to differ, which can only go down.

| Board | Measures | Rows | Ceiling |
|---|---|---|---|
| Main | 4 | W1, W6 | 20 % |
| MainSombre | 1 | W6 | 12 % |
| Mobile | 1 | W6 | 7 % |
| Mobile2 | 1 | W1 | 8 % |
| Mobile3 | 1 | W1 | 15 % |
| EtatContact | 1 | W1 | 27 % |
| MobileContact | 0 |  | 19 % |
| EtatAccessibilite | 6 | P2 | 9 % |
| MobileAccessibilite | 7 | W1, P2 | 10 % |
| EtatTheme | 0 |  | 3 % |
| EtatPlus | 0 |  | 10 % |
| MobileMenu | 5 | P1 | 25 % |
| EtatCookie | 0 |  | 6 % |
| MobileCookie | 0 |  | 7 % |
| EtatEtape | 0 |  | 7 % |
| EtatProjet | 1 | W1 | 25 % |
| MobileProjet | 0 |  | 10 % |
| EtatVisionneuse | 0 |  | 10 % |
| MobileVisionneuse | 0 |  | 15 % |
| Tablette | 2 | W1 | 4 % |
| MobileEtape | 2 | W1 | 3 % |
| EtatEscale | 1 | W1 | 5 % |
| EtatCompetences | 0 |  | 10 % |
| Erreur | 1 | W1 | 4 % |
| Erreur403 | 6 | W2 | 10 % |
| Erreur500 | 8 | W1, W2 | 37 % |
| Erreur503 | 8 | W1, W2 | 29 % |
| MobileErreur | 7 | W2 | 14 % |
| Legal | 3 | W1 | 5 % |
| Couleurs | none | held by the token unit test | |
| Systeme | by eye | none | |
| Illustrations | by eye | none: same drawings | |
| EtatTrajet, MobileTrajet | by eye | none | |

## The boat scene

Motion and drawing are compared by eye (Spec 18), here with a fixed simulation time: at the port by day and by night, at step 8 (desktop by night, tablet, phone) and at the last stop, the only stops the boards show. The drawing is the same, except the height of the sail button (W6). The hint of the board, “Le vent se lève là où vous cliquez.”, shows with the demonstration; the measures leave it out because it only lasts as long.
