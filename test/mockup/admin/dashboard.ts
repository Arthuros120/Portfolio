import { boardApplications } from '../../../server/database/boardData'
import type { Dashboard } from '../../../shared/admin/dashboard'
import { answerWith, NOTE, SESSION, shellPairs, tabPairs, TODAY } from '../admin'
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
  { name: 'day', board: '.lead2', site: page => page.getByText(/^Lundi 21 décembre 2026/) },
  { name: 'waiting', board: '.lead2 b', site: page => page.getByText('4 candidatures ont besoin de toi.') },
  { name: 'new application', board: '.ub:text("Nouvelle candidature")', site: page => page.getByRole('button', { name: 'Nouvelle candidature' }) },
  { name: 'first', board: '.first', site: page => page.getByRole('region', { name: 'À faire en premier' }) },
  { name: 'first title', board: '.first h2', site: page => page.getByRole('heading', { name: 'Proposer un créneau' }) },
  { name: 'first why', board: '.first p', site: page => page.getByRole('region', { name: 'À faire en premier' }).locator('p') },
  { name: 'first application', board: '.first p a', site: page => page.getByRole('link', { name: 'Chef de projet digital, Entreprise D' }) },
  { name: 'open', board: '.first .ub.out', site: page => page.getByRole('link', { name: 'Ouvrir la candidature' }) },
  { name: 'write', board: '.first .ub.pri', site: page => page.getByRole('link', { name: 'Écrire' }) },
  { name: 'next', board: '.h >> nth=0', site: page => page.getByRole('heading', { name: /^Ensuite/ }) },
  { name: 'next count', board: '.h span', site: page => page.getByRole('heading', { name: /^Ensuite/ }).locator('span') },
  { name: 'tasks', board: '.todo >> nth=0', site: page => page.getByRole('main').getByRole('list').first() },
  { name: 'task', board: '.todo >> nth=0 >> li', site: page => page.getByRole('main').getByRole('list').first().getByRole('listitem') },
  { name: 'task title', board: '.todo .who a', site: page => page.getByRole('link', { name: 'Relancer Camille Martin' }) },
  { name: 'task why', board: '.todo small', site: page => page.getByText(/^Chef de projet IT, Entreprise A\. Envoyée il y a 13 jours/) },
  { name: 'follow up', board: '.todo .ub', site: page => page.getByRole('link', { name: 'Relancer : Chef de projet IT, Entreprise A' }) },
  { name: 'coming', board: '.h >> nth=1', site: page => page.getByRole('heading', { name: 'À venir' }) },
  { name: 'interview', board: '.todo >> nth=1 >> li', site: page => page.getByRole('main').getByRole('list').nth(1).getByRole('listitem') },
  { name: 'counts', board: '.pipe', site: page => page.getByRole('main').getByRole('navigation').getByRole('list') },
  { name: 'status', board: '.pipe a', site: page => page.getByRole('main').getByRole('navigation').getByRole('link') },
  { name: 'bar', board: '.pipe i', site: page => page.getByRole('main').getByRole('navigation').locator('i') },
  { name: 'count', board: '.pipe b', site: page => page.getByRole('main').getByRole('navigation').locator('b') },
  { name: 'in short', board: '.quiet', site: page => page.getByRole('list', { name: 'En bref' }) },
  { name: 'fact', board: '.quiet li', site: page => page.getByRole('list', { name: 'En bref' }).getByRole('listitem') },
  { name: 'CVs', board: '.quiet a', site: page => page.getByRole('link', { name: 'Tes CV sont à jour (21/12)' }) },
]

const common = { url: '/admin', date: TODAY, prepare: answerWith({ ...SESSION, dashboard: DASHBOARD }), masks: [NOTE], maxDifference: 0.01 }

/** The dashboard, by day, at night and on a phone. */
export const dashboardEntries: Entry[] = [
  { ...common, board: 'AdminTableau', theme: 'light', pairs: [...shellPairs, ...pairs] },
  { ...common, board: 'AdminSombre', theme: 'dark', pairs: [...shellPairs, ...pairs] },
  { ...common, board: 'AdminMobile', theme: 'light', pairs: [...tabPairs, ...pairs] },
]
