import { createError, useRuntimeConfig } from 'nuxt/server'
import siteContent from '#mail-content'
import { idParams } from '../../../../../shared/admin/fields'
import { letterCopyRefusal, letterMessage } from '../../../../../shared/admin/letterMail'
import { proposedTemplate } from '../../../../../shared/admin/mails'
import type { MailDraft } from '../../../../../shared/admin/mails'
import { readComposer } from '../../../../repositories/mails'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { proposedSubjects } from '../../../../utils/mailDocument'

// What the composer opens with (Spec 22). It writes nothing: a draft begins with the first save.
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const found = await readComposer(params.id)
  if (!found) throw createError({ status: 404, message: 'Not found' })
  const refusal = found.letter ? letterCopyRefusal(found.letter) : null
  const { application, followUps, people, unsent, letter } = found
  const { id, jobTitle, company, status } = application
  return {
    application: { id, jobTitle, company, status, followUps },
    people,
    mails: unsent.map(({ id, contactId, state, attemptedAt, template, language, subject, preheader, message, brief, cvFile, metOn }) =>
      ({ id, contactId, state, attemptedAt, template, language, subject, preheader, message, brief, cvFile: cvFile as MailDraft['cvFile'], metOn })),
    template: proposedTemplate(application),
    subjects: { fr: proposedSubjects('fr', application), en: proposedSubjects('en', application) },
    letter: letter ? { id: letter.id, language: letter.language, message: refusal ? '' : letterMessage(letter.paragraphs), refusal } : null,
    from: useRuntimeConfig().mail.from,
    replyTo: siteContent.contact.email,
  }
})
