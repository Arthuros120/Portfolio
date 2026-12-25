import { z } from 'zod'

// The pieces the `zod` schemas of the private area share (Spec 21, “Access control”): every text has a bound.

/** A PostgreSQL text cannot hold this character: refused here, it does not end as an error of the database. */
export const NO_NULL = /^[^\0]*$/

/**
 * A text that must be given.
 * @param length The most characters.
 * @returns The schema; the spaces around the text are dropped.
 */
export const requiredText = (length: number) => z.string().trim().min(1).max(length).regex(NO_NULL)

/**
 * A text that may be left out.
 * @param length The most characters.
 * @returns The schema; an empty text becomes null, as the database keeps it.
 */
export const optionalText = (length: number) => z.string().trim().max(length).regex(NO_NULL).nullable().transform(text => text || null)

/** The id of a row, in an address. */
export const idParams = z.strictObject({ id: z.uuid() })
