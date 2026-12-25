import { createError } from 'nuxt/server'
import { idParams } from '../../../../../shared/admin/fields'
import { mailSettling } from '../../../../../shared/admin/mailInputs'
import { SENDING_LENGTH } from '../../../../../shared/admin/mails'
import { readMailContext, recordFailure, recordSending } from '../../../../repositories/mails'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { countCvs } from '../../../../utils/printedCvs'
import { hashedEmail } from '../../../../utils/suppressions'

// The answer of the mail server was lost: Arthur looked, and says whether the e-mail left (Spec 22). Saying that it did
// not lets it be sent again, hence the check of the passkey.
export default defineAdminHandler({ params: idParams, body: mailSettling, fresh: true }, async (_event, { params, body }) => {
  const { hasLeft, ...next } = body
  const context = await readMailContext(params.id, hashedEmail)
  if (!context) throw createError({ status: 404, message: 'Not found' })
  const { state, attemptedAt } = context.mail
  const isLost = state === 'sending' && Date.now() - attemptedAt!.getTime() > SENDING_LENGTH
  const isSettled = isLost && await (hasLeft
    ? recordSending(params.id, attemptedAt!, { providerMessageId: null, cvBuiltOn: (await countCvs()).builtOn }, next)
    : recordFailure(params.id, attemptedAt!, 'Not sent, according to Arthur'))
  if (!isSettled) throw createError({ status: 409, message: 'Not waiting for an answer' })
  return { state: hasLeft ? 'sent' : 'failed' }
})
