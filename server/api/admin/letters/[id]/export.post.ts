import { createError } from 'nuxt/server'
import siteContent from '#mail-content'
import { idParams } from '../../../../../shared/admin/fields'
import { exportLetter } from '../../../../repositories/letters'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { letterSender } from '../../../../utils/letterContent'

// Marks a letter as exported, before its print view opens (Spec 26). Whether it fits its page is measured by the editor:
// only a browser knows how tall a text is.
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const exported = await exportLetter(params.id, letterSender(siteContent, 'fr').city)
  if (!exported) throw createError({ status: 404, message: 'Not found' })
  if (exported.issues) throw createError({ status: 409, message: 'This letter is not ready', data: { issues: exported.issues.map(({ kind }) => kind) } })
  const { state, recipient, placeAndDate, updatedAt, exportedAt, sentAt } = exported.standing
  return { state, recipient, placeAndDate, updatedAt, exportedAt, sentAt }
})
