import type { Entry, Pair } from './manifest'

// The e-mails (Spec 22), rendered by the server as they are sent. The board shows them in the frame of a mail app, which is
// not theirs: the message alone is compared, and the positions are counted from its corner.

/**
 * Pairs an element of the e-mail with the one of the board.
 * @param name Its name in the messages.
 * @param board Its selector inside the message of the board.
 * @param site Its selector in the e-mail.
 * @param ignored The properties that cannot be the same.
 * @returns The pair.
 */
const pair = (name: string, board: string, site: string, ignored?: Pair['ignored']): Pair =>
  ({ name, board: `.m ${board}`, site: page => page.locator(site), within: 'message', ignored })

const message: Pair = { name: 'message', board: '.m', site: page => page.locator('.crd'), ignored: ['x', 'y', 'height'] }

/** What every e-mail has. */
const common = [
  message,
  pair('wordmark', '.wm', '.top .stg', ['height', 'y', 'line']),
  pair('band', '> svg', '.bnd'),
  pair('greeting', 'h2', 'h1'),
  pair('paragraph', '.bdy p', '.bdy p'),
  pair('second paragraph', '.bdy p >> nth=1', '.bdy p >> nth=1'),
  pair('name', '.sig b', '.sig .nam', ['width']),
  pair('signature link', '.sig a', '.sig a'),
  pair('foot', '.ftm', '.ftm'),
  pair('foot link', '.ftm a', '.ftm a'),
]
const actions = [pair('button', '.btn', '.btn'), pair('link to the CV', '.cta a:last-child', '.bes a')]
const brief = [
  pair('facts', '.brief', '.brf'),
  pair('title of the facts', '.brief h3', '.brf h2'),
  pair('label', '.brief dt', '.fct th'),
  pair('fact', '.brief dd', '.fct-value'),
]
const files = [pair('file', '.files a', '.fil', ['colour']), pair('name of the file', '.files b', '.fil a'), pair('format', '.files small', '.fil .mut', ['width'])]

/**
 * The wordmark mixes two typefaces on its line: the board gives it 27 or 28 pixels, by the fonts of the machine that draws it.
 * An e-mail sets its lines in pixels: 27, one and a half times its size.
 */
const WORDMARK_LINE = '.m .wm{display:inline-block;vertical-align:top}'

/** One e-mail and what its board shows. */
interface MailBoardOptions { url?: string, theme?: Entry['theme'], pairs: Pair[], maxDifference?: number }

/**
 * Makes the entry of a board that shows an e-mail.
 * @param board The board.
 * @param options What it shows.
 * @param options.url The e-mail, when several boards show the same one.
 * @param options.theme The theme of the system.
 * @param options.pairs What is compared, besides what every e-mail has.
 * @param options.maxDifference The highest share of pixels that may differ.
 * @returns The entry.
 */
const mailEntry = (board: string, { url = board, theme = 'light', pairs, maxDifference = 0.02 }: MailBoardOptions): Entry => ({
  board, url: `/e2e/mails/${url}`, theme, part: { board: '.m', site: '.crd', boardStyle: WORDMARK_LINE }, pairs: [...common, ...pairs], maxDifference,
})

export const mailEntries: Entry[] = [
  mailEntry('MailPremierContact', { pairs: [...brief, ...actions] }),
  mailEntry('MailAnglais', { pairs: [...brief, ...actions] }),
  mailEntry('MailSombre', { url: 'MailPremierContact', theme: 'dark', pairs: [...brief, ...actions] }),
  mailEntry('MailMobile', { url: 'MailPremierContact', pairs: [...brief, ...actions] }),
  mailEntry('MailRelance', { pairs: actions }),
  mailEntry('MailMerci', { pairs: files }),
  mailEntry('MailCandidature', { pairs: [pair('reference', '.ref', '.bdy p .mut'), ...actions] }),
]
