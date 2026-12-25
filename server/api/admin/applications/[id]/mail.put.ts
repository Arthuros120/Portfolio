import { createError } from 'nuxt/server'
import siteContent from '#mail-content'
import { idParams } from '../../../../../shared/admin/fields'
import { mailDraft } from '../../../../../shared/admin/mailInputs'
import type { MailPreview } from '../../../../../shared/admin/mails'
import { readMailContext, saveDraft } from '../../../../repositories/mails'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { mailRefusals, markOf, PREVIEW_TOKEN, renderStoredMail } from '../../../../utils/mailChecks'
import { briefFacts } from '../../../../utils/mailDocument'
import { refused } from '../../../../utils/sendApplicationMail'
import { hashedEmail } from '../../../../utils/suppressions'

// Saves the draft while he types, and answers with the e-mail as it would leave and what would stop it (Spec 22).
export default defineAdminHandler({ params: idParams, body: mailDraft }, async (_event, { params, body }): Promise<MailPreview> => {
  const saved = await saveDraft(params.id, body)
  if (saved === 'missing') throw refused('not-on-application')
  if (saved === 'sending') throw refused('already')
  const context = await readMailContext(saved.id, hashedEmail)
  if (!context) throw createError({ status: 404, message: 'Not found' })
  const rendered = await renderStoredMail(context, PREVIEW_TOKEN)
  return {
    id: saved.id,
    html: rendered.html,
    text: rendered.text,
    seen: markOf(context, rendered),
    refusals: await mailRefusals(context, rendered),
    sentToday: context.sentToday,
    facts: briefFacts(siteContent, body.language).map(({ value, file }) => ({ value, file })),
  }
})
