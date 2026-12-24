import { clamp, TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillRoundRect } from '../shared/shapes'

/** How the line of a period is made. */
export type Mode = 'rope' | 'chain' | 'quay'

/** The sizes shared by every line of a row, from the gap between two lines. */
export interface Sizes {
  gap: number
  endSize: number
  medalRadius: number
  buoyScale: number
  fontSize: number
  floatStep: number
  floatRadius: number
  linkStep: number
  postStep: number
  postHeight: number
  arrowWidth: number
}

/** The water a line floats in: calm, under the trough of its row's waves, rocking with them more softly. */
export interface Water {
  row: number
  rest: number
  amplitude: number
  waveNumber: number
  phase: number
}

/** One line, ready to draw. */
export interface Line {
  index: number
  mode: Mode
  open: boolean
  current: boolean
  alpha: number
  colour: string
  depth: number
  /** Where it leaves its marker, where it starts floating, where its rope or chain stops and where its end piece sits. */
  anchorX: number
  anchorY: number
  start: number
  stop: number
  end: number
  finish: number
  medalX: number
  dives: boolean
  label: Label
}

/** The words written in a line, which cut it. */
export interface Label {
  text: string
  x: number
  width: number
  alpha: number
  arrow: boolean
}

/**
 * Height of a line in its water.
 * @param water The water.
 * @param x A place on the screen.
 * @param depth The line's depth under the water's rest.
 * @returns Its height.
 */
export function heightAt(water: Water, x: number, depth: number): number {
  return water.rest + depth - water.amplitude * Math.cos((x - water.phase) * water.waveNumber)
}

/**
 * Slope of a line in its water.
 * @param water The water.
 * @param x A place on the screen.
 * @returns Its slope.
 */
export function slopeAt(water: Water, x: number): number {
  return water.amplitude * water.waveNumber * Math.sin((x - water.phase) * water.waveNumber)
}

/**
 * Whether a place of the line is hidden behind its words.
 * @param line The line.
 * @param x The place.
 * @returns True behind the words.
 */
export function hidden(line: Line, x: number): boolean {
  return line.label.alpha > 0 && x > line.label.x - 6 && x < line.label.x + line.label.width + 6
}

/**
 * The rope of a student job: from the buoy it dives, then runs to the right, held up by its floats.
 * @param context The canvas.
 * @param view The scene.
 * @param line The line.
 * @param water Its water.
 * @param sizes The sizes.
 */
export function drawRope(context: Context, view: SceneView, line: Line, water: Water, sizes: Sizes): void {
  const width = view.geometry.width
  const floatY = heightAt(water, line.start, line.depth)
  context.lineWidth = line.current ? 1.5 : 1.1
  context.globalAlpha = line.alpha * 0.55
  context.beginPath()
  if (line.dives) {
    context.moveTo(line.anchorX, line.anchorY)
    context.quadraticCurveTo(line.anchorX, floatY, line.start, floatY)
  }
  const { label } = line
  const pieces = label.alpha > 0 ? [[line.start, label.x - 5], [label.x + label.width + 5, line.end]] : [[line.start, line.end]]
  for (const [from, to] of pieces as [number, number][]) {
    const left = Math.max(from, -12)
    const right = Math.min(to, width + 12)
    if (right <= left) continue
    context.moveTo(left, heightAt(water, left, line.depth))
    for (let x = left + 8; x < right; x += 8) context.lineTo(x, heightAt(water, x, line.depth))
    context.lineTo(right, heightAt(water, right, line.depth))
  }
  context.stroke()
  const radius = sizes.floatRadius * (line.current ? 1.3 : 1)
  const skipped = Math.max(0, Math.ceil((-12 - line.start) / sizes.floatStep - 0.5))
  context.globalAlpha = line.alpha
  context.beginPath()
  for (let x = line.start + (skipped + 0.5) * sizes.floatStep; x < line.stop - radius && x < width + 12; x += sizes.floatStep) {
    if (hidden(line, x)) continue
    const y = heightAt(water, x, line.depth)
    context.moveTo(x + radius, y)
    context.arc(x, y, radius, 0, TAU)
  }
  context.fill()
}

/**
 * One link of a chain: seen from the front (a ring) or edge-on (a bar), along its direction.
 * @param context The canvas, in a path.
 * @param place Its centre.
 * @param angle Its direction.
 * @param edgeOn Seen edge-on.
 * @param link The sizes of a link: half-length, half-height, half-bar.
 * @param link.across Half its length.
 * @param link.up Half its height.
 * @param link.bar Half its bar.
 */
function traceLink(context: Context, place: [number, number], angle: number, edgeOn: boolean, link: { across: number, up: number, bar: number }): void {
  const [x, y] = place
  if (edgeOn) {
    const [dx, dy] = [Math.cos(angle) * link.bar, Math.sin(angle) * link.bar]
    context.moveTo(x - dx, y - dy)
    context.lineTo(x + dx, y + dy)
    return
  }
  context.moveTo(x + Math.cos(angle) * link.across, y + Math.sin(angle) * link.across)
  context.ellipse(x, y, link.across, link.up, angle, 0, TAU)
}

/**
 * The chain of an education step or an internship: a link seen from the front, a link edge-on, and so on. The links
 * belong to the line, not to the screen, so they do not slide as the view moves on. It falls from the buoy in a curve,
 * then runs to the right.
 * @param context The canvas.
 * @param view The scene.
 * @param line The line.
 * @param water Its water.
 * @param sizes The sizes.
 */
