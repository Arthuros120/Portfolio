import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

// What a browser moves without painting again (issue 230); `opacity` fades on the same terms.
const CHEAP = new Set(['transform', 'translate', 'rotate', 'scale', 'opacity', 'animation-timing-function'])
// The loops of Nuxt UI's progress bar, in its style sheet although the site has no such bar.
const UNUSED = /^(carousel|elastic|swing)\b/
const FOLDER = '.output/public/_nuxt'

/**
 * The properties each `@keyframes` of a style sheet animates.
 * @param css The style sheet, as built.
 * @returns The properties of each animation, by name.
 */
function keyframesOf(css: string): Map<string, Set<string>> {
  const animations = new Map<string, Set<string>>()
  for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)) {
    const properties = [...body!.matchAll(/[{;]([\w-]+):/g)].map(match => match[1]!)
    animations.set(name!, new Set(properties))
  }
  return animations
}

test('no endless animation repaints the page', () => {
  const css = readdirSync(FOLDER).filter(file => file.endsWith('.css')).map(file => readFileSync(join(FOLDER, file), 'utf8')).join('\n')
  const animations = keyframesOf(css)
  const endless = new Set([...css.matchAll(/animation(?:-name)?:([^;}]*\binfinite\b[^;}]*)/g)]
    .flatMap(match => match[1]!.split(/[\s,]+/)).filter(word => animations.has(word) && !UNUSED.test(word)))
  // The reading itself works: the scene's bubbles hop on and on.
  expect([...endless].some(name => name.startsWith('scene-bubble-hop'))).toBe(true)
  const costly = [...endless].flatMap(name =>
    [...animations.get(name)!].filter(property => !CHEAP.has(property)).map(property => `${name}: ${property}`))
  expect(costly).toEqual([])
})
