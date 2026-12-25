import { createError, defineEventHandler, getRouterParam } from 'nuxt/server'
import { z } from 'zod'
import { deletePasskey } from '../../../repositories/passkeys'
import { requireAreaRequest } from '../../../utils/areaRequest'
import { writeAudit } from '../../../utils/audit'
import { requireFreshSession } from '../../../utils/session'

// Removal of a passkey (Spec 21, flow 6).
export default defineEventHandler(async (event) => {
  requireAreaRequest(event)
  await requireFreshSession(event)
  const id = z.uuid().safeParse(getRouterParam(event, 'id'))
  const removed = id.success ? await deletePasskey(id.data) : 'unknown'
  if (removed === 'unknown') throw createError({ status: 404, message: 'Not found' })
  if (removed === 'last') throw createError({ status: 409, message: 'The last passkey cannot be removed' })
  await writeAudit(event, 'passkey.removed', removed.label)
  return { removed: true }
})
