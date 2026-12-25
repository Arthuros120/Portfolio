# Audit of the public site against its boards (issue 222)

Measured on 2026-12-25 on the 34 boards of the site, by `pnpm test:mockup` (Spec 18, “Mockup fidelity”). The same rows are in `test/mockup/audit.ts`, which says which measures each one explains: a difference that no row explains fails the CI, and so does a row that explains nothing any more. What is fixed therefore leaves both files and cannot come back.

Each image shows the board on the left and the site on the right. “(eye)” marks a row that no measure holds.

## Wanted

| Id | What | The site, against the board | Reason | Boards | Image |
|---|---|---|---|---|---|
| W1 | Muted text | slate-600 on the site, slate-500 on the board | Spec 12, one deliberate gap: the board falls under the AA contrast on the washed sections. | Main, Mobile3, EtatContact, MobileAccessibilite and 8 more |  |
| W2 | Error pages sent by the server alone (403, 500, 503) | No header, no footer, title in the system typeface, so everything sits higher | Decision 48: one static file, no script, no request. **To confirm by Arthur.** | Erreur403, Erreur500, Erreur503, MobileErreur | [view](audit-v1/D20.webp) |
| W3 | Download of the CV | Absent from the hero, the menu and the contact card | Decision 88: withdrawn until his TOEIC result. | (eye) | [view](audit-v1/D1.webp) |
| W4 | Height of the contact section | As high as its content; a whole screen on the board | Decision 45. **To confirm by Arthur.** | (eye) | [view](audit-v1/D9.webp) |
| W5 | Recommendations and publications | No section, no entry in the menus | Specs 10 and 20: the site shows nothing empty. They come with the first real one. | (eye) | [view](audit-v1/D11b.webp) |

## Content

| Id | What | The site, against the board | Reason | Boards | Image |
|---|---|---|---|---|---|
| C1 | Texts | Role, sentences, dates, number of projects and tools, descriptions | The real texts of `content/` replace the examples of the boards, in brackets or not. Text widths and the length of the page follow. | (eye) | [view](audit-v1/D8.webp) |
| C2 | Pictures and videos of the projects | Fewer of them on the site; the “Vidéo” badge, the key figure and the subtitles of the window appear only when the content has them | Same components; `content/` does not hold that material yet. | (eye) | [view](audit-v1/D15.webp) |

## Planned

| Id | What | The site, against the board | Issue | Boards | Image |
|---|---|---|---|---|---|
| P1 | Language control | Only the other language in the header; other shape in the phone menu | #273 | MobileMenu | [view](audit-v1/D12.webp) |
| P2 | Text sizes | Three circles instead of three named boxes | #274 | EtatAccessibilite, MobileAccessibilite | [view](audit-v1/D13.webp) |
| P3 | “Voir tous les projets” | No chevron and no movement | #275 | (eye) | [view](audit-v1/D3.webp) |

## Defects

| Id | What | The site, against the board | Note | Boards | Image |
|---|---|---|---|---|---|
| D1 | Buttons and controls too small | 32 to 36 px high instead of 44 to 48; large buttons in 14 px medium instead of 16 px semibold; switches and close buttons smaller | Spec 01 asks for 44 px targets. | Main, MainSombre, Mobile, Mobile2 and 19 more | [view](audit-v1/D1.webp) |
| D2 | Line height of small text | 20 px instead of 21 px |  | Main, MainSombre, Mobile3, MobileContact and 5 more |  |
| D3 | Space between sections | Title 96 px under the top of its section instead of 136; 80 px between blocks instead of 124; the lead 8 px closer to its title |  | Main, MainSombre, Mobile, Mobile2 | [view](audit-v1/D3.webp) |
| D4 | Lead of each section | 17 px instead of 18 px |  | Main, MainSombre, Mobile3, EtatContact and 7 more |  |
| D5 | Top of the home page | Role in 16 px regular instead of 17 px medium; name in 58.9 px instead of 64; boat scene 30 to 40 px off; scene 780 px high instead of 860 on a phone; a line under the scene that the board does not have |  | Main, MainSombre, Mobile | [view](audit-v1/D5.webp) |
| D6 | Project cards | Kind in the text colour instead of the muted one; text in 16 px instead of 14 on a phone |  | Main, MainSombre, Mobile2 | [view](audit-v1/D6.webp) |
| D7 | Tools | On a phone, a box around each group that the board does not have; tiles of 88 px instead of 84; the bubble is white in 12 px instead of dark in 13 px |  | Main, MainSombre, Mobile2, EtatCompetences | [view](audit-v1/D7.webp) |
| D8 | About | Photo, text and interests a few pixels off |  | Main, MainSombre | [view](audit-v1/D8.webp) |
| D9 | Contact | Flat blue instead of the gradient; other title colour; blue network links instead of grey |  | Main, MainSombre, Mobile3, EtatContact and 1 more | [view](audit-v1/D9.webp) |
| D10 | Footer | Note in 14 px instead of 16; links medium instead of semibold; other colours in the dark theme; other height |  | Main, MainSombre, Mobile3, MobileContact and 1 more | [view](audit-v1/D10.webp) |
| D11 | Theme and “Plus” menus | Smaller, less round, other border and place; the current choice is tinted blue instead of filled |  | EtatTheme, EtatPlus | [view](audit-v1/D11.webp) |
| D12 | Phone menu | A floating card with a title and a pale veil, instead of a sheet as wide as the screen under the header; the current section is not coloured |  | MobileMenu | [view](audit-v1/D12.webp) |
| D13 | Accessibility panel | Narrower, less round, thinner border; settings in another weight; “Réinitialiser” not underlined |  | EtatAccessibilite, MobileAccessibilite | [view](audit-v1/D13.webp) |
| D14 | Cookie notice | The link sits under the button, with a longer label; the notice is taller |  | EtatCookie, MobileCookie | [view](audit-v1/D14.webp) |
| D15 | Windows on a phone | 16 px of margin around instead of the whole screen |  | MobileProjet | [view](audit-v1/D15.webp) |
| D16 | Step and project windows | Square corners instead of 17.6 px; the organisation and “public restreint” sit in the body instead of the head; mono and sans swapped for the kind, the dates and the sector; no drawing before the kind |  | EtatEtape, EtatProjet, MobileProjet | [view](audit-v1/D16.webp) |
| D17 | Texts and arrows of the trip | Place and dates in sans instead of mono; texts and arrows 4 to 13 px off; the previous arrow is blue and see-through instead of filled; other colour for the kind of step |  | EtatTheme, Tablette, MobileEtape, EtatEscale | [view](audit-v1/D17.webp) |
| D18 | Picture viewer | Opaque ground instead of a veil over the page; other close button |  | EtatVisionneuse, MobileVisionneuse | [view](audit-v1/D18.webp) |
| D19 | 404 page | “Erreur 404” in another typeface and weight; title a few pixels off |  | Erreur | [view](audit-v1/D19.webp) |
| D20 | Colours of the server error pages | White or black buttons instead of blue; other night blue; “Erreur 403” in another typeface |  | Erreur403, Erreur500, Erreur503, MobileErreur | [view](audit-v1/D20.webp) |
| D21 | Legal page | Date line in another typeface and size; blocks a few pixels off |  | Legal | [view](audit-v1/D21.webp) |
| D22 | Blue of the drawn lines | `#0069a8` instead of the blue of the sail `#00a6f4` on the waves between sections and on the map; map and legend drawings in blue instead of slate |  | Main, Mobile, EtatTheme, Tablette and 2 more | [view](audit-v1/D22.webp) |
| D23 | Veil behind the windows | Almost white in the light theme (`#f5f8fb`), instead of a dark one (`#68717c` once painted); lighter in the dark theme too |  | EtatEtape, EtatProjet, MobileProjet | [view](audit-v1/D23.webp) |
| D24 | Hint of the scene | “Le vent se lève là où vous cliquez.” is missing from the site | Seen by eye. | (eye) | [view](audit-v1/D5.webp) |

