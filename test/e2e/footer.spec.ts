import { expect, test } from '@playwright/test'

// Spec 01: footer links from social.yaml, legal notice and source code; the site sets no cookie (Spec 17).
test.use({ locale: 'fr-FR' })

test('footer holds the social links, the legal notice and the source code', async ({ page, context }) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  const social = footer.getByRole('list', { name: 'Réseaux' })
  await expect(social.getByRole('link')).toHaveCount(3)
  await expect(social.getByRole('link', { name: /GitHub/ })).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(footer.getByRole('link', { name: 'Mentions légales' })).toHaveAttribute('href', '/mentions-legales')
  await expect(footer.getByRole('link', { name: /Code source/ })).toBeVisible()

  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page).toHaveURL(/\/en$/)
  // Spec 17: the only cookie is the functional language one.
  expect((await context.cookies()).map(cookie => [cookie.name, cookie.value])).toEqual([['lang', 'en']])
})
