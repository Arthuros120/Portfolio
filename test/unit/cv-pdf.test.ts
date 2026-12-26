import { describe, expect, it } from 'vitest'
import { countPages, withAuthor } from '../../scripts/cv/pdf.mjs'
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
    information: 'Title:  CV d’Arthur Hamelin\nAuthor:  Arthur Hamelin\nTagged:  yes\nPages:   1\nPage size:  594 x 841 pts (A4)\n', ...changes,
  })
}

describe('the checks of the printed CVs (Spec 23)', () => {
  it('accepts a file that is right, its lines cut elsewhere', () => {
    expect(check()).toEqual([])
    expect(check({ text: 'Arthur Hamelin\nPROFIL\nChef de\nprojet\n\nFORMATION\n• DUT | 09/2021\n\f' })).toEqual([])
  })

  it('refuses a second page, a heavy file and a file without its title, author, tags or language', () => {
    expect(check({ information: 'Pages:  2\nPage size:  (A4)', source: 'x'.repeat(301 * 1024) })).toEqual([
      '2 page(s)', 'the manifest does not say how many pages it has', '301 KB, 300 at most', 'not tagged', 'no title', 'no author', 'its language is not given',
    ])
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

describe('the author of a PDF', () => {
  const body = '%PDF-1.4\n1 0 obj\n<</Title (CV)>>\nendobj\n2 0 obj\n<</Type /Page\n>>\nendobj\n'
  const pdf = Buffer.from(`${body}xref\n0 1\ntrailer\n<</Size 3\n/Root 2 0 R\n/Info 1 0 R>>\nstartxref\n${body.length}\n%%EOF\n`, 'latin1')

  it('is added after the file, which stays as it was', () => {
    const named = withAuthor(pdf, 'Zoé')
    expect(named.subarray(0, pdf.length).equals(pdf)).toBe(true)
    const update = named.toString('latin1', pdf.length)
    expect(update).toContain('/Title (CV)\n/Author <FEFF005A006F00E9>')
    expect(update).toContain(`/Prev ${body.length}`)
    expect(update).toContain(String(pdf.length).padStart(10, '0'))
    expect(countPages(named)).toBe(1)
  })

  it('is refused on a file that does not end as Chromium writes it', () => {
    expect(() => withAuthor(Buffer.from('%PDF-1.7'), 'Zoé')).toThrow('Chromium changed')
  })
})
