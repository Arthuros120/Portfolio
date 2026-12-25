/**
 * Turns what Arthur types in a search field into a pattern of `ilike`: `%` and `_` are letters like the others there.
 * @param words The words.
 * @returns The pattern.
 */
export const searchPattern = (words: string): string => `%${words.replace(/[\\%_]/g, '\\$&')}%`
