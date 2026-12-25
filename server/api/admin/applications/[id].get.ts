import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { getApplication } from '../../../repositories/applications'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// One application (Spec 28).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const application = await getApplication(params.id)
  if (!application) throw createError({ status: 404, message: 'Not found' })
  return application
})
