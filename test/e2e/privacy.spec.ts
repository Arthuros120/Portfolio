import { expect, test } from '@playwright/test'
import { CARD_PATH } from '../../shared/visitOrigins'
import { gotoHydrated } from './hydrated'

// Spec 17 / issue 44: the site calls no third party (Umami runs in production builds only) and sets no cookie but `lang`.
test.use({ locale: 'fr-FR' })

test('a visit asks nothing of another site and leaves only the language cookie', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const elsewhere: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.origin !== origin) elsewhere.push(url.origin)
  })
  await gotoHydrated(page, '/')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Mentions légales' }).click()
  await expect(page).toHaveURL(/\/mentions-legales$/)
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/en\/legal-notice$/)
  expect(elsewhere).toEqual([])
  expect((await context.cookies()).map(cookie => cookie.name)).toEqual(['lang'])
})

test('the origin of a visit leaves the address once the page is ready, an open project stays', async ({ page }) => {
  await gotoHydrated(page, '/?project=monorga&utm_source=cv&utm_medium=pdf&utm_campaign=application')
  await expect(page).toHaveURL(/\/\?project=monorga$/)
  await expect(page.getByRole('dialog')).toBeVisible()
  await gotoHydrated(page, '/?utm_source=linkedin#projects')
  await expect(page).toHaveURL(/\/#projects$/)
})

test('the address of the printed business card leads to the home page with its origin', async ({ request }) => {
  const answer = await request.get(CARD_PATH, { maxRedirects: 0 })
  expect(answer.status()).toBe(302)
  expect(answer.headers().location).toBe('/?utm_source=card&utm_medium=print&utm_campaign=profile')
})
