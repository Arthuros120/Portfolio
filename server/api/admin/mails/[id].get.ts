import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { readSentMail } from '../../../repositories/mails'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// An e-mail as it was sent (Spec 22).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const mail = await readSentMail(params.id)
  if (!mail) throw createError({ status: 404, message: 'Not found' })
  return mail
})
