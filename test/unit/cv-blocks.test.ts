import { describe, expect, it } from 'vitest'
import { readContent } from '../../modules/content-guard/guard'
import { blocksOf, groupBlocks, headingOf } from '../../shared/cv/blocks'
import { buildCv } from '../../shared/cv/buildCv'
import type { CvLength, CvLocale, CvStyle } from '../../shared/cv/files'

const { content } = readContent('.')

/**
 * Builds a CV from the real content.
 * @param style Its style.
 * @param length Its length.
 * @param locale Its language.
 * @returns The CV.
 */
const cv = (style: CvStyle, length: CvLength, locale: CvLocale = 'fr') => buildCv(content, { style, length, locale, builtOn: '2026-12-25' })

describe('the blocks of a CV (Spec 23)', () => {
  it('writes the languages on one line in the plain style, each with the capitals of its own spelling', () => {
    expect(blocksOf(cv('ats', 'one-page'), 'languages')).toMatchObject([{ text: expect.stringMatching(/^Français \(.+\), anglais \(/) }])
    expect(blocksOf(cv('ats', 'one-page', 'en'), 'languages')).toMatchObject([{ text: expect.stringMatching(/^French \(.+\), English \(/) }])
    expect(blocksOf(cv('site', 'one-page'), 'languages')).toHaveLength(2)
  })

  it('keeps the keywords of the degree for the one page in the style of the site', () => {
    /**
     * Lists the kinds of blocks of the studies.
     * @param style The style of the CV.
     * @param length Its length.
     * @returns The kinds, in order.
     */
    const kinds = (style: CvStyle, length: CvLength) => blocksOf(cv(style, length), 'education').map(block => block.kind)
    expect(kinds('site', 'one-page')).toContain('keywords')
    expect(kinds('ats', 'one-page')).not.toContain('keywords')
    expect(kinds('site', 'full')).not.toContain('keywords')
  })

  it('puts the blocks back under one heading per section, in order', () => {
    const document = cv('ats', 'full')
    const experience = blocksOf(document, 'experience')
    const education = blocksOf(document, 'education')
    expect(groupBlocks([...experience, ...education]).map(({ section, blocks }) => [section, blocks.length]))
      .toEqual([['experience', experience.length], ['education', education.length]])
  })

  it('says that a section goes on in the style of the site only', () => {
    expect(headingOf(cv('site', 'full'), 'experience', true)).toBe('Expérience (suite)')
    expect(headingOf(cv('ats', 'full'), 'experience', true)).toBeUndefined()
  })
})
