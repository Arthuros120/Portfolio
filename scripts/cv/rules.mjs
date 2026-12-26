/** The heaviest a file may be: 300 KB (Spec 23). */
const HEAVIEST = 300 * 1024

/** What must never be on a CV, with its name in the messages (Specs 14 and 23). */
const FORBIDDEN = [
  ['a telephone number', /(?:\+\s?33|\b0)[\s.-]?(?:\(0\)\s?)?[1-9](?:[\s.-]?\d{2}){4}\b/],
  ['a postal address', /\b\d{5}\s+\p{Lu}|\b\d{1,4}(?:\s?(?:bis|ter))?,?\s(?:rue|avenue|boulevard|allée|impasse|chemin|place|route|quai)\s/u],
  ['a placeholder', /\[(?:TO PROVIDE|PLACEHOLDER)|\{\w+\}/],
]

/**
 * Keeps the letters and the figures of a text, in order: line ends, bullets and capitals are laid out by each tool.
 * @param {string} text The text.
 * @returns {string} Its letters and figures.
 */
const squash = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

/**
 * Finds where the text read from the PDF stops being the one of the page.
 * @param {string} text The text of the PDF.
 * @param {string} printed The text of the page.
 * @returns {string | undefined} The first words lost, moved or changed; nothing when all is there, in order.
 */
export function firstLoss(text, printed) {
  const [found, wanted] = [squash(text), squash(printed)]
  if (found === wanted) return undefined
  const index = [...wanted].findIndex((letter, position) => letter !== found[position])
  return index < 0 ? `text after “${wanted.slice(-30)}”` : `“${wanted.slice(Math.max(0, index - 15), index + 25)}”`
}

/**
 * Checks one file.
 * @param {import('../../shared/cv/files.ts').CvFile} file Which CV it is.
 * @param {{ text: string, information: string, source: string, headings: string[], printed: string, entry?: { pages: number, bytes: number } }} read
 * What was read from it: its text, what `pdfinfo` says, its bytes, the headings of its language, the text its page
 * showed and its line of the manifest.
 * @returns {string[]} The problems found.
 */
export function findProblems(file, { text, information, source, headings, printed, entry }) {
  const pages = Number(information.match(/^Pages:\s+(\d+)/m)?.[1])
  /** @type {[boolean, string][]} */
  const rules = [
    [file.length === 'one-page' ? pages === 1 : pages > 1, `${pages} page(s)`],
    [entry?.pages === pages, 'the manifest does not say how many pages it has'],
    [source.length <= HEAVIEST, `${Math.ceil(source.length / 1024)} KB, 300 at most`],
    [/^Tagged:\s+yes/m.test(information), 'not tagged'],
    [/^Title:.*Arthur Hamelin/m.test(information), 'no title'],
    [/^Author:.*Arthur Hamelin/m.test(information), 'no author'],
    [/^Subject:\s+\S/m.test(information) && /^Keywords:\s+\S/m.test(information), 'no subject or no keywords'],
    [/^Creator:\s+arthurhamelin\.fr$/m.test(information) && !/Chromium|Skia\/PDF/.test(source), 'it names the tool that printed it'],
    [!/127\.0\.0\.1|localhost/.test(source), 'it holds an address of the build'],
    [source.includes(`/Lang (${file.locale}`), 'its language is not given'],
    [/^Page size:.*A4/m.test(information), 'not in A4'],
    [squash(text).includes('arthurhamelin'), 'its text cannot be read'],
  ]
  const problems = rules.filter(([kept]) => !kept).map(([, problem]) => problem)
  for (const [name, pattern] of FORBIDDEN) {
    const found = text.match(pattern)
    if (found) problems.push(`${name}: “${found[0].trim()}”`)
  }
  if (file.style === 'ats') problems.push(...findReadingProblems(text, headings, printed))
  return problems
}

/**
 * Checks that the software that reads CVs finds everything, in the order of the page: the headings, and by the whole
 * text every title, date and keyword.
 * @param {string} text The text of the PDF.
 * @param {string[]} headings The headings, in order.
 * @param {string} printed The text of the page.
 * @returns {string[]} The problems found.
 */
function findReadingProblems(text, headings, printed) {
  const lines = text.split(/[\n\f]/).map(squash)
  const places = headings.map(heading => lines.indexOf(squash(heading)))
  const problems = headings.filter((_heading, index) => places[index] < 0).map(heading => `no heading “${heading}”`)
  if (!problems.length && places.some((place, index) => index && place < places[index - 1])) problems.push('its headings are not in order')
  const loss = firstLoss(text, printed)
  if (loss) problems.push(`the text read back is not the one of the page, from ${loss}`)
  return problems
}
