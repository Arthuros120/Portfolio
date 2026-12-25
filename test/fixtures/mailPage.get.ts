import siteContent from '#mail-content'
import { createError, defineEventHandler, getRouterParam } from 'nuxt/server'
import { renderMail } from '../../server/utils/renderMail'
import { SITE_URL } from '../../shared/seo'
import { boardContent, mailFixtures } from './mails'
import type { MailFixture } from './mails'

/** An e-mail of the mockup as the site renders it, at `/e2e/mails/<board>`, and its text version at `/e2e/mails/<board>.txt`. */
export default defineEventHandler(async (event) => {
  const [name = '', format] = (getRouterParam(event, 'name') ?? '').split('.')
  const fixture = (mailFixtures as Record<string, MailFixture>)[name]
  if (!fixture) throw createError({ status: 404, message: 'Not found' })
  const { html, text } = await renderMail(fixture.template, fixture.data, boardContent(siteContent))
  event.res.headers.set('content-type', `${format === 'txt' ? 'text/plain' : 'text/html'}; charset=utf-8`)
  // The images come from the live site in a real e-mail; here, from this build.
  return format === 'txt' ? text : html.replaceAll(`${SITE_URL}/mail/`, '/mail/')
})
