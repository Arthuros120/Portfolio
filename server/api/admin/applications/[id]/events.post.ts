import { createError } from 'nuxt/server'
import { applicationEvent } from '../../../../../shared/admin/applications'
import { idParams } from '../../../../../shared/admin/fields'
import { addEvent } from '../../../../repositories/applications'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'

// A step he adds himself: an interview, or a follow-up sent from elsewhere (Spec 28).
export default defineAdminHandler({ params: idParams, body: applicationEvent }, async (_event, { params, body }) => {
  if (!await addEvent(params.id, body)) throw createError({ status: 404, message: 'Not found' })
  return { added: true }
})
