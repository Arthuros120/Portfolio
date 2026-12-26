/** The addresses a field accepts, as the site does: a web link and nothing else. */
export const WEB_ADDRESS = '\\s*[Hh][Tt][Tt][Pp][Ss]?://.+'

/** A field of `AdminQuickAdd`. */
export interface QuickAddField {
  /** Its name in the values. */
  key: string
  /** Its name, read aloud, and shown in the empty field unless `placeholder` replaces it. */
  label: string
  placeholder?: string
  type?: 'text' | 'email' | 'url'
  /** Its share of the line. */
  share: number
  limit: number
  isRequired?: boolean
  /** What its text must look like, as a regular expression, and the sentence that says it. */
  pattern?: string
  help?: string
}

/**
 * Says why an entry was not added.
 * @param error What the request threw.
 * @param t What translates.
 * @returns The sentence: the site refused what was typed, or did not answer.
 */
export function quickAddFailure(error: unknown, t: (key: string) => string): string {
  const { status } = error as { status?: number }
  return t(status === 400 ? 'admin.quickAdd.refused' : 'admin.failed.save')
}
