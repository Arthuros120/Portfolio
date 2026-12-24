import { ROWS } from '../engine/constants'
import { smooth, TAU } from '../engine/math'
import { blink, drawNumber, drawRays } from './markers'
import { fillRoundRect } from '../engine/shapes'
import { toScreen } from './sea'
import type { SceneView } from '../engine/types'

type Context = CanvasRenderingContext2D

/** The sizes of a pier, the same for every port. */
export interface PierGeometry {
  length: number
  unit: number
  /** Top of the deck under the boat's row, and its thickness. */
  top: number
  thickness: number
  /** The harbour office: its centre, half its width and its height. */
  officeX: number
  officeHalf: number
  officeHeight: number
  /** The two bollards the mooring lines are made fast to. */
  bollards: [number, number]
}

/**
 * The sizes of a pier: a little shorter than the boat on each side of the stop, the harbour office on its left.
 * @param view The scene.
 * @returns The pier's geometry.
 */
export function pierGeometry(view: SceneView): PierGeometry {
  const length = view.geometry.boatLength * 0.97
  const unit = view.geometry.softScale
  const officeHalf = Math.min(15 * unit, length * 0.125)
  return {
    length,
    unit,
    top: -30 * unit,
    thickness: 9 * unit,
    officeX: -length + officeHalf + 4 * unit,
    officeHalf,
    officeHeight: 22 * unit,
    bollards: [-length * 0.62, length * 0.74],
  }
}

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

/** One person standing on a pier. */
export interface Mate {
  x: number
  y: number
  size: number
  /** The colour of the jacket, or null for the dashed figure of the reader. */
  coat: string | null
  /** Which way the person looks, 1 right. */
  look: number
  /** The raised arm, from 0 to 1. */
  wave: number
  /** The person's own rhythm. */
  phase: number
  /** A hand closed on a pole, in the person's units, and the body's lean: the character at a buoy (Spec 20). */
  hold?: [number, number, number]
}

/**
 * The raised arm of a person on the pier.
 * @param context The canvas, in the person's frame.
 * @param view The scene.
 * @param mate The person.
 * @param breath The breathing offset.
 * @returns The hand, or null when the arm is down and holds nothing.
 */
function traceArm(context: Context, view: SceneView, mate: Mate, breath: number): [number, number] | null {
  const shoulder: [number, number] = [mate.look * 3.3, -18.6 - breath]
  // A hand that holds goes straight from the shoulder to the grip, without waving.
  if (mate.hold) {
    context.beginPath()
    context.moveTo(...shoulder)
    context.lineTo(mate.hold[0], mate.hold[1])
    return [mate.hold[0], mate.hold[1]]
  }
  if (mate.wave < 0.02) return null
  const swing = view.reduced ? 0 : 0.36 * Math.sin(view.simulation.time * 11 + mate.phase)
  const angle = Math.PI / 2 - mate.look * smooth(mate.wave) * (2.55 + swing)
  const hand: [number, number] = [shoulder[0] + Math.cos(angle) * 8.6, shoulder[1] + Math.sin(angle) * 8.6]
  context.beginPath()
  context.moveTo(...shoulder)
  context.lineTo(...hand)
  return hand
}

/**
 * Traces the body of a person on the pier.
 * @param context The canvas, in the person's frame.
 * @param breath The breathing offset.
 */
function traceBody(context: Context, breath: number): void {
  context.beginPath()
  context.moveTo(-5.1, -6.4)
  context.lineTo(-4.3, -18.2 - breath)
  context.quadraticCurveTo(-4, -21.6 - breath, 0, -21.6 - breath)
  context.quadraticCurveTo(4, -21.6 - breath, 4.3, -18.2 - breath)
  context.lineTo(5.1, -6.4)
  context.closePath()
}

/**
 * A person on the pier: legs, jacket and head, an arm raised to wave. The reader, at the port to come, is the same
 * figure in a dashed line, like the port that awaits them.
 * @param context The canvas.
 * @param view The scene.
 * @param mate The person.
 */
export function drawMate(context: Context, view: SceneView, mate: Mate): void {
  const palette = view.palette
  const time = view.simulation.time
  const breath = view.reduced ? 0 : Math.sin(time * 1.6 + mate.phase) * 0.25
  context.save()
  context.translate(mate.x, mate.y)
  context.scale(mate.size, mate.size)
  if (mate.hold) context.rotate(mate.hold[2])
  else if (!view.reduced) context.rotate(Math.sin(time * 0.9 + mate.phase) * 0.018)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  if (!mate.coat) {
    context.strokeStyle = palette.ghost
    context.lineWidth = 1.5
    context.beginPath()
    context.moveTo(-1.9, 0)
    context.lineTo(-1.9, -6.4)
    context.moveTo(1.9, 0)
    context.lineTo(1.9, -6.4)
    context.stroke()
    context.setLineDash([3, 2.3])
    traceBody(context, breath)
    context.stroke()
    context.setLineDash([])
    context.beginPath()
    context.arc(0, -26 - breath, 4.2, 0, TAU)
    context.stroke()
    if (traceArm(context, view, mate, breath)) context.stroke()
    context.restore()
    return
  }
  context.strokeStyle = palette.hull
  context.lineWidth = 2.7
  context.beginPath()
  context.moveTo(-1.9, -0.9)
  context.lineTo(-1.9, -7)
  context.moveTo(1.9, -0.9)
  context.lineTo(1.9, -7)
  context.stroke()
  context.fillStyle = mate.coat
  traceBody(context, breath)
  context.fill()
  context.fillStyle = palette.head
  context.beginPath()
  context.arc(0, -26 - breath, 4.3, 0, TAU)
  context.fill()
  const hand = traceArm(context, view, mate, breath)
  if (hand) {
    context.strokeStyle = mate.coat
    context.lineWidth = 2.9
    context.stroke()
    context.fillStyle = palette.head
    context.beginPath()
    context.arc(...hand, 1.35, 0, TAU)
    context.fill()
  }
  context.restore()
}

