# Spec 07 — Skills logos & tooltips

## Final need
A sober skills area: technology logos grouped by category. Hover/focus reveals what Arthur did with that technology.

## Visual result
- Groups such as languages, frameworks, data, devops/tools (**labels via i18n**).
- Logo grid, consistent size, ample whitespace. **Groups kept (Arthur, 2026-12-16).**
- **Groups laid out in several columns (Must, Arthur 2026-12-17 evening: “plan my on-board tools over several columns”).** **Recommendation (mockup v8):** each group is one compartment (label on top, its tiles below); three columns on desktop, two on tablets, one on phones (tiles as rows, as before); a last group left alone on its row takes the full width. **To test the layout he asked to add** Terraform, Azure, Azure DevOps, GitHub Actions, Jira, Confluence, Checkmarx and SonarQube (he wrote “checkmarks” and “sonarr”: read as Checkmarx and SonarQube, to confirm). The mockup files them under “DevOps et outils” and two new groups, “Qualité et sécurité” and “Gestion de projet” (group names and filing are the mockup’s, to confirm); their sentences, durations and projects are not written. Monochrome marks as for the others (Azure and Azure DevOps come from an older release of the same free icon set, which later dropped them: check the licence at implementation).
- **Monochrome logos (Must, Arthur 2026-12-16):** technology and brand marks are drawn in **one colour, in the site’s own colours** (tokens, both themes), never in brand colours. Free-licence marks bundled at build (the mockup uses Simple Icons, CC0); a technology with no free mark, or that is not a brand, gets a neutral pictogram next to its name. No logo from a CDN. **Should:** check each brand’s usage rules before launch.
- **New group “IA” / “AI” (Arthur, 2026-12-16; names settled on 2026-12-17):** Claude, Codex, **Grok Build**, n8n, **CrewAI**, PyTorch (in progress), RAG, **ub-mode**. His answers of 2026-12-17: “Grok Build is the new Cursor”, “CrewAgent” was CrewAI, and ub-mode is the project at `github.com/unclebob/ub-mode`, which its README describes as an agent skill that enforces disciplined software engineering principles when the agent writes or changes code. **Grok Build replaces Cursor (Arthur, 2026-12-17: “Grok Build replaces Cursor, specify it”):** Cursor is not listed. **Recommendation (mockup v5):** the sentence of the Grok Build tile says so (“Remplace Cursor : c’est le nouveau Cursor.”, wording to validate). **The Grok Build tile shows the Cursor logo (Arthur, 2026-12-17: “take the Cursor logo for Grok Build”)**, in monochrome like the other marks.
- **Tools settled by interview (Arthur, 2026-12-21, #50):** 55 tools, their sentences and dates validated by him. n8n and CrewAI leave the list (he only tried them), **Cursor takes back the tile of Grok Build** (he used it until September 2026, then moved to Claude), and PyTorch loses its “in progress” mark (his degree is finished). Neighbouring tools share a tile (Caddy / Nginx, Prometheus / Grafana, OIDC / Entra ID) or a sentence (Polars and Jupyter under Python, PostGIS under PostgreSQL). Security tools are never linked to Enedis. These choices replace the ones above.
- **One tile per tool (Arthur, 2026-12-24, issue 199, decision 86):** Caddy and Nginx, Prometheus and Grafana, HTML and CSS get a tile each; SCSS and Less join on their own; .NET and ASP.NET (his Isilog internship), Next.js, MongoDB and S3 are added; PHP also names Enedis. 70 tools. Where he did not say how he used a tool (SCSS, Less, Next.js, MongoDB, S3), its sentence says what the tool is. OIDC / Entra ID still share a tile. These choices replace the shared tiles above.
- **Architecture and methods (Arthur, 2026-12-24, issue 201, decision 87):** MCP and BMAD Method join AI; a new group, "Architecture et méthodes" / "Architecture and methods", holds MVC, Clean Architecture (Isilog), microservices, 3-tier, REST, GraphQL (personal project), 3NF / BCNF, DDD and event-driven (Enedis), design patterns (the eleven he named), TDD (Isilog, Miami, Enedis), SOLID, hexagonal architecture, CQRS and deployment as a non-event (his words: work so that a deployment is no longer stressful). Scrum and Kanban stay out. 87 tools in 8 groups; methods show neutral pictograms. Where he did not say where he practised one, its sentence says what it is.
- **Groups reviewed (Arthur, 2026-12-24: "revois si les outils sont dans les bonnes catégories"; issue 270, decision 98, his pick on a card):** 3NF / BCNF moves to data; "Gestion de projet" becomes "Gestion de projet et conception" / "Project management and design" (Figma); a ninth group, "Cloud et hébergement" / "Cloud and hosting", takes AWS, Azure, Scaleway and Railway out of DevOps. 87 tools in 9 groups.
- **Three tools added (Arthur, 2026-12-26: “Yu peut ajouter rasberry et arduino, websocket”; decision 118):** Raspberry Pi and Arduino join DevOps, WebSocket joins architecture and methods, with a neutral pictogram. 90 tools in 9 groups. Arduino: “au lycée et dans des projet perso chez moi” (his words); Raspberry Pi: “aussi en perdo” (read as personal projects). The filing and the sentence of WebSocket are proposals.
- **All tools, marks loading (Arthur, 2026-12-22, decision 76, replaces the folding of decision 68):** every tool is in the HTML, in the order of `skills.yaml`, with its name and sentence, so search engines and readers without JavaScript get the full list. The section hydrates when it comes within 400 px of the screen; the marks are one image, asked for as the section nears; if it is not there yet, a pulsing skeleton the size of the mark holds each place, then the marks appear group by group (90 ms apart, all at once under reduced motion) (#231, decision 119). If the image fails to load, the tile shows the first two letters of the name. No "Voir tous les outils" button.
- **No explanatory sentence under the title (Arthur, 2026-12-17, Spec 12):** the tiles must be understood without reading. They keep the flat look of the mockup v3 (the “keys” of the mockup v4 are dropped with its style, Spec 12).
- A skill being learnt carries an “in progress” mark (text, not colour alone).
- Tooltip / small popover on hover **and** focus with short usage note. Use the Nuxt UI tooltip/popover primitives rather than a custom implementation.

## Interactions & states
- Keyboard focus opens the same content as hover (**tooltips validated by Arthur, 2026-12-16**; a click pins them, on phones the sentence stays visible under the name).
- **More on demand (Must, Arthur 2026-12-16):** each skill can say **how Arthur used it and for how long**. **Recommendation (mockup v3):** a click, tap or Enter pins a small panel with the usage note, the duration and the projects that use it (links to their modal); it closes with Esc or a click outside. Every field is optional: an empty one is not shown.
- Touch: first tap can reveal tooltip; second tap follows any link if present (**Recommendation**), or use a details pattern on small screens.
- No fake numeric “skill bars”.
- **Built (#34):** one tooltip and one panel serve every tile (placed on the tile at hand); the section hydrates at the first pointer, focus or key on it, never during the load. The marks are taken from the bundled Iconify sets (`scripts/skill-marks.mjs`) and drawn as one sprite, `app/assets/drawings/skill-marks.svg`, that the style sheet uses as a mask (#231; inline SVG before).

## Mobile / touch / keyboard
- Tooltips must not be hover-only.
- Contrast of tooltip surfaces meets AA.

## Reduced motion
- Popover appear/disappear without bouncing.

## Data expected
```yaml
skills:
  - id: typescript
    category: languages
    label: TypeScript
    blurb: { fr: "[PLACEHOLDER]", en: "[PLACEHOLDER]" }
    icon: ...            # monochrome mark, or a neutral pictogram
    since: "[TO PROVIDE]"   # optional: start of use, the duration is computed from it
    status: learning     # optional: shown as “in progress”
    projects: []         # optional: ids of projects that use it (Spec 05)
```

## Acceptance criteria
- All skills come from content files.
- Every skill is reachable and understandable with keyboard only.
- Works in both themes/languages.

## Dependencies
Specs 11, 12, 13, 14.
