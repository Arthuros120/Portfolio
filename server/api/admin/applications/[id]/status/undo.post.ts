import { createError } from 'nuxt/server'
import { statusUndo } from '../../../../../../shared/admin/applications'
import { idParams } from '../../../../../../shared/admin/fields'
import { undoStatus } from '../../../../../repositories/applications'
import { defineAdminHandler } from '../../../../../utils/defineAdminHandler'

// “Annuler” after a change of status (Spec 28): a moment later, another step or no application, there is nothing left
// to take back, which is a conflict and not an error.
export default defineAdminHandler({ params: idParams, body: statusUndo }, async (_event, { params, body }) => {
  if (!await undoStatus(params.id, body)) throw createError({ status: 409, message: 'Nothing to undo' })
  return { undone: true }
})
