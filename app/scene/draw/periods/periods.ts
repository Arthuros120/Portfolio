import { ROWS } from '../../core/constants'
import { clamp, TAU } from '../../core/math'
import { pierGeometry } from '../../core/pier'
import { surface, toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { isBuoy } from '../../model/kinds'
import { buoyScale } from '../buoys/place'
import { fillRoundRect } from '../shared/shapes'
import { drawAnchor, drawMedal, drawTrap } from './ends'
import { drawChain, drawQuayChain, drawRope, heightAt, type Label, type Line, type Mode, type Sizes, slopeAt, type Water } from './lines'

/**
 * The periods at sea (Spec 04). Each step that lasts stretches a line from its marker to where the voyage stands when
 * it ends, and the line says which marker it comes from. The fisherman's buoy of a student job holds a rope with
 * floats and, at its end, its trap. The lit buoy of an education step or an internship holds its chain and, at its
 * end, its anchor. A port stretches its quay chain from post to post, up to a bollard; the running job's fades towards
 * the port to come. The stops sit at equal distances, so a line passes every step started before its end. Two periods
 * that overlap run side by side. The current step's line is dark and says until when it runs; the lines that run
 * alongside it carry their name; the others fade.
 */

/**
 * The sizes of the lines, from the gap between two of them; words only when the banner is tall enough to read them.
 * @param view The scene.
 * @returns The sizes.
 */
function sizesOf(view: SceneView): Sizes {
  const gap = view.geometry.floatGap
  const endSize = Math.max(6.2, gap * 0.62)
  const fontSize = gap >= 10.8 ? Math.max(10, gap * 0.85) : 0
  return {
    gap,
    endSize,
    medalRadius: Math.max(5.8, endSize * 0.9),
    buoyScale: buoyScale(view),
    fontSize,
    floatStep: gap * 1.45,
    floatRadius: clamp(gap * 0.19, 1.5, 2.4),
    linkStep: clamp(gap * 0.6, 4.8, 7.8),
    postStep: clamp(gap * 2.3, 19, 30),
    postHeight: clamp(gap * 0.62, 5, 7.6),
    arrowWidth: fontSize * 1.45,
  }
}

/**
 * The water of a row.
 * @param view The scene.
 * @param row The row.
 * @returns Its calm water.
 */
function waterOf(view: SceneView, row: number): Water {
  const { geometry, simulation } = view
  return {
    row,
    rest: geometry.rowBase[row]! + Math.sin(simulation.time * 0.9 + row * 1.7) * geometry.bobbing[row]! * 0.3,
    amplitude: geometry.amplitude[row]! * 0.2,
    waveNumber: TAU / geometry.wavelength[row]!,
    phase: simulation.phases[row]! - simulation.camera * ROWS.parallax[row]!,
  }
}

/**
 * How the line of a step is made, from its kind.
 * @param view The scene.
 * @param index The stop.
 * @returns Rope for a student job, quay chain for a job, chain for the others.
 */
function modeOf(view: SceneView, index: number): Mode {
  const kind = view.stops[index]!.kind
  return kind === 'student-job' ? 'rope' : kind === 'job' ? 'quay' : 'chain'
}

/**
 * The room the end piece of a line takes.
 * @param mode How the line is made.
 * @param sizes The sizes.
 * @returns Its width.
 */
function endRoom(mode: Mode, sizes: Sizes): number {
  return mode === 'rope' ? sizes.endSize * 2.5 : mode === 'chain' ? sizes.endSize * 1.55 : sizes.medalRadius
}

/** The width of each text already measured, by font and text: the labels are few and never change. */
const textWidths = new Map<string, number>()

/**
 * The width of a text, measured once per font.
 * @param context The canvas, its font set.
 * @param text The text.
 * @returns Its width.
 */
function textWidth(context: Context, text: string): number {
  const key = `${context.font} ${text}`
  const known = textWidths.get(key)
  if (known !== undefined) return known
  const { width } = context.measureText(text)
  textWidths.set(key, width)
  return width
}

/**
 * The words of a line: the end date on the current step's, the name on the lines that ran alongside it. A line that
 * comes from beyond the edge of the screen keeps its words at the edge; they fade when the line runs out of room.
 * @param context The canvas, its font set.
 * @param view The scene.
 * @param line The line, its places known.
 * @param sizes The sizes.
 * @param front The line belongs to a buoy.
 * @returns Its label, empty when there is none.
 */
function labelOf(context: Context, view: SceneView, line: Line, sizes: Sizes, front: boolean): Label {
  const stop = view.stops[line.index]!
  const parallel = view.timeline.parallels[view.position]?.has(line.index) ?? false
  const text = line.current ? stop.endLabel : parallel ? stop.label : ''
  if (!sizes.fontSize || !text) return { text: '', x: 0, width: 0, alpha: 0, arrow: false }
  const arrow = line.current
  const first = line.start + (front ? sizes.floatStep * 0.8 : 3)
  const x = Math.max(first, 14)
  const width = textWidth(context, text) + (arrow ? sizes.arrowWidth : 0)
  const room = line.stop - x - width - sizes.floatStep * 0.6
  const alpha = x + width > view.geometry.width - 8 || room < 0 ? 0 : x > first ? Math.min(1, room / 30) : 1
  return { text, x, width, alpha, arrow }
}

/**
 * Where a line leaves its marker and where it ends, on the screen; null when it has no line or is out of view.
 * @param view The scene.
 * @param index The stop.
 * @param sizes The sizes.
 * @param front The buoys' lines rather than the ports'.
 * @returns Its two ends.
 */
function endsOf(view: SceneView, index: number, sizes: Sizes, front: boolean): { anchorX: number, finish: number } | null {
  const { geometry, timeline } = view
  const reach = timeline.reach[index]!
  if (isBuoy(view.stops[index]) !== front || reach <= index + 0.02) return null
  const parallax = front ? ROWS.parallax[ROWS.buoys]! : 1
  const pier = pierGeometry(view)
  const anchorX = toScreen(view, geometry.stopX[index]!, parallax) + (front ? 0 : pier.length + 6 * geometry.softScale)
  let finish = toScreen(view, reach * geometry.spacing, parallax)
  const next = Math.ceil(reach - 1e-6)
  // In front of a port, the line stops short of its pier.
  if (!front && !timeline.open[index] && next < view.stops.length && !isBuoy(view.stops[next])) {
    finish = Math.min(finish, toScreen(view, geometry.stopX[next]!) - pier.length - endRoom(modeOf(view, index), sizes) - 8 * geometry.softScale)
  }
  if (finish < -50 || anchorX > geometry.width + 30 || finish - anchorX < sizes.floatStep * 2) return null
  return { anchorX, finish }
}

/**
 * Where the step's number sits: on the line, just before what ends it.
 * @param mode How the line is made.
 * @param end Where the rope or chain stops.
 * @param finish Where the end piece sits.
 * @param sizes The sizes.
 * @returns Its place.
 */
function medalPlace(mode: Mode, end: number, finish: number, sizes: Sizes): number {
  if (mode === 'rope') return end - sizes.medalRadius - 1.5
  if (mode === 'chain') return end - sizes.endSize * 0.34 - sizes.medalRadius - 1.2
  return finish - sizes.endSize * 0.9 * 0.85 - sizes.medalRadius - 2.5
}

/**
 * Lays out the line of one step, or returns null when it has none or is out of view.
 * @param context The canvas, its font set.
 * @param view The scene.
 * @param index The stop.
 * @param sizes The sizes.
 * @param front The buoys' lines, on the front row, rather than the ports'.
 * @returns The line, or null.
 */
function lineOf(context: Context, view: SceneView, index: number, sizes: Sizes, front: boolean): Line | null {
  const ends = endsOf(view, index, sizes, front)
  if (!ends) return null
  const { geometry, timeline, palette } = view
  const { anchorX, finish } = ends
  const mode = modeOf(view, index)
  const open = timeline.open[index]!
  const current = index === view.position
  const parallel = timeline.parallels[view.position]?.has(index) ?? false
  const end = open ? finish : finish - endRoom(mode, sizes)
  const medalX = medalPlace(mode, end, finish, sizes)
  const line: Line = {
    index,
    mode,
    open,
    current,
    alpha: current ? 1 : parallel ? palette.opacity.rope : palette.opacity.rope * 0.5,
    colour: current ? palette.hull : palette.rope,
    depth: front ? geometry.buoyLineDepth + (timeline.lanes[index]! - 1) * sizes.gap : geometry.portLineDepth,
    anchorX,
    anchorY: front ? surface(view, ROWS.buoys, anchorX) + 6 * sizes.buoyScale : 0,
    start: anchorX + (front ? 22 * sizes.buoyScale : 0),
    stop: open ? end : medalX - sizes.medalRadius - 1,
    end,
    finish,
    medalX,
    dives: front && anchorX > -30 && anchorX < geometry.width + 30,
    label: { text: '', x: 0, width: 0, alpha: 0, arrow: false },
  }
  line.label = labelOf(context, view, { ...line, stop: end }, sizes, front)
  return line
}

/**
 * What ends the line shows whole: the trap, the anchor or the bollard, and just before it the step's number, threaded
 * on the line; it stays sharp even when its line fades. If the date found no room in the line, it is written after.
 * @param context The canvas.
 * @param view The scene.
 * @param line The line.
 * @param water Its water.
 * @param sizes The sizes.
 */
function drawEnd(context: Context, view: SceneView, line: Line, water: Water, sizes: Sizes): void {
  const room = endRoom(line.mode, sizes)
  if (line.open || line.finish <= -room - 80 || line.finish >= view.geometry.width + room + 4) return
  const size = sizes.endSize
  const y = heightAt(water, line.finish, line.depth)
  const medalAlpha = Math.max(line.alpha, 0.94)
  let medalY = heightAt(water, line.medalX, line.depth)
  context.globalAlpha = line.alpha
  if (line.mode === 'rope') drawTrap(context, view.palette, line.current, [line.finish, y, slopeAt(water, line.finish)], size)
  else if (line.mode === 'chain') {
    context.globalAlpha = line.current ? 1 : line.alpha * 0.9
    drawAnchor(context, [line.end, heightAt(water, line.end, line.depth)], size)
  }
  else {
    const bollard = size * 0.9
    const height = sizes.postHeight * 1.5
    const foot = y + sizes.postHeight * 0.9
    fillRoundRect(context, [line.finish - bollard / 2, foot - height, bollard, height], 1.2)
    fillRoundRect(context, [line.finish - bollard * 0.85, foot - height - 1, bollard * 1.7, size * 0.42], size * 0.21)
    fillRoundRect(context, [line.finish - bollard * 1.1, foot - 2.6, bollard * 2.2, 2.6], 1.3)
    medalY = y - sizes.postHeight * 0.42
  }
  context.globalAlpha = medalAlpha
  drawMedal(context, view.palette, line, [line.medalX, medalY], sizes.medalRadius)
  if (line.current && line.label.text && line.label.alpha <= 0) {
    context.globalAlpha = 1
    context.fillStyle = view.palette.hull
    context.fillText(line.label.text, line.finish + room + 6, y + 0.5)
  }
}

/**
 * The words cut the line, and the sea shows again behind them; the current step's date follows an arrow.
 * @param context The canvas.
 * @param view The scene.
 * @param line The line.
 * @param water Its water.
 * @param sizes The sizes.
 */
function drawLabel(context: Context, view: SceneView, line: Line, water: Water, sizes: Sizes): void {
  const { label } = line
  if (label.alpha <= 0) return
  const y = heightAt(water, label.x + label.width / 2, line.depth)
  const hull = view.palette.hull
  context.globalAlpha = label.alpha * (line.current ? 1 : 0.78)
  context.fillStyle = hull
  if (label.arrow) {
    const head = sizes.fontSize * 0.3
    const tip = label.x + sizes.arrowWidth - sizes.fontSize * 0.55
    context.strokeStyle = hull
    context.lineWidth = 1.5
    context.beginPath()
    context.moveTo(label.x + 1, y)
    context.lineTo(tip, y)
    context.moveTo(tip - head, y - head)
    context.lineTo(tip, y)
    context.lineTo(tip - head, y + head)
    context.stroke()
    context.strokeStyle = line.colour
  }
  context.fillText(label.text, label.x + (label.arrow ? sizes.arrowWidth : 0), y + 0.5)
  context.fillStyle = line.colour
}

/**
 * The period lines of one row: the ports' on the boat's row, the buoys' on the front row.
 * @param context The canvas.
 * @param view The scene.
 * @param front The buoys' lines rather than the ports'.
 */
export function drawPeriods(context: Context, view: SceneView, front: boolean): void {
  const sizes = sizesOf(view)
  const water = waterOf(view, front ? ROWS.buoys : ROWS.boat)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.textBaseline = 'middle'
  context.textAlign = 'left'
  if (sizes.fontSize) context.font = `500 ${sizes.fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
  for (let index = 1; index < view.stops.length - 1; index++) {
    const line = lineOf(context, view, index, sizes, front)
    if (!line) continue
    context.strokeStyle = line.colour
    context.fillStyle = line.colour
    if (line.mode === 'rope') drawRope(context, view, line, water, sizes)
    else if (line.mode === 'chain') drawChain(context, view, line, water, sizes)
    else drawQuayChain(context, view, line, water, sizes)
    drawLabel(context, view, line, water, sizes)
    context.strokeStyle = line.colour
    context.fillStyle = line.colour
    drawEnd(context, view, line, water, sizes)
  }
  context.globalAlpha = 1
}
