import type { Page, Route } from '@playwright/test'
import type { Entry, KnownDifference, Pair } from './manifest'

// The screens of the private area (Specs 21 and 24). The API is answered here, with the made-up data of the boards: the
// job has no database, and nobody is signed in on its server.

/** The day the boards show. */
export const TODAY = '2026-12-21T09:14:00+01:00'

/** An open session, 1 h 48 before its end, and the counts of the menu. */
export const SESSION = { 'auth/session': { browser: 'Safari sur Mac', createdAt: '2026-12-21T09:02:00+01:00', expiresAt: '2026-12-21T11:02:00+01:00', isFresh: true }, 'menu': { applications: 14, contacts: 17, letters: 3 } }

/** What a route answers: data, a status, or `never`, which keeps the request waiting. */
type Answer = object | number | 'never'

/**
 * Answers the API of the area.
 * @param answers The answer of each route, by its path; 401 for the others.
 * @returns What prepares the page.
 */
export const answerWith = (answers: Record<string, Answer>) => async (page: Page) => {
  /**
   * Answers one request.
   * @param route The request.
   * @returns Once it is answered.
   */
  const answerOne = async (route: Route) => {
    const answer = answers[new URL(route.request().url()).pathname.replace('/api/admin/', '')] ?? 401
    if (answer === 'never') return
    await route.fulfill(typeof answer === 'number' ? { status: answer, json: {} } : { json: answer })
  }
  await page.route('**/api/admin/**', answerOne)
}

/**
 * Serves the setup page, which only exists while the database says that a passkey can be registered: its shell is the
 * one of every page of the area.
 * @param page The page.
 */
async function serveSetup(page: Page) {
  await answerWith({})(page)
  await page.route('**/admin/setup', async route => route.fulfill({ response: await route.fetch({ url: 'http://localhost:4173/admin' }), status: 200 }))
}

/**
 * Opens a screen once the page is still: a request that waits would keep it from being so.
 * @param path The address of the screen.
 * @returns What opens it.
 */
const openScreen = (path: string) => async (page: Page) => {
  await page.evaluate((target) => {
    const root = document.querySelector('#__nuxt') as unknown as { __vue_app__: { $nuxt: { $router: { push: (path: string) => void } } } }
    root.__vue_app__.$nuxt.$router.push(target)
  }, path)
}

const signInPairs: Pair[] = [
  { name: 'wordmark', board: '.wm', site: page => page.locator('.admin-wordmark') },
  { name: 'back button', board: '.mb .ub', site: page => page.getByRole('link', { name: 'Retour au site' }) },
  { name: 'card', board: '.box', site: page => page.getByRole('main') },
  { name: 'area', board: '.box .mono', site: page => page.locator('.admin-kicker') },
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) },
  { name: 'button', board: '.box .ub', site: page => page.getByRole('main').getByRole('button') },
  { name: 'hint', board: '.box > p:last-child', site: page => page.getByRole('main').locator('p').last() },
]

const mutedOnGrey: KnownDifference[] = [
  { pair: 'area', properties: ['colour'], reason: 'Darker on the grey card, for the AA contrast: “Oui, plus foncé” (Arthur, 2026-12-25)' },
  { pair: 'hint', properties: ['colour'], reason: 'Darker on the grey card, for the AA contrast: “Oui, plus foncé” (Arthur, 2026-12-25)' },
]

export const shellPairs: Pair[] = [
  { name: 'menu', board: '.sb', site: page => page.locator('#admin-menu') },
  { name: 'wordmark', board: '.sb .wm', site: page => page.locator('#admin-menu .admin-wordmark') },
  { name: 'menu group', board: '.sb .mg', site: page => page.locator('#admin-menu [role=group] > p') },
  { name: 'menu entry', board: '.sb nav a', site: page => page.locator('#admin-menu nav').getByRole('link') },
  { name: 'sign-out', board: '.ses .ub', site: page => page.locator('#admin-menu').getByRole('button', { name: 'Se déconnecter' }) },
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) },
]

/** The bar of tabs at the bottom of a phone (ergonomics of 2026-12-26); “Plus” is a button on the site. */
export const tabPairs: Pair[] = [
  { name: 'tabs', board: '.tbar', site: page => page.getByRole('navigation', { name: 'Navigation' }) },
  { name: 'tab', board: '.tbar a', site: page => page.getByRole('navigation', { name: 'Navigation' }).locator('a, button') },
  { name: 'current tab', board: '.tbar .cur', site: page => page.getByRole('navigation', { name: 'Navigation' }).locator('[aria-current]') },
]

/** The note of the board, which is not part of the screen. */
export const NOTE = { board: '.nt', site: '.no-note' }

/**
 * Finds a panel of the security screen.
 * @param title Its title.
 * @returns What finds it on the site.
 */
export const panel = (title: string) => (page: Page) => page.locator('section', { has: page.getByRole('heading', { name: title }) })

