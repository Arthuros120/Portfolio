import { describe, expect, it } from 'vitest'
import { countPages, withInformation } from '../../scripts/cv/pdf.mjs'
import { findProblems, firstLoss } from '../../scripts/cv/rules.mjs'
import { CV_FILES, type CvFile } from '../../shared/cv/files'

const plain = CV_FILES.find(({ id }) => id === 'ats-one-page-fr')!
const headings = ['Profil', 'Formation']
const printed = 'Arthur Hamelin\nPROFIL\nChef de projet\nFORMATION\nDUT | 09/2021'

/**
 * Checks a made-up file, right in everything but what is given.
 * @param changes What differs.
 * @param file Which CV it is.
 * @returns The problems found.
 */
function check(changes: Partial<Parameters<typeof findProblems>[1]> = {}, file: CvFile = plain) {
  return findProblems(file, {
    text: printed, printed, headings, entry: { pages: 1, bytes: 10 }, source: '/Lang (fr)',
    information: 'Title:  CV d’Arthur Hamelin\nAuthor:  Arthur Hamelin\nSubject:  Chef de projet IT\nKeywords:  PHP\nCreator:  arthurhamelin.fr\nTagged:  yes\nPages:   1\nPage size:  594 x 841 pts (A4)\n', ...changes,
  })
}

describe('the checks of the printed CVs (Spec 23)', () => {
  it('accepts a file that is right, its lines cut elsewhere', () => {
    expect(check()).toEqual([])
    expect(check({ text: 'Arthur Hamelin\nPROFIL\nChef de\nprojet\n\nFORMATION\n• DUT | 09/2021\n\f' })).toEqual([])
  })

  it('refuses a second page, a heavy file and a file without its title, author, tags or language', () => {
    expect(check({ information: 'Pages:  2\nPage size:  (A4)', source: 'x'.repeat(301 * 1024) })).toEqual([
      '2 page(s)', 'the manifest does not say how many pages it has', '301 KB, 300 at most', 'not tagged', 'no title', 'no author',
      'no subject or no keywords', 'it names the tool that printed it', 'its language is not given',
    ])
  })

  it('refuses what the build leaves in a file', () => {
    expect(check({ source: '/Lang (fr) /Producer (Skia/PDF m1)' })).toEqual(['it names the tool that printed it'])
    expect(check({ source: '/Lang (fr) /URI (http://127.0.0.1:4180/)' })).toEqual(['it holds an address of the build'])
  })

  it.each([
    ['+33 6 12 34 56 78', 'a telephone number'], ['06.12.34.56.78', 'a telephone number'],
    ['12 rue de la Paix', 'a postal address'], ['44000 Nantes', 'a postal address'],
    ['[TO PROVIDE]', 'a placeholder'],
  ])('refuses %s', (text, name) => {
    expect(check({ text: `${printed}\n${text}`, printed: `${printed}\n${text}` })).toEqual([expect.stringContaining(name)])
  })

  it('does not take a date or a count for a number to hide', () => {
    const text = `${printed}\n40 000 collaborateurs, 04/2023 – 06/2023, 25 décembre 2026`
    expect(check({ text, printed: text })).toEqual([])
  })

  it('says what the plain style lost, and when its headings changed places', () => {
    expect(check({ text: printed.replace(' | 09/2021', '') })).toEqual([expect.stringContaining('the text read back is not the one of the page')])
    expect(check({ text: 'Arthur Hamelin\nFORMATION\nPROFIL', printed: 'Arthur Hamelin\nFORMATION\nPROFIL' })).toEqual(['its headings are not in order'])
    expect(firstLoss('un deux', 'un deux trois')).toContain('undeuxtrois')
  })
})

describe('the information of a PDF', () => {
  const first = '%PDF-1.4\n'
  const old = '1 0 obj\n<</Title (CV)\n/Creator (Chromium)\n/Producer (Skia/PDF m1)\n/CreationDate (D:20261226)>>\nendobj\n'
  const page = '2 0 obj\n<</Type /Page\n>>\nendobj\n'
  const table = first.length + old.length + page.length
  /**
   * Writes the place of an object.
   * @param offset Where it starts.
   * @returns Its line of the table.
   */
  const line = (offset: number) => `${String(offset).padStart(10, '0')} 00000 n \n`
  const pdf = Buffer.from(`${first}${old}${page}xref\n0 3\n0000000000 65535 f \n${line(first.length)}${line(first.length + old.length)}trailer\n<</Size 3\n/Root 2 0 R\n/Info 1 0 R>>\nstartxref\n${table}\n%%EOF\n`, 'latin1')

  it('is replaced, its dates kept, with nothing left of the tool that printed it', () => {
    const text = withInformation(pdf, { Title: 'CV', Author: 'Zoé' }).toString('latin1')
    expect(text).toContain('/Author <FEFF005A006F00E9>\n/CreationDate (D:20261226)>>')
    expect(text).not.toMatch(/Chromium|Skia/)
    expect(countPages(Buffer.from(text, 'latin1'))).toBe(1)
  })

  it('leaves every object where the table says it is', () => {
    const text = withInformation(pdf, { Title: 'A longer title', Author: 'Zoé' }).toString('latin1')
    const start = Number(text.match(/startxref\n(\d+)/)?.[1])
    const lines = text.slice(start).split('\n')
    expect(lines[0]).toBe('xref')
    expect(lines[2]).toBe('0000000000 65535 f ')
    for (const id of [1, 2]) expect(text.slice(Number.parseInt(lines[2 + id]!, 10))).toMatch(new RegExp(`^${id} 0 obj`))
  })

  it('is refused on a file that is not written as Chromium does', () => {
    expect(() => withInformation(Buffer.from('%PDF-1.7'), {})).toThrow('Chromium changed')
  })
})
