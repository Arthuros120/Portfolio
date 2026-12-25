import { createError } from 'nuxt/server'
import { statusChange } from '../../../../../shared/admin/applications'
import { idParams } from '../../../../../shared/admin/fields'
import { setStatus } from '../../../../repositories/applications'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'

// “Marquer…”: any status, forwards or back, with its event (Spec 28).
export default defineAdminHandler({ params: idParams, body: statusChange }, async (_event, { params, body }) => {
  if (!await setStatus(params.id, body)) throw createError({ status: 404, message: 'Not found' })
  return { saved: true }
})
