# Spec 21 — Private area: single-user sign-in, database, security

> Status: **V2 (Lot 2), validated by Arthur on 2026-12-24 with the V2 plan (decision 95; written on 2026-12-21).** Not in Lot 1. Written from his messages of 2026-12-18 (“le site plus tard me permettra de faire des CV automatiques et lettres de motivation avec une connexion”) and 2026-12-21 (“rajoute aussi un moyen de se connecter et de gérer cette partie avec une db de manière efficace et rapide […] fais donc l’espace de connexion mono user et fait pour moi. Néglige pas la sécurité”). The same evening he asked: “Dans la spec rajoute système auth et rajoute un gros contrôle sécurité avec fable”: sections “Authentication system, end to end” and “Security review with Fable”. On 2026-12-22 he asked for the cover letters: they are Spec 26, and this spec only gains their screens, their tables and their rows in the threats. The same day he asked to see the V2 as a tool to apply (“Vois vraiment la partie deux comme un outils de gestions pour postuler”, decision 79): the applications are Spec 28, this spec gains their screens, tables and checks, and the statuses leave the contacts for the applications. Items marked **Recommendation (V2)** are this spec’s own choices: follow them unless he says otherwise. Visual reference: mockup V2, page “V2 : espace privé”.

## Final need
Arthur, and nobody else, signs in to a private area of the site. It is first his tool to apply (Spec 28): there he follows each application with the people he writes to and his e-mails (Spec 22), its cover letter (Spec 26) and the CV he sent (Spec 23); he also checks the generated CVs and downloads his brand kit (Spec 27). The public site keeps its speed, its SEO and its privacy promises.

## What was already settled (decision 32)
- Same Nuxt app, on the Nitro server of the image (Spec 15). Public pages stay prerendered; this area adds **no JavaScript, request or cookie** to them (Spec 18 budgets apply to public pages unchanged, and a test proves it).
- Never invent facts (GLOBAL content policy): a generated document or e-mail only uses the content files and what Arthur types.

## Scope
- **One account, Arthur’s.** No sign-up, no invitation, no roles, no password-reset flow. A second person would be a new spec.
- Screens (French only, **Recommendation (V2)**: he is the only reader, so no translation to maintain): sign-in, dashboard (“Tableau de bord”), applications (“Candidatures”) and the application sheet (Spec 28, added on 2026-12-22), contacts (“Carnet de contacts”), contact sheet, e-mail composer, cover letters (“Lettres”) and their editor (Spec 26, added on 2026-12-22), CVs, resources (“Ressources”, Spec 30, asked on 2026-12-24: every file to download, the brand kit of Spec 27 included; it replaces the brand kit screen announced on 2026-12-22), security (“Sécurité”).
- **Setup, errors, empty lists and phone, as drawn on 2026-12-25 (boards `Installation`, `AdminErreur`, `AdminVide` and the phone boards; README decision 101, validated by Arthur the same day):**
  - *Setup:* the layout of the sign-in screen, one field for the token, one button. A refused token, a cancelled ceremony and the rate limit give the same sentence, which does not say why, and the field is emptied. Once the passkey is saved, the card says so, reminds him to remove the token from the container and to add a second passkey, and leads to the sign-in screen: the setup opens no session.
  - *Session ended:* when a request of an open screen answers 401, the sign-in opens over the screen instead of replacing it. The fields keep what was typed, and the refused request is sent again after the sign-in when it reads or saves; a deletion or a sending, which may have waited for hours, is asked for again instead. The same sign-in opens when the two hours without activity are over.
  - *Failed request:* a failed load shows one block in place of the content, with “Réessayer”; the menu and the title stay. A failed save is said under its field, which keeps its text. The area has no error page of its own.
  - *Empty lists:* one shared piece (the boat at the dock, one sentence, at most one button). With no application yet, the list shows neither search nor filters, and the menu shows no count at zero. A search with no result keeps the toolbar and has no drawing.
  - *The frame:* on a computer, a side menu in three groups: “Suivi” (dashboard, applications, contacts), “Documents” (letters, CVs, resources), “Réglages” (security), then the open session and “Se déconnecter”. On a phone (700 px wide at most), a bar of five tabs stays at the bottom of the screen: “Accueil”, “Candidatures”, “Contacts”, “Lettres” and “Plus”. “Plus” opens over the page what the bar does not name, with the session; Escape or a second press closes it, and it is the current tab on those screens. The content keeps room under its last line for the bar, and the line that follows an action shows above it.
  - *Phone:* one column; a table becomes one card per row, with the titles of the columns as labels; keyboard hints are not shown.
