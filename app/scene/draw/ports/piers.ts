import { ROWS } from '../../core/constants'
import { type PierGeometry, pierGeometry } from '../../core/pier'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { blink, drawNumber, drawRays } from '../shared/markers'
import { fillRoundRect } from '../shared/shapes'
import { drawCrew } from './crew'

/** What one pier drawing needs, worked out once. */
interface PierParts {
  pier: PierGeometry
  piles: number[]
  roofTop: number
  lampTop: number
  lampY: number
}

/**
 * The piles, the roof line and the lamp of a pier.
 * @param pier The pier's geometry.
 * @returns Its parts.
 */
function partsOf(pier: PierGeometry): PierParts {
  const { length, unit, top, officeHeight } = pier
  const count = Math.max(3, Math.round((2 * length) / (54 * unit)))
  const piles = [...Array(count + 1).keys()].map(index => -length + 9 * unit + ((2 * length - 18 * unit) * index) / count)
  const roofTop = top - officeHeight - 10 * unit
  return { pier, piles, roofTop, lampTop: roofTop - 7 * unit, lampY: roofTop - 3.5 * unit }
}

/**
 * Traces the roof of the harbour office.
 * @param context The canvas, in the pier's frame.
 * @param parts The pier's parts.
 */
function traceRoof(context: Context, parts: PierParts): void {
  const { officeX, officeHalf, officeHeight, top, unit } = parts.pier
  context.beginPath()
  context.moveTo(officeX - officeHalf - 3 * unit, top - officeHeight)
  context.lineTo(officeX - officeHalf * 0.5, parts.roofTop)
  context.lineTo(officeX + officeHalf * 0.5, parts.roofTop)
  context.lineTo(officeX + officeHalf + 3 * unit, top - officeHeight)
  context.closePath()
}

/**
 * Traces the small roof over the lamp.
 * @param context The canvas, in the pier's frame.
 * @param parts The pier's parts.
 */
function traceLampHat(context: Context, parts: PierParts): void {
  const { officeX, unit } = parts.pier
  context.beginPath()
  context.moveTo(officeX - 5.4 * unit, parts.lampTop)
  context.lineTo(officeX, parts.lampTop - 5.4 * unit)
  context.lineTo(officeX + 5.4 * unit, parts.lampTop)
  context.closePath()
}

/**
 * The port to come: the same pier, drawn in a dashed line. Only its lamp is already there, and it beats softly.
 * @param context The canvas, in the pier's frame.
 * @param view The scene.
 * @param parts The pier's parts.
 */
function drawGhostPier(context: Context, view: SceneView, parts: PierParts): void {
  const { length, unit, top, thickness, officeX, officeHalf, officeHeight, bollards } = parts.pier
  const palette = view.palette
  context.strokeStyle = palette.ghost
  context.lineWidth = 1.7 * unit
  context.lineJoin = 'round'
  context.lineCap = 'butt'
  context.setLineDash([5.5 * unit, 4 * unit])
  context.beginPath()
  for (const pile of parts.piles) {
    context.moveTo(pile, top + thickness)
    context.lineTo(pile, 24 * unit)
  }
  context.rect(-length, top, 2 * length, thickness)
  for (const bollard of bollards) context.rect(bollard - 3 * unit, top - 7.5 * unit, 6 * unit, 7.5 * unit)
  context.moveTo(officeX - officeHalf, top)
  context.lineTo(officeX - officeHalf, top - officeHeight)
  context.moveTo(officeX + officeHalf, top)
  context.lineTo(officeX + officeHalf, top - officeHeight)
  context.stroke()
  traceRoof(context, parts)
  context.stroke()
  context.setLineDash([])
  const beat = view.reduced ? 1 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(view.simulation.time * 2.2))
  context.fillStyle = palette.ghost
  context.globalAlpha = beat
  context.fillRect(officeX - 3.4 * unit, parts.lampTop, 6.8 * unit, 7 * unit)
  context.globalAlpha = 1
  traceLampHat(context, parts)
  context.stroke()
  context.lineWidth = 1.8 * unit
  drawRays(context, [officeX, parts.lampY], 8.4 * unit, 4.4 * unit, beat)
}

/**
 * The bare pier of the departure: a mast and its pennant instead of an office.
 * @param context The canvas, in the pier's frame.
 * @param view The scene.
 * @param pier The pier's geometry.
 */
function drawDepartureMast(context: Context, view: SceneView, pier: PierGeometry): void {
  const { unit, top, officeX } = pier
  const height = 50 * unit
  const time = view.simulation.time
  const near = view.reduced ? 0 : Math.sin(time * 6) * 1.2 * unit
  const tip = view.reduced ? 0 : Math.sin(time * 6 + 1.3) * 1.9 * unit
  context.fillRect(officeX - 1.3 * unit, top - height, 2.6 * unit, height)
  fillRoundRect(context, [officeX - 4.2 * unit, top - 2.6 * unit, 8.4 * unit, 2.6 * unit], unit)
  context.fillStyle = view.palette.markerOn
  context.beginPath()
  context.moveTo(officeX + 1.3 * unit, top - height)
  context.quadraticCurveTo(officeX + 10 * unit, top - height + unit + near, officeX + 20 * unit, top - height + 6 * unit + tip)
  context.quadraticCurveTo(officeX + 10 * unit, top - height + 9.5 * unit + near, officeX + 1.3 * unit, top - height + 12 * unit)
  context.closePath()
  context.fill()
}

