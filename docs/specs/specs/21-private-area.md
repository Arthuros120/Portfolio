# Spec 21 — Private area: single-user sign-in, database, security

> Status: **V2 (Lot 2), awaiting Arthur’s review (2026-12-21).** Not in Lot 1. Written from his messages of 2026-12-18 (“le site plus tard me permettra de faire des CV automatiques et lettres de motivation avec une connexion”) and 2026-12-21 (“rajoute aussi un moyen de se connecter et de gérer cette partie avec une db de manière efficace et rapide […] fais donc l’espace de connexion mono user et fait pour moi. Néglige pas la sécurité”). Items marked **Recommendation (V2)** are this spec’s own choices: follow them unless he says otherwise. Visual reference: mockup V2, page “V2 : espace privé”.

## Final need
Arthur, and nobody else, signs in to a private area of the site. There he manages the people he writes to and his outreach e-mails (Spec 22) and checks the generated CVs (Spec 23). The public site keeps its speed, its SEO and its privacy promises.

## What was already settled (decision 32)
- Same Nuxt app, on the Nitro server of the image (Spec 15). Public pages stay prerendered; this area adds **no JavaScript, request or cookie** to them (Spec 18 budgets apply to public pages unchanged, and a test proves it).
- Never invent facts (GLOBAL content policy): a generated document or e-mail only uses the content files and what Arthur types.

## Scope
- **One account, Arthur’s.** No sign-up, no invitation, no roles, no password-reset flow. A second person would be a new spec.
- Screens (French only, **Recommendation (V2)**: he is the only reader, so no translation to maintain): sign-in, dashboard (“Tableau de bord”), contacts (“Carnet de contacts”), contact sheet, e-mail composer, CVs, security (“Sécurité”).
- Path prefix `/admin` for pages and `/api/admin` for data. **Recommendation (V2):** no link to it from any public page, and it is **not listed in `robots.txt`** (a public file that would only advertise the address); `X-Robots-Tag: noindex, nofollow, noarchive` on every answer of the area does the job, and the area is out of the sitemap. This replaces the “disallowed in `robots.txt`” line of the first draft of this spec.

## Sign-in (Must)
- **Passkey only (WebAuthn), no password.** Nothing to guess, to reuse or to phish: the credential is bound to `arthurhamelin.fr` and never leaves his device. User verification is required (Touch ID, Face ID, device PIN). Module: `nuxt-auth-utils` (official Nuxt module, sealed cookie sessions, WebAuthn helpers over `@simplewebauthn/server` and `@simplewebauthn/browser`).
- **No public registration.** The first passkey is created on `/admin/setup`, which exists only while the secret `NUXT_ADMIN_SETUP_TOKEN` (32 random bytes or more) is set on the container, and only for a request that carries that token (compared in constant time). Once the passkey is saved Arthur removes the secret from the infrastructure variables and the route answers 404 again. Each use of the route is written to the audit log.
- **Two passkeys at least (Should):** his Mac and his phone, or a hardware key, so that losing one device does not lock him out. A passkey is added or removed from the security screen, after a fresh sign-in (below).
- **Recovery:** with every passkey lost, the only way back is a new setup token, set through the Scaleway account (itself protected by its own second factor). There is no e-mail or SMS recovery: each would be weaker than the passkey.
- The sign-in screen says nothing about why a sign-in failed, and the challenge endpoint answers the same way whatever the state of the account.

## Session (Must)
- Cookie `__Host-session`: `HttpOnly; Secure; SameSite=Strict; Path=/`, no `Domain`. Its value is sealed (encrypted and signed) by `nuxt-auth-utils` with the app secret (`NUXT_APP_SECRET`, 32 characters or more, a container secret). It holds a random session id and nothing else.
- **Sessions live in the database** (table `sessions`), so they can be listed and revoked: each request of the area checks that the session exists, is not revoked and has not expired. **Recommendation (V2):** 12 hours at most, 2 hours without activity. “Se déconnecter partout” revokes them all.
- **Fresh sign-in** (a passkey check less than 5 minutes old) before: sending e-mails, exporting or deleting contacts, adding or removing a passkey, revoking sessions.
- Strictly necessary cookie: no consent banner. It is only ever set for Arthur, after a successful sign-in; the legal notice says so (Spec 17).

