import { createError, useRuntimeConfig } from 'nuxt/server'
import siteContent from '#mail-content'
import { idParams } from '../../../../shared/admin/fields'
import type { Language } from '../../../../shared/admin/contactRows'
import { LANGUAGES } from '../../../../shared/admin/vocabulary'
import { countDrafts } from '../../../repositories/letterDrafts'
import { getLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { letterFacts, letterSender } from '../../../utils/letterContent'

/**
 * Makes something in each language, since he can change the one of the letter.
 * @param make What makes it.
 * @returns Both.
 */
const inBoth = <Made>(make: (language: Language) => Made) => Object.fromEntries(LANGUAGES.map(language => [language, make(language)])) as Record<Language, Made>

// Everything about one letter, with who signs it and the facts he can put in it (Spec 26).
export default defineAdminHandler({ params: idParams }, async (_event, { params }) => {
  const found = await getLetter(params.id)
  if (!found) throw createError({ status: 404, message: 'Not found' })
  const { offerText, ...letter } = found
  // Without a key, the button of the first draft is not there.
  const drafting = useRuntimeConfig().anthropic.apiKey ? { offer: offerText ?? '', today: await countDrafts() } : null
  const now = new Date()
  return { ...letter, drafting, sender: inBoth(language => letterSender(siteContent, language)), facts: inBoth(language => letterFacts(siteContent, language, now)) }
})
