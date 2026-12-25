import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { deleteLetterBlock } from '../../../repositories/letterBlocks'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Deletes a base paragraph (Spec 26).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  if (!await deleteLetterBlock(params.id)) throw createError({ status: 404, message: 'Not found' })
  return { deleted: true }
})
