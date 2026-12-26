import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 02: a wave hides the screen while the page changes. It never shows for an anchor, a dialog or reduced motion.
test.use({ locale: 'fr-FR' })

/** What one frame shows: the wave's phase and which page is under it. */
interface Frame { phase: string, shown: string }

/**
 * Writes down, at each frame, the wave's phase with the title and the language of the page.
 * @param page The Playwright page.
 */
async function record(page: Page) {
  await page.evaluate(() => {
    const frames: Frame[] = []
    Object.assign(window, { frames })
    /** Reads one frame. */
    const read = () => {
      const phase = document.querySelector('.page-wave')?.className.match(/is-(\w+)/)?.[1] ?? 'none'
      frames.push({ phase, shown: `${document.documentElement.lang} ${document.querySelector('h1')?.textContent?.trim()}` })
      requestAnimationFrame(read)
    }
    read()
  })
}

/**
 * Checks that the wave rose, hid the change and went away.
 * @param page The Playwright page.
 */
async function expectHiddenChange(page: Page) {
  await expect(page.locator('.page-wave')).not.toBeAttached({ timeout: 10000 })
  const frames = await page.evaluate(() => (window as unknown as { frames: Frame[] }).frames)
  const before = frames[0]!.shown
  const after = frames.at(-1)!.shown
  expect(after).not.toBe(before)
  expect(frames.some(frame => frame.phase === 'rising')).toBe(true)
  expect(frames.filter(frame => frame.phase === 'rising').every(frame => frame.shown === before)).toBe(true)
  expect(frames.filter(frame => frame.phase === 'falling').every(frame => frame.shown === after)).toBe(true)
}

test('a wave hides the change from the legal notice to the home page, and Back', async ({ page }) => {
  await gotoHydrated(page, '/mentions-legales')
  await record(page)
  await page.locator('main a[href="/"]').first().click()
  await expect(page).toHaveURL(/\/$/)
  await expectHiddenChange(page)

  await page.goBack()
  await expect(page.locator('.page-wave')).toBeAttached()
  await expect(page).toHaveURL(/mentions-legales$/)
  await expect(page.locator('.page-wave')).not.toBeAttached({ timeout: 10000 })
  await expect(page.locator('h1')).toHaveText('Mentions légales')
})

// The links people use first: a plain one loads the whole site again, and then no wave can show.
test('the footer, the menu and the wordmark change the page behind the wave', async ({ page }) => {
  let documents = 0
  page.on('request', request => (documents += request.isNavigationRequest() ? 1 : 0))
  await gotoHydrated(page, '/')
  await record(page)
  await page.getByRole('contentinfo').getByRole('link', { name: 'Mentions légales' }).click()
  await expect(page).toHaveURL(/mentions-legales$/)
  await expectHiddenChange(page)
  await expect(page.locator('#content')).toBeFocused()
  expect(await page.evaluate(() => scrollY)).toBe(0)

  for (const [label, id] of [['Projets', 'projects'], ['Contact', 'contact']] as const) {
    await page.getByRole('banner').getByRole('link', { name: label, exact: true }).click()
    await expect(page.locator('.page-wave')).toBeAttached()
    await expect(page).toHaveURL(new RegExp(`/#${id}$`))
    await expect(page.locator('.page-wave')).not.toBeAttached({ timeout: 10000 })
    const title = page.locator(`#${id} h2`).first()
    await expect(title).toBeFocused()
    await expect(title).toBeInViewport()
    await page.getByRole('contentinfo').getByRole('link', { name: 'Mentions légales' }).click()
    await expect(page).toHaveURL(/mentions-legales$/)
    await expect(page.locator('.page-wave')).not.toBeAttached({ timeout: 10000 })
  }

  await page.getByRole('banner').getByRole('link', { name: 'Arthur Hamelin, retour à la scène' }).click()
  await expect(page.locator('.page-wave')).toBeAttached()
  await expect(page).toHaveURL(/\/$/)
  expect(documents).toBe(1)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the phone menu changes the page behind the wave', async ({ page }) => {
    await gotoHydrated(page, '/mentions-legales')
    await record(page)
    await page.getByRole('button', { name: /menu/i }).click()
    await page.getByRole('dialog').getByRole('link', { name: 'Projets' }).click()
    await expect(page).toHaveURL(/\/#projects$/)
    await expectHiddenChange(page)
    await expect(page.locator('#projects h2')).toBeInViewport()
  })
})

test('the wave hides the change of language', async ({ page }) => {
  await gotoHydrated(page, '/')
  await record(page)
  await page.getByRole('banner').getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/en$/)
  await expectHiddenChange(page)
})

test('the wave that leaves the error page falls on the home page', async ({ page }) => {
  await gotoHydrated(page, '/nulle-part')
  await record(page)
  await page.locator('main a[href="/"]').click()
  await expect(page).toHaveURL(/\/$/)
  await expectHiddenChange(page)
})

test('an anchor and a dialog raise no wave', async ({ page }) => {
  await gotoHydrated(page, '/')
  await record(page)
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Projets' }).click()
  await expect(page.locator('#projects h2')).toBeFocused({ timeout: 4000 })
  await page.locator('#projects a[href*="project="]').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { frames: Frame[] }).frames.every(frame => frame.phase === 'none'))).toBe(true)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the page changes at once, without the wave', async ({ page }) => {
    await gotoHydrated(page, '/mentions-legales')
    await record(page)
    await page.locator('main a[href="/"]').first().click()
    await expect(page.locator('h1')).toContainText('Arthur Hamelin')
    expect(await page.evaluate(() => (window as unknown as { frames: Frame[] }).frames.every(frame => frame.phase === 'none'))).toBe(true)
  })
})