/** The screens of the private area that are built. */
export const adminEntries: Entry[] = [
  { board: 'Connexion', url: '/admin', theme: 'light', prepare: answerWith({}), masks: [NOTE], pairs: signInPairs, known: mutedOnGrey, maxDifference: 0.01 },
  {
    board: 'ConnexionMotDePasse', url: '/admin', theme: 'light', prepare: answerWith({}), masks: [NOTE], known: mutedOnGrey, maxDifference: 0.01,
    act: page => page.getByRole('button', { name: 'Utiliser un mot de passe et un code' }).click(),
    pairs: [...signInPairs, { name: 'field', board: '.in', site: page => page.locator('main .admin-input') }],
  },
  {
    board: 'ConnexionMobile', url: '/admin', theme: 'light', prepare: answerWith({}), masks: [NOTE], known: mutedOnGrey, maxDifference: 0.01,
    act: async (page) => {
      await page.getByRole('main').getByRole('button', { name: 'Se connecter avec ma clé d’accès' }).click()
      await page.getByRole('alert').waitFor()
    },
    pairs: [...signInPairs, { name: 'refusal', board: '.msg', site: page => page.getByRole('alert') }],
  },
  {
    board: 'Installation', url: '/admin/setup', theme: 'light', prepare: serveSetup, masks: [NOTE], known: mutedOnGrey, maxDifference: 0.01,
    pairs: [...signInPairs, { name: 'label', board: '.fd label', // The text alone on the site, the whole line on the board: it looks the same.
      site: page => page.getByText('Jeton d’installation'), ignored: ['width'] }, { name: 'field', board: '.in', site: page => page.getByLabel('Jeton d’installation') }],
  },
  {
    board: 'AdminChargement', url: '/admin/inconnu', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, 'e2e/contacts': 'never' }), masks: [NOTE], maxDifference: 0.01,
    act: async (page) => {
      await openScreen('/admin/e2e')(page)
      await page.getByText('La base de données se réveille').waitFor()
    },
    pairs: [
      ...shellPairs,
      { name: 'action', board: '.act .ub', site: page => page.getByRole('button', { name: 'Nouveau contact' }) },
      { name: 'waking line', board: '.mn [role=status]', site: page => page.getByRole('status') },
      { name: 'grey list', board: '.mn .card', site: page => page.getByRole('main').locator('.admin-card') },
    ],
  },
  {
    board: 'AdminSecurite', url: '/admin/securite', theme: 'light', date: TODAY, masks: [NOTE], maxDifference: 0.01,
    prepare: answerWith({
      ...SESSION,
      password: { saved: { createdAt: '2026-12-21T08:10:00+01:00', lastUsedAt: null, isClosed: false } },
      passkeys: [
        { id: '1', label: 'MacBook d’Arthur', createdAt: '2026-12-21T08:00:00+01:00', lastUsedAt: '2026-12-21T09:02:00+01:00' },
        { id: '2', label: 'iPhone d’Arthur', createdAt: '2026-12-21T08:05:00+01:00', lastUsedAt: '2026-12-20T18:01:00+01:00' },
      ],
      sessions: [
        { id: '1', browser: 'Safari sur Mac', createdAt: '2026-12-21T09:02:00+01:00', lastSeenAt: TODAY, expiresAt: '2026-12-21T21:02:00+01:00', isCurrent: true },
        { id: '2', browser: 'Safari sur iPhone', createdAt: '2026-12-20T18:01:00+01:00', lastSeenAt: '2026-12-20T18:03:00+01:00', expiresAt: '2026-12-21T06:01:00+01:00', isCurrent: false },
      ],
      audit: {
        objections: 0,
        entries: [
          { id: '6', createdAt: '2026-12-21T09:12:00+01:00', action: 'mail.sent', target: 'c…@entreprise-a.example', result: 'ok', browser: 'Safari sur Mac' },
          { id: '5', createdAt: '2026-12-21T09:02:00+01:00', action: 'session.opened', target: null, result: 'ok', browser: 'Safari sur Mac' },
          { id: '4', createdAt: '2026-12-20T22:41:00+01:00', action: 'session.opened', target: null, result: 'refused', browser: null },
          { id: '3', createdAt: '2026-12-20T18:03:00+01:00', action: 'contact.exported', target: null, result: 'ok', browser: 'Safari sur iPhone' },
          { id: '2', createdAt: '2026-12-20T18:01:00+01:00', action: 'session.opened', target: null, result: 'ok', browser: 'Safari sur iPhone' },
          { id: '1', createdAt: '2026-12-18T20:15:00+01:00', action: 'passkey.added', target: 'iPhone d’Arthur', result: 'ok', browser: 'Safari sur Mac' },
        ],
      },
    }),
    pairs: [
      ...shellPairs,
      { name: 'current entry', board: '.sb nav .cur', site: page => page.locator('#admin-menu [aria-current]') },
      { name: 'passkeys', board: '.pn >> nth=0', site: panel('Clés d’accès') },
      { name: 'passkeys title', board: '.pn h2', site: page => page.getByRole('heading', { name: 'Clés d’accès' }) },
      { name: 'passkey', board: '.rw', site: page => page.getByRole('main').getByRole('listitem') },
      { name: 'passkey name', board: '.rw b', site: page => page.getByText('MacBook d’Arthur', { exact: true }) },
      { name: 'passkey dates', board: '.rw .who span', site: page => page.getByText(/^Créée le/) },
      { name: 'remove', board: '.rw .ub', site: page => page.getByRole('button', { name: /^Retirer/ }) },
      { name: 'add', board: '.pn > p .ub', site: page => page.getByRole('button', { name: 'Ajouter une clé' }) },
      { name: 'sessions', board: '.pn >> nth=1', site: panel('Sessions ouvertes') },
      { name: 'here', board: '.chip', site: page => page.getByText('ici', { exact: true }) },
      { name: 'log', board: '.tb', site: page => page.getByRole('table') },
      { name: 'column title', board: '.tb th', site: page => page.getByRole('columnheader') },
      { name: 'action', board: '.tb td:nth-child(2)', site: page => page.getByRole('row').nth(1).getByRole('cell').nth(1) },
      { name: 'done', board: '.tb .ok', site: page => page.getByRole('cell', { name: 'Réussi' }).locator('span') },
      { name: 'refused', board: '.tb .wn', site: page => page.getByText('Refusée') },
    ],
  },
]
