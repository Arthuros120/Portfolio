import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// WCAG contrast of the text colours on every ground token of main.css (Spec 12: AA in both themes).
const css = readFileSync('app/assets/css/main.css', 'utf8')
/**
 * The declarations of one rule of main.css.
 * @param selector The rule's selector.
 * @returns The text of its block.
 */
const block = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))
/**
 * The ground tokens of one theme.
 * @param selector `:root` for light, `.dark` for dark.
 * @returns Each ground's name with its colour.
 */
const grounds = (selector: string) =>
  Object.fromEntries([...block(selector).matchAll(/--site-(wash|tint|stage|chip): (#[0-9a-f]{6})/g)].map(match => [match[1], match[2]]))

/**
 * WCAG relative luminance of a colour.
 * @param hex The colour, as `#rrggbb`.
 * @returns Its luminance, from 0 to 1.
 */
const luminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map(channel => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!
}
/**
 * WCAG contrast ratio of two colours.
 * @param first A colour, as `#rrggbb`.
 * @param second Another colour.
 * @returns The ratio, from 1 to 21.
 */
const contrast = (first: string, second: string) => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((one, other) => other - one)
  return (lighter! + 0.05) / (darker! + 0.05)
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

describe('the blue scale', () => {
  it('is pinned to the sRGB hex of the mockup\'s colour reference (Spec 12)', () => {
    const reference = { 50: '#f0f9ff', 100: '#dff2fe', 200: '#b8e6fe', 300: '#74d4ff', 400: '#00bcff', 500: '#00a6f4', 600: '#0084d1', 700: '#0069a8', 800: '#00598a', 900: '#024a70', 950: '#052f4a' }
    const pinned = Object.fromEntries([...block('@theme static').matchAll(/--color-sky-(\d+): (#[0-9a-f]{6});/g)].map(match => [match[1], match[2]]))
    expect(pinned).toEqual(Object.fromEntries(Object.entries(reference).map(([step, hex]) => [step, hex])))
  })
})
