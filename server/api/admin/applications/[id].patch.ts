import { createError } from 'nuxt/server'
import { applicationPatch } from '../../../../shared/admin/applications'
import { idParams } from '../../../../shared/admin/fields'
import { updateApplication } from '../../../repositories/applications'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The fields of an application (Spec 28); its status changes through its own route, which leaves an event.
export default defineAdminHandler({ params: idParams, body: applicationPatch }, async (_event, { params, body }) => {
  if (!await updateApplication(params.id, body)) throw createError({ status: 404, message: 'Not found' })
  return { saved: true }
})
