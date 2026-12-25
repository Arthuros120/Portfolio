import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, defineEventHandler, getRequestHeader, useRuntimeConfig } from 'nuxt/server'
import { withoutDetails } from '../../utils/areaErrors'
import { isAreaOpen } from '../../utils/areaRequest'
import { purge } from '../../utils/purge'

/** The shortest secret accepted: 32 random bytes. */
const SECRET_LENGTH = 43

/**
 * The hash under which a secret is compared: always 32 bytes, whatever was sent.
 * @param secret The secret.
 * @returns Its SHA-256 hash.
 */
const hashOf = (secret: string): Buffer => createHash('sha256').update(secret).digest()

// Called once a day by the timer of Scaleway (infra/modules/site): a container that sleeps has no clock of its own. The
// timer has no session, only its secret; without it the route answers as if it did not exist (Spec 21, “Retention”).
export default defineEventHandler(event => withoutDetails(async () => {
  const { purgeSecret } = useRuntimeConfig()
  const sent = getRequestHeader(event, 'authorization') ?? ''
  const isAllowed = isAreaOpen() && purgeSecret.length >= SECRET_LENGTH && timingSafeEqual(hashOf(sent), hashOf(`Bearer ${purgeSecret}`))
  if (!isAllowed) throw createError({ status: 404, message: 'Not found' })
  const report = await purge(new Date())
  // Counts only: the one trace of a run when nothing is read on the security screen.
  console.info('[purge]', JSON.stringify(report))
  return report
}))
