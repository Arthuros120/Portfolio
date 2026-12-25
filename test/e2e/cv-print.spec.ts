import { expect, test } from '@playwright/test'
import { CV_FILES } from '../../shared/cv/files'

// The pages the CVs are printed from (Spec 23): what a browser alone can tell, before the PDF files exist.
for (const file of CV_FILES) {
  test(`the CV ${file.id} fits its sheets, with nothing private and nothing missing`, async ({ page }) => {
    await page.goto(`/print/cv/${file.id}`)
    const cv = page.locator('.cv[data-state=ready]')
    await expect(cv).toHaveAttribute('data-overflow', '0')
    if (file.length === 'one-page') await expect(page.locator('.paper')).toHaveCount(1)
    await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${file.locale}`))
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
    // A French phone number, written with or without spaces; and the marks of a text still to be written (Spec 14).
    await expect(cv).not.toContainText(/(?:\+33|\b0)[ .]?[1-9](?:[ .]?\d{2}){4}/)
    await expect(cv).not.toContainText(/\[(?:TO PROVIDE|PLACEHOLDER|À)/)

    const sizes = await cv.evaluate(root => [...root.querySelectorAll('*')]
      .filter(element => [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
      .map(element => Number.parseFloat(getComputedStyle(element).fontSize) * 0.75))
    // Spec 23, in points: 10.5 for the software that reads CVs; 9.5 on paper, and 9 for its labels.
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(file.style === 'ats' ? 10.5 : 9)
  })
}
