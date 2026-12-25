import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { getApplicationSheet } from '../../../repositories/applications'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Everything about one application, for its sheet (Spec 28).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const application = await getApplicationSheet(params.id)
  if (!application) throw createError({ status: 404, message: 'Not found' })
  return application
})