## Access control (Must)
- **Deny by default.** One server middleware refuses every request under `/admin` and `/api/admin` without a valid session, except an explicit allow-list (the sign-in page and its two WebAuthn endpoints, the setup route). Each data handler checks the session again (`requireUserSession`): two locks, not one.
- A test lists every server route under `/api/admin` and fails if one answers anything but 401 without a session. A new route cannot ship unprotected by oversight.
- State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) are refused unless they are same-origin (`Origin` equal to the site, `Sec-Fetch-Site: same-origin`) and JSON (`Content-Type: application/json`). With `SameSite=Strict` this closes cross-site request forgery without a token to manage.
- Every input (body, query, route parameter) is validated by a `zod` schema (already a dependency); unknown fields are rejected; sizes are bounded (a JSON body of 100 KB at most).

## Rendering and headers (Must)
- The area is **client-rendered** (`routeRules`: `ssr: false` under `/admin`): the HTML shell holds no data and no secret; data comes from `/api/admin`, answered with `Cache-Control: no-store`.
- Its code lives in route chunks of its own. A test compares the JavaScript of the public pages before and after: not one more byte (Spec 18).
- Headers of the area (Spec 19, “Private area”): strict CSP with a nonce, `connect-src 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `X-Robots-Tag`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`.
- An e-mail preview is drawn in an `<iframe sandbox>` without `allow-scripts` nor `allow-same-origin`: the HTML of a mail can never run code or read the session.

## Database (Must)
- **Scaleway Serverless SQL Database** (PostgreSQL, Paris; decision 38; `infra/modules/database`, behind `enable_private_area`). **Recommendation (V2):** `drizzle-orm` with the `pg` driver: typed queries, parameters always bound, SQL migrations generated by `drizzle-kit` and committed in `server/database/migrations/`.
- Migrations are applied by the release workflow before the new image starts, never by the container at boot. They use a credential of their own; the running site keeps the least privilege it has today (read and write on this database only).
- Connection over TLS with certificate verification; credentials are container secrets.
- **Tables:**

| Table | Holds |
|---|---|
| `passkeys` | credential id (unique), public key, counter, transports, label, created, last used |
| `sessions` | id, created, expires, last seen, browser label, hashed IP, revoked |
| `contacts` | first name, last name, professional e-mail (unique, lower case), company, role, language (`fr`/`en`), **source of the address**, status, notes, next action date, created, updated, last contact, hashed opposition token |
| `mails` | contact, template, language, subject, the HTML and text **as sent**, state (`draft`, `sent`, `failed`), provider message id, created, sent, error |
| `suppressions` | salted hash of an address that objected, date: kept so the address is never written to again, without keeping the address itself |
| `audit_log` | date, action, target, result, hashed IP, browser label; append-only |

- Status of a contact: `to-contact`, `contacted`, `followed-up`, `replied`, `meeting`, `closed`. Someone who objected is no longer a contact (see “Personal data”): only the hash kept in `suppressions` remains, and the private area shows how many there are, never who.
- **Fast by construction:** one query per screen (the dashboard’s counts come from a single `GROUP BY`), keyset pagination, indexes on `contacts(status, next_action_at)`, `contacts(lower(email))`, `mails(contact_id, created_at)`. **Should:** an answer of `/api/admin` in under 200 ms once the database is awake.
- **Cold start, to know:** with `min_cpu = 0` the database sleeps when idle and Scaleway documents “a couple of seconds” for the first query. The sign-in itself wakes it (it reads the passkey), so the screens behind are warm; the connection timeout is 10 s and the screens show their skeleton meanwhile. Keeping one vCPU awake would remove the wait and is billed all month: Arthur’s call (open questions).
- Backups: the seven days of automatic backups of the service. A restore is rehearsed once before the area ships (Should).

