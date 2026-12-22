import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The contact port (#38, Spec 09): a mailto with its draft, the availability date then its countdown, the boat that
// sails in after the travel. No form anywhere.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the static page shows the date, not a day count, and a mailto with an encoded subject and body', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#contact')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(/^Prochaine escale.:.chez vous.\?$/)
    await expect(section.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/)
    await expect(section).toContainText('En mission jusqu’au')
    await expect(section).not.toContainText('Disponible dans')
    await expect(section.getByRole('list', { name: 'Types de contrat' }).getByRole('listitem')).toHaveText(['Intérim', 'Freelance', 'CDD', 'CDI'])
    const write = section.getByRole('link', { name: 'Écrire un e-mail' })
    await expect(write).toHaveAttribute('href', /^mailto:[^?\s]+@[^?\s]+\?subject=Prise%20de%20contact%20depuis%20votre%20portfolio&body=Bonjour%20Arthur%2C%0A%0A/)
    await expect(page.locator('form')).toHaveCount(0)
  })
})

test('after hydration: the countdown, then the draft and the bottle on “Écrire un e-mail”', async ({ page }) => {
  await gotoHydrated(page, '/')
  const section = page.locator('#contact')
  // The section hydrates at its first use (Spec 18 TBT budget): the pointer over it is enough.
  await section.getByRole('heading', { level: 2 }).hover()
  await expect(section).toContainText(/Disponible (dans \d+ jours?|dès maintenant)\./)
  // The mail app is not opened during the test: the draft in the page is what is checked.
  await page.evaluate(() => document.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a[href^="mailto:"]')) event.preventDefault()
  }))
  await section.getByRole('link', { name: 'Écrire un e-mail' }).click()
  await expect(section).toContainText('Votre messagerie s’ouvre sur ce brouillon')
  await expect(section.locator('dd').nth(1)).toHaveText('Prise de contact depuis votre portfolio')
  await expect(section.locator('.port')).toHaveClass(/port--sent/)
})

test('the travel to the contact brings the boat into the port', async ({ page }) => {
  await gotoHydrated(page, '/')
  await expect(page.locator('#contact .port')).not.toHaveClass(/port--away|port--arriving/)
  await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
  await expect(page.locator('#contact .port')).toHaveClass(/port--away/)
  // The full home page: crossing it renders every section skipped by content-visibility, and WebKit on CI took more
  // than 4 s to land.
  await expect(page.locator('#contact h2')).toBeFocused({ timeout: 10000 })
  await expect(page.locator('#contact .port')).toHaveClass(/port--arriving/)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the boat is already moored', async ({ page }) => {
    await gotoHydrated(page, '/')
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
    await expect(page.locator('#contact h2')).toBeFocused()
    await expect(page.locator('#contact .port')).not.toHaveClass(/port--away|port--arriving/)
  })
})
