import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { render } from '../../node_modules/nuxt-email-renderer/dist/runtime/server/utils/render.js'
import { describe, expect, it, vi } from 'vitest'
import EHead from '../../node_modules/nuxt-email-renderer/dist/runtime/components/head/EHead.vue'
import EHtml from '../../node_modules/nuxt-email-renderer/dist/runtime/components/html/EHtml.vue'
import EPreview from '../../node_modules/nuxt-email-renderer/dist/runtime/components/preview/EPreview.vue'
import EStyle from '../../node_modules/nuxt-email-renderer/dist/runtime/components/style/EStyle.vue'
import OutreachMessage from '../../server/emails/OutreachMessage.vue'
import { DAY, NIGHT } from '../../server/emails/palette'
import { briefFacts } from '../../server/utils/mailDocument'
import { renderMail } from '../../server/utils/renderMail'
import { footerFor, objectionPath } from '../../shared/admin/mails'
import type { MailData, MailTemplate } from '../../shared/admin/mails'
import { LANGUAGES, MAIL_TEMPLATES } from '../../shared/admin/vocabulary'
import { boardContent, mailFixtures } from '../fixtures/mails'
import siteContent from './mailContent'

// The e-mails of Spec 22, rendered as the server sends them. Nothing is sent here, and nobody in them exists.

// The server build provides this function, with the components of the renderer registered.
vi.stubGlobal('renderEmailComponent', (_name: string, props: Record<string, unknown>) =>
  render(OutreachMessage, props, {}, { components: { EHtml, EHead, EStyle, EPreview } }))

const shown = boardContent(siteContent)
const { data: typed } = mailFixtures.MailPremierContact
const everyMail = MAIL_TEMPLATES.flatMap(template => LANGUAGES.map(language => [template, language] as const))

/**
 * Renders the made-up e-mail of the boards, with changes.
 * @param template The template.
 * @param changes What differs from the e-mail of the boards.
 * @param content The content files.
 * @returns The e-mail.
 */
const mailOf = (template: MailTemplate, changes: Partial<MailData> = {}, content = shown) => renderMail(template, { ...typed, ...changes }, content)

/**
 * Lists the values an attribute has in an e-mail.
 * @param html The e-mail.
 * @param name The attribute.
 * @returns The values.
 */
const attributes = (html: string, name: string) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map(match => match[1]!)

