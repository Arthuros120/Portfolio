/** How long a contact is kept after its last exchange, and an application after its last change, in years (Spec 21). */
export const RETENTION_YEARS = 3

/**
 * Says when what is kept since a moment is deleted. server/repositories/retention.ts holds the same rule for the
 * database.
 * @param since The last exchange, or the last change.
 * @returns The same day, three years later; 28 February for a 29 February, as PostgreSQL counts.
 */
export function retentionEnd(since: Date): Date {
  const end = new Date(since)
  end.setUTCFullYear(end.getUTCFullYear() + RETENTION_YEARS)
  if (end.getUTCMonth() !== since.getUTCMonth()) end.setUTCDate(0)
  return end
}
