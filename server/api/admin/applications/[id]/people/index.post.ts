import { createError } from 'nuxt/server'
import { applicationPerson } from '../../../../../../shared/admin/contacts'
import { idParams } from '../../../../../../shared/admin/fields'
import { setPerson } from '../../../../../repositories/applicationPeople'
import { defineAdminHandler } from '../../../../../utils/defineAdminHandler'

// Puts a contact on an application, or makes them the main one (Spec 28).
export default defineAdminHandler({ params: idParams, body: applicationPerson }, async (_event, { params, body }) => {
  if (!await setPerson(params.id, body.contactId, body.isMain)) throw createError({ status: 404, message: 'Not found' })
  return { saved: true }
})
