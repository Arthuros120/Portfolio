/** How long a contact is kept after its last exchange, and an application after its last change, in years (Spec 21). */
export const RETENTION_YEARS = 3

/**
 * Says when what is kept since a moment is deleted.
 * @param since The last exchange, or the last change.
 * @returns The same day, three years later.
 */
export function retentionEnd(since: Date): Date {
  const end = new Date(since)
  end.setUTCFullYear(end.getUTCFullYear() + RETENTION_YEARS)
  return end
}
