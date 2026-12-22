import { expect, test, type Page } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 13 / #19: accessibility panel, persisted, applied before first paint, reset.
test.use({ locale: 'fr-FR', viewport: { width: 1280, height: 800 } })

/**
 * Reads the load status of the dyslexia face's regular weight, the one the setting uses.
 * @param page The page under test.
 * @returns The FontFace status: unloaded, loading, loaded or error.
 */
function dyslexiaFaceStatus(page: Page) {
  return page.evaluate(() => [...document.fonts]
    .find(face => face.family.replace(/"/g, '') === 'Atkinson Hyperlegible' && face.weight === '400')?.status ?? 'missing')
}

test('settings apply, persist before first paint, reflow the header and reset', async ({ page }) => {
  // Several reloads of the full home page: WebKit on CI went past the default 30 s on PR 188 and 190.
  test.slow()
  await gotoHydrated(page, '/')
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible()
  expect(await dyslexiaFaceStatus(page)).toBe('unloaded')

  await page.getByRole('button', { name: 'Accessibilité' }).click()
  const panel = page.getByRole('dialog', { name: 'Accessibilité' })
  await panel.getByRole('switch', { name: /dyslexie/ }).click()
  await panel.getByRole('button', { name: 'Très grande taille' }).click()
  await panel.getByRole('switch', { name: 'Contraste renforcé' }).click()
  await panel.getByRole('switch', { name: /Animations réduites/ }).click()
  const html = page.locator('html')
  await expect(html).toHaveClass(/\bdys\b/)
  await expect(html).toHaveClass(/\bfs2\b/)
  await expect(html).toHaveClass(/\bhc\b/)
  await expect(html).toHaveClass(/\breduce-motion\b/)
  // The dyslexia face loads only now: from the bundled file, or from the system where it is installed (the
  // @font-face lists local() first), so the check reads the face's status, not the network (issue 126).
  // At 125 % the header folds into its menu.
  await expect.poll(() => dyslexiaFaceStatus(page)).toBe('loaded')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeHidden()

  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { firstClass: string }).firstClass = document.documentElement.className
    }, { once: true })
  })
  await page.reload()
  const first = await page.evaluate(() => (window as unknown as { firstClass: string }).firstClass)
  expect(first).toMatch(/\bdys\b.*\bfs2\b|\bfs2\b.*\bdys\b/)

  await page.getByRole('button', { name: 'Accessibilité' }).click()
  await page.getByRole('button', { name: 'Réinitialiser les réglages' }).click()
  await expect(html).not.toHaveClass(/\b(dys|fs2|hc|reduce-motion)\b/)
})

test('the dyslexia face is not downloaded by default', async ({ page }) => {
  const fonts: string[] = []
  page.on('request', request => request.url().includes('.woff2') && fonts.push(request.url()))
  await gotoHydrated(page, '/')
  await page.waitForLoadState('networkidle')
  expect(fonts.length).toBeLessThanOrEqual(1)
})
