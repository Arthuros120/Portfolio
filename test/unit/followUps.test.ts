import { describe, expect, it } from 'vitest'
import { followUpState } from '../../shared/admin/followUps'
import { nextStatus } from '../../shared/admin/statusRules'

const SENT = { status: 'sent', sentAt: '2026-12-08T09:12:00+01:00', followUps: 0 } as const

describe('followUpState', () => {
  it.each([
    ['the 6th day, late', SENT, '2026-12-14T23:59:00+01:00', 'none'],
    ['the 7th day, from midnight in Paris', SENT, '2026-12-15T00:00:00+01:00', 'due'],
    ['the 8th day', SENT, '2026-12-16T09:00:00+01:00', 'due'],
    ['the 6th day after a follow-up', { ...SENT, followUps: 1, lastFollowUpAt: '2026-12-15T10:00:00+01:00' }, '2026-12-21T10:00:00+01:00', 'none'],
    ['the 7th day after a follow-up', { ...SENT, followUps: 1, lastFollowUpAt: '2026-12-15T10:00:00+01:00' }, '2026-12-22T08:00:00+01:00', 'due'],
    ['the 6th day after two', { ...SENT, followUps: 2, lastFollowUpAt: '2026-12-22T10:00:00+01:00' }, '2026-12-28T10:00:00+01:00', 'none'],
    ['the 7th day after two', { ...SENT, followUps: 2, lastFollowUpAt: '2026-12-22T10:00:00+01:00' }, '2026-12-29T10:00:00+01:00', 'propose-closing'],
    // The night of 28 March 2027 has 23 hours, that of 31 October 25.
    ['the 7th day across the spring change of clocks', { ...SENT, sentAt: '2027-03-25T23:30:00+01:00' }, '2027-04-01T00:10:00+02:00', 'due'],
    ['the 6th day across the autumn change of clocks', { ...SENT, sentAt: '2027-10-28T00:10:00+02:00' }, '2027-11-03T23:50:00+01:00', 'none'],
    ['an answer', { ...SENT, status: 'answered' }, '2027-01-15T09:00:00+01:00', 'none'],
    ['nothing sent', { ...SENT, status: 'to-prepare', sentAt: null }, '2027-01-15T09:00:00+01:00', 'none'],
  ] as const)('%s', (_name, application, now, expected) => {
    expect(followUpState(application, new Date(now))).toBe(expected)
  })
})

describe('nextStatus', () => {
  it('changes for the first e-mail sent from the area, and for nothing else', () => {
    expect(nextStatus({ status: 'to-prepare' }, { type: 'sent', isByMail: true })).toBe('sent')
    expect(nextStatus({ status: 'to-prepare' }, { type: 'sent' })).toBe('to-prepare')
    expect(nextStatus({ status: 'interview' }, { type: 'sent', isByMail: true })).toBe('interview')
    for (const type of ['answered', 'interview', 'follow-up', 'offer'] as const) expect(nextStatus({ status: 'sent' }, { type, isByMail: true })).toBe('sent')
  })
})
