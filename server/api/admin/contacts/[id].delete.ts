import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { deleteContact } from '../../../repositories/contacts'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// “Supprimer” (Spec 21, “Rights”). The log says that somebody was deleted, not who: nothing of them is left.
export default defineAdminHandler({ params: idParams, fresh: true }, async (event, { params }) => {
  if (!await deleteContact(params.id)) throw createError({ status: 404, message: 'Not found' })
  await writeAudit(event, 'contact.deleted')
  return { deleted: true }
})