describe.each(everyMail)('the “%s” e-mail in %s', (template, language) => {
  it('is light, 600 pixels wide and holds nothing a mail app removes', async () => {
    const { html } = await mailOf(template, { language, cvFile: 'site-one-page-fr' })
    expect(Buffer.byteLength(html)).toBeLessThan(100 * 1024)
    expect(html).toContain('width="600"')
    expect(html).toContain(`lang="${language}"`)
    expect(html).not.toMatch(/<(?:script|svg|form|iframe|link)\b|\son\w+=|var\(--|undefined|\[object/i)
  })

  it('describes its images, and loads them from the site alone', async () => {
    const { html } = await mailOf(template, { language })
    const images = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0])
    expect(images.length).toBeGreaterThan(1)
    for (const image of images) expect(image).toMatch(/(?=.*\salt(?:=""|\s|>|\/))(?=.*\swidth="\d+")(?=.*\sheight="\d+")/)
    for (const address of [...attributes(html, 'src'), ...attributes(html, 'srcset')]) {
      expect(address).toMatch(/^https:\/\/arthurhamelin\.fr\/mail\/[\w-]+\.png$/)
      expect(existsSync(`public${new URL(address).pathname}`), address).toBe(true)
    }
  })

  it('says the same in its text version, addresses in full', async () => {
    const { html, text } = await mailOf(template, { language })
    for (const paragraph of typed.paragraphs) expect(text).toContain(paragraph)
    const links = attributes(html, 'href')
    expect(links.length).toBeGreaterThan(3)
    for (const link of links) {
      expect(link).toMatch(/^https:\/\//)
      expect(text).toContain(link)
    }
    expect(text).not.toMatch(/<\w|undefined|\[object/)
  })
})

describe('the texts of the boards', () => {
  it('are, for the text version, those of the board MailTexte word for word', async () => {
    const board = readFileSync('docs/mockup/v2/boards/MailTexte.dc.html', 'utf8').replace(/<[^>]+>/g, '').replaceAll('&amp;', '&')
    expect(board).toContain((await mailOf('first-contact')).text.replace(typed.objectionToken!, '[jeton]'))
  })

  it.each(Object.entries(mailFixtures))('%s keeps its text version', async (_board, { template, data }) => {
    expect((await renderMail(template, data, shown)).text).toMatchSnapshot()
  })
})

describe('what is typed', () => {
  it('stays text', async () => {
    const attack = '<img src=x onerror=alert(1)><a href="https://evil.example">{{ 7 * 7 }}</a>'
    const { html } = await mailOf('application', { subject: attack, preheader: attack, firstName: attack, paragraphs: [attack], source: attack, application: { ...typed.application, jobTitle: attack, offerReference: attack } })
    expect(html).not.toContain('<img src=x')
    expect(html).not.toContain('<a href="https://evil.example"')
    expect(html).toContain('{{ 7 * 7 }}')
  })

  it('cannot leave the address of the objection page', () => {
    expect(objectionPath('fr', '../"admin?x#y')).toBe('/opposition/..%2F%22admin%3Fx%23y')
  })

  it('keeps its line breaks', async () => {
    expect((await mailOf('follow-up', { paragraphs: ['one\ntwo'] })).html).toMatch(/one<br\s*\/?>two/)
  })
})

describe('the foot', () => {
  it.each([
    ['offer', 'cdi', false, false],
    ['offer', null, false, false],
    ['spontaneous', null, true, false],
    ['spontaneous', 'cdd', true, false],
    ['offer', 'freelance', true, true],
    ['spontaneous', 'freelance', true, true],
  ] as const)('follows the application: %s, %s', async (kind, contract, objection, business) => {
    expect(footerFor(kind, contract)).toEqual({ objection, business })
    const { html, text } = await mailOf('first-contact', { application: { ...typed.application, kind, contract } })
    expect(html.includes('/opposition/')).toBe(objection)
    expect(text.includes('SIRET')).toBe(business)
    expect(text).toContain('/mentions-legales')
  })

  it('never leaves without the link the law asks for', async () => {
    for (const objectionToken of [null, ' ']) await expect(mailOf('first-contact', { objectionToken })).rejects.toThrow('objection token')
    await expect(mailOf('first-contact', { source: ' ' })).rejects.toThrow('source of the address')
  })

  it.each([
    ['Sur l’offre publiée par Entreprise A.', 'J’ai trouvé votre adresse sur l’offre publiée par Entreprise A.'],
    ['page « Contact » du site', 'page « Contact » du site'],
  ])('says where the address was found: %s', async (source, sentence) => {
    expect((await mailOf('first-contact', { source })).text).toContain(sentence)
  })
})

describe('the content files', () => {
  it('give the three facts, in both languages', () => {
    for (const language of LANGUAGES) {
      const facts = briefFacts(siteContent, language)
      expect(facts).toHaveLength(3)
      // The engineering degree waits for Arthur's word (Spec 23).
      for (const { value } of facts) expect(value).toMatch(/^(?!.*(?:dipl[ôo]m|\bdegree|\bgraduat|\[)).{10,}/i)
    }
  })

  it('show no link to a CV the site does not offer', async () => {
    const withdrawn = { ...shown, cv: { offered: false } }
    for (const template of MAIL_TEMPLATES) expect((await mailOf(template, {}, withdrawn)).html).not.toContain('.pdf')
  })
})

describe('the colours and the files', () => {
  const css = readFileSync('app/assets/css/main.css', 'utf8')
  it.each([['tint', 'tint'], ['accent', 'accent'], ['deep', 'deep']] as const)('%s is the colour of the site, by day and by night', (name, token) => {
    const values = [...css.matchAll(new RegExp(`--site-${token}: (#[0-9a-f]{6})`, 'g'))].map(match => match[1])
    expect(values).toContain(DAY[name])
    expect(values).toContain(NIGHT[name])
  })

  it('weigh less than 30 KB for an e-mail, which loads one version of each drawing', () => {
    const images = readdirSync('public/mail').filter(file => file.endsWith('.png'))
    const heaviest = ['band', 'boat', 'file'].map(name => Math.max(...images.filter(file => file.startsWith(name)).map(file => statSync(`public/mail/${file}`).size)))
    expect(heaviest.reduce((total, size) => total + size)).toBeLessThan(30 * 1024)
  })
})
