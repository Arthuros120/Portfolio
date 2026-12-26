import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { getContactSheet } from '../../../repositories/contacts'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Everything the sheet of a contact shows (Spec 22).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const contact = await getContactSheet(params.id)
  if (!contact) throw createError({ status: 404, message: 'Not found' })
  return contact
})
