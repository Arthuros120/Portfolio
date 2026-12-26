import type { CvsAnswer } from '../../shared/admin/cvs'
import type { CvDocument } from '../../shared/cv/buildCv'
import { CV_FILES, type CvFileId, type CvManifest } from '../../shared/cv/files'

/** The CVs packed in the server by modules/cv-files.ts. Nothing here takes a file name from a request. */
export const CV_IDS = CV_FILES.map(({ id }) => id) as [CvFileId, ...CvFileId[]]

/**
 * Lists the CVs of the running version.
 * @returns Their pages, weight and content; no file when the build was made without them (a preview on a computer).
 */
export async function listCvs(): Promise<CvsAnswer> {
  const data = useStorage('assets:cv-data')
  const manifest = await data.getItem<CvManifest>('cv-manifest.json')
  const documents = await data.getItem<Record<CvFileId, CvDocument>>('cv-documents.json')
  if (!manifest || !documents) return { builtOn: null, files: [] }
  return { builtOn: manifest.builtOn, files: manifest.files.map(file => ({ ...file, document: documents[file.id] })) }
}

/**
 * Says when the CVs of the running version were printed, without reading what they hold.
 * @returns The day and how many there are; null and none when the build was made without them.
 */
export async function countCvs(): Promise<{ builtOn: string | null, files: number }> {
  const manifest = await useStorage('assets:cv-data').getItem<CvManifest>('cv-manifest.json')
  return { builtOn: manifest?.builtOn ?? null, files: manifest?.files.length ?? 0 }
}

/**
 * Lists the CVs of the running version by name, without what they hold.
 * @returns Their id, their name and their pages; none when the build was made without them.
 */
export async function listCvFiles(): Promise<{ id: CvFileId, fileName: string, pages: number }[]> {
  const manifest = await useStorage('assets:cv-data').getItem<CvManifest>('cv-manifest.json')
  return manifest?.files.map(({ id, fileName, pages }) => ({ id, fileName, pages })) ?? []
}

/**
 * Reads one CV.
 * @param id Its id.
 * @returns Its name and its bytes; null when the build was made without it.
 */
export async function readCv(id: CvFileId): Promise<{ fileName: string, bytes: Uint8Array<ArrayBuffer> } | null> {
  const { fileName } = CV_FILES.find(file => file.id === id)!
  const bytes = await useStorage('assets:cv').getItemRaw<Uint8Array<ArrayBuffer>>(fileName)
  return bytes ? { fileName, bytes } : null
}
