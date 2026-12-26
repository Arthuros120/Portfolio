import { and, asc, desc, eq, ne, sql } from 'drizzle-orm'
import type { Language } from '../../shared/admin/contactRows'
import type { LetterBlock, LetterPart } from '../../shared/admin/letterRows'
import type { LetterBlockInput, LetterBlockPatch } from '../../shared/admin/letters'
import { LETTER_PARTS } from '../../shared/admin/vocabulary'
import { letterBlocks } from '../database/schema'
import { useDatabase } from '../utils/database'
import type { Transaction } from './applicationPeople'

/** The most base paragraphs read at once: he writes a few of each, by hand. */
const MOST = 200

/** The place of a paragraph in the letter. */
const partRank = sql`array_position(array[${sql.join(LETTER_PARTS.map(part => sql`${part}`), sql`, `)}]::text[], ${letterBlocks.part})`

/**
 * Lists the base paragraphs in the order of the letter.
 * @returns Those in French, then those in English, the default of each part first.
 */
export async function listLetterBlocks(): Promise<LetterBlock[]> {
  const { id, language, part, label, text, isDefault } = letterBlocks
  return useDatabase().select({ id, language, part, label, text, isDefault }).from(letterBlocks)
    .orderBy(desc(language), partRank, desc(isDefault), asc(label), asc(id)).limit(MOST)
}

/**
 * Makes place for the default paragraph of a part: there is one at most.
 * @param transaction The transaction of the new default.
 * @param language Its language.
 * @param part Its part.
 * @param id Its own id, once it has one.
 */
async function clearDefault(transaction: Transaction, language: Language, part: LetterPart, id?: string): Promise<void> {
  await transaction.update(letterBlocks).set({ isDefault: false })
    .where(and(eq(letterBlocks.language, language), eq(letterBlocks.part, part), eq(letterBlocks.isDefault, true), id ? ne(letterBlocks.id, id) : undefined))
}

/**
 * Creates a base paragraph; as a default, it takes the place of the one before.
 * @param input What Arthur typed.
 * @returns Its id.
 */
export async function createLetterBlock(input: LetterBlockInput): Promise<string> {
  return useDatabase().transaction(async (transaction) => {
    if (input.isDefault) await clearDefault(transaction, input.language, input.part)
    return (await transaction.insert(letterBlocks).values(input).returning({ id: letterBlocks.id }))[0]!.id
  })
}

/**
 * Changes a base paragraph; the letters already written keep their text.
 * @param id Its id.
 * @param patch The fields that change.
 * @returns False when there is no such paragraph.
 */
export async function updateLetterBlock(id: string, patch: LetterBlockPatch): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    const [before] = await transaction.select().from(letterBlocks).where(eq(letterBlocks.id, id)).for('update')
    if (!before) return false
    const { language, part, isDefault } = { ...before, ...patch }
    if (isDefault) await clearDefault(transaction, language, part, id)
    await transaction.update(letterBlocks).set({ ...patch, updatedAt: new Date() }).where(eq(letterBlocks.id, id))
    return true
  })
}

/**
 * Deletes a base paragraph; the letters already written keep their text.
 * @param id Its id.
 * @returns False when there is no such paragraph.
 */
export const deleteLetterBlock = async (id: string): Promise<boolean> => (await useDatabase().delete(letterBlocks).where(eq(letterBlocks.id, id)).returning({ id: letterBlocks.id })).length > 0