/**
 * A wave of the arm that rises, holds and falls.
 * @param elapsed Seconds since it started.
 * @param duration How long it lasts.
 * @returns The arm, from 0 to 1.
 */
function envelope(elapsed: number, duration: number): number {
  return smooth(Math.min(elapsed / 0.22, (duration - elapsed) / 0.3))
}

/**
 * Where the colleagues stand on the pier of a job, as shares of its length: the one by the harbour office first, then
 * the others across the pier. The first job has one colleague less.
 * @param view The scene.
 * @param index The stop.
 * @returns Their places.
 */
function crewShares(view: SceneView, index: number): number[] {
  const first = view.stops.findIndex(stop => stop.kind === 'job') === index
  return first ? [-0.7, 0.66, 0.87] : [-0.7, 0.635, 0.79, 0.925]
}

/**
 * The heads of the colleagues who speak at a job (Spec 20), one per recommendation in the data's order, at rest: the
 * page lays its speech bubbles over them.
 * @param view The scene.
 * @param index The stop.
 * @returns The top of each head, in pixels.
 */
export function crewHeads(view: SceneView, index: number): [number, number][] {
  const { geometry } = view
  const pier = pierGeometry(view)
  const pierX = toScreen(view, geometry.stopX[index]!)
  // A person stands 30.3 units tall to the top of the head (drawMate), at 0.6 of the boat's scale.
  const top = geometry.rowBase[ROWS.boat]! + 2 + pier.top - 30.3 * geometry.boatScale * 0.6
  return crewShares(view, index).slice(0, view.stops[index]!.voices).map(share => [pierX + pier.length * share, top])
}

/**
 * The colleagues on the pier of a job: they wave when the boat moors at their pier, take turns now and then while it
 * stays, and wave again when it leaves. The port to come holds the reader, who waves when the helmsman hails.
 * @param context The canvas.
 * @param view The scene.
 * @param index The stop.
 */
function drawCrew(context: Context, view: SceneView, index: number): void {
  const { geometry, simulation } = view
  const kind = view.stops[index]!.kind
  if (kind !== 'job' && kind !== 'call') return
  const pier = pierGeometry(view)
  const pierX = toScreen(view, geometry.stopX[index]!)
  if (pierX + pier.length < -20 || pierX - pier.length > geometry.width + 20) return
  const y = geometry.rowBase[ROWS.boat]! + 2 + pier.top
  const size = geometry.boatScale * 0.6
  const boatX = toScreen(view, simulation.boatX)
  if (kind === 'call') {
    const x = pierX + pier.length * 0.86
    const wave = view.reduced || view.goal !== index ? 0 : envelope(simulation.time - simulation.boat.hail - 0.55, 1.5)
    drawMate(context, view, { x, y, size: size * 1.12, coat: null, look: boatX >= x ? 1 : -1, wave, phase: 3.1 })
    return
  }
  const first = view.stops.findIndex(stop => stop.kind === 'job') === index
  const places = crewShares(view, index)
  const crew = view.palette.crew
  places.forEach((share, member) => {
    const x = pierX + pier.length * share
    let wave = 0
    if (view.reduced) wave = simulation.crewAt === index && member === 1 ? 1 : 0
    else if (simulation.crewAt === index) {
      wave = envelope(simulation.time - simulation.crewTime - member * 0.14, 2)
      const later = simulation.time - simulation.crewTime - 4.4
      if (later > 0 && Math.floor(later / 5.4) % places.length === member) wave = Math.max(wave, envelope(later % 5.4, 1.3))
    }
    else if (simulation.byeAt === index) wave = envelope(simulation.time - simulation.byeTime - member * 0.1, 2.2)
    const coat = crew[(member + (first ? 0 : 1)) % crew.length]!
    drawMate(context, view, { x, y, size, coat, look: boatX >= x ? 1 : -1, wave, phase: member * 1.9 + index })
  })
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

/**
 * The mooring lines: at a pier, two lines run from the hull to the bollards. They are cast off as soon as the wind
 * rises.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawMooring(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const share = smooth(simulation.moor)
  const stop = view.stops[view.goal]
  if (share < 0.02 || (stop?.kind !== 'start' && stop?.kind !== 'job')) return
  const pier = pierGeometry(view)
  const boatScale = geometry.boatScale
  const pierX = toScreen(view, geometry.stopX[view.goal]!)
  const deck = geometry.rowBase[ROWS.boat]! + 2 + pier.top - 7.8 * pier.unit
  const angle = simulation.boat.angle + simulation.boat.pitch
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
  const boatX = toScreen(view, simulation.boatX)
  context.strokeStyle = view.palette.hull
  context.lineWidth = Math.max(1, 1.1 * boatScale)
  context.lineCap = 'round'
  const lines: [number, number, number][] = [[-49.5, -16.6, pierX + pier.bollards[0]], [55, -22.4, pierX + pier.bollards[1]]]
  for (const [along, height, bollard] of lines) {
    const across = along * boatScale * simulation.boat.face
    const up = height * boatScale
    const cleat: [number, number] = [boatX + across * cosine - up * sine, simulation.boat.y + across * sine + up * cosine]
    const end: [number, number] = [cleat[0] + (bollard - cleat[0]) * share, cleat[1] + (deck - cleat[1]) * share]
    context.beginPath()
    context.moveTo(...cleat)
    context.quadraticCurveTo((cleat[0] + end[0]) / 2, Math.max(cleat[1], end[1]) + 6 * pier.unit * share, ...end)
    context.stroke()
  }
}
