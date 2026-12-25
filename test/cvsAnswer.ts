import { readContent } from '../modules/content-guard/guard'
import type { CvsAnswer } from '../shared/admin/cvs'
import { buildCv } from '../shared/cv/buildCv'
import { CV_FILES } from '../shared/cv/files'

/**
 * Makes what the server says of the CVs once they are printed: the build of the tests comes before them.
 * @returns The answer of `GET /api/admin/cvs`, with the real content and made-up weights.
 */
export function cvsAnswer(): CvsAnswer {
  const { content } = readContent('.')
  const builtOn = '2026-12-21'
  return {
    builtOn,
    files: CV_FILES.map(file => ({
      id: file.id, fileName: file.fileName, pages: file.length === 'full' ? 3 : 1, bytes: 70_000, document: buildCv(content, { ...file, builtOn }),
    })),
  }
}
