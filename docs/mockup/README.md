# Site mockup, version 10 (2026-12-17)

Visual reference of the site, made in Claude Design and reviewed by Arthur version after version. Live canvas: <https://claude.ai/artifact/QJeNDo2ciqMtvoJsQqWc9D> (private to Arthur).

- `boards/`: one self-contained HTML file per board (`*.dc.html`), and `canvas.json`, which lists every board with its title and place on the canvas. Open a board in a browser to try it.
- `scene-source/`: the source of the boat scene (head, body, core, sky, boat, simulation), the starting point of issue #23.
- The illustrations are exported in `assets/illustrations/`.
- **2026-12-24:** two changes asked by Arthur were applied to these boards and to `scene-source/` by text replacement, without a new version of the canvas above: the character at a buoy sits against its mast, legs around it, and waves (Specs 04 and 20; redrawn twice the same day after his messages), and the Polytech step no longer reads as a degree obtained (Spec 23). See `v2/README.md`.
- **2026-12-24, evening:** four more changes asked by Arthur were applied to the 29 boards of the site here, by text replacement again: the language control shows both codes with the current one marked (Specs 01 and 11), the text sizes of the accessibility panel are three named choices (Spec 13), “Voir tous les projets” folds the grid to its first row and unfolds it with a movement (Spec 05), and the tools are in the nine groups he validated that day (Spec 07). README decisions 98 and 99. `Main`, `MainSombre` and `Mobile2` are shorter in `canvas.json` for that reason. The two boards that replay the unfolding are in `v2/boards/`.
- `reference/`: the boards of the site as the canvas draws them, without its runtime, to look at, to measure and to compare the site with (issue 219). `pnpm mockup:render` writes the image of every board. See `reference/README.md`.
- `AUDIT-V1.md`, `audit-v1/`: where the public site still differs from these boards, and why (issues 222 and 223).
- `v2/`: the mockup V2 (2026-12-21), a new canvas that copies this one and adds the loading skeletons, the outreach e-mails, the private area and the generated CVs. See `v2/README.md`.

Status: **awaiting Arthur's review** (see `docs/specs/README.md`, open topics). Choices marked **Recommendation (mockup vN)** in the specs are the mockup's own and wait for his confirmation.
