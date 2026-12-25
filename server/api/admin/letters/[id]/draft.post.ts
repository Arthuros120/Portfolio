import { createError, useRuntimeConfig } from 'nuxt/server'
import siteContent from '#mail-content'
import { idParams } from '../../../../../shared/admin/fields'
import { DAILY_DRAFT_CAP } from '../../../../../shared/admin/letterDrafting'
import type { DraftRefusal } from '../../../../../shared/admin/letterDrafting'
import { letterDrafting } from '../../../../../shared/admin/letters'
import { readDraftSource, reserveDraft } from '../../../../repositories/letterDrafts'
import { saveLetter } from '../../../../repositories/letters'
import { auditEntry } from '../../../../utils/audit'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { askDraft, buildDraftRequest, draftFacts } from '../../../../utils/letterDraft'

/**
 * Makes a refusal the editor can explain.
 * @param status Its status.
 * @param refusal Why.
 * @returns The error.
 */
const refused = (status: number, refusal: DraftRefusal) => createError({ status, message: 'No draft was written', data: { refusal } })

// Has the model write the subject and the paragraphs of a letter, to read again (Spec 26). The offer is used here and
// dropped; without an answer the letter stays as it was.
export default defineAdminHandler({ params: idParams, body: letterDrafting }, async (event, { params, body: { offer, readAt } }) => {
  const { anthropic } = useRuntimeConfig()
  const source = anthropic.apiKey ? await readDraftSource(params.id) : undefined
  if (!source) throw createError({ status: 404, message: 'Not found' })
  // Checked before anything is spent, and again when the draft is written.
  if (source.updatedAt.getTime() !== readAt.getTime()) throw refused(409, 'stale')
  if (!await reserveDraft(auditEntry(event, 'letter.drafted', params.id), DAILY_DRAFT_CAP)) throw refused(409, 'cap')
  const { company, jobTitle, people, language } = source
  const text = await askDraft(buildDraftRequest({ text: offer, company, jobTitle, people }, draftFacts(siteContent, language), language), anthropic)
  if (!text) throw refused(502, 'failed')
  const saved = await saveLetter(params.id, { ...text, draftedByModel: true, reviewed: false }, readAt)
  if (!saved || saved === 'stale') throw refused(409, 'stale')
  return saved
})
