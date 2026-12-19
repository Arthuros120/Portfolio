// Writes app/utils/bands/*.ts: the drawings that open the annex pages (legal notice, then the error pages), taken from
// the mockup boards (docs/mockup/boards). The mockup paints them with its `.il-*` classes and `--il-*` variables; this
// script renames them to the `art-*` classes and `--art-*` variables of PageBand.vue, which maps them on the scene's
// tokens, and cuts the drawing into its top-level shapes so the sailing boat can be the shared SceneBoat component.
// Run `node scripts/page-bands.mjs` after changing a board's drawing or the list below.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

// One entry per band: the board, the text that opens the band's section, and the file name to write.
const bands = [
  { name: 'harbour-office', board: 'Legal', section: '<section class="section pg ml"' },
]

// The mockup's classes and the art-* names they get (PageBand.vue paints them).
const classes = {
  'il': 'page-band__art', 'il-day': 'art-day', 'il-night': 'art-night', 'il-cap': 'art-white-cap', 'il-star': 'art-star', 'il-sun': 'art-sun',
  'il-moon': 'art-moon', 'il-cloud': 'art-cloud', 'il-gull': 'art-gull', 'il-coast': 'art-coast', 'il-isle': 'art-isle',
  'il-isle2': 'art-isle-shade', 'il-mill': 'art-mill', 'il-lh': 'art-lighthouse', 'il-lhb': 'art-lighthouse-band',
  'il-lhc': 'art-lighthouse-cap', 'il-lit': 'art-light', 'il-lamp': 'art-lamp', 'il-ray': 'art-ray', 'il-hull': 'art-hull',
  'il-pin': 'art-buoy', 'il-pinon': 'art-flag', 'il-band': 'art-band', 'il-pier': 'art-pier', 'il-piertop': 'art-pier-top',
  'il-pile': 'art-pile', 'il-tx': 'art-sign', 'il-ln': 'art-line', 'il-rope': 'art-rope', 'il-w': 'art-drift',
  'il-bob': 'art-bob', 'il-bo': 'art-buoy-rock', 'il-spin': 'art-spin', 'il-blink': 'art-blink', 'il-flash': 'art-flash',
  'il-beam': 'art-beam', 'il-a': 'art-moving', 'il-mk': 'art-wake', 'il-hx': 'art-hatch', 'il-halo': 'art-halo',
  'il-h2': 'art-halo-outer', 'm-head': 'art-head', 'm-leg': 'art-leg',
}
// The mockup's variables and the ones PageBand.vue defines, or the site's tokens.
const variables = {
  '--il-sky0': '--art-sky-1', '--il-sky1': '--art-sky-2', '--il-sky2': '--art-sky-3',
  '--il-sea0': '--art-sea-1', '--il-sea1': '--art-sea-2', '--il-sea2': '--art-sea-3', '--il-sea3': '--art-sea-4', '--il-sea4': '--art-sea-5',
  '--il-lo0': '--art-sea-low-1', '--il-lo1': '--art-sea-low-2', '--il-lo2': '--art-sea-low-3', '--il-lo3': '--art-sea-low-4', '--il-lo4': '--art-sea-low-5',
  '--il-hz': '--art-haze', '--il-hzA': '--art-haze-opacity', '--il-band': '--art-band',
  '--s-c2': '--site-crew-2', '--s-c3': '--site-crew-3', '--ac': '--site-accent',
  '--L': '--drift', '--d': '--duration', '--k': '--depth',
}

/**
 * Finds the band's drawing: the first `<svg>` after the section's opening tag.
 * @param board The board's HTML.
 * @param section The text that opens the band's section.
 * @returns The drawing's markup.
 */
function bandSvg(board, section) {
  const start = board.indexOf(section)
  if (start < 0) throw new Error(`section not found: ${section}`)
  const open = board.indexOf('<svg', start)
  return board.slice(open, board.indexOf('</svg>', open) + '</svg>'.length)
}

/**
 * Renames the mockup's classes, variables and ids; fails on a class this script does not know, so a new drawing
 * cannot ship unpainted.
 * @param markup The drawing's markup.
 * @param name The band's name, which prefixes its ids so two drawings never share one.
 * @returns The renamed markup.
 */
function rename(markup, name) {
  return markup
    .replace(/class="([^"]*)"/g, (_match, list) => `class="${list.split(' ').map((item) => {
      if (!classes[item]) throw new Error(`unknown class ${item}: add it to scripts/page-bands.mjs and PageBand.vue`)
      return classes[item]
    }).join(' ')}"`)
    .replace(/(--[\w-]+)(?=[:)])/g, variable => variables[variable] ?? variable)
    .replace(/id="([^"]+)"/g, `id="${name}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`)
}

/**
 * Cuts the inside of the drawing into its top-level elements, by counting opening and closing tags.
 * @param inner The markup between `<svg …>` and `</svg>`.
 * @returns The top-level elements, in order.
 */
function topLevel(inner) {
  const parts = []
  let depth = 0
  let start = 0
  for (const tag of inner.matchAll(/<(\/?)[a-zA-Z][^>]*?(\/?)>/g)) {
    if (tag[1]) depth--
    else if (!tag[2]) depth++
    if (depth === 0) {
      parts.push(inner.slice(start, tag.index + tag[0].length).trim())
      start = tag.index + tag[0].length
    }
  }
  return parts.filter(Boolean)
}

/**
 * Writes a text as a single-quoted string, the repository's style.
 * @param text The text.
 * @returns The string literal.
 */
function quoted(text) {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`
}

/**
 * Turns one top-level element into a band part: the moored sailing boat becomes a marker for SceneBoat, the rest
 * stays markup.
 * @param part The element's markup.
 * @returns A string, or the boat's placement.
 */
function toPart(part) {
  if (!part.includes('href="#s-boat"')) return quoted(part)
  const [, transform] = part.match(/^<g transform="([^"]+)">/)
  const [, motion] = part.match(/<g class="([^"]+)"/)
  return `{ boat: { transform: ${quoted(transform)}, motion: ${quoted(motion)} } }`
}

for (const band of bands) {
  const board = readFileSync(new URL(`../docs/mockup/boards/${band.board}.dc.html`, import.meta.url), 'utf8')
  const svg = rename(bandSvg(board, band.section), band.name)
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1]
  const inner = svg.slice(svg.indexOf('>') + 1, -'</svg>'.length)
  const parts = topLevel(inner).map(toPart)
  const file = `// Generated by scripts/page-bands.mjs from the mockup board ${band.board}: do not edit by hand.
import type { PageBandArt } from './types'

export default {
  viewBox: '${viewBox}',
  parts: [
    ${parts.join(',\n    ')},
  ],
} satisfies PageBandArt
`
  mkdirSync(new URL('../app/utils/bands/', import.meta.url), { recursive: true })
  writeFileSync(new URL(`../app/utils/bands/${band.name}.ts`, import.meta.url), file)
  console.log(`${band.name}: ${parts.length} parts, ${file.length} bytes`)
}
