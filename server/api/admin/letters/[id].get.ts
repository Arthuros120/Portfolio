import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { getLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Everything about one letter (Spec 26).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const letter = await getLetter(params.id)
  if (!letter) throw createError({ status: 404, message: 'Not found' })
  return letter
})
