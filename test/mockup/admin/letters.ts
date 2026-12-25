import { boardApplications, boardContacts, boardLetterBlocks, boardLetters } from '../../../server/database/boardData'
import type { LetterBlock, LetterList } from '../../../shared/admin/letterRows'
import { answerWith, NOTE, panel, SESSION, shellPairs, TODAY } from '../admin'
import type { Entry } from '../manifest'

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
