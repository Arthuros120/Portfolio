import type { CvDocument } from './buildCv'

/** The words that would say Arthur holds a degree. */
const DEGREE_WORDS = /dipl[ôo]m|\bdegree|\bgraduat/i

/**
 * Finds the texts that name a degree outside the studies marked `awarded: true` in `path.yaml` (Spec 23, Arthur,
 * 2026-12-24: the engineering degree waits for his word).
 * @param document A CV.
 * @returns The texts at fault.
 */
export function degreeClaims(document: CvDocument): string[] {
  const claims: string[] = []
  /**
   * Looks into a value and all it holds.
   * @param value Any part of the CV.
   */
  const walk = (value: unknown) => {
    if (typeof value === 'string' && DEGREE_WORDS.test(value)) claims.push(value)
    else if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === 'object') Object.values(value).forEach(walk)
  }
  walk({ ...document, education: document.education.filter(entry => !entry.degree) })
  return claims
}
