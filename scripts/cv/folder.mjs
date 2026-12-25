import { dirname } from 'node:path'
import { CV_FOLDER } from '../../shared/cv/files.ts'

/** The eight PDF files. */
export const FILES = CV_FOLDER
/** What holds everything the print script writes: never committed, never under `public/` (Spec 23). */
export const PRINTED = dirname(CV_FOLDER)
/** Their pages, weight and date. */
export const MANIFEST = `${PRINTED}/cv-manifest.json`
/** The text each one must hold. */
export const EXPECTED = `${PRINTED}/expected.json`