/**
 * The harbour office of a port: it carries the step's colour when current, and a lamp on its roof that lights up once
 * the boat has called there.
 * @param context The canvas, in the pier's frame.
 * @param view The scene.
 * @param parts The pier's parts.
 * @param index The stop.
 * @param state 0 ahead of the boat, 1 passed, 2 current.
 */
function drawOffice(context: Context, view: SceneView, parts: PierParts, index: number, state: number): void {
  const { unit, top, officeX, officeHalf, officeHeight } = parts.pier
  const palette = view.palette
  context.fillStyle = state === 2 ? palette.markerOn : palette.buoy
  context.fillRect(officeX - officeHalf, top - officeHeight, 2 * officeHalf, officeHeight)
  context.fillStyle = palette.hull
  traceRoof(context, parts)
  context.fill()
  traceLampHat(context, parts)
  context.fill()
  const lit = state ? blink(view, index, 'job') : 0
  context.fillStyle = palette.lamp
  context.fillRect(officeX - 3.4 * unit, parts.lampTop, 6.8 * unit, 7 * unit)
  if (lit > 0.01) {
    context.globalAlpha = lit
    context.fillStyle = palette.glow
    context.fillRect(officeX - 3.4 * unit, parts.lampTop, 6.8 * unit, 7 * unit)
    context.globalAlpha = 1
  }
  if (state === 2 && lit > 0.02) {
    context.strokeStyle = palette.glow
    context.lineWidth = 1.8 * unit
    drawRays(context, [officeX, parts.lampY], 8.4 * unit, 4.4 * unit, lit)
  }
}

/**
 * A built pier: piles, deck, bollards, then the harbour office, or the mast of the departure.
 * @param context The canvas, in the pier's frame.
 * @param view The scene.
 * @param parts The pier's parts.
 * @param index The stop.
 * @param state 0 ahead of the boat, 1 passed, 2 current.
 */
function drawBuiltPier(context: Context, view: SceneView, parts: PierParts, index: number, state: number): void {
  const { length, unit, top, thickness, bollards } = parts.pier
  const palette = view.palette
  const width = 4 * unit
  context.fillStyle = palette.pile
  for (const pile of parts.piles) context.fillRect(pile - width / 2, top + thickness - 1, width, 24 * unit - top - thickness)
  context.fillRect(-length + 1.5 * unit, top + thickness - 2.2 * unit, 2 * length - 3 * unit, 2.2 * unit)
  context.fillStyle = palette.pier
  fillRoundRect(context, [-length, top, 2 * length, thickness - 1.3 * unit], 1.8 * unit)
  context.fillStyle = state ? palette.markerOn : palette.pierTop
  fillRoundRect(context, [-length, top, 2 * length, 3 * unit], [1.8 * unit, 1.8 * unit, 0, 0])
  context.fillStyle = palette.hull
  for (const bollard of bollards) {
    context.fillRect(bollard - 2 * unit, top - 5.4 * unit, 4 * unit, 5.4 * unit)
    fillRoundRect(context, [bollard - 3.7 * unit, top - 7.8 * unit, 7.4 * unit, 2.8 * unit], 1.2 * unit)
  }
  if (view.stops[index]!.kind === 'start') drawDepartureMast(context, view, parts.pier)
  else drawOffice(context, view, parts, index, state)
}

/**
 * One port: a pier on piles, set on the boat's row; it does not dance with the sea. On the office's front, the step's
 * number, or a question mark for the port that does not exist yet.
 * @param context The canvas.
 * @param view The scene.
 * @param index The stop.
 */
function drawPier(context: Context, view: SceneView, index: number): void {
  const pier = pierGeometry(view)
  const x = toScreen(view, view.geometry.stopX[index]!)
  if (x + pier.length < -20 || x - pier.length > view.geometry.width + 20) return
  const kind = view.stops[index]!.kind
  const state = index === view.position ? 2 : index < view.position ? 1 : 0
  const parts = partsOf(pier)
  const palette = view.palette
  context.save()
  context.translate(x, view.geometry.rowBase[ROWS.boat]! + 2)
  if (kind === 'call') drawGhostPier(context, view, parts)
  else drawBuiltPier(context, view, parts, index, state)
  if (kind !== 'start') {
    const colour = kind === 'call' ? palette.ghost : state === 2 ? palette.buoyOnText : palette.buoyText
    drawNumber(context, kind === 'call' ? '?' : String(index), [pier.officeX, pier.top - pier.officeHeight / 2 + 0.6 * pier.unit], { colour, size: 14 * pier.unit })
  }
  context.restore()
}

/**
 * The piers of the departure, the jobs and the port to come, with their crews.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawPiers(context: Context, view: SceneView): void {
  view.stops.forEach((stop, index) => {
    if (stop.kind !== 'start' && stop.kind !== 'job' && stop.kind !== 'call') return
    drawPier(context, view, index)
    drawCrew(context, view, index)
  })
}
