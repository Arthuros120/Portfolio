import type { CvContent } from '#shared/cv/buildCv'

/** The files a CV is made from (Spec 23). */
const FILES = ['profile', 'contact', 'availability', 'social', 'path', 'projects', 'skills', 'interests', 'cv'] as const

/**
 * Reads all a CV is made from. For the pages that print it only: the whole of these files goes into their payload.
 * @returns The content; null while a file is missing.
 */
export async function useCvContent() {
  const files = await Promise.all(FILES.map(async name => [name, (await useContentData(name)).data.value] as const))
  return files.every(([, data]) => data) ? Object.fromEntries(files) as unknown as CvContent : null
}
