import { boardApplicationContacts, boardApplications, boardContacts, boardMails } from '../../../server/database/boardData'
import type { ApplicationList } from '../../../shared/admin/applicationRows'
import { answerWith, NOTE, SESSION, shellPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// The applications (Spec 28, issue 239), with the rows of the seed.

/** The first page as the board draws it: seven applications, in the order of the seed. */
const LIST = {
  next: 'next',
  counts: { 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 4 },
  rows: boardApplications.slice(0, 7).map((application) => {
    const main = boardApplicationContacts.find(({ applicationId, isMain }) => applicationId === application.id && isMain)
    const person = boardContacts.find(({ id }) => id === main?.contactId)
    return {
      ...application,
      // The board writes one late action without “depuis le”, which would take a second line on a phone.
      nextAction: application.nextAction === 'Dernière relance' ? 'Relancer' : application.nextAction,
      contact: person ? `${person.firstName} ${person.lastName}` : null,
      followUps: boardMails.filter(({ applicationId, template }) => applicationId === application.id && template === 'follow-up').length,
    }
  }),
} as unknown as ApplicationList

/** The same with nothing in it. */
const EMPTY: ApplicationList = { rows: [], next: null, counts: { 'to-prepare': 0, 'sent': 0, 'answered': 0, 'interview': 0, 'offer': 0, 'closed': 0 } }

const quickAddPairs: Pair[] = [
  { name: 'quick add', board: 'form.card', site: page => page.getByRole('form', { name: 'Ajout rapide' }) },
  { name: 'job field', board: 'form .in', site: page => page.getByRole('textbox', { name: 'Poste', exact: true }) },
  { name: 'address field', board: 'form .in[type=url]', site: page => page.getByRole('textbox', { name: 'Adresse de l’offre' }) },
  { name: 'add', board: 'form .ub', site: page => page.getByRole('button', { name: 'Ajouter' }) },
]

const newPair: Pair = { name: 'new application', board: '.ub.pri', site: page => page.getByRole('button', { name: 'Nouvelle candidature' }) }

const toolPairs: Pair[] = [
  { name: 'search', board: '#search', site: page => page.getByRole('searchbox') },
  { name: 'filter in use', board: '.flt.on', site: page => page.getByRole('button', { name: /^Toutes/ }) },
  { name: 'filter', board: '.flt >> nth=1', site: page => page.getByRole('button', { name: /^À préparer/ }) },
  { name: 'filter count', board: '.flt .mono', site: page => page.getByRole('button', { name: /^Toutes/ }).locator('span') },
]

const endPairs: Pair[] = [
  { name: 'shown', board: 'text=7 candidatures affichées', site: page => page.getByText('7 candidatures affichées') },
  { name: 'next page', board: 'text=Suivantes', site: page => page.getByRole('button', { name: 'Suivantes' }) },
]

/** The screens of the applications. */
export const applicationEntries: Entry[] = [
  {
    board: 'AdminCandidatures', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, applications: LIST }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs, newPair, ...toolPairs, ...quickAddPairs,
      { name: 'list', board: '.tb', site: page => page.getByRole('table') },
      { name: 'column title', board: '.tb th', site: page => page.getByRole('columnheader') },
      { name: 'job', board: '.tb td b', site: page => page.getByText('Chef de projet IT', { exact: true }) },
      { name: 'company', board: '.tb td small', site: page => page.getByText('Entreprise A · Nantes · CDI') },
      { name: 'sent', board: '.tb .chip.b', site: page => page.getByRole('cell', { name: 'Envoyée' }).locator('span') },
      { name: 'answered', board: '.tb .chip.y', site: page => page.getByRole('cell', { name: 'Réponse reçue' }).locator('span') },
      { name: 'interview', board: '.tb .chip.k', site: page => page.getByRole('cell', { name: 'Entretien' }).locator('span') },
      { name: 'to prepare', board: '.tb .chip.g', site: page => page.getByRole('cell', { name: 'À préparer' }).locator('span') },
      { name: 'last row', board: '.tb tr:last-child td', site: page => page.getByRole('row').last().getByRole('cell') },
      { name: 'open', board: '.tb .ub', site: page => page.getByRole('link', { name: 'Ouvrir la candidature Chef de projet IT' }) },
      ...endPairs,
    ],
  },
  {
    board: 'AdminCandidaturesMobile', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, applications: LIST }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      newPair, ...toolPairs, ...quickAddPairs,
      { name: 'card', board: '.it', site: page => page.getByRole('main').getByRole('listitem').getByRole('link') },
      { name: 'job', board: '.it b', site: page => page.getByText('Chef de projet IT', { exact: true }), ignored: ['width'] },
      { name: 'company', board: '.it small', site: page => page.getByText('Entreprise A · Nantes · CDI'), ignored: ['width'] },
      { name: 'label', board: '.it dt', site: page => page.getByRole('term') },
      { name: 'value', board: '.it dd', site: page => page.getByRole('definition') },
      { name: 'last card', board: '.lst li:last-child .it', site: page => page.getByRole('main').getByRole('listitem').getByRole('link').last() },
      { name: 'quick add title', board: '.qa h2', site: page => page.getByRole('heading', { name: 'Ajout rapide' }) },
      ...endPairs,
    ],
  },
  {
    board: 'AdminVide', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, menu: { applications: 0, contacts: 0, letters: 0 }, applications: EMPTY }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs, newPair, ...quickAddPairs,
      { name: 'empty list', board: '.emp', site: page => page.getByRole('main').locator('section') },
      { name: 'empty title', board: '.emp h2', site: page => page.getByRole('heading', { name: 'Aucune candidature pour l’instant' }) },
      { name: 'empty text', board: '.emp p', site: page => page.getByText('Ajoute la première') },
    ],
  },
]