- Path prefix `/admin` for pages and `/api/admin` for data. **Recommendation (V2):** no link to it from any public page, and it is **not listed in `robots.txt`** (a public file that would only advertise the address); `X-Robots-Tag: noindex, nofollow, noarchive` on every answer of the area does the job, and the area is out of the sitemap. This replaces the “disallowed in `robots.txt`” line of the first draft of this spec.

## Authentication system, end to end (Must)
Asked by Arthur on 2026-12-21 (“rajoute système auth”). The sections “Sign-in”, “Session” and “Access control” below give the rules; this one says how the pieces fit, flow by flow, so that nothing is left to a guess. Facts about the module were read in its README on 2026-12-21 (`nuxt-auth-utils` 0.6.5, for Nuxt 4.6 or later; the site runs 4.7).

**Pieces**

| Piece | Where | Role |
|---|---|---|
| Passkey ceremonies | `server/api/admin/auth/register.post.ts` and `authenticate.post.ts` (`defineWebAuthnRegisterEventHandler`, `defineWebAuthnAuthenticateEventHandler`) | create a passkey, check a passkey |
| Challenge store | table `auth_challenges` | one random challenge per attempt, read once |
| Session | sealed cookie and table `sessions` | who is signed in; can be listed and revoked |
| Password and code | `server/api/admin/auth/password.post.ts`, `confirm-password.post.ts`, `register-password.post.ts`, table `password_sign_ins` | the second way to sign in (flow 8) |
| Fresh sign-in | `server/api/admin/auth/confirm.post.ts` | check a passkey again inside an open session |
| Guard | one server middleware, and `requireSession` in each handler | deny by default |
| Security screen | `/admin/securite` | passkeys, open sessions, audit log |

