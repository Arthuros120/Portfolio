import { expect, it } from 'vitest'
import { isStandalonePage } from '../../app/utils/standalonePage'

it.each(['/admin', '/admin/contacts', '/print/cv', '/opposition/token', '/en/opposition/token', '/fr/Opposition/token', '//opposition/token'])('%s is never counted', (path) => {
  expect(isStandalonePage(path)).toBe(true)
})

it.each(['/', '/en', '/mentions-legales', '/en/legal-notice', '/administration', '/e2e/modal'])('%s has the frame of the site', (path) => {
  expect(isStandalonePage(path)).toBe(false)
})
