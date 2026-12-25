import { createError } from 'nuxt/server'
import { idParams } from '../../../../../shared/admin/fields'
import { letterReview } from '../../../../../shared/admin/letters'
import { markReviewed } from '../../../../repositories/letterDrafts'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'

// Notes that he read and corrected the draft of the model, which its export waits for (Spec 26).
export default defineAdminHandler({ params: idParams, body: letterReview }, async (_event, { params, body: { reviewed, readAt } }) => {
  if (!await markReviewed(params.id, reviewed, readAt)) throw createError({ status: 409, message: 'This letter has changed' })
  return { reviewed }
})
