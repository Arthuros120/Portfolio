// Writes app/assets/svg/bands/*.svg: the drawings that open the annex pages (legal notice, then the error pages), taken from
// the mockup boards (docs/mockup/boards). The mockup paints them with its `.il-*` classes and `--il-*` variables; this
// script renames them to the `art-*` classes and `--art-*` variables of PageBand.vue, which maps them on the scene's
// tokens, and puts the scene's sailing boat (app/assets/svg/boat.svg) where the mockup uses its symbol. Each file is a
// complete drawing: the site inlines it with nuxt-svgo, the static error pages read it as it is.
// Run `node scripts/page-bands.mjs` after changing a board's drawing or the list below.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

// One entry per band: the board, the text that opens the band's section, and the file name to write.
// The error board draws its four bands one after the other: 404, 500, 403, 503.
const errorSection = '<section class="section pg er"'
const bands = [
  { name: 'harbour-office', board: 'Legal', section: '<section class="section pg ml"', index: 0 },
  { name: 'lost-bearings', board: 'Erreur', section: errorSection, index: 0 },
  { name: 'damage-aboard', board: 'Erreur', section: errorSection, index: 1 },
  { name: 'restricted-waters', board: 'Erreur', section: errorSection, index: 2 },
  { name: 'dry-dock', board: 'Erreur', section: errorSection, index: 3 },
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
  'il-dial': 'art-dial', 'il-ndl': 'art-needle', 'il-ndl-n': 'art-needle-north', 'il-ndl-s': 'art-needle-south',
  'il-heel': 'art-heel', 'il-roll': 'art-roll', 'il-ghost': 'art-ghost', 'il-ln2': 'art-pile-line', 'il-st1': 'art-storm-1',
  'il-st2': 'art-storm-2', 'il-sail': 'art-sail', 'il-skf': 'art-sky-flash', 'il-zap': 'art-zap', 'il-rn': 'art-rain',
  'il-spl': 'art-splash', 'il-z': 'art-bolt', 'il-zc': 'art-bolt-core', 'il-zf': 'art-bolt-foam', 'il-zs': 'art-bolt-spray',
  'il-zr': 'art-bolt-ray', 'b-boom': 'art-boom', 'b-flag': 'art-flag', 'b-hull': 'art-hull', 'b-jib': 'art-jib',
  'b-win': 'art-window',
}
// The mockup's variables and the ones PageBand.vue defines, or the site's tokens.
const variables = {
  '--il-sky0': '--art-sky-1', '--il-sky1': '--art-sky-2', '--il-sky2': '--art-sky-3',
  '--il-sea0': '--art-sea-1', '--il-sea1': '--art-sea-2', '--il-sea2': '--art-sea-3', '--il-sea3': '--art-sea-4', '--il-sea4': '--art-sea-5',
  '--il-lo0': '--art-sea-low-1', '--il-lo1': '--art-sea-low-2', '--il-lo2': '--art-sea-low-3', '--il-lo3': '--art-sea-low-4', '--il-lo4': '--art-sea-low-5',
  '--il-hz': '--art-haze', '--il-hzA': '--art-haze-opacity', '--il-band': '--art-band',
  '--s-c2': '--site-crew-2', '--s-c3': '--site-crew-3', '--ac': '--site-accent',
  '--L': '--drift', '--d': '--duration', '--k': '--depth', '--fx': '--fall-x', '--fy': '--fall-y',
  '--il-st2': '--art-storm-2', '--s-c1': '--site-crew-1', '--s-foam': '--art-foam', '--s-pile': '--art-pile',
  '--s-sail': '--art-sail', '--s-sun': '--art-sun',
}

/**
 * Finds the band's drawing: the first `<svg>` after the section's opening tag.
 * @param board The board's HTML.
 * @param section The text that opens the band's section.
 * @param index Which drawing of the section, from 0.
 * @returns The drawing's markup.
 */
function bandSvg(board, section, index) {
  const start = board.indexOf(section)
  if (start < 0) throw new Error(`section not found: ${section}`)
  let open = board.indexOf('<svg', start)
  for (let skipped = 0; skipped < index; skipped++) open = board.indexOf('<svg', board.indexOf('</svg>', open))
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

// The boat, placed in each band with its own size and view box.
const boat = readFileSync(new URL('../app/assets/svg/boat.svg', import.meta.url), 'utf8')
  .replace(/<!--[\s\S]*?-->/g, '').trim()
  .replace(/<svg xmlns="[^"]+" /, '<svg x="-60" y="-150" width="124" height="164" ')

/**
 * Puts the boat in a top-level element that holds the mockup's boat symbol; other elements stay as they are.
 * @param part The element's markup.
 * @returns The markup.
 */
function withBoat(part) {
  return part.replace(/<use [^>]*href="#s-boat"[^>]*?(\/>|><\/use>)/, boat)
}

for (const band of bands) {
  const board = readFileSync(new URL(`../docs/mockup/boards/${band.board}.dc.html`, import.meta.url), 'utf8')
  const svg = rename(bandSvg(board, band.section, band.index), band.name)
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1]
  const [, , width, height] = viewBox.split(' ').map(Number)
  const inner = svg.slice(svg.indexOf('>') + 1, -'</svg>'.length)
  // The band is as tall as the view box in CSS pixels on wide screens (bands.css reads both variables).
  const file = `<!-- Generated by scripts/page-bands.mjs from the mockup board ${band.board}: do not edit by hand. -->
<svg xmlns="http://www.w3.org/2000/svg" class="page-band__art" viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" style="--band-ratio: ${width} / ${height}; --band-height: ${height / 16}rem" aria-hidden="true" focusable="false">${topLevel(inner).map(withBoat).join('')}</svg>
`
  mkdirSync(new URL('../app/assets/svg/bands/', import.meta.url), { recursive: true })
  writeFileSync(new URL(`../app/assets/svg/bands/${band.name}.svg`, import.meta.url), file)
  console.log(`${band.name}: ${file.length} bytes`)
}
