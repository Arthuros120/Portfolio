import { applicationId, boardApplicationContacts, boardApplications, boardContacts, boardMails, contactId } from '../../../server/database/boardData'
import type { ApplicationList, ApplicationSheet } from '../../../shared/admin/applicationRows'
import { answerWith, NOTE, panel, SESSION, shellPairs, TODAY } from '../admin'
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

/** The application of the boards, with an offer as long as theirs. */
const SHEET = {
  ...boardApplications[0],
  offerText: 'x'.repeat(1240),
  people: [{ id: contactId(1), name: 'Camille Martin', role: 'Responsable recrutement', isMain: true }],
  steps: [
    { id: 'sent', type: 'sent', happensAt: '2026-12-08T09:12:00+01:00', status: null, interviewFormat: null, contact: 'Camille Martin', note: null, isByMail: true, mailId: boardMails[0]!.id },
    { id: 'created', type: 'created', happensAt: '2026-12-08T09:03:00+01:00', status: null, interviewFormat: null, contact: null, note: null, isByMail: false, mailId: null },
  ],
  letter: { state: 'draft', style: 'site', updatedAt: '2026-12-21T09:20:00+01:00' },
} as unknown as ApplicationSheet

const SHEET_PATH = `applications/${applicationId(1)}`

const sheetPairs: Pair[] = [
  { name: 'way back', board: '.lead2 a', site: page => page.getByRole('main').getByRole('link', { name: 'Candidatures' }) },
  { name: 'status', board: '.lead2 .chip', site: page => page.getByRole('main').getByText('Envoyée', { exact: true }) },
  { name: 'mark', board: '.ub:text("Marquer")', site: page => page.getByRole('button', { name: 'Marquer…' }) },
  { name: 'interview', board: '.ub:text("Entretien")', site: page => page.getByRole('button', { name: 'Entretien' }) },
  { name: 'remove', board: '.ub:text("Supprimer")', site: page => page.getByRole('button', { name: 'Supprimer' }) },
  { name: 'offer', board: '.pn >> nth=0', site: panel('L’offre') },
  { name: 'panel title', board: '.pn h2', site: page => page.getByRole('heading', { name: 'L’offre' }) },
  { name: 'label', board: '.dl dt', site: page => page.getByRole('term') },
  { name: 'value', board: '.dl dd', site: page => page.getByRole('definition') },
  { name: 'address', board: '.dl a >> nth=0', site: page => page.getByRole('link', { name: /carrieres/ }) },
  { name: 'reread', board: '.dl a >> nth=1', site: page => page.getByRole('button', { name: 'Relire' }),
    // A button on the site, a link on the board: the same text at the same place.
    ignored: ['height', 'y'] },
  { name: 'next action', board: '.dl dd >> nth=6', site: page => page.getByRole('definition').nth(6) },
  { name: 'notes', board: '#notes', site: page => page.getByRole('textbox', { name: 'Notes' }) },
  { name: 'sending', board: '.pn >> nth=1', site: panel('Envoi et documents') },
  { name: 'CV', board: '.pn >> nth=1 >> dd >> nth=1', site: page => panel('Envoi et documents')(page).getByRole('definition').nth(1) },
  { name: 'person', board: '.dl a >> nth=3', site: page => page.getByRole('link', { name: 'Camille Martin' }) },
  { name: 'trail', board: '.pn >> nth=2', site: panel('Étapes') },
  { name: 'proposal', board: '.tl li >> nth=0', site: page => page.getByRole('main').getByRole('listitem').first() },
  { name: 'proposal button', board: '.tl .ub', site: page => page.getByRole('link', { name: 'Préparer la relance' }) },
  { name: 'sent mail', board: '.tl li >> nth=2 >> a', site: page => page.getByRole('link', { name: /^Revoir l’e-mail/ }) },
  { name: 'step', board: '.tl li >> nth=3 >> b', site: page => page.getByText('Offre repérée') },
  { name: 'step text', board: '.tl li >> nth=3 >> small', site: page => page.getByText(/candidature créée/) },
]

const LETTERS = 'The letters (#253)'

/** “Lettre” keeps its place on a phone, where it shares the row of “Écrire”: hidden rather than taken out. */
const LETTER_BUTTON = { board: '.acts .ub.pri + .ub', site: '.no-letter' }

/** What the letters will add to the sheet. */
const sheetLater = [
  { board: '.act .ub.pri + .ub', issue: LETTERS },
  { board: '.card + .card .dl dd:nth-of-type(3) a', issue: LETTERS },
  { board: '.tl li:nth-child(2) > a', issue: LETTERS },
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
      { name: 'open', board: '.tb .ub', site: page => page.getByRole('link', { name: 'Ouvrir la candidature Chef de projet IT' }),
        // Its column starts where the texts of the others end, so it moves with the font of the machine.
        ignored: ['x'] },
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
  {
    board: 'AdminCandidature', url: `/admin/candidatures/${applicationId(1)}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [SHEET_PATH]: SHEET }), masks: [NOTE],
    pairs: [...shellPairs, ...sheetPairs], later: sheetLater, maxDifference: 0.01,
  },
  {
    board: 'AdminCandidatureMobile', url: `/admin/candidatures/${applicationId(1)}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [SHEET_PATH]: SHEET }), masks: [NOTE, LETTER_BUTTON],
    pairs: [{ name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) }, ...sheetPairs], later: sheetLater, maxDifference: 0.01,
  },
  {
    // The session ends while he types: the notes keep their text under the dialog.
    board: 'AdminErreur', url: `/admin/candidatures/${applicationId(1)}`, theme: 'light', date: TODAY, masks: [NOTE],
    prepare: async (page) => {
      await answerWith({ ...SESSION, [SHEET_PATH]: SHEET })(page)
      await page.route(`**/api/admin/${SHEET_PATH}`, route => route.request().method() === 'PATCH' ? route.fulfill({ status: 401, json: {} }) : route.fallback())
    },
    act: async (page) => {
      await page.getByRole('textbox', { name: 'Notes' }).pressSequentially(' Rappeler Camille Martin après le 5 janvier.')
      await page.getByRole('dialog').waitFor()
    },
    pairs: [
      { name: 'notes', board: '#notes', site: page => page.locator('textarea') },
      { name: 'dialog', board: 'dialog', site: page => page.getByRole('dialog') },
      { name: 'title', board: 'dialog h2', site: page => page.locator('.admin-dialog .admin-title') },
      { name: 'reassurance', board: 'dialog .ck', site: page => page.locator('.admin-dialog .admin-check') },
      { name: 'button', board: 'dialog .ub', site: page => page.getByRole('dialog').getByRole('button') },
    ],
    later: sheetLater, maxDifference: 0.01,
  },
]
