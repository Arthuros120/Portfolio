import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { deleteLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Deletes a letter; its application stays, and can have another one (Spec 26).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  if (!await deleteLetter(params.id)) throw createError({ status: 404, message: 'Not found' })
  return { deleted: true }
})
