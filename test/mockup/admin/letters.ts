import type { Page } from '@playwright/test'
import { boardApplications, boardContacts, boardLetterBlocks, boardLetters } from '../../../server/database/boardData'
import type { LetterBlock, LetterList, OpenedLetter } from '../../../shared/admin/letterRows'
import { answerWith, NOTE, panel, SESSION, shellPairs, tabPairs, TODAY } from '../admin'
import content from '../../server/mailContent'
import type { Entry, Pair } from '../manifest'

// The letters (Spec 26), with the rows of the seed.

const LIST = {
  next: null,
  counts: { draft: 1, exported: 1, sent: 1 },
  rows: boardLetters.map(({ id, applicationId, contactId, language, style, state, updatedAt, exportedAt, sentAt }) => {
    const { company, jobTitle } = boardApplications.find(application => application.id === applicationId)!
    const { firstName, lastName } = boardContacts.find(contact => contact.id === contactId)!
    return { id, applicationId, company, jobTitle: language === 'en' ? 'IT project manager' : jobTitle, contact: `${firstName} ${lastName}`, language, style, state, updatedAt, exportedAt, sentAt }
  }),
} as unknown as LetterList

/** The texts as the board cuts them. */
const TEXTS: Partial<Record<string, string>> = {
  opening: 'Je vous écris au sujet du poste de [poste] que propose [entreprise]…',
  path: 'Je suis chef de projet chez Enedis depuis novembre 2026…',
  closing: 'Je serai disponible à partir du 2 avril 2027 et me tiens à votre disposition…',
}
const BLOCKS = boardLetterBlocks.map((block, index) => ({ ...block, id: String(index), text: block.isDefault && block.language === 'fr' ? TEXTS[block.part] : block.text })) as LetterBlock[]

/** The screen of the letters. */
export const letterEntries: Entry[] = [
  {
    board: 'AdminLettres', url: '/admin/lettres', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, 'letters': LIST, 'letter-blocks': BLOCKS }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs,
      { name: 'lead', board: '.lead2', site: page => page.getByText('Une page par candidature, aux couleurs de tes CV.') },
      { name: 'new letter', board: '.ub.pri', site: page => page.getByRole('button', { name: 'Nouvelle lettre' }) },
      { name: 'tab in use', board: '.seg .on', site: page => page.getByRole('button', { name: /^Lettres/ }) },
      { name: 'other tab', board: '.seg button >> nth=1', site: page => page.getByRole('button', { name: /^Paragraphes types/ }) },
      { name: 'search', board: '#search', site: page => page.getByRole('searchbox') },
      { name: 'filter in use', board: '.flt.on', site: page => page.getByRole('button', { name: /^Toutes/ }) },
      { name: 'last filter', board: '.flt >> nth=3', site: page => page.getByRole('button', { name: /^Envoyées/ }) },
      { name: 'list', board: '.tb', site: page => page.getByRole('table') },
      { name: 'column title', board: '.tb th', site: page => page.getByRole('columnheader') },
      { name: 'company', board: '.tb td a b', site: page => page.getByRole('link', { name: 'Entreprise A' }) },
      { name: 'job', board: '.tb td small', site: page => page.getByRole('cell').getByText('Chef de projet IT', { exact: true }) },
      { name: 'state', board: '.tb .chip.g', site: page => page.getByRole('cell', { name: 'Brouillon' }).locator('span') },
      { name: 'last gesture', board: '.tb td >> nth=5', site: page => page.getByRole('cell', { name: 'Modifiée à 09:20' }) },
      { name: 'last row', board: '.tb tr:last-child td', site: page => page.getByRole('row').last().getByRole('cell') },
      { name: 'duplicate', board: '.tb .ub', site: page => page.getByRole('button', { name: 'Dupliquer la lettre pour Entreprise A' }),
        // As on the applications: the column follows the texts, hence the font of the machine.
        ignored: ['x'] },
      { name: 'default paragraphs', board: '.pn', site: panel('Paragraphes types par défaut, en français') },
      { name: 'part', board: '.rw .chip', site: page => page.getByRole('main').getByText('Accroche', { exact: true }) },
      { name: 'paragraph', board: '.rw .who span', site: page => page.getByText(/^Je vous écris au sujet du poste/) },
      { name: 'change', board: '.rw .ub', site: page => page.getByRole('button', { name: 'Modifier le paragraphe Accroche' }) },
      { name: 'last row of the paragraphs', board: '.rw >> nth=3', site: page => page.getByRole('main').getByRole('listitem').last() },
      { name: 'note', board: '.pn p', site: page => page.getByText(/^Une nouvelle lettre part de ces paragraphes/) },
    ],
  },
]

