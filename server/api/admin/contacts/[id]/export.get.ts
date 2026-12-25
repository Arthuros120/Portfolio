import { createError } from 'nuxt/server'
import { idParams } from '../../../../../shared/admin/fields'
import { exportContact } from '../../../../repositories/contacts'
import { writeAudit } from '../../../../utils/audit'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'

// “Exporter” (Spec 21, “Rights”): everything kept on a person. The log does not say who, since it outlives them.
export default defineAdminHandler({ params: idParams, fresh: true }, async (event, { params }) => {
  const kept = await exportContact(params.id)
  if (!kept) throw createError({ status: 404, message: 'Not found' })
  await writeAudit(event, 'contact.exported')
  return kept
})