**Settings: fixed in the configuration, never taken from the request**
- Relying party: `rpID` is `arthurhamelin.fr` and `rpName` “Arthur Hamelin” (`auth.webAuthn`). The module’s default is the host name of the request, and it takes the expected origin from the request too: so a request whose `Host` or `Origin` is not the site’s own is refused before any ceremony starts.
- Registration, through the module’s `getOptions`: `attestation: 'none'`, `residentKey: 'required'` (a discoverable credential: signing in asks for no user name, so there is nothing to enumerate), `userVerification: 'required'`; the passkeys already saved are excluded, so a device does not register twice.
- Authentication: `userVerification: 'required'`, checked again on the server when the answer is verified, against the stored public key.
- **What the module does not do (read in its code, #235):** it asks for the user’s verification but does not check that it took place, and `@simplewebauthn` compares the counter before the signature, so that anybody could raise the alert of a cloned key. The site checks both itself, once the signature is known to be good. Only its server part is installed (`serverUtilsOnly`): the rest would add code and a request to every public page.
- The one origin accepted is `NUXT_ADMIN_ORIGIN` (by default the site’s address), and the `rpID` is its domain. The area is on only where its database, `NUXT_APP_SECRET`, `NUXT_IP_HASH_KEY` and `NUXT_SUPPRESSION_KEY` are given: everywhere else its routes answer 404.
- Challenge: generated by the module, stored under the attempt id with its time, deleted when it is read, refused after 5 minutes. `storeChallenge` and `getChallenge` are always given to both handlers: the README warns that without them the challenge is empty and a captured answer can be replayed.
- Counter and backup: the signature counter, the `backedUp` flag and the device type are stored with the passkey. A counter that goes backwards on a passkey that counts refuses the sign-in and raises an alert; a synced passkey reports zero and is accepted as such. **To know:** a passkey synced by iCloud Keychain is as safe as the Apple account that syncs it; a hardware key, as second passkey, syncs nowhere.
- Cookie: `runtimeConfig.session` sets the name `__Host-session` and `sameSite: 'strict'` (the module’s defaults are `nuxt-auth-session` and `lax`). The seal uses `NUXT_APP_SECRET`.

**Flows**
1. **Setup (first passkey, or recovery).** `/admin/setup` shows one field, for the setup token. The token travels in the body of a `POST`, never in the address of the page, where it would stay in logs and in the history. The server compares it in constant time, runs the registration ceremony, saves the passkey and writes the audit log. A token registers one passkey: its hash is kept as used.
2. **Sign-in.** “Se connecter” asks the server for a challenge; the browser signs it with the passkey after Touch ID, Face ID or the device PIN; the server verifies the challenge, the origin, the `rpID`, the signature, the user verification and the counter. It then creates a row in `sessions` with a new random id (256 bits), never one that existed before the sign-in, and sets the sealed cookie. A failure gives one neutral message, an audit entry, and counts for the rate limit.
3. **Each request to the area.** The middleware unseals the cookie and loads the session row. It refuses a session that is missing, revoked, older than 12 hours or idle for 2 hours: both limits are read from the row, because the module’s own `maxAge` starts again at each write. Otherwise it updates “last seen” (once a minute at most). A refusal clears the cookie and answers 401 to the API, the sign-in screen to a page.
4. **Fresh sign-in.** A sensitive action (list in “Session”) asks for a new check, of the passkey or of the password and its code; the server writes its time on the session row, and the handler of the action itself requires it to be less than 5 minutes old. Nothing of this is decided in the browser.
5. **Sign-out.** “Se déconnecter” revokes the row and clears the cookie; “Se déconnecter partout” revokes every row. Changing `NUXT_APP_SECRET` also ends every session.
6. **Passkeys.** Adding one: fresh sign-in, registration ceremony, a label typed by Arthur, audit entry, alert. Removing one: fresh sign-in; the last passkey cannot be removed.
7. **Recovery.** A new setup token, set through the Scaleway account (see “Sign-in”).
8. **Password and code** (Arthur, 2026-12-26). *Setup or change:* from `/admin/setup` with the setup token, or from the security screen after a fresh sign-in. The browser makes the key of the codes; he hands it to his app (an `otpauth://` link, which Apple’s Passwords reads, or the key in letters), chooses a password and types the first code, which proves that the app has the key. A change replaces both and ends the sessions the former ones opened, but the one that asks. *Sign-in and fresh sign-in:* both are sent together, in one request, checked together, and refused with one sentence. *Removal:* after a fresh sign-in, and only while there is a passkey; it ends the sessions opened by password.

**Environments**
- A passkey is bound to its domain: those of production do not work on staging nor on `localhost`, and that is wanted. **Recommendation (V2):** the area stays off on staging; if Arthur wants to try it there, it gets its own database, secrets and passkey, and production data never goes there. In development: `rpID` `localhost`, a local PostgreSQL with made-up contacts, mails caught locally and never sent.

**Client address**
- The rate limit and the audit log use the address the platform reports for the client, never a header the client can write itself: `X-Real-IP`, which Scaleway overwrites on every request, and not `X-Forwarded-For`, which it documents as forgeable (its “HTTP headers reference”, read on 2026-12-25). “Hashed IP” means a keyed hash (HMAC-SHA-256 with `NUXT_IP_HASH_KEY`): a plain hash of an IPv4 address is reversed by trying them all.

## Sign-in (Must)
- **Passkey first (WebAuthn).** Nothing to guess, to reuse or to phish: the credential is bound to `arthurhamelin.fr` and its private key is never sent to the site. User verification is required (Touch ID, Face ID, device PIN). Module: `nuxt-auth-utils` (official Nuxt module, sealed cookie sessions, WebAuthn helpers over `@simplewebauthn/server` and `@simplewebauthn/browser`).
- **Password and code, second way (Must).** Asked by Arthur on 2026-12-26 (“Rajoute un second moyen de connexion je veut utilisé que safari”, then “Rajoute un deuxièeme moyen de connecté fortement”; choice on a card: password and six-digit code). Two factors, always both, and never one alone:
  - **Password:** 14 characters at least, 128 at most, no other rule. Hashed with scrypt (N = 2^15, r = 8, p = 3, one of OWASP’s settings).
  - **Code:** six digits, thirty seconds (RFC 6238), a key of 160 bits. The neighbouring periods are accepted. **A code serves once**, in the database, for two requests at the same moment too. The code typed at the setup is not counted: he can sign in with it right away.
  - **At rest:** hash and key are encrypted together (AES-256-GCM) with a key made from `NUXT_APP_SECRET`, which is not in the database. Changing that secret closes this way until it is set up again.
  - **Guessing:** ten tries per ten minutes per address; a hundred refusals in an hour, from anywhere, refuse the next sign-ins by password for that hour, his own too: the passkey still opens, so he keeps one even if he does not use it every day (the setup screen says so). An instance checks four passwords at once at most. **Ten wrong codes in a row after the right password close this way** until it is set up again; without the password nobody can cause that. The log tells that case apart (“Code faux après le bon mot de passe”): the password is then known to somebody, or his clock is wrong.
  - **To know:** weaker than the passkey, since a false site can ask for both and use them within the minute. A password manager only fills them in on the right address: type them by hand on no page. With the password and the key both in Apple’s Passwords, they are as safe as the Apple account.
  - No “forgotten password”, by e-mail or otherwise: the passkey, or a new setup token.
- **No public registration.** The first passkey is created on `/admin/setup`, which exists only while the secret `NUXT_ADMIN_SETUP_TOKEN` (32 random bytes or more) is set on the container, and only for a `POST` whose body carries that token (compared in constant time; a token registers one passkey, or one password with its codes). Once it is saved Arthur removes the secret from the infrastructure variables and the route answers 404 again. Each use of the route is written to the audit log.
- **Two passkeys at least (Should):** his Mac and his phone, or a hardware key, so that losing one device does not lock him out. A passkey is added or removed from the security screen, after a fresh sign-in (below).
- **Recovery:** with every passkey lost, the only way back is a new setup token, set through the Scaleway account (itself protected by its own second factor). There is no e-mail or SMS recovery: each would be weaker than the passkey.
- The sign-in screen says nothing about why a sign-in failed, and the challenge endpoint answers the same way whatever the state of the account.

## Session (Must)
- Cookie `__Host-session`: `HttpOnly; Secure; SameSite=Strict; Path=/`, no `Domain`. Its value is sealed (encrypted and signed) by `nuxt-auth-utils` with the app secret (`NUXT_APP_SECRET`, 32 characters or more, a container secret). It holds a random session id and nothing else.
- **Sessions live in the database** (table `sessions`), so they can be listed and revoked: each request of the area checks that the session exists, is not revoked and has not expired. **Recommendation (V2):** 12 hours at most, 2 hours without activity. “Se déconnecter partout” revokes them all.
- **Fresh sign-in** (a check of the passkey, or of the password and its code, less than 5 minutes old) before: sending e-mails, exporting or deleting contacts, deleting an application, adding or removing a passkey, setting up, changing or removing the password, revoking sessions.
- Strictly necessary cookie: no consent banner. It is only ever set for Arthur, after a successful sign-in; the legal notice says so (Spec 17).

## Access control (Must)
- **Deny by default.** One server middleware refuses every request under `/admin` and `/api/admin` without a valid session, except an explicit allow-list (the sign-in page, its endpoints for the passkey and for the password, the setup routes). Each data handler checks the session again (`requireSession`, which reads the database: the module’s `requireUserSession` only reads the cookie): two locks, not one.
- A test lists every server route under `/api/admin` and fails if one answers anything but 401 without a session. A new route cannot ship unprotected by oversight.
- **As built (#236):** `server/middleware/admin.ts` refuses, `server/utils/areaPath.ts` holds the allow-list, and every route is made by `defineAdminHandler`, which checks the request and the session again, then the input. `test/server/routes.test.ts` reads the routes Nuxt generates: one that is not made by it fails the build. A page asked without a session gets the same empty shell whatever its address, with the status 401, and the browser draws the sign-in in it: the address stays, so Arthur lands on the screen he asked for once signed in. `/admin/setup` answers 404 unless a setup token waits for its passkey.
- An unexpected error of the area is never shown nor logged as it is: those of the database quote the values of the request. The log keeps its code and the name of the constraint (`server/utils/areaErrors.ts`).
- State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) are refused unless they are same-origin (`Origin` equal to the site, `Sec-Fetch-Site: same-origin`) and JSON (`Content-Type: application/json`). With `SameSite=Strict` this closes cross-site request forgery without a token to manage.
- Every input (body, query, route parameter) is validated by a `zod` schema (already a dependency); unknown fields are rejected; sizes are bounded (a JSON body of 100 KB at most, whose length is announced).

## Rendering and headers (Must)
- The area is **client-rendered** (`routeRules`: `ssr: false` under `/admin`): the HTML shell holds no data and no secret; data comes from `/api/admin`, answered with `Cache-Control: no-store`.
- Its code lives in chunks of its own: its texts (`i18n/locales/admin.fr.json`), its styles and its icons too. **The whole area is one route for the public pages** (`app/pages/admin.vue`), which finds its screens itself among the files of `app/pages/admin/`: the list of the routes is in the script of every page, so it must not grow with the screens. Measured on 2026-12-25 (#237): this route and the test that leaves out the public header cost 0.7 KB of JavaScript, 0.2 KB compressed, once and for all; a new screen adds nothing. A test loads the public pages with the area on and off and finds the same files, and none of the area's code in them (Spec 18).
- **The mockup's muted grey (`#62748e`) is under 4.5:1 on the grey card of the sign-in and setup screens:** there the text takes the darker grey of the public pages (Spec 13). It is the only colour that differs from the boards.
- Headers of the area (Spec 19, “Private area”): strict CSP with a nonce, `connect-src 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `X-Robots-Tag`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`.
- **No link preview (Spec 29):** no screen of the area carries a sharing tag, a description or structured data, and what an anonymous request receives does not depend on the address asked: a link pasted in a chat reveals neither an application, nor a company, nor a person.
- An e-mail preview is drawn in an `<iframe sandbox>` without `allow-scripts` nor `allow-same-origin`: the HTML of a mail can never run code or read the session.

## Database (Must)
- **Scaleway Serverless SQL Database** (PostgreSQL, Paris; decision 38; `infra/modules/database`, behind `enable_private_area`). **Recommendation (V2):** `drizzle-orm` with the `pg` driver: typed queries, parameters always bound, SQL migrations generated by `drizzle-kit` and committed in `server/database/migrations/`.
- Migrations are applied by the release workflow before the new image starts, never by the container at boot. They use a credential of their own; the running site keeps the least privilege it has today (read and write on this database only).
- Connection over TLS with certificate verification; credentials are container secrets.
- **Tables:**

| Table | Holds |
|---|---|
| `passkeys` | credential id (unique), public key, counter, backed-up flag, device type, transports, label, created, last used |
| `auth_challenges` | attempt id, challenge, created; deleted when read, purged after 5 minutes |
| `password_sign_ins` | one row at most: the password’s hash and the key of the codes, encrypted; period of the last code used, wrong codes in a row, created, last used |
| `setup_tokens` | hash of a setup token already used, date |
| `sessions` | id, passkey (removing it ends the sessions it opened; none for a sign-in by password), created, expires, last seen, last fresh sign-in, browser label, hashed IP, revoked |
| `applications`, `application_contacts`, `application_events` | the applications, their people and their trail (Spec 28): the job, the offer and its pasted text, status and outcome, how it left, the CV sent, next action and its date, notes |
| `contacts` | first name, last name, professional e-mail (unique, lower case), company, role, language (`fr`/`en`), **source of the address**, notes, created, updated, last contact, hashed opposition token |
| `mails` | application, contact, template, language, subject, the HTML and text **as sent**, the variant of the CV attached, state (`draft`, `sending`, `sent`, `failed`), provider message id, created, sending started, sent, error. While it is a draft: the preview line, the message as typed, whether “En bref” is shown, the day he gives thanks for |
| `letters`, `letter_blocks` | the cover letters and the base paragraphs (Spec 26): a letter belongs to an application (Spec 28) and holds only text |
| `suppressions` | keyed hash (HMAC-SHA-256, key `NUXT_SUPPRESSION_KEY` kept in Secret Manager, not in the database) of an address that objected, date: kept so the address is never written to again, without keeping the address itself |
| `audit_log` | date, action, target, result, hashed IP, browser label; append-only: a trigger refuses any change, and any deletion before twelve months (see “What Scaleway allows”) |

- **The database refuses what must never happen (built with #233):** a mail or a letter without its application, a second letter for one application, an unknown status, an outcome on an application that is not closed, an offer address that is not `http(s)`, a text over its bound. The deletion rules of Spec 28 are carried by the foreign keys, and by a trigger for the notes of the trail that name a deleted contact.
- **What Scaleway allows (its documentation, read on 2026-12-25):** `GRANT` and `REVOKE` are refused, so “insert only” on `audit_log` cannot be a right of the role: the trigger carries it. Rights come from IAM: `ServerlessSQLDatabaseDataReadWrite` reads and writes rows but cannot change the tables, so it cannot lift the trigger either; `ServerlessSQLDatabaseReadWrite` can. The site gets the first, the migrations the second (#234). Locks (`pg_advisory_lock`) and session settings (`SET`) are not reliable there: the code uses neither. The PostgreSQL version is chosen in `infra/` (16, as in development and CI). To check on the real database before the area is switched on: that a checked certificate is accepted, and that the role of the site can write to the tables that the migrations create.
- The statuses are those of the applications (Spec 28: `to-prepare`, `sent`, `answered`, `interview`, `offer`, `closed`); a contact has none since 2026-12-22. Someone who objected is no longer a contact (see “Personal data”): only the hash kept in `suppressions` remains, and the private area shows how many there are, never who.
- **Fast by construction:** one query per screen (the dashboard’s counts come from a single `GROUP BY`), keyset pagination, indexes on `applications(status, next_action_at)`, `contacts(lower(email))`, `mails(contact_id, created_at)`. **Should:** an answer of `/api/admin` in under 200 ms once the database is awake.
- **Cold start, to know:** with `min_cpu = 0` the database sleeps when idle and Scaleway documents “a couple of seconds” for the first query. The sign-in itself wakes it (it reads the passkey), so the screens behind are warm; the connection timeout is 10 s and the screens show their skeleton meanwhile. Keeping one vCPU awake would remove the wait and is billed all month: Arthur’s call (open questions).
- Backups: the seven days of automatic backups of the service. A restore brings back what was deleted since (people who objected, a removed passkey, a used setup token): `infra/README.md` says how to delete it again before the site reaches the database, rehearsed on a local PostgreSQL with #243, and still to be rehearsed once on Scaleway before the area ships (Should).

## Personal data (Must)
The contacts are personal data of other people: Spec 22 gives the rules of the outreach itself (information, objection). Here:
- **Minimum:** the fields above, nothing sensitive, no private address or phone number. The notes field says so under its label.
- **Retention:** a contact with no exchange for three years is deleted with its mails and its letters, and an application three years after its last change with its trail, its mails and its letter (Spec 28) (the CNIL’s reference period for prospects, to re-check when implementing); the dashboard lists who is about to be deleted. Three years are counted day for day, in UTC, and a contact never written to is counted from the day it was added. **Who does it (built with #243):** a timer of Scaleway calls `POST /api/internal/purge` every night, since a container that sleeps has no clock of its own; the route has no session but its own secret, `NUXT_PURGE_SECRET`, without which it answers 404. The dashboard warns when it has not run for two days. The same run deletes the audit entries older than twelve months and the expired challenges and sessions. Taking a deleted person’s name out of an application is not a change of that application: its own three years go on. An objection deletes the contact at once and keeps the hash in `suppressions`.
- **Rights:** from a contact sheet, “Exporter” (everything held on the person, letters included and the applications the person belongs to, as JSON) and “Supprimer”. Both ask for a fresh sign-in and are logged, without saying who: the log outlives the person. The export is made into a file by the browser, so that nothing of it has an address.
- Hosted in France (Scaleway, Paris), encrypted in transit and at rest. The legal notice describes this processing (Spec 17).
- Logs (container output, audit log) never hold a secret, a session id, the body of a mail or a full address (`a…@domaine.fr`).

## Audit and alerts
- **Must:** the audit log records sign-ins (kept and refused), setup route use, passkey and password changes, sessions revoked, mails sent, exports, deletions and objections, each nightly purge (by numbers; one that deleted nobody is not shown on the screen), and each draft asked to the language model of Spec 26 (never its content). The security screen shows the last twenty entries and, apart, the last five refusals (anyone can cause a refusal, and would push the rest out), the passkeys, the open sessions and the number of objections. It names a session by a fingerprint of its id: the id itself never leaves the server. Entries are kept twelve months.
- **Should:** an e-mail to Arthur when a passkey is added, when the password is set up or changed, and when a sign-in comes from a browser never seen before. Built with #248 (`server/utils/alerts.ts`), in plain text through the mailbox of Spec 22, to the address of `contact.yaml`; another one tells of a passkey whose counter went backwards. “Never seen” is read in the audit log: no sign-in, passkey nor password saved in twelve months from that browser and device, by their names alone, so another Safari on a Mac does not raise it. An alert that cannot leave never stops a sign-in, which waits five seconds for it at most.

## Abuse and cost (Must)
- Rate limit on the sign-in and setup endpoints (ten tries per ten minutes per address) and on `/api/admin` as a whole, through `nuxt-security` (already a dependency): 20 requests, since a try takes two, and 600 for the rest of the area (`config/privateArea.ts`). A passkey cannot be guessed; the limit protects the database and the bill. The routes of the password take one request a try: 10, on top of the limits kept in the database (“Sign-in”). **To know:** the limiter counts per running instance, so with several instances the real ceiling is that many times higher; accepted, with the instance ceiling of `infra/`.
- The container keeps its instance ceiling (`infra/`), requests have a timeout, bodies a size limit.

## Secrets and supply chain (Must)
- Secrets (`NUXT_APP_SECRET`, database credential, mail credential, setup token, `NUXT_IP_HASH_KEY`, `NUXT_SUPPRESSION_KEY`, `NUXT_PURGE_SECRET`, and `NUXT_ANTHROPIC_API_KEY` for the model draft of Spec 26) live in Scaleway Secret Manager and reach the container as secret environment variables. None in the repository, in the image, in `runtimeConfig.public` or in a log. The README of `infra/` documents how to rotate each one, and that `NUXT_SUPPRESSION_KEY` is the one never to rotate nor lose: without it the objections on file can no longer be matched.
- New dependencies, each under the doctrine’s order of preference (official module, then small maintained library): `nuxt-auth-utils`, `@simplewebauthn/server`, `@simplewebauthn/browser`, `drizzle-orm`, `drizzle-kit` (dev), `pg`; and `@anthropic-ai/sdk`, server side only, for the model draft of Spec 26 (the draft is Arthur’s choice of 2026-12-22; the provider is that spec’s recommendation). Versions pinned by the lockfile; the CI audit fails on a known high or critical vulnerability.

## Threats considered
| Threat | Answer |
|---|---|
| Phishing | Passkey bound to the domain, user verification required. The password and its code remain open to it: a password manager does not fill them in elsewhere, a code lives a minute and serves once |
| Stolen or guessed password | Useless without the code; 14 characters, rate limits, closed after ten wrong codes, which the log shows |
| Someone else registers a passkey | Setup route closed unless the secret token is set; logged; alert |
| Stolen session cookie | `HttpOnly`, `Secure`, `__Host-`, sealed; short life; revocable; fresh sign-in for sensitive actions |
| Cross-site request forgery | `SameSite=Strict`, same-origin and JSON checks |
| Cross-site scripting | Vue escaping, no `v-html` on stored data, strict CSP with nonce, sandboxed mail preview |
| SQL injection | Bound parameters only (Drizzle), validated inputs |
| A route left unprotected | Deny-by-default middleware, check in each handler, test on the full route list |
| Leak of the contacts | Least-privilege database role, TLS, no data in the HTML shell, `no-store`, masked logs, retention |
| Mail header injection, mail sent to the wrong person | Validated single address, no line break in headers, review before each send, daily cap (Spec 22) |
| Lost device | Second passkey, or the password and its code; recovery through the infrastructure account only |
| Dependency compromise | Lockfile, audit in CI, few and well-known dependencies |
| Cost or availability attack | Rate limits, instance ceiling, timeouts |
| Replay of a captured sign-in answer | Challenge stored on the server, read once, 5 minutes |
| Passkey ceremony run under another host name | `rpID` fixed in the configuration; a request on another host or origin is refused |
| Setup token leaked or used twice | In the body of the request only, constant-time comparison, one passkey per token, rate limit, 404 when unset |
| Cloned passkey | Counter check, alert |
| Session fixation | New session id at each sign-in |
| Audit log altered after an intrusion | Trigger that refuses it, which the role of the site cannot lift |
| Forged client address (rate limit, audit) | Address taken from the platform; keyed hash |
| A pasted job offer that carries instructions for the language model (Spec 26) | The offer is passed as data; the model has no tool and no web access; its answer is plain text that Arthur reads before any export |
| A bill run up through the model draft | Session required, 20 drafts a day counted by the server, spend limit at the provider, key used by nothing else |
| Personal data of a contact sent to the model provider | The request is built from the offer and the content files only; a test checks that no recipient field is in it |
| The address of an offer used to make the server call something (Spec 28) | The server never requests it; only `http:` and `https:` are stored; shown as a plain link with `rel="noopener noreferrer"` |
| Leak of the database alone | No address in `suppressions` (keyed hash, key outside the database); the password’s hash and the key of the codes encrypted with a key that is not there; no other secret in any table |

## Security review with Fable (Must)
Asked by Arthur on 2026-12-21: “rajoute un gros contrôle sécurité avec fable”. Fable is the Claude model he named: the review is run in Claude Code with that model, or with the most capable Claude model of the day if it has been replaced. It comes on top of the automatic checks (dependency audit, secret scanning, the CSP and Observatory tests, the route-list test) and replaces none of them. It is not a guarantee either: it is a reviewer that reads everything, and Arthur decides.

**Three moments**
1. **On the design, before any code.** Specs 21, 22 and 23 and `infra/` are read as an attacker would read them. First pass done on 2026-12-21 (end of this section).
2. **On each pull request of Lot 2** that touches `server/`, the pages of the area, the database schema, the sending of mails, the CI or `infra/`: a review of the diff (`/security-review` in Claude Code), its result written in the pull request. A critical or high finding blocks the merge.
3. **The big one, before the area is switched on in production** (`enable_private_area = true`), and again before any release that changes the sign-in, the sessions, the access control, the database or the sending of mails: the whole repository, not a diff.

**What the big review covers.** Each line ends with a verdict: sound, finding, or not applicable.
- Authentication: the settings and the eight flows above, tried one by one (replayed answer, wrong origin, used setup token, removed last passkey, counter going backwards).
- Session: cookie attributes, new id at sign-in, the 12 hours and the 2 hours read from the database, revocation, fresh sign-in checked on the server.
- Access control: every route under `/admin` and `/api/admin`, the allow-list, the same-origin and JSON rules.
- Input and output: SQL, mail headers, the text Arthur types into a mail (escaped, no HTML accepted), the preview frame, the export files, error messages that say too much.
- Letters (Spec 26): text only and escaped, the print view under the headers of the area, letters deleted and exported with their contact; for the model draft, its bounds, its daily cap under two requests at once, and a request that holds nothing of the recipient.
- Applications (Spec 28): the address of an offer is never requested by the server, the offer text is never rendered as HTML, a mail or a letter cannot exist without its application, a deleted contact leaves no text behind in a trail.
- Link previews (Spec 29): the handler that serves the preview of a deep link looks the id up in a fixed list and writes nothing from the query into the page; the area and the objection page carry no sharing tag, signed in or not.
- Outreach (Spec 22): a mail only goes to a stored contact of its application, the footer and the CV attached are chosen by the server from fixed lists, the daily cap holds under two sends at once, the objection token, the suppression list read before each send, no identifier of the reader in an image address.
- Secrets and configuration: where each secret lives, what the logs and the HTML hold, what the image contains.
- Personal data: retention jobs, export, deletion, backups, what an objection leaves behind.
- Infrastructure (`infra/`): who can reach the database and with which rights, the secrets, the DNS records of the mail (SPF, DKIM, DMARC), the limits of the container.
- Supply chain and CI: the new dependencies, the lockfile, the permissions of each workflow, what a pull request from a fork can reach, who can start a release and its migrations.
- The public site: still no cookie but `lang`, nothing of the area in its JavaScript but the one route above, nothing of the area reachable or indexed.

**How it is run**
- On a clean checkout of the release candidate, the area running locally or on a staging of its own. The reviewer reads the code and the configuration and tries what it describes against that instance; never against production, nor against anybody else’s service.
- Each finding names the file and the line, the scenario (who, how, what they get) and a severity: critical, high, medium or low. Each is checked a second time before it is reported, so that false alarms stay out.
- **Gate:** no critical or high finding left open. A medium or low one is fixed, or accepted by Arthur in writing, with his reason.
- **Trace:** a report in `docs/security/` (commit reviewed, model used, scope, findings, what was fixed, what was accepted and by whom) and a line in the README decisions. The repository is public: the report holds no secret, no personal data and no working attack on the live site, and a finding that can be used on the live site is fixed before it is written there.

**First pass on the design (2026-12-21).** Read: this spec, Spec 22, Spec 19 (private area), the README of `nuxt-auth-utils`. What it found is now written above:

| Found | Answered in |
|---|---|
| Nothing fixed the passkey settings; the module’s defaults take the host and the origin from the request | “Authentication system”, settings |
| The challenge was not specified; without its two functions the module uses an empty one | settings |
| The setup token could travel in the address of the page, and work twice | flow 1, “Sign-in” |
| The 12-hour limit could not hold in the cookie alone: the module’s `maxAge` starts again at each write | flow 3 |
| The session id was not said to be new at sign-in | flow 2 |
| The fresh sign-in was not said to be recorded and checked on the server | flow 4 |
| The last passkey could be removed | flow 6 |
| Staging and development: which passkey, which data | “Environments” |
| “Hashed IP” and “salted hash”: a plain hash of an address is reversible; the client address can be forged | “Client address”, table `suppressions` |
| “Append-only” was a promise of the code, not a right of the database | table `audit_log` |
| A test mail or a send could name any recipient | Spec 22, “Sending” |

Left to check when implementing, because paper cannot settle it:
- ~~The nonce of the CSP on a client-rendered page (`ssr: false`).~~ `nuxt-security` gives one per answer there, on every script (#236).
- ~~The header Scaleway sets for the client address.~~ `X-Real-IP` (#235).
- That the container receives the site’s own name in `Host`: the area refuses any other. To check on the real container before the area is switched on.
- The counter his own passkeys report (zero for a synced passkey).
- The role and reach of the database credential, as Scaleway issues it.

## Open questions (ask Arthur)
- Database kept asleep when idle (free, a few seconds on the first screen after a pause) or one vCPU awake (no wait, billed).
- Path `/admin`, French-only screens, session lengths (12 h, 2 h idle; built so in #235, three constants of `server/utils/session.ts`): confirm.
- Cover letters: asked on 2026-12-22, now Spec 26. He chose the first draft by a language model, re-read by him (card of 2026-12-22). Open there: the provider and the budget of that draft, how the PDF is made, a postal address or phone number typed into a letter.
- Brand kit: asked on 2026-12-22, Spec 27. Its screen is the screen “Ressources” (Spec 30, asked on 2026-12-24, board `AdminRessources`). Open there: what “toutes les ressources” covers.
- Applications: asked on 2026-12-22, Spec 28. Open there: the reading of “la partie deux”, the six statuses, the lighter footer of an answer to an offer. Decided the same day: an application sent by e-mail carries the text of its letter, the CV attached.
- AI-written drafts of the e-mails themselves: not specified.

## Acceptance criteria
- Without a session, every page of the area shows the sign-in screen and every route of `/api/admin` answers 401.
- Sign-in works with a passkey on Safari and Chrome, on Mac and phone; a wrong or cancelled attempt gives one neutral message.
- Sign-in works with the password and its code; the password alone, the code alone, a code used twice and a guess get the same refusal.
- The setup route answers 404 when the token is not set.
- A revoked session is refused on its next request.
- Public pages: same JavaScript weight, same Lighthouse budgets, no cookie besides `lang` (Playwright).
- Mozilla HTTP Observatory still A+ (Spec 19); axe finds nothing on the screens of the area (Spec 13).
- A sign-in answer sent a second time is refused; so is a setup token already used; the last passkey cannot be removed.
- A session older than 12 hours, or idle for 2 hours, is refused whatever its cookie says.
- The big security review has run on the release candidate, no critical or high finding is open, and its report is in `docs/security/`.

## Dependencies
Specs 13, 15, 17, 18, 19, 22, 23, 26, 27, 28, 29, 30.