const FACTS = [
  { text: 'Chef de projet chez Enedis, à Nantes, depuis novembre 2026', file: 'path.yaml' },
  { text: 'Formation d’ingénieur en informatique, spécialité IDIA, Polytech Nantes', file: 'path.yaml' },
  { text: 'Disponible à partir du 2 avril 2027', file: 'availability.yaml' },
  { text: 'MonOrga : près de 40 000 collaborateurs', file: 'path.yaml' },
] as const

/** The letter of the boards, still without its motivation. */
const OPENED = {
  ...boardLetters[0]!, company: 'Entreprise A', jobTitle: 'Chef de projet IT', kind: 'offer', offerReference: null, draftedByModel: false, reviewed: false, exportedAt: null, sentAt: null,
  sender: {
    fr: { name: 'Arthur Hamelin', role: 'Chef de projet IT', city: 'Nantes', email: content.contact.email },
    en: { name: 'Arthur Hamelin', role: 'IT project manager', city: 'Nantes', email: content.contact.email },
  },
  facts: { fr: FACTS, en: FACTS },
  drafting: {
    offer: 'Entreprise A recherche un chef de projet IT pour son équipe de six personnes à Nantes. Vous pilotez des projets d’applications web, du recueil des besoins à la mise en production, et vous coordonnez les développeurs et les métiers. Poste à pourvoir au printemps.',
    today: 3,
  },
} as unknown as OpenedLetter

/** The same letter in English, with the texts of its board. */
const ENGLISH = {
  ...OPENED, language: 'en', recipient: ['Camille Martin', 'Head of Recruitment', 'Company A', 'Nantes'],
  subject: 'Application for the position of IT project manager', greeting: 'Dear Hiring Manager,', closing: 'Yours sincerely,',
  paragraphs: [
    'I am writing about the IT project manager position that Company A offers in Nantes: it is very close to what I do today.',
    'I have been a project manager at Enedis since November 2026: following on from my work-study, I lead internal web application projects. During three years of work-study I led MonOrga, an internal web application giving access to the organisation and contacts of nearly 40,000 employees: gathering and analysing business needs, coordinating contributors, testing and acceptance, and following features through to production.\n\nI trained in computer science at Polytech Nantes, IDIA major (Data & AI), and I spent three months immersed in Miami, working in English, building a marketplace for booking wellness services.',
    '',
    'I will be available from 2 April 2027 and would be glad to meet you for an interview.',
  ],
}

const PATH = `letters/${OPENED.id}`

/**
 * Names a part of the page of a letter.
 * @param selector Its CSS selector in the page.
 * @returns What finds it on the site.
 */
const onPage = (selector: string) => (page: Page) => page.locator('.letter').locator(selector)

