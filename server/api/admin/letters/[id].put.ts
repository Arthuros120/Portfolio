import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { letterSaving } from '../../../../shared/admin/letters'
import { saveLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Saves a letter as he types it (Spec 26). A text typed over an older letter is refused: it could bring back the name of a
// person deleted since, or undo what he wrote on another screen.
export default defineAdminHandler({ params: idParams, body: letterSaving }, async (_event, { params, body: { readAt, ...draft } }) => {
  const saved = await saveLetter(params.id, draft, readAt)
  if (!saved) throw createError({ status: 404, message: 'Not found' })
  if (saved === 'stale') throw createError({ status: 409, message: 'This letter has changed' })
  return saved
})
