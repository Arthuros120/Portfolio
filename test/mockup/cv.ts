import { cvsAnswer } from '../cvsAnswer'
import { answerWith, NOTE, SESSION, shellPairs, TODAY } from './admin'
import type { Entry, KnownDifference, Pair } from './manifest'
import type { Property } from './measure'

// The boards hold sample texts, and placeholders where Arthur had not written his own: a text of another length moves
// what follows it. What is compared is the layout, the type and the colours, never where the free text ends.

/** Text that runs from the same left edge, in a block of the same width. */
const FLOWING: Property[] = ['y', 'height']
/** Text as wide as its words. */
const WORDS: Property[] = ['x', 'y', 'width', 'height']

/**
 * Names the element of a sheet, on the page that prints a CV.
 * @param selector Its CSS selector inside the sheet.
 * @param sheet The sheet, from 0.
 * @returns What finds it on the site.
 */
const on = (selector: string, sheet = 0): Pair['site'] => page => page.locator('.paper').nth(sheet).locator(selector)

/** What the first sheet of both files in the style of the site shares. */
const sitePairs: Pair[] = [
  { name: 'sheet', board: '.cv', site: page => page.locator('.paper').first() },
  { name: 'band', board: '.band', site: on('.band') },
  { name: 'name', board: '.band h1', site: on('.band h1') },
  { name: 'role', board: '.band .role', site: on('.band p') },
  { name: 'headline', board: '.hl', site: on('.cv-headline'), ignored: FLOWING },
  { name: 'heading', board: '.cols h2', site: on('.cv-columns h2'), ignored: ['y'] },
  { name: 'step', board: '.cols .e h3', site: on('.cv-columns .cv-entry h3'), ignored: ['y'] },
  { name: 'current', board: '.cols .now', site: on('.cv-columns .cv-now'), ignored: WORDS },
  { name: 'place', board: '.cols .w b', site: on('.cv-columns .cv-where b'), ignored: WORDS },
  { name: 'dates', board: '.cols .w span', site: on('.cv-columns .cv-where span'), ignored: WORDS },
  { name: 'point', board: '.cols li', site: on('.cv-columns li'), ignored: FLOWING },
  { name: 'side', board: 'aside', site: on('.cv-side'), ignored: FLOWING },
  { name: 'side heading', board: 'aside h2', site: on('.cv-side h2'), ignored: ['y'] },
  { name: 'address', board: 'aside a', site: on('.cv-side a'), ignored: WORDS },
  { name: 'note', board: 'aside .sn', site: on('.cv-side .cv-note'), ignored: FLOWING },
  { name: 'family', board: 'aside .fam', site: on('.cv-side .cv-family'), ignored: FLOWING },
  { name: 'last line', board: '.pg', site: on('.cv-foot') },
]

/** The parts of a sheet in the plain style. */
const plainPairs: Pair[] = [
  { name: 'heading', board: '.ats h2', site: on('.cv-section h2'), ignored: ['y'] },
  { name: 'step', board: '.ats h3', site: on('.cv-section h3'), ignored: ['y'] },
  { name: 'line', board: '.ats h3 + p', site: on('.cv-section h3 + p'), ignored: FLOWING },
]

/** What only the first sheet of the plain style has. */
const plainTop: Pair[] = [
  { name: 'sheet', board: '.ats', site: page => page.locator('.paper').first() },
  { name: 'name', board: '.ats h1', site: on('h1') },
  { name: 'role', board: '.ats h1 + p b', site: on('h1 + p b') },
]

/**
 * Says which pairs are not set in the typeface of the board.
 * @param pairs The pairs of an entry.
 * @returns The known difference of each.
 */
const typeface = (pairs: Pair[]): KnownDifference[] => pairs
  .filter(({ name }) => !['name', 'heading', 'side heading', 'strip name'].includes(name))
  .map(({ name }) => ({ pair: name, properties: ['font'], reason: 'The board takes the typeface of the machine, a PDF needs one of its own (Spec 23); accepted by Arthur (decision 116)' }))

/**
 * Shows a later sheet, at the top of the window as on its board.
 * @param sheet The sheet, from 0.
 * @returns The action of the entry.
 */
const showSheet = (sheet: number): Entry['act'] => async (page) => {
  await page.locator('.cv[data-state=ready]').waitFor()
  await page.locator('.paper').nth(sheet).evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
  })
}

/**
 * Finds the parts of the plain style on a later sheet.
 * @param sheet The sheet, from 0.
 * @returns The pairs.
 */
const laterPlain = (sheet: number): Pair[] => plainPairs.map(pair => ({
  ...pair, site: page => page.locator('.paper').nth(sheet).locator(pair.board.replace('.ats', '.cv-section')),
}))

/** The second sheet of the complete file in the style of the site. */
const stripPairs: Pair[] = [
  { name: 'strip', board: '.strip', site: on('.strip', 1) },
  { name: 'strip name', board: '.strip .ch', site: on('.strip__name', 1) },
  { name: 'strip role', board: '.strip .role', site: on('.strip__role', 1), ignored: ['width'] },
  { name: 'heading', board: '.flow h2', site: on('.cv-flow h2', 1) },
  { name: 'step', board: '.flow .e h3', site: on('.cv-flow .cv-entry h3', 1) },
  { name: 'dates', board: '.flow .w span', site: on('.cv-flow .cv-where span', 1), ignored: WORDS },
  { name: 'last line', board: '.pg', site: on('.cv-foot', 1) },
]

const pills: Pair = { name: 'pill', board: '.cols .kw span', site: on('.cv-columns .cv-pills span'), ignored: WORDS }
const brief: Pair = { name: 'brief step', board: '.cols .one', site: on('.cv-columns .cv-line'), ignored: FLOWING }

