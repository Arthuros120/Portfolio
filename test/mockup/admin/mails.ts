import { applicationId, boardMails, contactId } from '../../../server/database/boardData'
import type { Page } from '@playwright/test'
import type { Composer, MailPreview } from '../../../shared/admin/mails'
import { answerWith, NOTE, SESSION, shellPairs, tabPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// Writing an e-mail (Spec 22, issue 250), with the first contact of the seed.

const COMPOSER: Composer = {
  application: { id: applicationId(1), jobTitle: 'Chef de projet IT', company: 'Entreprise A', status: 'sent', followUps: 0 },
  people: [{ id: contactId(1), name: 'Camille Martin', email: 'camille.martin@entreprise-a.example', language: 'fr' }],
  mails: [{
    id: boardMails[0]!.id!, contactId: contactId(1), state: 'draft', attemptedAt: null, template: 'first-contact', language: 'fr', brief: true, cvFile: null, metOn: null,
    subject: 'Chef de projet IT à Nantes, disponible en avril 2027',
    preheader: 'Mon parcours, mes projets et mon CV tiennent sur un site : le voici.',
    message: [
      'Je vous écris au sujet du poste de chef de projet IT que propose Entreprise A à Nantes : il ressemble de près à ce que je fais aujourd’hui.',
      'Je suis chef de projet IT chez Enedis depuis novembre 2026, après trois ans d’apprentissage comme ingénieur logiciel data et IA. Je serai disponible à partir du 2 avril 2027.',
      'Plutôt qu’un long message : mon site raconte mon parcours comme une traversée, étape par étape.',
    ].join('\n\n'),
  }],
  template: 'first-contact', subjects: { fr: {}, en: {} }, letter: null, from: 'bonjour@arthurhamelin.fr', replyTo: 'arthur.hamelin12@icloud.com',
}

/** What the server says of the draft; its rendering is the very e-mail of the board MailPremierContact. */
const PREVIEW: MailPreview = {
  id: boardMails[0]!.id!, html: '', text: '', seen: 'seen', refusals: [], sentToday: 2,
  facts: [
    { value: 'Chef de projet IT chez Enedis, à Nantes', file: 'path.yaml' },
    { value: 'Polytech Nantes, informatique, spécialité IDIA', file: 'path.yaml' },
    { value: 'TypeScript, Nuxt, Vue.js, PostgreSQL, Docker', file: 'skills.yaml' },
  ],
}

const PATH = `applications/${applicationId(1)}/mail`

/**
 * Answers the composer, then each save with the rendering of the server.
 * @param page The screen, before it loads.
 */
async function prepare(page: Page) {
  await answerWith({ ...SESSION, [PATH]: COMPOSER })(page)
  const rendered = await page.request.get('http://localhost:4173/e2e/mails/MailPremierContact')
  const html = await rendered.text()
  await page.route(`**/api/admin/${PATH}`, route => route.request().method() === 'PUT' ? route.fulfill({ json: { ...PREVIEW, html } }) : route.fallback())
}

const pairs: Pair[] = [
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) },
  { name: 'way back', board: '.lead2 a >> nth=1', site: page => page.getByRole('main').getByRole('link', { name: 'Chef de projet IT · Entreprise A' }) },
  { name: 'form', board: 'form.card', site: page => page.locator('form.admin-card') },
  { name: 'recipient', board: '#to', site: page => page.getByRole('textbox', { name: 'À', exact: true }) },
  { name: 'templates', board: '.seg', site: page => page.getByRole('group', { name: 'Modèle' }).last() },
  { name: 'template', board: '.seg button', site: page => page.getByRole('button', { name: 'Candidature', exact: true }) },
  { name: 'template in use', board: '.seg button.on', site: page => page.getByRole('button', { name: 'Premier contact' }) },
  { name: 'languages', board: '.seg >> nth=1', site: page => page.getByRole('group', { name: 'Langue' }).last() },
  { name: 'language hint', board: '.fd small', site: page => page.getByText('Celle de la fiche du contact.') },
  { name: 'subject', board: '#subject', site: page => page.getByRole('textbox', { name: 'Objet' }) },
  { name: 'preview line', board: '#preheader', site: page => page.getByRole('textbox', { name: 'Ligne d’aperçu' }) },
  { name: 'message', board: '#body', site: page => page.getByRole('textbox', { name: 'Ton message' }) },
  { name: 'facts', board: '.box', site: page => page.locator('.fields__box') },
  { name: 'fact', board: '.src', site: page => page.locator('.fields__fact') },
  { name: 'file', board: '.kb:text("path.yaml")', site: page => page.locator('.fields__file') },
  { name: 'rendering', board: '.pv', site: page => page.getByRole('region', { name: 'Aperçu' }) },
  { name: 'views', board: '.pv .seg', site: page => page.getByRole('region', { name: 'Aperçu' }).getByRole('group') },
  { name: 'check', board: '.ck', site: page => page.getByText('Adresse valide, aucune opposition connue.').locator('..') },
  { name: 'cap', board: '.ck >> nth=2', site: page => page.getByText('Il reste 18 e-mails aujourd’hui.').locator('..') },
  { name: 'test', board: '.ub:text("Envoyer un test")', site: page => page.getByRole('button', { name: 'Envoyer un test' }) },
  { name: 'send', board: '.ub:text("Envoyer…")', site: page => page.getByRole('button', { name: 'Envoyer…' }) },
]

/**
 * The same on a phone. The board makes its frame as high as the e-mail, which depends on the fonts of the machine; the
 * frame of the site cannot know that height (`sandbox`), and scrolls. What follows it is measured from the first check.
 */
const phonePairs = pairs.map((pair): Pair => {
  if (pair.name === 'rendering') return { ...pair, ignored: ['height'] }
  if (pair.name === 'check') return { ...pair, ignored: ['y'] }
  return ['cap', 'test', 'send'].includes(pair.name) ? { ...pair, within: 'check' } : pair
})

const common = { url: `/admin/candidatures/${applicationId(1)}/ecrire`, theme: 'light', date: TODAY, prepare, masks: [NOTE], maxDifference: 0.02 } as const

/** The composer, its confirmation, and the composer on a phone. */
export const composerEntries: Entry[] = [
  { ...common, board: 'AdminMail', pairs: [...shellPairs, ...pairs] },
  {
    ...common, board: 'AdminEnvoi',
    act: async (page) => {
      await page.getByRole('button', { name: 'Envoyer…' }).click()
      await page.getByRole('dialog').waitFor()
    },
    pairs: [
      { name: 'dialog', board: 'dialog', site: page => page.getByRole('dialog') },
      { name: 'title', board: 'dialog h2', site: page => page.locator('.admin-dialog .admin-title') },
      { name: 'label', board: 'dialog dt', site: page => page.getByRole('dialog').getByRole('term') },
      { name: 'recipient', board: 'dialog dd', site: page => page.getByRole('dialog').getByRole('definition') },
      { name: 'answers', board: 'dialog dd >> nth=4', site: page => page.getByRole('dialog').getByRole('definition').nth(4) },
      { name: 'rank', board: 'dialog p', site: page => page.locator('.confirm__rank') },
      { name: 'confirm', board: 'dialog .ub.pri', site: page => page.getByRole('button', { name: 'Confirmer avec ma clé d’accès' }) },
      { name: 'cancel', board: 'dialog .ub.out', site: page => page.getByRole('button', { name: 'Annuler' }) },
    ],
  },
  { ...common, board: 'AdminMailMobile', pairs: [...tabPairs, ...phonePairs] },
]
