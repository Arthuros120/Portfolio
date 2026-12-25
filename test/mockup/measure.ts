import type { Locator, Page } from '@playwright/test'

/** What is compared of one element: the numbers are CSS pixels, the colours sRGB hex values. */
export interface Measure {
  x: number
  y: number
  width: number
  height: number
  font: string
  size: string
  weight: string
  line: string
  radius: string
  border: string
  colour: string
  ground: string
  /** The line of a drawing; `none` for a text or a box. */
  stroke: string
}

/** A name of a measured property. */
export type Property = keyof Measure

/** The parts of an element that the style sheet draws. */
export type Pseudo = '::before' | '::after'

/** Distance accepted between the board and the site, in pixels, for the position and the size. */
export const TOLERANCE = 2

const BOX = ['x', 'y', 'width', 'height'] as const
const STYLE = ['font', 'size', 'weight', 'line', 'radius', 'border', 'colour', 'ground', 'stroke'] as const

/**
 * Measures an element the way both sides are compared.
 * @param target The element; the first one when several match.
 * @param origin The element its position is counted from; the page when absent.
 * @param pseudo The pseudo-element that draws the element's line, when the style sheet does.
 * @returns Its box and its style.
 */
export async function measure(target: Locator, origin?: Locator, pseudo?: Pseudo): Promise<Measure> {
  const start = origin ? await origin.first().evaluate(corner) : { x: 0, y: 0 }
  const found = await target.first().evaluate(readElement, pseudo)
  return { ...found, x: found.x - start.x, y: found.y - start.y }
}

/**
 * Finds the top left corner of an element, in the browser.
 * @param element The element.
 * @returns Its corner.
 */
function corner(element: Element) {
  const { x, y } = element.getBoundingClientRect()
  return { x, y }
}

/**
 * Reads the box and the style of an element, in the browser: it can use nothing from this file.
 * @param element The element.
 * @param pseudo The pseudo-element that draws its line, if any.
 * @returns The measure, its position counted from the window.
 */
