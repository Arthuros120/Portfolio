import { createError } from 'nuxt/server'
import { idParams } from '../../../../../../shared/admin/fields'
import { z } from 'zod'
import { removePerson } from '../../../../../repositories/applicationPeople'
import { defineAdminHandler } from '../../../../../utils/defineAdminHandler'

// Takes a contact off an application; the book keeps them.
export default defineAdminHandler({ params: idParams.extend({ contactId: z.uuid() }) }, async (_event, { params }) => {
  if (!await removePerson(params.id, params.contactId)) throw createError({ status: 404, message: 'Not found' })
  return { removed: true }
})
