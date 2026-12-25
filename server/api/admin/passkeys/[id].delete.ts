import { createError } from 'nuxt/server'
import { z } from 'zod'
import { deletePasskey } from '../../../repositories/passkeys'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// Removal of a passkey (Spec 21, flow 6).
export default defineAdminHandler({ params: z.strictObject({ id: z.uuid() }), fresh: true }, async (event, { params }) => {
  const removed = await deletePasskey(params.id)
  if (removed === 'unknown') throw createError({ status: 404, message: 'Not found' })
  if (removed === 'last') throw createError({ status: 409, message: 'The last passkey cannot be removed' })
  await writeAudit(event, 'passkey.removed', removed.label)
  return { removed: true }
})