## Result of each board

“Measures” counts the measures that differ; “ceiling” is the share of the pixels allowed to differ, which can only go down.

| Board | Measures | Rows | Ceiling |
|---|---|---|---|
| Main | 68 | W1, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D22 | 20 % |
| MainSombre | 66 | D1, D2, D3, D4, D5, D6, D7, D8, D9, D10 | 20 % |
| Mobile | 17 | D1, D3, D5, D22 | 10 % |
| Mobile2 | 19 | D1, D3, D6, D7 | 10 % |
| Mobile3 | 28 | W1, D1, D2, D4, D9, D10 | 15 % |
| EtatContact | 18 | W1, D1, D4, D9 | 30 % |
| MobileContact | 28 | D1, D2, D4, D9, D10 | 25 % |
| EtatAccessibilite | 39 | P2, D1, D13 | 10 % |
| MobileAccessibilite | 40 | W1, P2, D1, D13 | 10 % |
| EtatTheme | 36 | D2, D11, D17, D22 | 5 % |
| EtatPlus | 4 | D2, D11 | 10 % |
| MobileMenu | 22 | P1, D1, D12 | 45 % |
| EtatCookie | 8 | D1, D14 | 10 % |
| MobileCookie | 8 | D1, D14 | 10 % |
| EtatEtape | 21 | D1, D2, D16, D23 | 10 % |
| EtatProjet | 18 | W1, D1, D16, D23 | 30 % |
| MobileProjet | 30 | D1, D15, D16, D23 | 10 % |
| EtatVisionneuse | 8 | D1, D18 | 10 % |
| MobileVisionneuse | 8 | D1, D18 | 15 % |
| Tablette | 22 | W1, D2, D17, D22 | 10 % |
| MobileEtape | 17 | W1, D2, D17, D22 | 5 % |
| EtatEscale | 16 | W1, D1, D17, D22 | 5 % |
| EtatCompetences | 5 | D7 | 10 % |
| Erreur | 14 | W1, D1, D4, D10, D19 | 15 % |
| Erreur403 | 25 | W1, W2, D1, D4, D20 | 10 % |
| Erreur500 | 24 | W2, D1, D4, D20 | 40 % |
| Erreur503 | 24 | W2, D1, D4, D20 | 30 % |
| MobileErreur | 27 | W1, W2, D1, D4, D20 | 15 % |
| Legal | 15 | W1, D4, D21 | 5 % |
| Couleurs | none | held by the token unit test | |
| Systeme | by eye | D1, D3, D4, D7, D11, D16 | |
| Illustrations | by eye | none: same drawings | |
| EtatTrajet, MobileTrajet | by eye | none in the movement; D3 and D22 around it | |

## The boat scene

Motion and drawing are compared by eye (Spec 18), here with a fixed simulation time: at the port by day and by night, at step 8 (desktop by night, tablet, phone) and at the last stop, the only stops the boards show. The drawing is the same. Three rows touch it: its height (D5), the blue of its lines (D22) and its arrows (D17); D24 is the hint it lacks.