/** The page of the letter, as the board of the editor shows it: small. */
const editorPairs: Pair[] = [
  { name: 'saved', board: '.lead2 span >> nth=1', site: page => page.getByText('Enregistrée à 09:20') },
  { name: 'state', board: '.lead2 .chip', site: page => page.getByRole('main').getByText('Brouillon', { exact: true }) },
  { name: 'fields', board: 'form.pn', site: page => page.locator('.editor__form').first() },
  { name: 'company', board: '#company', site: page => page.getByLabel('Entreprise', { exact: true }) },
  { name: 'job', board: '#job', site: page => page.getByLabel('Poste', { exact: true }) },
  { name: 'recipient', board: '#to', site: page => page.getByLabel('Destinataire') },
  { name: 'style', board: '.seg >> nth=0', site: page => page.getByRole('group', { name: 'Style' }) },
  { name: 'language', board: '.seg >> nth=1', site: page => page.getByRole('group', { name: 'Langue' }) },
  { name: 'subject', board: '#subject', site: page => page.getByLabel('Objet') },
  { name: 'greeting', board: '#greeting', site: page => page.getByLabel('Formule d’appel') },
  { name: 'opening', board: '#opening', site: page => page.getByLabel('Accroche') },
  { name: 'path', board: '#path', site: page => page.getByLabel('Parcours') },
  { name: 'motivation', board: '#motive', site: page => page.getByLabel('Motivation') },
  { name: 'motivation hint', board: 'small.wn', site: page => page.getByText('À écrire pour cette candidature') },
  { name: 'closing', board: '#closing', site: page => page.getByLabel('Conclusion') },
  { name: 'formula', board: '#formula', site: page => page.getByLabel('Formule de politesse') },
  { name: 'fits', board: '.ck.ok', site: page => page.locator('.admin-check--done') },
  { name: 'waits', board: '.ck.wn', site: page => page.locator('.admin-check--warning') },
  { name: 'preview', board: '.pv', site: page => page.getByRole('region', { name: 'Aperçu' }) },
  { name: 'page', board: '.pv [aria-hidden=true]', site: page => page.locator('.preview__frame') },
  { name: 'facts', board: 'section.pn', site: panel('Faits de mon parcours') },
  { name: 'fact', board: '.rw >> nth=0', site: page => page.locator('.facts__row').first() },
  { name: 'file', board: '.rw .kb', site: page => page.getByText('path.yaml', { exact: true }) },
  { name: 'insert', board: '.rw .ub', site: page => page.getByRole('button', { name: /^Insérer/ }) },
]

/**
 * Pairs the parts both styles have, by their class on the board.
 * @param board The sheet on the board.
 * @returns The pairs.
 */
const sharedPairs = (board: string): Pair[] => [
  { name: 'sheet', board, site: page => page.locator('.letter') },
  { name: 'name', board: `${board} h1`, site: onPage('h1') },
  { name: 'recipient', board: `${board} .to`, site: onPage('.letter__recipient') },
  { name: 'date', board: `${board} .dt`, site: onPage('.letter__date') },
  { name: 'subject', board: `${board} .sj`, site: onPage('.letter__subject') },
  { name: 'greeting', board: `${board} .gr`, site: onPage('.letter__greeting') },
  { name: 'paragraph', board: `${board} .tx p >> nth=1`, site: onPage('.letter__paragraph >> nth=1') },
  { name: 'signature', board: `${board} .sg`, site: onPage('.letter__signature') },
  { name: 'enclosure', board: `${board} .pj`, site: onPage('.letter__enclosure') },
]

/** What stands under the paragraphs, whose lines the typeface of the machine breaks on the board: only their order is sure. */
const WRAPPED: Partial<Record<string, Pair['ignored']>> = { 'paragraph': ['height'], 'signature': ['y'], 'enclosure': ['y'], 'field to fill': ['y', 'width', 'height'] }

/** What the style of the site adds. */
const sitePairs: Pair[] = [
  ...sharedPairs('.lt').map(pair => ({ ...pair, ignored: WRAPPED[pair.name] })),
  { name: 'band', board: '.lt .band', site: onPage('.letter__band') },
  { name: 'role', board: '.lt .role', site: onPage('.letter__name p') },
  { name: 'sender', board: '.lt .me', site: onPage('.letter__sender') },
  { name: 'field to fill', board: '.lt .ph', site: onPage('.letter__field'), ignored: WRAPPED['field to fill'] },
  { name: 'last line', board: '.lt .pg', site: onPage('.letter__foot') },
]

