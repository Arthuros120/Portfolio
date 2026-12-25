import { createError } from 'nuxt/server'
import type { z } from 'zod'

/**
 * Writes where a page of a list ends, for the request of the next one.
 * @param keys The sort keys of its last row.
 * @returns The cursor.
 */
export const writeCursor = (keys: unknown): string => Buffer.from(JSON.stringify(keys)).toString('base64url')

/**
 * Reads a cursor. It comes back from the browser, so its content is checked by the schema of the list.
 * @param cursor The cursor.
 * @param schema What it must hold.
 * @returns The sort keys; anything else is refused.
 */
export function readCursor<Keys>(cursor: string, schema: z.ZodType<Keys>): Keys {
  let value: unknown
  try {
    value = JSON.parse(Buffer.from(cursor, 'base64url').toString())
  }
  catch {
    value = undefined
  }
  const keys = schema.safeParse(value)
  if (!keys.success) throw createError({ status: 400, message: 'Unknown page' })
  return keys.data
}
