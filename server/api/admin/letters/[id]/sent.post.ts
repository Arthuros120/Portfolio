import { createError } from 'nuxt/server'
import { idParams } from '../../../../../shared/admin/fields'
import { letterSending } from '../../../../../shared/admin/letters'
import { markLetterSent } from '../../../../repositories/letters'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'

// Notes that he sent a letter himself, on a careers site for example, and when (Spec 26). A draft never leaves.
export default defineAdminHandler({ params: idParams, body: letterSending }, async (_event, { params, body }) => {
  const marked = await markLetterSent(params.id, body.sentAt)
  if (!marked) throw createError({ status: 409, message: 'This letter was not exported' })
  return marked
})
