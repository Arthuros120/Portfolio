# Spec 21 — Private area: automatic CVs and cover letters

> Status: **TO DEFINE with Arthur.** Not in Lot 1 (v1). Written 2026-12-18 from his message: “le site plus tard me permettra de faire des CV automatiques et lettres de motivation avec une connexion, donc on n’est pas obligé d’être 100 % statique tant que ce n’est pas au détriment du SEO”.

## Final need
Behind a login, Arthur generates a CV and a cover letter from the site’s own content (the YAML of Spec 14: path, projects, skills), adapted to a job offer, and downloads them.

## What is settled (decision 32)
- Same Nuxt app, on the Nitro server of the image (Spec 15). The public pages stay prerendered; nothing in this area may slow them down or add JavaScript to them (Spec 18 budgets apply to public pages unchanged).
- Under one path prefix, `noindex`, out of the sitemap, disallowed in `robots.txt`.
- The session cookie is strictly necessary (no consent banner); it is added to the cookie card of the legal notice (Spec 17) when the area ships.
- Never invent facts (GLOBAL content policy): a generated document only uses the content files and what Arthur types.

## Open questions (ask Arthur)
- Who logs in: Arthur alone, or also people he invites?
- Login method: passkey, a provider (GitHub), or e-mail link.
- Generation: templates only, or with an AI model (which one, where the key lives, cost).
- Storage: are generated documents kept (then a database or files, backups, GDPR), or only downloaded?
- Output formats: PDF, DOCX.
