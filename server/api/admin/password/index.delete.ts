import { createError } from 'nuxt/server'
import { deletePasswordSignIn } from '../../../repositories/passwordSignIn'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Removal of the password and code (Spec 21, flow 8).
export default defineAdminHandler({ fresh: true }, async (event) => {
  const removed = await deletePasswordSignIn()
  if (removed === 'unknown') throw createError({ status: 404, message: 'Not found' })
  if (removed === 'last') throw createError({ status: 409, message: 'The last way to sign in cannot be removed' })
  await writeAudit(event, 'password.removed')
  return { removed: true }
})