/**
 * Shows the page at the top of the window, as on its board: the buttons above it are not printed.
 * @param page The print view.
 */
const showPage: Entry['act'] = async (page) => {
  await page.getByText('Cette lettre n’est pas prête à partir').waitFor()
  await page.locator('.print__bar').evaluate(bar => bar.remove())
}

/**
 * Compares the page of a letter with its board.
 * @param board The board.
 * @param letter The letter.
 * @param pairs What is compared.
 * @returns The entry.
 */
const pageEntry = (board: string, letter: object, pairs: Pair[]): Entry => ({
  board, url: `/admin/lettres/${OPENED.id}/imprimer`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: letter }), act: showPage, pairs, maxDifference: 0.09,
  // As the CVs: a PDF takes a typeface of its own, the boards that of the machine, so the lines do not break at the same words.
  known: pairs.filter(({ name }) => board !== 'LettreSobre' && name !== 'name')
    .map(({ name }) => ({ pair: name, properties: ['font'], reason: 'The board takes the typeface of the machine, a PDF needs one of its own (Spec 23); asked to Arthur' })),
})

/** The button of the first draft. */
const DRAFT: Pair = { name: 'draft', board: '.ub.out >> text=Proposer un premier jet', site: page => page.getByRole('button', { name: 'Proposer un premier jet' }) }

letterEntries.push(
  {
    board: 'AdminLettre', url: `/admin/lettres/${OPENED.id}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: OPENED }), masks: [NOTE], maxDifference: 0.05,
    pairs: [...shellPairs, ...editorPairs, { name: 'print', board: '.ub.pri', site: page => page.getByRole('button', { name: 'Imprimer ou enregistrer en PDF' }) }, DRAFT],
  },
  {
    board: 'AdminLettreIA', url: `/admin/lettres/${OPENED.id}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: OPENED }), masks: [NOTE], maxDifference: 0.05,
    act: async (page) => {
      await page.getByRole('button', { name: 'Proposer un premier jet' }).click()
      await page.getByRole('dialog').waitFor()
    },
    pairs: [
      { name: 'dialog', board: 'dialog', site: page => page.getByRole('dialog') },
      { name: 'title', board: 'dialog h2', site: page => page.locator('.admin-dialog .admin-title') },
      { name: 'offer', board: '#offer', site: page => page.getByLabel('Le texte de l’offre') },
      { name: 'count', board: 'dialog .cnt', site: page => page.locator('.admin-dialog .field__counter') },
      { name: 'what leaves', board: 'dialog .two ul >> nth=0', site: page => page.locator('.drafting__lists ul').first() },
      { name: 'what never leaves', board: 'dialog .two ul >> nth=1', site: page => page.locator('.drafting__lists ul').last() },
      { name: 'list title', board: 'dialog h3 >> nth=0', site: page => page.getByRole('heading', { name: 'Ce qui part vers l’IA' }) },
      { name: 'note', board: 'dialog .bn', site: page => page.locator('.drafting__note') },
      { name: 'cost', board: 'dialog .mu', site: page => page.locator('.drafting__cost') },
      { name: 'action', board: 'dialog .ub.pri', site: page => page.getByRole('button', { name: 'Proposer le premier jet' }) },
      { name: 'cancel', board: 'dialog .ub.out', site: page => page.getByRole('dialog').getByRole('button', { name: 'Annuler' }) },
    ],
  },
  {
    board: 'AdminLettreMobile', url: `/admin/lettres/${OPENED.id}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: OPENED }), masks: [NOTE], maxDifference: 0.05,
    pairs: [...tabPairs, ...editorPairs, { name: 'checks', board: 'section[aria-label=Contrôles]', site: page => page.getByRole('region', { name: 'Contrôles' }) }, DRAFT],
  },
  pageEntry('LettreSite', OPENED, sitePairs),
  pageEntry('LettreAnglais', ENGLISH, sitePairs),
  pageEntry('LettreSobre', { ...OPENED, style: 'plain' }, sharedPairs('.lp')),
)
