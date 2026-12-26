import { applicationId, boardApplicationContacts, boardApplications, boardContacts, boardLetters, boardMails, contactId } from '../../../server/database/boardData'
import type { ApplicationList, ApplicationSheet } from '../../../shared/admin/applicationRows'
import { answerWith, NOTE, panel, SESSION, shellPairs, tabPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// The applications (Spec 28, issue 239), with the rows of the seed.

/** The first page as the board draws it: seven applications, sorted as the list sorts them, the most pressing first. */
const LIST = {
  next: 'next',
  counts: { 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 4 },
  rows: boardApplications.slice(0, 7).map((application) => {
    const main = boardApplicationContacts.find(({ applicationId, isMain }) => applicationId === application.id && isMain)
    const person = boardContacts.find(({ id }) => id === main?.contactId)
    return {
      ...application,
      // An answer is to be given the day it is noted: the board shows it among what presses.
      nextActionAt: application.status === 'answered' ? '2026-12-21T00:00:00+01:00' : application.nextActionAt,
      contact: person ? `${person.firstName} ${person.lastName}` : null,
      followUps: boardMails.filter(({ applicationId, template }) => applicationId === application.id && template === 'follow-up').length,
    }
  }),
} as unknown as ApplicationList

/** The same with nothing in it. */
const EMPTY: ApplicationList = { rows: [], next: null, counts: { 'to-prepare': 0, 'sent': 0, 'answered': 0, 'interview': 0, 'offer': 0, 'closed': 0 } }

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
  letter: { id: boardLetters[0]!.id, state: 'draft', style: 'site', updatedAt: '2026-12-21T09:20:00+01:00' },
} as unknown as ApplicationSheet

const SHEET_PATH = `applications/${applicationId(1)}`

const sheetPairs: Pair[] = [
  { name: 'way back', board: '.lead2 a', site: page => page.getByRole('main').getByRole('link', { name: 'Candidatures' }) },
  { name: 'position', board: '.lead2 b', site: page => page.getByText('Entreprise A, Nantes, CDI') },
  { name: 'write', board: '.ub:text("Écrire")', site: page => page.getByRole('main').getByRole('link', { name: /^Écrire/ }) },
  { name: 'letter button', board: '.ub:text("Lettre")', site: page => page.getByRole('main').getByRole('button', { name: /^Lettre/ }) },
  { name: 'other actions', board: '.ub.dots', site: page => page.getByRole('button', { name: 'Autres actions' }) },
  { name: 'crossing', board: '.cross', site: page => page.locator('.crossing') },
  { name: 'boat', board: '.cross .bt', site: page => page.locator('.crossing__boat') },
  { name: 'statuses', board: '.cross ol', site: page => page.getByRole('list', { name: 'Statut de la candidature' }) },
  { name: 'status', board: '.cross button', site: page => page.getByRole('list', { name: 'Statut de la candidature' }).getByRole('button') },
  { name: 'status reached', board: '.cross [aria-current] button', site: page => page.getByRole('button', { name: 'Statut actuel : Envoyée' }) },
  { name: 'next', board: '.first', site: page => page.getByRole('region', { name: 'À faire maintenant' }) },
  { name: 'next title', board: '.first h2', site: page => page.getByRole('heading', { name: 'Relancer Camille Martin' }) },
  { name: 'next why', board: '.first .late', site: page => page.getByText('Envoyée il y a 13 jours, toujours sans réponse.') },
  { name: 'answered', board: '.first .ub.out', site: page => page.getByRole('button', { name: 'J’ai eu une réponse' }) },
  { name: 'follow up', board: '.first .ub.pri', site: page => page.getByRole('link', { name: 'Préparer la relance' }) },
  { name: 'trail', board: '.pn >> nth=0', site: panel('Historique') },
  { name: 'panel title', board: '.pn h2', site: page => page.getByRole('heading', { name: 'Historique' }) },
  { name: 'letter link', board: '.tl li >> nth=0 >> a', site: page => page.getByRole('listitem').getByRole('link', { name: 'Ouvrir la lettre' }) },
  { name: 'sent mail', board: '.tl li >> nth=1 >> a', site: page => page.getByRole('link', { name: /^Revoir l’e-mail/ }) },
  { name: 'step', board: '.tl li >> nth=2 >> b', site: page => page.getByText('Annonce repérée') },
  { name: 'step text', board: '.tl li >> nth=2 >> small', site: page => page.getByText(/candidature créée/) },
  { name: 'sending', board: '.pn >> nth=1', site: panel('Envoi et documents') },
  { name: 'CV', board: '.pn >> nth=1 >> dd >> nth=1', site: page => panel('Envoi et documents')(page).getByRole('definition').nth(1) },
  { name: 'person', board: '.pn >> nth=1 >> .dl a >> nth=1', site: page => page.getByRole('link', { name: 'Camille Martin' }) },
  { name: 'offer', board: '.pn >> nth=2', site: panel('L’annonce') },
  { name: 'label', board: '.dl dt', site: page => page.getByRole('term') },
  { name: 'value', board: '.dl dd', site: page => page.getByRole('definition') },
  { name: 'address', board: '.pn >> nth=2 >> .dl a >> nth=0', site: page => page.getByRole('link', { name: /carrieres/ }) },
  { name: 'reread', board: '.pn >> nth=2 >> .dl a >> nth=1', site: page => page.getByRole('button', { name: 'Relire' }),
    // A button on the site, a link on the board: the same text at the same place.
    ignored: ['height', 'y'] },
  { name: 'next action', board: '.pn >> nth=2 >> dd >> nth=6', site: page => panel('L’annonce')(page).getByRole('definition').nth(6) },
  { name: 'notes', board: '#notes', site: page => page.getByRole('textbox', { name: 'Notes' }) },
]

