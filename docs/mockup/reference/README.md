# Boards of the site, saved once drawn

The boards of the site, `EtatProjets` and `MobileProjets` are templates: only the design canvas, whose runtime is not in this repository, can fill them. This folder holds each of them **as the canvas drew it**: plain HTML and CSS without any script, which every browser draws the same way.

- Taken on 2026-12-25 from the canvas of the mockup V2, <https://claude.ai/artifact/H7hirMR3wGDJZhcPorkUjW>, version `1798139811-6cb6` (the boards of the evening of 2026-12-24, decision 99). `docs/mockup/boards/` still holds the editable templates, of version 10 plus the text replacements listed in its README; `EtatCookie` and `MobileCookie`, added by version 11, are only here.
- `<Board>.html`: the drawn page, its scroll positions noted in `data-scroll-top` and `data-scroll-left`. `<Board>.scene.webp`: the boat scene of that board, a canvas, saved as a lossless image at twice its size (absent when the board does not show the scene). `board-1.css` and `board-2.css`: the style sheets, shared.
- `EtatProjets-deplie` and `MobileProjets-deplie` are the same two boards once “Voir tous les projets” has been pressed.
- `Polices` is not here: it compares typefaces, and Arthur has chosen.

**Why pages and not images.** Text uses the system font of the visitor (Spec 12), so an image made on one machine never matches the site drawn on another: the page would wrap elsewhere. A saved page is drawn on the machine that runs the check, with the same fonts as the site, and its elements can be measured, not only its pixels.

`pnpm mockup:render` writes the image of every board in `.mockup/reference/`, these and those of `../v2/boards/`.

**When the canvas changes:** the board changed must be saved again here, in the pull request that follows the change. The tool that opens the canvas and saves its boards is with the project files, not in this repository (`dev-plan-v2/export-planches/`).
