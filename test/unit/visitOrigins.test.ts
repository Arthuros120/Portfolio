import { expect, it } from 'vitest'
import { siteLinkFrom, withoutOrigin } from '../../shared/visitOrigins'

it('tags the link of a document by its kind alone', () => {
  expect(siteLinkFrom('cv')).toBe('https://arthurhamelin.fr/?utm_source=cv&utm_medium=pdf&utm_campaign=application')
  expect(siteLinkFrom('letter')).toBe('https://arthurhamelin.fr/?utm_source=letter&utm_medium=pdf&utm_campaign=application')
})

it('takes its own tag out of an address, and leaves any other address alone', () => {
  expect(siteLinkFrom('email', '/en')).toBe('https://arthurhamelin.fr/en?utm_source=email&utm_medium=email&utm_campaign=application')
  expect(withoutOrigin(siteLinkFrom('email', '/en'))).toBe('https://arthurhamelin.fr/en')
  expect(withoutOrigin('https://www.linkedin.com/in/someone?trk=a')).toBe('https://www.linkedin.com/in/someone?trk=a')
})