/** The screens of the applications. */
export const applicationEntries: Entry[] = [
  {
    board: 'AdminCandidatures', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, applications: LIST }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs, newPair, ...toolPairs,
      { name: 'list', board: '.tb', site: page => page.getByRole('table') },
      { name: 'column title', board: '.tb thead th', site: page => page.getByRole('columnheader') },
      { name: 'group', board: '.tb .gh th', site: page => page.getByRole('rowheader', { name: /^À faire maintenant/ }) },
      { name: 'last group', board: '.tb tbody:last-child .gh th', site: page => page.getByRole('rowheader', { name: /^Terminées/ }) },
      { name: 'job', board: '.tb td b', site: page => page.getByText('Chef de projet IT', { exact: true }) },
      { name: 'company', board: '.tb td small', site: page => page.getByText('Entreprise A · Nantes · CDI') },
      { name: 'late action', board: '.tb .late', site: page => page.getByText('Relancer', { exact: true }).first() },
      { name: 'since', board: '.tb td:nth-child(2) small', site: page => page.getByText('depuis le 15/12') },
      { name: 'sent', board: '.tb .chip.b', site: page => page.getByRole('button', { name: /^Statut de Chef de projet IT/ }) },
      { name: 'answered', board: '.tb .chip.y', site: page => page.getByRole('button', { name: /Réponse reçue\. Changer$/ }) },
      { name: 'interview', board: '.tb .chip.k', site: page => page.getByRole('button', { name: /Entretien\. Changer$/ }) },
      { name: 'to prepare', board: '.tb .chip.g', site: page => page.getByRole('button', { name: /À préparer\. Changer$/ }) },
      { name: 'sent on', board: '.tb td:nth-child(4)', site: page => page.getByRole('cell', { name: /^08\/12/ }) },
      { name: 'last row', board: '.tb tbody:last-child tr:last-child td', site: page => page.getByRole('row').last().getByRole('cell') },
      { name: 'open', board: '.tb .ub', site: page => page.getByRole('link', { name: 'Ouvrir la candidature Chef de projet IT' }),
        // Its column starts where the texts of the others end, so it moves with the font of the machine.
        ignored: ['x'] },
      ...endPairs,
    ],
  },
  {
    board: 'AdminCandidaturesMobile', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, applications: LIST }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...tabPairs, newPair, ...toolPairs,
      { name: 'card', board: '.it', site: page => page.getByRole('main').getByRole('listitem').getByRole('link') },
      { name: 'job', board: '.it b', site: page => page.getByText('Chef de projet IT', { exact: true }), ignored: ['width'] },
      { name: 'company', board: '.it small', site: page => page.getByText('Entreprise A · Nantes · CDI'), ignored: ['width'] },
      { name: 'group', board: '.gp', site: page => page.getByRole('heading', { name: /^À faire maintenant/ }) },
      { name: 'action', board: '.it .ln', site: page => page.locator('.card__line').first() },
      { name: 'last card', board: '.gps ul:last-child .it', site: page => page.getByRole('main').getByRole('listitem').getByRole('link').last() },
      ...endPairs,
    ],
  },
  {
    board: 'AdminVide', url: '/admin/candidatures', theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, menu: { applications: 0, contacts: 0, letters: 0 }, applications: EMPTY }), masks: [NOTE], maxDifference: 0.01,
    pairs: [
      ...shellPairs, newPair,
      { name: 'empty list', board: '.emp', site: page => page.getByRole('main').locator('section') },
      { name: 'empty title', board: '.emp h2', site: page => page.getByRole('heading', { name: 'Aucune candidature pour l’instant' }) },
      { name: 'empty text', board: '.emp p', site: page => page.getByText('Ajoute la première') },
      { name: 'first one', board: '.emp .ub', site: page => page.getByRole('button', { name: 'Ajouter une candidature' }) },
    ],
  },
  {
    board: 'AdminCandidature', url: `/admin/candidatures/${applicationId(1)}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [SHEET_PATH]: SHEET }), masks: [NOTE],
    pairs: [...shellPairs, ...sheetPairs], maxDifference: 0.01,
  },
  {
    board: 'AdminCandidatureMobile', url: `/admin/candidatures/${applicationId(1)}`, theme: 'light', date: TODAY, prepare: answerWith({ ...SESSION, [SHEET_PATH]: SHEET }), masks: [NOTE],
    pairs: [...tabPairs, { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) }, { name: 'status name', board: '.cross .now', site: page => page.locator('.crossing__now') }, ...sheetPairs], maxDifference: 0.01,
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
    maxDifference: 0.01,
  },
]
