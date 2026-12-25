import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { deleteApplication } from '../../../repositories/applications'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Deletes an application with its trail, its e-mails and its letter, after a recent check of the passkey (Spec 28).
export default defineAdminHandler({ params: idParams, fresh: true }, async (event, { params }) => {
  const deleted = await deleteApplication(params.id)
  if (!deleted) throw createError({ status: 404, message: 'Not found' })
  await writeAudit(event, 'application.deleted', `${deleted.jobTitle}, ${deleted.company}`)
  return { deleted: true }
})
