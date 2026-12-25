import { boardApplicationContacts, boardApplications, boardContacts, boardLetters, boardMails, contactId } from '../../../server/database/boardData'
import type { ContactList, ContactSheet } from '../../../shared/admin/contactRows'
import { answerWith, NOTE, panel, SESSION, shellPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// The contacts (Spec 22, issue 241), with the rows of the seed.

/**
 * Finds the application of a contact of the seed.
 * @param id The contact.
 * @returns The application.
 */
const applicationOf = (id?: string) => boardApplications.find(application => application.id === boardApplicationContacts.find(({ contactId }) => contactId === id)?.applicationId)!

/** The first page as the board draws it: seven contacts, in the order of the seed. */
const LIST = {
  next: 'next',
  counts: { 'to-prepare': 4, 'sent': 8, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 3, 'none': 0 },
  rows: boardContacts.slice(0, 7).map((contact) => {
    const { status, outcome, nextAction, nextActionAt } = applicationOf(contact.id)
    const mail = boardMails.filter(({ contactId }) => contactId === contact.id).at(-1)
    // The board gives no outcome to the closed one.
    return { ...contact, status, outcome: outcome && null, nextAction, nextActionAt, lastMail: mail?.template ?? null, lastMailAt: mail?.sentAt ?? null }
  }),
} as unknown as ContactList

const SHEET = {
  ...boardContacts[0],
  deletedOn: '2029-12-08T09:00:00+01:00',
  applications: [{ ...applicationOf(contactId(1)), followUps: 0, lastFollowUpAt: null }],
  mails: [boardMails[0]],
  letters: [{ ...boardLetters[0], jobTitle: 'Chef de projet IT' }],
} as unknown as ContactSheet

const PATH = `contacts/${contactId(1)}`

const sheetPairs: Pair[] = [
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) },
  { name: 'way back', board: '.lead2 a', site: page => page.getByRole('main').getByRole('link', { name: 'Carnet de contacts' }) },
  { name: 'status', board: '.lead2 .chip', site: page => page.getByRole('main').getByText('Envoyée', { exact: true }) },
  { name: 'export', board: '.ub:text("Exporter")', site: page => page.getByRole('button', { name: 'Exporter' }) },
  { name: 'remove', board: '.ub:text("Supprimer")', site: page => page.getByRole('button', { name: 'Supprimer' }) },
  { name: 'person', board: '.pn >> nth=0', site: panel('La personne') },
  { name: 'panel title', board: '.pn h2', site: page => page.getByRole('heading', { name: 'La personne' }) },
  { name: 'label', board: '.dl dt', site: page => page.getByRole('term') },
  { name: 'value', board: '.dl dd', site: page => page.getByRole('definition') },
  { name: 'application', board: '.dl a', site: page => page.getByRole('link', { name: 'Chef de projet IT' }) },
  { name: 'source', board: '.dl dd >> nth=5', site: page => page.getByRole('definition').nth(5) },
  { name: 'next action', board: '.dl dd >> nth=6', site: page => page.getByRole('definition').nth(6) },
  { name: 'notes', board: '#notes', site: page => page.getByRole('textbox', { name: 'Notes' }) },
  { name: 'history', board: '.pn >> nth=1', site: panel('Historique') },
  { name: 'proposal', board: '.tl li >> nth=0', site: page => page.getByRole('main').getByRole('listitem').first() },
  { name: 'proposal button', board: '.tl .ub', site: page => page.getByRole('link', { name: 'Préparer la relance' }) },
  { name: 'sent mail', board: '.tl li >> nth=2 >> a', site: page => page.getByRole('link', { name: /^Revoir l’e-mail/ }) },
  { name: 'mail', board: '.tl li >> nth=2 >> small', site: page => page.getByText(/disponible en avril 2027/) },
  { name: 'created', board: '.tl li >> nth=3 >> b', site: page => page.getByText('Contact créé') },
  { name: 'deletion day', board: '.pn > p.mu', site: page => page.getByText(/^Supprimé automatiquement/) },
]

const LETTERS = 'The letters (#253)'

/** “Lettre” keeps its place on a phone, where it shares the row of “Écrire”: hidden rather than taken out. */
const LETTER_BUTTON = { board: '.acts .ub.pri + .ub', site: '.no-letter' }

/** What the letters will add to the sheet. */
const later = [
  { board: '.act .ub.pri + .ub', issue: LETTERS },
  { board: '.tl li:nth-child(2) > a', issue: LETTERS },
]

/** The screens of the contacts. */
export const contactEntries: Entry[] = [
  {
    board: 'AdminContacts', url: '/admin/contacts', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, contacts: LIST }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs,
      { name: 'new contact', board: '.ub.pri', site: page => page.getByRole('button', { name: 'Nouveau contact' }) },
      { name: 'search', board: '#search', site: page => page.getByRole('searchbox') },
      { name: 'filter in use', board: '.flt.on', site: page => page.getByRole('button', { name: /^Tous/ }) },
      { name: 'last filter', board: '.flt >> nth=5', site: page => page.getByRole('button', { name: /^Closes/ }) },
      { name: 'quick add', board: 'form.card', site: page => page.getByRole('form', { name: 'Ajout rapide' }) },
      { name: 'name field', board: 'form .in', site: page => page.getByRole('textbox', { name: 'Prénom et nom' }) },
      { name: 'source field', board: 'form .in >> nth=3', site: page => page.getByRole('textbox', { name: /^Source/ }) },
      { name: 'add', board: 'form .ub', site: page => page.getByRole('button', { name: 'Ajouter' }) },
      { name: 'list', board: '.tb', site: page => page.getByRole('table') },
      { name: 'column title', board: '.tb th', site: page => page.getByRole('columnheader') },
      { name: 'contact', board: '.tb td b', site: page => page.getByText('Camille Martin', { exact: true }) },
      { name: 'role', board: '.tb td small', site: page => page.getByText('Responsable recrutement') },
      { name: 'status', board: '.tb .chip.b', site: page => page.getByRole('cell', { name: 'Envoyée' }).locator('span') },
      { name: 'last mail', board: '.tb td >> nth=3', site: page => page.getByRole('cell', { name: 'Premier contact · 08/12' }) },
      { name: 'next action', board: '.tb td >> nth=4', site: page => page.getByRole('cell', { name: 'Relancer · depuis le 15/12' }) },
      { name: 'last row', board: '.tb tr:last-child td', site: page => page.getByRole('row').last().getByRole('cell') },
      { name: 'open', board: '.tb .ub', site: page => page.getByRole('link', { name: 'Ouvrir la fiche de Camille Martin' }),
        // As on the applications: the column follows the texts, hence the font of the machine.
        ignored: ['x'] },
      { name: 'shown', board: 'text=7 contacts affichés', site: page => page.getByText('7 contacts affichés') },
      { name: 'next page', board: 'text=Suivants', site: page => page.getByRole('button', { name: 'Suivants' }) },
    ],
  },
  { board: 'AdminContact', url: `/admin/${PATH}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: SHEET }), masks: [NOTE], pairs: [...shellPairs, ...sheetPairs], later, maxDifference: 0.01 },
  { board: 'AdminContactMobile', url: `/admin/${PATH}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [PATH]: SHEET }), masks: [NOTE, LETTER_BUTTON], pairs: sheetPairs, later, maxDifference: 0.01 },
]
