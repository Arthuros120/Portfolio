import type { CvDocument, CvEntry, CvProject } from './buildCv'
import { cvWords, fill, inLine } from './words'

/** The sections of a CV, in the order of the plain style (Spec 23). */
export const CV_SECTIONS = ['profile', 'experience', 'education', 'skills', 'projects', 'languages', 'interests'] as const
export type CvSectionId = typeof CV_SECTIONS[number]

/** A piece of a CV that is never split between two sheets. */
export type CvBlock = { id: string, section: CvSectionId } & (
  | { kind: 'entry', entry: CvEntry }
  | { kind: 'keywords', keywords: string[] }
  | { kind: 'project', project: CvProject }
  | { kind: 'family', family: CvDocument['skills'][number] }
  | { kind: 'text', text: string, note?: boolean }
)

/** The blocks of one section that stand on the same sheet. */
export interface CvGroup { section: CvSectionId, blocks: CvBlock[] }

/**
 * Cuts a section of a CV into blocks.
 * @param document The CV.
 * @param section The section.
 * @returns Its blocks, in order.
 */
export function blocksOf(document: CvDocument, section: CvSectionId): CvBlock[] {
  const site = document.style === 'site'
  /**
   * Makes a block of text.
   * @param text The text.
   * @param index Its place in the section.
   * @returns The block.
   */
  const line = (text: string, index = 0): CvBlock => ({ id: `${section}-${index}`, section, kind: 'text', text })
  /**
   * Makes the block of a step.
   * @param entry The step.
   * @returns The block. On paper, the pills belong to the one-page file (mockup boards CvSite and CvSiteComplet).
   */
  const step = (entry: CvEntry): CvBlock => ({ id: entry.id, section, kind: 'entry', entry: site && document.length === 'full' ? { ...entry, keywords: [] } : entry })
  switch (section) {
    case 'profile': return [line(`${document.headline} ${document.availability}`)]
    case 'experience': return document.experience.map(step)
    case 'education': return [
      ...document.education.map(step),
      ...(document.educationKeywords.length ? [{ id: 'education-keywords', section, kind: 'keywords', keywords: document.educationKeywords } as const] : []),
    ]
    case 'skills': return [
      ...(document.skillsNote ? [{ ...line(document.skillsNote), note: true } as CvBlock] : []),
      ...document.skills.map(family => ({ id: family.id, section, kind: 'family', family }) as const),
    ]
    case 'projects': return document.projects.map(project => ({ id: project.id, section, kind: 'project', project }))
    case 'languages': {
      // English writes the name of a language with a capital, French does not.
      const languages = document.languages.map(({ name, level }) => `${name} (${level})`)
      return site ? languages.map(line) : [line(languages.map((language, index) => (index && document.locale === 'fr' ? inLine(language) : language)).join(', '))]
    }
    case 'interests': return [line(document.interests.join(', '))]
  }
}

/**
 * Puts the blocks of a sheet back under their headings.
 * @param blocks The blocks, in order.
 * @returns One group per section.
 */
export function groupBlocks(blocks: CvBlock[]): CvGroup[] {
  const groups: CvGroup[] = []
  for (const block of blocks) {
    const last = groups.at(-1)
    if (last?.section === block.section) last.blocks.push(block)
    else groups.push({ section: block.section, blocks: [block] })
  }
  return groups
}

/**
 * Writes the heading of a section.
 * @param document The CV.
 * @param section The section.
 * @param continued Whether the section began on an earlier sheet.
 * @returns The heading; nothing for the plain style when it goes on, which repeats nothing (Spec 23).
 */
export function headingOf(document: CvDocument, section: CvSectionId, continued = false): string | undefined {
  const words = cvWords(document.locale)
  const title = section === 'experience' ? words.headings.experience[document.style] : words.headings[section]
  if (!continued) return title
  return document.style === 'site' ? fill(words.continued, { title }) : undefined
}
