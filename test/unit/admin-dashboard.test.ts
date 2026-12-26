import { describe, expect, it } from 'vitest'
import type { AnswerRow, FollowUpRow } from '../../shared/admin/dashboard'
import { answerText, dashboardTasks, leavingText, waitingText } from '../../app/utils/adminDashboard'
import { translate, wordsOn } from './adminWords'

const words = wordsOn('2026-12-21')
const NOW = new Date('2026-12-21T09:30:00+01:00')
const SENT = { followUps: 0, since: '2026-12-08T09:12:00+01:00', isClosing: false, contact: 'Camille Martin', sentVia: 'site-mail' } as FollowUpRow
const ANSWERED = { status: 'answered', nextAction: 'Proposer un créneau', step: { type: 'answered', date: '2026-12-19T09:00:00+01:00', format: null, contact: null } } as AnswerRow
const interview = { type: 'interview', date: '2027-01-06T10:00:00+01:00', format: 'video', contact: 'Dominique Leroy' } as const

describe('an application that waits', () => {
  it.each<[string, Partial<FollowUpRow>]>([
    ['Envoyée il y a 13 jours à Camille Martin, sans réponse', {}],
    ['Envoyée il y a 13 jours par e-mail, sans réponse', { contact: null }],
    ['Envoyée il y a 13 jours par le site carrière, sans réponse', { sentVia: 'form' }],
    ['Envoyée il y a 13 jours, sans réponse', { sentVia: null }],
    ['Relancée il y a 8 jours : dernière relance possible', { followUps: 1, since: '2026-12-13T09:00:00+01:00' }],
    ['Relancée deux fois, la dernière il y a 7 jours : à terminer ?', { followUps: 2, since: '2026-12-14T09:00:00+01:00', isClosing: true }],
  ])('says “%s”', (text, change) => {
    expect(waitingText({ ...SENT, ...change }, words)).toBe(text)
  })
})

describe('an answer', () => {
  it.each<[string, Partial<AnswerRow>]>([
    ['Réponse reçue le 19/12 · à faire : proposer un créneau', {}],
    ['Réponse reçue le 19/12', { nextAction: null }],
    ['Réponse reçue · à faire : proposer un créneau', { step: null }],
    ['Entretien en visio le 06/01 à 10:00, avec Dominique Leroy', { step: interview }],
    ['Entretien le 06/01', { step: { ...interview, format: null, contact: null, date: '2027-01-06T00:00:00+01:00' } }],
    ['Entretien en visio le 18/12 à 10:00, avec Dominique Leroy · à faire : remercier', { step: { ...interview, date: '2026-12-18T10:00:00+01:00' }, nextAction: 'Remercier' }],
  ])('says “%s”', (text, change) => {
    expect(answerText({ ...ANSWERED, ...change }, NOW, words)).toBe(text)
  })
})

it('counts what is deleted with the people', () => {
  expect(leavingText({ contacts: [], moreContacts: 0, applications: 2, letters: 1 }, translate)).toBe('2 candidatures et 1 lettre')
  expect(leavingText({ contacts: [], moreContacts: 0, applications: 0, letters: 0 }, translate)).toBe('')
  expect(leavingText({ contacts: [], moreContacts: 3, applications: 2, letters: 1 }, translate)).toBe('3 autres contacts, 2 candidatures et 1 lettre')
})

describe('what the dashboard asks for', () => {
  const application = { id: 'a1', jobTitle: 'Chef de projet IT', company: 'Entreprise A' }
  const answered = { ...ANSWERED, ...application, id: 'a2', step: { ...ANSWERED.step!, contact: 'Camille Martin' } } as AnswerRow
  const coming = { ...ANSWERED, ...application, id: 'a3', status: 'interview', nextAction: null, step: interview } as AnswerRow
  const waiting = { ...SENT, ...application } as FollowUpRow
  const closing = { ...waiting, id: 'a4', followUps: 2, isClosing: true } as FollowUpRow
  const { tasks, coming: interviews } = dashboardTasks({ answers: { rows: [coming, answered], more: 0 }, followUps: { rows: [waiting, closing], more: 0 } }, NOW, words)

  it('puts the answers before the follow-ups', () => {
    expect(tasks.map(task => task.title)).toEqual(['Proposer un créneau', 'Relancer Camille Martin', 'Toujours sans nouvelles de Camille Martin'])
  })

  it('says what each is about, and why', () => {
    expect(tasks[0]).toMatchObject({ about: 'Chef de projet IT, Entreprise A', why: 'Réponse reçue le 19/12', action: { label: 'Écrire', to: '/admin/candidatures/a2/ecrire' } })
    expect(tasks[1]).toMatchObject({ why: 'Envoyée il y a 13 jours à Camille Martin, sans réponse', action: { label: 'Relancer' } })
    expect(tasks[2]!.action).toMatchObject({ label: 'Terminer', to: '/admin/candidatures/a4' })
  })

  it('keeps the interviews to come apart', () => {
    expect(interviews).toMatchObject([{ id: 'a3', title: 'Entretien en visio le 06/01 à 10:00', why: 'avec Dominique Leroy' }])
  })
})