/** One page holds everything by its line spacing, the type keeping its size (Spec 23). */
const tighter: KnownDifference[] = ['sheet', 'role', 'step', 'line']
  .map(pair => ({ pair, properties: ['line'], reason: 'Lines closer by 1 px than the board, so that one page holds the keywords and the interests (Spec 23); accepted by Arthur (decision 116)' }))

/** The three other files (issue 247), on a page of the tests: the site offers none for now (decision 88). */
const formats: Entry = {
  board: 'EtatCV', url: '/e2e/cv', theme: 'light', maxDifference: 0.05,
  masks: [{ board: '.nt', site: '.no-note' }],
  act: page => page.locator('summary').click(),
  pairs: [
    { name: 'button', board: 'button.ub', site: page => page.locator('summary'), ignored: ['x', 'y'] },
    // Its height hangs on where the longest line wraps, which the typeface of the machine decides.
    { name: 'list', within: 'button', board: '.pp', site: page => page.locator('details ul'), ignored: ['height'] },
    { name: 'format', within: 'button', board: '.pp a', site: page => page.locator('details a') },
    { name: 'format name', board: '.pp a span span', site: page => page.locator('details a span span').last(), ignored: ['x', 'y', 'width'] },
    { name: 'format details', within: 'button', board: '.pp small', site: page => page.locator('details small'), ignored: ['width'] },
  ],
}

/** The screen of the private area (issue 247). The previews hold the texts of today, the boards older ones. */
const area: Entry = {
  board: 'AdminCV', url: '/admin/cv', theme: 'light', date: TODAY, masks: [NOTE], maxDifference: 0.05,
  prepare: answerWith({ ...SESSION, cvs: cvsAnswer() }),
  act: page => page.locator('.cv[data-state=ready]').nth(3).waitFor(),
  pairs: [
    ...shellPairs,
    { name: 'current entry', board: '.sb nav .cur', site: page => page.getByRole('navigation').locator('[aria-current]') },
    { name: 'count', board: '.sb nav .cur .n', site: page => page.getByRole('navigation').locator('[aria-current] span').last() },
    { name: 'languages', board: '.seg', site: page => page.getByRole('group', { name: 'Langue des CV' }) },
    { name: 'chosen language', board: '.seg .on', site: page => page.getByRole('button', { name: 'Français' }) },
    { name: 'other language', board: '.seg button:last-child', site: page => page.getByRole('button', { name: 'English' }) },
    { name: 'lead', board: '.lead2', site: page => page.getByText('Huit fichiers') },
    { name: 'card', board: '.mn .pn', site: page => page.getByRole('main').getByRole('listitem') },
    { name: 'preview', board: '.pn > [aria-hidden]', site: page => page.locator('.cvs__preview') },
    { name: 'card title', board: '.pn > h2', site: page => page.getByRole('heading', { name: 'Style du site, une page' }) },
    { name: 'file', board: '.pn > .mono', site: page => page.getByText('arthur-hamelin-cv-fr.pdf', { exact: true }) },
    { name: 'details', board: '.pn > .mono + p', site: page => page.locator('.cvs__details') },
    { name: 'note', board: '.pn > .mono + p .mu', site: page => page.locator('.cvs__note') },
    { name: 'download', board: '.pn > .ub', site: page => page.getByRole('link', { name: /^Télécharger/ }) },
    { name: 'checks title', board: '.pn:last-of-type > h2 >> nth=-1', site: page => page.getByRole('heading', { name: 'Contrôles du dernier build' }) },
    { name: 'check', board: '.ck', site: page => page.locator('.admin-check') },
  ],
}

/** The photo stands where the board has the name, which moves beside it. */
const beside: KnownDifference[] = ['name', 'role']
  .map(pair => ({ pair, properties: ['x', 'width'], reason: 'His photo is at the left of the name, chosen by Arthur (decision 116)' }))

/** The sheets of the CVs (issue 245), on the pages they are printed from, and the list of the site. */
export const cvEntries: Entry[] = [
  formats,
  area,
  { board: 'CvSite', url: '/print/cv/site-one-page-fr', theme: 'light', act: showSheet(0), pairs: [...sitePairs, pills, brief], known: [...typeface([...sitePairs, pills, brief]), ...beside], maxDifference: 0.09 },
  { board: 'CvSiteComplet1', url: '/print/cv/site-full-fr', theme: 'light', act: showSheet(0), pairs: sitePairs, known: [...typeface(sitePairs), ...beside], maxDifference: 0.09 },
  { board: 'CvSiteComplet2', url: '/print/cv/site-full-fr', theme: 'light', act: showSheet(1), pairs: stripPairs, known: typeface(stripPairs), maxDifference: 0.09 },
  { board: 'CvAts', url: '/print/cv/ats-one-page-fr', theme: 'light', act: showSheet(0), pairs: [...plainTop, ...plainPairs], known: tighter, maxDifference: 0.09 },
  { board: 'CvAtsComplet1', url: '/print/cv/ats-full-fr', theme: 'light', act: showSheet(0), pairs: [...plainTop, ...plainPairs], maxDifference: 0.09 },
  { board: 'CvAtsComplet2', url: '/print/cv/ats-full-fr', theme: 'light', act: showSheet(1), pairs: laterPlain(1), maxDifference: 0.09 },
  { board: 'CvAtsComplet3', url: '/print/cv/ats-full-fr', theme: 'light', act: showSheet(2), pairs: laterPlain(2), maxDifference: 0.09 },
]
