import { createError } from 'nuxt/server'
import { contactPatch } from '../../../../shared/admin/contacts'
import { idParams } from '../../../../shared/admin/fields'
import { updateContact } from '../../../repositories/contacts'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { isSuppressed } from '../../../utils/suppressions'

// The fields of a contact; a new address follows the rules of a new contact.
export default defineAdminHandler({ params: idParams, body: contactPatch }, async (_event, { params, body }) => {
  if (body.email && await isSuppressed(body.email)) throw createError({ status: 422, message: 'This address cannot be added' })
  const result = await updateContact(params.id, body)
  if (result === 'unknown') throw createError({ status: 404, message: 'Not found' })
  if (result === 'taken') throw createError({ status: 409, message: 'This address is already in the book' })
  return { saved: true }
})
