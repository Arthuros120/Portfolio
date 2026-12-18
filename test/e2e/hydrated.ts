import type { Page } from '@playwright/test'

/** Opens a page and waits until Vue has mounted the app, so controls answer the keyboard. */
export async function gotoHydrated(page: Page, url: string) {
  await page.goto(url)
  await page.waitForFunction(() => Boolean((document.querySelector('#__nuxt') as { __vue_app__?: unknown } | null)?.__vue_app__))
}