## Personal data (Must)
The contacts are personal data of other people: Spec 22 gives the rules of the outreach itself (information, objection). Here:
- **Minimum:** the fields above, nothing sensitive, no private address or phone number. The notes field says so under its label.
- **Retention:** a contact with no exchange for three years is deleted with its mails (the CNIL’s reference period for prospects, to re-check when implementing); the dashboard lists who is about to be deleted. An objection deletes the contact at once and keeps the hash in `suppressions`.
- **Rights:** from a contact sheet, “Exporter” (everything held on the person, as JSON) and “Supprimer”. Both ask for a fresh sign-in and are logged.
- Hosted in France (Scaleway, Paris), encrypted in transit and at rest. The legal notice describes this processing (Spec 17).
- Logs (container output, audit log) never hold a secret, a session id, the body of a mail or a full address (`a…@domaine.fr`).

## Audit and alerts
- **Must:** the audit log records sign-ins (kept and refused), setup route use, passkey changes, sessions revoked, mails sent, exports and deletions. The security screen shows the last entries, the passkeys and the open sessions. Entries are kept twelve months.
- **Should:** an e-mail to Arthur when a passkey is added and when a sign-in comes from a browser never seen before.

## Abuse and cost (Must)
- Rate limit on the sign-in and setup endpoints (ten tries per ten minutes per address) and on `/api/admin` as a whole, through `nuxt-security` (already a dependency). A passkey cannot be guessed; the limit protects the database and the bill.
- The container keeps its instance ceiling (`infra/`), requests have a timeout, bodies a size limit.

## Secrets and supply chain (Must)
- Secrets (`NUXT_APP_SECRET`, database credential, mail credential, setup token) live in Scaleway Secret Manager and reach the container as secret environment variables. None in the repository, in the image, in `runtimeConfig.public` or in a log. The README of `infra/` documents how to rotate each one.
- New dependencies, each under the doctrine’s order of preference (official module, then small maintained library): `nuxt-auth-utils`, `@simplewebauthn/server`, `@simplewebauthn/browser`, `drizzle-orm`, `drizzle-kit` (dev), `pg`. Versions pinned by the lockfile; the CI audit fails on a known high or critical vulnerability.

## Threats considered
| Threat | Answer |
|---|---|
| Stolen or guessed password, phishing | No password: passkey bound to the domain, user verification required |
| Someone else registers a passkey | Setup route closed unless the secret token is set; logged; alert |
| Stolen session cookie | `HttpOnly`, `Secure`, `__Host-`, sealed; short life; revocable; fresh sign-in for sensitive actions |
| Cross-site request forgery | `SameSite=Strict`, same-origin and JSON checks |
| Cross-site scripting | Vue escaping, no `v-html` on stored data, strict CSP with nonce, sandboxed mail preview |
| SQL injection | Bound parameters only (Drizzle), validated inputs |
| A route left unprotected | Deny-by-default middleware, check in each handler, test on the full route list |
| Leak of the contacts | Least-privilege database role, TLS, no data in the HTML shell, `no-store`, masked logs, retention |
| Mail header injection, mail sent to the wrong person | Validated single address, no line break in headers, review before each send, daily cap (Spec 22) |
| Lost device | Second passkey; recovery through the infrastructure account only |
| Dependency compromise | Lockfile, audit in CI, few and well-known dependencies |
| Cost or availability attack | Rate limits, instance ceiling, timeouts |

## Open questions (ask Arthur)
- Database kept asleep when idle (free, a few seconds on the first screen after a pause) or one vCPU awake (no wait, billed).
- Path `/admin`, French-only screens, session lengths (12 h, 2 h idle): confirm.
- Cover letters (his message of 2026-12-18): **not in this round**; the composer of Spec 22 writes the e-mail, the letter as a PDF is a later spec.
- AI-written drafts (a model proposing the text of a mail from the job offer): not specified. It would add a provider, a key, a cost and a data transfer to describe.

## Acceptance criteria
- Without a session, every page of the area shows the sign-in screen and every route of `/api/admin` answers 401.
- Sign-in works with a passkey on Safari and Chrome, on Mac and phone; a wrong or cancelled attempt gives one neutral message.
- The setup route answers 404 when the token is not set.
- A revoked session is refused on its next request.
- Public pages: same JavaScript weight, same Lighthouse budgets, no cookie besides `lang` (Playwright).
- Mozilla HTTP Observatory still A+ (Spec 19); axe finds nothing on the screens of the area (Spec 13).

## Dependencies
Specs 13, 15, 17, 18, 19, 22, 23.