function readElement(element: Element, pseudo?: Pseudo): Measure {
  /**
   * Paints layers of colour on one pixel and reads it.
   * @param layers The colours, the lowest first.
   * @param colorSpace The colours the pixel can hold.
   * @returns Red, green, blue and opacity, from 0 to 255.
   */
  const pixel = (layers: string[], colorSpace: PredefinedColorSpace) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d', { colorSpace, willReadFrequently: true })!
    for (const layer of layers) {
      context.fillStyle = layer
      context.fillRect(0, 0, 1, 1)
    }
    return [...context.getImageData(0, 0, 1, 1, { colorSpace }).data] as [number, number, number, number]
  }
  /**
   * Finds what the eye gets from layers of colour, whatever way each was written (`oklch`, `color-mix`, hex).
   * @param layers The colours, the lowest first.
   * @returns The colour as sRGB hex, with its opacity when not opaque, and a mark when a wide-gamut screen shows it
   * more vivid than that hex (README decision 89).
   */
  const paint = (layers: string[]) => {
    const [red, green, blue, alpha] = pixel(layers, 'srgb')
    if (alpha === 0) return 'none'
    const hex = `#${[red, green, blue].map(channel => channel.toString(16).padStart(2, '0')).join('')}`
    if (alpha < 255) return `${hex} at ${Math.round(alpha / 2.55)} %`
    const wide = pixel(layers, 'display-p3')
    const plain = pixel([hex], 'display-p3')
    return wide.some((channel, index) => Math.abs(channel - plain[index]!) > 2) ? `${hex}, more vivid on a wide screen` : hex
  }
  /**
   * Finds what is behind the text: the ground of the element, or of the first ancestor that has one.
   * @returns The colour, or `drawing` when an image or a gradient comes first.
   */
  const ground = () => {
    const layers: string[] = []
    for (let current: Element | null = element; current; current = current.parentElement) {
      const { backgroundColor, backgroundImage } = getComputedStyle(current)
      if (backgroundImage !== 'none') return 'drawing'
      layers.unshift(backgroundColor)
      if (pixel([backgroundColor], 'srgb')[3] === 255) break
    }
    return paint(['#fff', ...layers])
  }
  /**
   * Finds the colour of a line: the stroke of a path, or what shows through the mask of a pseudo-element, as the waves
   * are drawn on the site.
   * @returns The colour, or `none` when the element draws no line.
   */
  const stroke = () => {
    if (pseudo) return paint([getComputedStyle(element, pseudo).backgroundColor])
    return element instanceof SVGElement && style.stroke !== 'none' ? paint([style.stroke]) : 'none'
  }
  const style = getComputedStyle(element)
  const box = element.getBoundingClientRect()
  const borders = (['top', 'right', 'bottom', 'left'] as const).map((side) => {
    const width = Number.parseFloat(style.getPropertyValue(`border-${side}-width`))
    const line = paint([style.getPropertyValue(`border-${side}-color`)])
    // A transparent border only takes room, which the size already tells.
    return width === 0 || line === 'none' ? 'none' : `${width}px ${style.getPropertyValue(`border-${side}-style`)} ${line}`
  })
  // Nuxt UI draws the outline of its buttons with an inner shadow, `<colour> 0px 0px 0px 1px inset`: the eye sees a border.
  const ring = /((?:[a-z-]+\([^)]*\)|#\w+)) 0px 0px 0px (\d+(?:\.\d+)?px) inset/.exec(style.boxShadow)
  const ringColour = ring ? paint([ring[1]!]) : 'none'
  const outline = ring && ringColour !== 'none' ? `${ring[2]} solid ${ringColour}` : 'none'
  // A pill is a pill, written 9999px or 3.35e7px: a radius past half the height changes nothing.
  const radius = Math.min(Number.parseFloat(style.borderTopLeftRadius) || 0, box.height / 2)
  return {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    font: (style.fontFamily.split(',')[0] ?? '').replaceAll('"', ''),
    size: `${Math.round(Number.parseFloat(style.fontSize) * 100) / 100}px`,
    weight: style.fontWeight,
    line: style.lineHeight === 'normal' ? 'normal' : `${Math.round(Number.parseFloat(style.lineHeight) * 10) / 10}px`,
    radius: radius === box.height / 2 && radius > 0 ? 'pill' : `${Math.round(radius * 10) / 10}px`,
    border: borders.every(border => border === 'none') ? outline : new Set(borders).size === 1 ? borders[0]! : borders.join(' / '),
    colour: paint([style.color]),
    ground: ground(),
    stroke: stroke(),
  }
}

/**
 * Compares two measures.
 * @param expected The element on the board.
 * @param found The element on the site.
 * @param ignored The properties left out.
 * @returns One entry per property that differs: its name, the value of the board and the value of the site.
 */
export function compareMeasures(expected: Measure, found: Measure, ignored: readonly Property[] = []) {
  const boxes = BOX.filter(property => Math.abs(expected[property] - found[property]) > TOLERANCE)
    .map(property => ({ property: property as Property, expected: `${Math.round(expected[property] * 10) / 10}px`, found: `${Math.round(found[property] * 10) / 10}px` }))
  const styles = STYLE.filter(property => expected[property] !== found[property])
    .map(property => ({ property: property as Property, expected: expected[property], found: found[property] }))
  return [...boxes, ...styles].filter(({ property }) => !ignored.includes(property))
}

/**
 * Draws the board, the site and what differs between them side by side.
 * @param page An empty page of the browser.
 * @param board The image of the board.
 * @param site The image of the site.
 * @returns The three images as one.
 */
export async function sideBySide(page: Page, board: Buffer, site: Buffer): Promise<Buffer> {
  const [first, second] = [board, site].map(image => `data:image/png;base64,${image.toString('base64')}`)
  await page.setContent(`<style>
    body{margin:0;display:inline-flex;gap:24px;align-items:flex-start;background:#64748b;font:600 20px system-ui;color:#fff}
    figure{margin:12px 0 0;position:relative}figcaption{padding:0 0 8px 8px}img{display:block}
    .stack{position:relative;isolation:isolate;background:#000}.stack img+img{position:absolute;inset:0;mix-blend-mode:difference}
  </style><figure><figcaption>Board</figcaption><img src="${first}"></figure>
  <figure><figcaption>Site</figcaption><img src="${second}"></figure>
  <figure><figcaption>Difference</figcaption><div class="stack"><img src="${first}"><img src="${second}"></div></figure>`)
  return page.locator('body').screenshot()
}