export function drawChain(context: Context, view: SceneView, line: Line, water: Water, sizes: Sizes): void {
  const step = sizes.linkStep
  const link = { across: step * 0.62, up: step * 0.36, bar: step * 0.5 }
  const floatY = heightAt(water, line.start, line.depth)
  const fall = line.dives ? Math.max(2, Math.round((Math.hypot(line.start - line.anchorX, floatY - line.anchorY) * 1.12) / step)) : 0
  const skipped = Math.max(0, Math.ceil((-14 - line.start) / step - 0.5))
  context.globalAlpha = line.current ? 1 : line.alpha * 0.8
  for (const edgeOn of [false, true]) {
    const pass = edgeOn ? 1 : 0
    context.lineWidth = edgeOn ? Math.max(1.3, step * 0.27) : Math.max(1, step * 0.17)
    context.beginPath()
    for (let piece = pass; piece < fall; piece += 2) {
      const share = (piece + 0.5) / fall
      const rest = 1 - share
      const x = line.anchorX + (line.start - line.anchorX) * share * share
      const y = line.anchorY + (floatY - line.anchorY) * (1 - rest * rest)
      const angle = Math.atan2(2 * rest * (floatY - line.anchorY), 2 * share * (line.start - line.anchorX))
      traceLink(context, [x, y], angle, edgeOn, link)
    }
    for (let count = skipped + ((skipped + fall + pass) & 1); ; count += 2) {
      const x = line.start + (count + 0.5) * step
      if (x > line.stop - step * 0.1 || x > view.geometry.width + 14) break
      if (hidden(line, x)) continue
      traceLink(context, [x, heightAt(water, x, line.depth)], Math.atan(slopeAt(water, x)), edgeOn, link)
    }
    context.stroke()
  }
}

/**
 * Draws one post of a quay chain.
 * @param context The canvas.
 * @param place Its foot.
 * @param sizes The sizes.
 */
function drawPost(context: Context, place: [number, number], sizes: Sizes): void {
  const [x, y] = place
  const width = clamp(sizes.gap * 0.3, 2.6, 3.8)
  fillRoundRect(context, [x - width / 2, y - sizes.postHeight * 0.7, width, sizes.postHeight], 1)
  fillRoundRect(context, [x - width * 0.85, y - sizes.postHeight * 0.7 - 1, width * 1.7, 2.2], 1.1)
}

/**
 * A length of quay chain that sags between two posts.
 * @param context The canvas.
 * @param from The post it leaves.
 * @param to The post it reaches.
 * @param sizes The sizes.
 * @param alpha Its opacity.
 */
function drawSag(context: Context, from: [number, number], to: [number, number], sizes: Sizes, alpha: number): void {
  const width = Math.max(1.4, sizes.linkStep * 0.25)
  const rise = sizes.postHeight * 0.42
  context.globalAlpha = alpha * 0.85
  context.lineWidth = width
  context.setLineDash([0.01, width * 1.9])
  context.beginPath()
  context.moveTo(from[0], from[1] - rise)
  context.quadraticCurveTo((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sizes.postHeight * 0.8, to[0], to[1] - rise)
  context.stroke()
  context.setLineDash([])
}

/**
 * Whether the chain from one post to the next shows: not behind the words, not across a gap, not faded out.
 * @param line The line.
 * @param from The post it leaves, if any.
 * @param x The post it reaches.
 * @param limits The sizes, the width of the screen and the chain's opacity.
 * @param limits.sizes The sizes.
 * @param limits.width The width of the screen.
 * @param limits.alpha The chain's opacity there.
 * @returns True when it is drawn.
 */
function sagShows(line: Line, from: [number, number] | null, x: number, limits: { sizes: Sizes, width: number, alpha: number }): boolean {
  if (!from || limits.alpha <= 0.01 || from[0] >= limits.width + 14 || x - from[0] >= limits.sizes.postStep * 1.6) return false
  return !(line.label.alpha > 0 && from[0] < line.label.x + line.label.width + 6 && x > line.label.x - 6)
}

/**
 * The quay chain of a job: posts set at regular intervals, and from one to the next a chain that sags.
 * @param context The canvas.
 * @param view The scene.
 * @param line The line.
 * @param water Its water.
 * @param sizes The sizes.
 */
export function drawQuayChain(context: Context, view: SceneView, line: Line, water: Water, sizes: Sizes): void {
  const { postStep } = sizes
  const width = view.geometry.width
  /**
   * A running job's chain fades towards the port to come.
   * @param x A place of the line.
   * @returns Its opacity.
   */
  const fade = (x: number) => (line.open ? clamp(1.25 - ((x - line.start) / (line.end - line.start)) * 1.25, 0, 1) : 1)
  let previous: [number, number] | null = null
  for (let post = Math.max(0, Math.floor((-postStep - line.start) / postStep)); ; post++) {
    const last = !line.open && line.start + post * postStep > line.end - postStep * 0.5
    const x = last ? line.finish : line.start + post * postStep
    if (line.open ? x > line.end : x > width + postStep && !last) break
    const y = heightAt(water, x, line.depth)
    const alpha = line.alpha * fade(x)
    const skip = !last && hidden(line, x)
    if (!skip && sagShows(line, previous, x, { sizes, width, alpha })) drawSag(context, previous!, [x, y], sizes, alpha)
    if (last) break
    if (!skip && alpha > 0.01) {
      context.globalAlpha = alpha
      drawPost(context, [x, y], sizes)
    }
    previous = skip ? null : [x, y]
  }
}
