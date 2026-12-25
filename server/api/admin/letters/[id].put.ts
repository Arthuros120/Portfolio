import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { letterDraft } from '../../../../shared/admin/letters'
import { saveLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Saves a letter as he types it (Spec 26).
export default defineAdminHandler({ params: idParams, body: letterDraft }, async (_event, { params, body }) => {
  const saved = await saveLetter(params.id, body)
  if (!saved) throw createError({ status: 404, message: 'Not found' })
  return saved
})
