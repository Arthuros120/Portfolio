import { createError } from 'nuxt/server'
import { idParams } from '../../../../shared/admin/fields'
import { letterBlockPatch } from '../../../../shared/admin/letters'
import { updateLetterBlock } from '../../../repositories/letterBlocks'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The fields of a base paragraph (Spec 26).
export default defineAdminHandler({ params: idParams, body: letterBlockPatch }, async (_event, { params, body }) => {
  if (!await updateLetterBlock(params.id, body)) throw createError({ status: 404, message: 'Not found' })
  return { saved: true }
})
