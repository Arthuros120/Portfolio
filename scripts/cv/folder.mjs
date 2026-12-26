import { dirname } from 'node:path'
import { CV_DATA_FOLDER, CV_FOLDER } from '../../shared/cv/files.ts'

/** The eight PDF files. */
export const FILES = CV_FOLDER
/** What holds everything the print script writes: never committed, never under `public/` (Spec 23). */
export const PRINTED = dirname(CV_FOLDER)
/** What the build says of them, which goes with them in the server. */
export const DATA = CV_DATA_FOLDER
/** Their pages, weight and date. */
export const MANIFEST = `${DATA}/cv-manifest.json`
/** What each one prints, for the previews of the private area. */
export const DOCUMENTS = `${DATA}/cv-documents.json`
/** The text each one must hold. */
export const EXPECTED = `${PRINTED}/expected.json`
