import type { CvDocument } from '../cv/buildCv'
import type { CvManifest } from '../cv/files'

/** What `GET /api/admin/cvs` answers: the files of the running version, and what each one is drawn from (Spec 23). */
export interface CvsAnswer {
  /** The day they were printed; null in a build made without them. */
  builtOn: string | null
  files: (CvManifest['files'][number] & { document: CvDocument })[]
}
