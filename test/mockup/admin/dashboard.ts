import { boardApplications } from '../../../server/database/boardData'
import type { Dashboard } from '../../../shared/admin/dashboard'
import { answerWith, NOTE, panel, SESSION, shellPairs, TODAY } from '../admin'
import type { Entry, Pair } from '../manifest'

// The dashboard (Spec 28, issue 242), with the rows of the seed.

/**
 * Names an application of the seed.
 * @param rank Its rank, from 1.
 * @returns Its id, its job and its company, and how it left.
 */
function named(rank: number) {
  const { id, jobTitle, company, sentVia, status, nextAction } = boardApplications[rank - 1]!
  return { id, jobTitle, company, sentVia, status, nextAction }
}

const DASHBOARD = {
  followUps: { total: 3, rows: [
    { ...named(1), contact: 'Camille Martin', followUps: 0, since: '2026-12-08T09:12:00+01:00', isClosing: false },
    { ...named(2), contact: 'Sacha Bernard', followUps: 0, since: '2026-12-12T09:00:00+01:00', isClosing: false },
    { ...named(3), contact: 'Alex Dubois', followUps: 1, since: '2026-12-13T09:00:00+01:00', isClosing: false },
  ] },
  answers: { total: 2, rows: [
    { ...named(4), step: { type: 'answered', date: '2026-12-19T09:00:00+01:00', format: null, contact: 'Charlie Petit' } },
    { ...named(5), step: { type: 'interview', date: '2027-01-06T10:00:00+01:00', format: 'video', contact: 'Dominique Leroy' } },
  ] },
  counts: { 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 4 },
  mailsToday: 2, leaving: { contacts: [], moreContacts: 0, applications: 0, letters: 0 }, isPurgeLate: false, cvs: { builtOn: '2026-12-21', files: 8 }, objections: 1,
} as unknown as Dashboard

const pairs: Pair[] = [
  { name: 'title', board: 'h1', site: page => page.getByRole('heading', { level: 1 }) },
  { name: 'follow-ups', board: '.pn >> nth=0', site: panel('À relancer') },
  { name: 'follow-ups count', board: '.pn h2 .n', site: page => panel('À relancer')(page).locator('h2 span') },
  { name: 'row', board: '.rw', site: page => page.getByRole('main').getByRole('listitem') },
  { name: 'job', board: '.rw b', site: page => page.getByText('Chef de projet IT · Entreprise A') },
  { name: 'since', board: '.rw .who > span', site: page => page.getByText(/^Envoyée il y a 13 jours/) },
  { name: 'follow up', board: '.rw .ub', site: page => page.getByRole('link', { name: 'Relancer' }) },
  { name: 'answers', board: '.pn >> nth=1', site: panel('Réponses et entretiens') },
  { name: 'open', board: '.pn >> nth=1 >> .ub', site: page => page.getByRole('link', { name: 'Ouvrir' }) },
  { name: 'note', board: '.pn >> nth=1 >> p', site: page => page.getByText(/^C’est toi qui notes/) },
  { name: 'tile', board: '.tile', site: page => page.getByRole('main').getByRole('navigation').getByRole('link') },
  { name: 'count', board: '.tile b', site: page => page.getByRole('main').getByRole('navigation').locator('b') },
  { name: 'status', board: '.tile span', site: page => page.getByRole('main').getByRole('navigation').locator('span') },
  { name: 'mails', board: '.pn >> nth=2', site: panel('E-mails aujourd’hui') },
  { name: 'cap', board: '.bar', site: page => page.locator('.dashboard__bar') },
  { name: 'sent', board: '.bar i', site: page => page.locator('.dashboard__bar i') },
  { name: 'CVs', board: '.pn >> nth=3', site: panel('CV') },
  { name: 'files', board: '.pn >> nth=3 >> .ub', site: page => page.getByRole('link', { name: 'Voir les huit fichiers' }) },
  { name: 'data', board: '.pn >> nth=4', site: panel('Données') },
  { name: 'retention', board: '.pn >> nth=4 >> .ck', site: page => page.getByText(/^Aucun contact à supprimer/).locator('..') },
]

const lead: Pair = { name: 'day', board: '.lead2', site: page => page.getByText('Lundi 21 décembre 2026') }
const create: Pair = { name: 'new application', board: '.ub.pri', site: page => page.getByRole('button', { name: 'Nouvelle candidature' }) }
const common = { url: '/admin', date: TODAY, prepare: answerWith({ ...SESSION, dashboard: DASHBOARD }), masks: [NOTE], maxDifference: 0.01 }

/** The dashboard, by day, at night and on a phone. */
export const dashboardEntries: Entry[] = [
  { ...common, board: 'AdminTableau', theme: 'light', pairs: [...shellPairs, lead, create, ...pairs] },
  { ...common, board: 'AdminSombre', theme: 'dark', pairs: [...shellPairs, lead, create, ...pairs] },
  { ...common, board: 'AdminMobile', theme: 'light', pairs },
]
