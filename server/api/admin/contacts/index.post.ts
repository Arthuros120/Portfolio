import { createError } from 'nuxt/server'
import { contactInput } from '../../../../shared/admin/contacts'
import { createContact } from '../../../repositories/contacts'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { isSuppressed } from '../../../utils/suppressions'

// A new contact (Specs 21 and 22), never somebody who objected: the refusal does not say why.
export default defineAdminHandler({ body: contactInput }, async (_event, { body }) => {
  if (await isSuppressed(body.email)) throw createError({ status: 422, message: 'This address cannot be added' })
  const id = await createContact(body)
  if (!id) throw createError({ status: 409, message: 'This address is already in the book' })
  return { id }
})
