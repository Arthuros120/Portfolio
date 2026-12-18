import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// WCAG contrast of the text colours on every ground token of main.css (Spec 12: AA in both themes).
const css = readFileSync('app/assets/css/main.css', 'utf8')
const block = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))
const grounds = (selector: string) =>
  Object.fromEntries([...block(selector).matchAll(/--site-(wash|tint|stage|chip): (#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]))

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

// Tailwind v4 slate and sky values used as text by the tokens.
const light = { text: '#314158', muted: '#45556c', primary: '#0069a8' }
const dark = { text: '#e2e8f0', muted: '#90a1b9', primary: '#00bcff' }

describe('design tokens', () => {
  it.each([[':root', light, '#ffffff'], ['.dark', dark, '#0f172b']] as const)('text is AA on every ground of %s', (selector, text, bg) => {
    const all = { bg, ...grounds(selector) }
    expect(Object.keys(all)).toHaveLength(5)
    for (const ground of Object.values(all)) {
      for (const color of Object.values(text)) expect(contrast(color, ground)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
