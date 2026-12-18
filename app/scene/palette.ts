/**
 * The scene's colours. They live in the design tokens of main.css (`--scene-day-*` and `--scene-night-*`), never in
 * this code: the canvas reads both palettes once, then mixes them while the theme changes (Spec 04: day scene in the
 * light theme, night scene in the dark theme).
 */

/** Lists of colours, by name, with their length. Token `--scene-day-sea-low-3` is `seaLow[2]` by day. */
const COLOUR_LISTS = { sky: 3, sea: 5, seaLow: 5, crew: 4 } as const

/** Single colours. Token `--scene-night-white-cap` is `whiteCap` by night. */
const COLOURS = [
  'whiteCap', 'star', 'sun', 'sunRing', 'coast', 'isle', 'isleShade', 'mill', 'lighthouse', 'lighthouseBand', 'lighthouseCap',
  'lighthouseLamp', 'lighthouseOff', 'beam', 'cloud', 'gull', 'farSail', 'farJib', 'farHull', 'markerOn', 'hatch', 'haze',
  'sail', 'jib', 'hull', 'window', 'flag', 'coat', 'head', 'hat', 'hatBand', 'mac', 'macBase', 'macScreen', 'macText', 'macDot',
  'shade', 'foam', 'wind', 'pointer', 'glow', 'buoy', 'buoyText', 'buoyOnText', 'band', 'lamp', 'pier', 'pierTop', 'pile', 'ghost',
  'rope',
] as const

/** Opacities by day and by night: numbers, not colours, so they stay here. */
const OPACITIES = { whiteCap: [0.95, 0.5], beam: [0.16, 0.22], hatch: [0.13, 0.1], haze: [0.7, 0.14], shade: [0.14, 0.3], wind: [0.7, 0.85], rope: [0.8, 0.8] } as const

type ListName = keyof typeof COLOUR_LISTS
type ColourName = typeof COLOURS[number]
type OpacityName = keyof typeof OPACITIES
type Rgb = [number, number, number]
type Time = 'day' | 'night'

/** Colours as the canvas takes them (CSS strings), with the opacities. */
export type Palette = Record<ListName, string[]> & Record<ColourName, string> & { opacity: Record<OpacityName, number> }

/** One palette as read from the tokens, in channels so it can be mixed. */
interface Channels {
  lists: Record<ListName, Rgb[]>
  colours: Record<ColourName, Rgb>
}

/**
 * The CSS custom property of one colour.
 * @param time Day or night.
 * @param name The colour's name in this file, in camel case.
 * @param index Its place in a list, if it belongs to one.
 * @returns The property's name, such as `--scene-day-sea-low-3`.
 */
function tokenName(time: Time, name: string, index?: number): string {
  const kebab = name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
  return `--scene-${time}-${kebab}${index === undefined ? '' : `-${index + 1}`}`
}

/**
 * Reads a colour written as `#rrggbb` or `#rgb`, as tokens are.
 * @param value The token's value.
 * @returns Its red, green and blue channels; black when the token is missing.
 */
function parseColour(value: string): Rgb {
  const hex = value.trim().replace('#', '')
  const full = hex.length === 3 ? [...hex].map(digit => digit + digit).join('') : hex
  const channels = [0, 2, 4].map(offset => Number.parseInt(full.slice(offset, offset + 2), 16) || 0)
  return channels as Rgb
}

/**
 * Reads one palette from the computed style of the page.
 * @param style The computed style of the root element.
 * @param time Day or night.
 * @returns The palette's channels.
 */
function readChannels(style: CSSStyleDeclaration, time: Time): Channels {
  /**
   * Reads one token.
   * @param name The colour's name.
   * @param index Its place in a list.
   * @returns Its channels.
   */
  const read = (name: string, index?: number) => parseColour(style.getPropertyValue(tokenName(time, name, index)))
  const lists = Object.fromEntries(Object.entries(COLOUR_LISTS)
    .map(([name, length]) => [name, [...Array(length).keys()].map(index => read(name, index))])) as Record<ListName, Rgb[]>
  const colours = Object.fromEntries(COLOURS.map(name => [name, read(name)])) as Record<ColourName, Rgb>
  return { lists, colours }
}

/**
 * Mixes a day colour with its night colour. A colour that darkens loses its red first and its blue last: between day
 * and night, sky and sea go through the blue hour instead of turning grey. A colour that lightens slides straight.
 * @param day The day colour.
 * @param night The night colour.
 * @param darkness How far the night has fallen, from 0 to 1.
 * @returns The mixed colour, as a CSS string.
 */
function mixColour(day: Rgb, night: Rgb, darkness: number): string {
  const darkens = day[0] + day[1] + day[2] > night[0] + night[1] + night[2]
  const factors = darkens ? [darkness ** 0.6, darkness, darkness ** 1.6] : [darkness, darkness, darkness]
  const channels = day.map((channel, index) => Math.round(channel + (night[index]! - channel) * factors[index]!))
  return `rgb(${channels.join(',')})`
}

/**
 * Builds the palette for a moment between day and night.
 * @param day The day palette.
 * @param night The night palette.
 * @param darkness How far the night has fallen, from 0 to 1.
 * @returns The palette.
 */
function mixPalette(day: Channels, night: Channels, darkness: number): Palette {
  const lists = Object.fromEntries(Object.entries(day.lists).map(([name, colours]) =>
    [name, colours.map((colour, index) => mixColour(colour, night.lists[name as ListName][index]!, darkness))]))
  const colours = Object.fromEntries(Object.entries(day.colours).map(([name, colour]) =>
    [name, mixColour(colour, night.colours[name as ColourName], darkness)]))
  const opacity = Object.fromEntries(Object.entries(OPACITIES).map(([name, [dayOpacity, nightOpacity]]) =>
    [name, dayOpacity + (nightOpacity - dayOpacity) * darkness]))
  return { ...lists, ...colours, opacity } as Palette
}

/** Both palettes of the scene, and the mix of the last moment asked for. */
export class PaletteMixer {
  private readonly day: Channels
  private readonly night: Channels
  private lastDarkness = Number.NaN
  private lastPalette: Palette | null = null

  /**
   * Reads both palettes from the tokens of the page.
   * @param root The element whose computed style holds the tokens.
   */
  constructor(root: Element) {
    const style = getComputedStyle(root)
    this.day = readChannels(style, 'day')
    this.night = readChannels(style, 'night')
  }

  /**
   * The palette of a moment, mixed once and kept while the moment does not change.
   * @param darkness How far the night has fallen, from 0 (day) to 1 (night).
   * @returns The palette.
   */
  at(darkness: number): Palette {
    // Full day and full night are mixed once each too: most frames are one or the other.
    const rounded = darkness <= 0.002 ? 0 : darkness >= 0.998 ? 1 : darkness
    if (rounded !== this.lastDarkness || !this.lastPalette) {
      this.lastPalette = mixPalette(this.day, this.night, rounded)
      this.lastDarkness = rounded
    }
    return this.lastPalette
  }
}

/**
 * A colour of the palette with some transparency, for gradients that fade out.
 * @param colour A colour of the palette, as `rgb(r,g,b)`.
 * @param alpha Its opacity, from 0 to 1.
 * @returns The colour as `rgba(r,g,b,alpha)`.
 */
export function withAlpha(colour: string, alpha: number): string {
  return colour.replace('rgb(', 'rgba(').replace(')', `,${alpha})`)
}
