import { smooth, TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/** One person standing on a pier. */
interface Mate {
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
 * The reader, at the port to come: a figure in a dashed line.
 * @param context The canvas, in the person's frame.
 * @param view The scene.
 * @param mate The person.
 * @param breath The breathing offset.
 */
function drawReader(context: Context, view: SceneView, mate: Mate, breath: number): void {
  context.strokeStyle = view.palette.ghost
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
}

/**
 * A colleague: legs, jacket and head, and the hand of the raised arm.
 * @param context The canvas, in the person's frame.
 * @param view The scene.
 * @param mate The person.
 * @param coat The colour of the jacket.
 * @param breath The breathing offset.
 */
function drawColleague(context: Context, view: SceneView, mate: Mate, coat: string, breath: number): void {
  const palette = view.palette
  context.strokeStyle = palette.hull
  context.lineWidth = 2.7
  context.beginPath()
  context.moveTo(-1.9, -0.9)
  context.lineTo(-1.9, -7)
  context.moveTo(1.9, -0.9)
  context.lineTo(1.9, -7)
  context.stroke()
  context.fillStyle = coat
  traceBody(context, breath)
  context.fill()
  context.fillStyle = palette.head
  context.beginPath()
  context.arc(0, -26 - breath, 4.3, 0, TAU)
  context.fill()
  const hand = traceArm(context, view, mate, breath)
  if (hand) {
    context.strokeStyle = coat
    context.lineWidth = 2.9
    context.stroke()
    context.fillStyle = palette.head
    context.beginPath()
    context.arc(...hand, 1.35, 0, TAU)
    context.fill()
  }
}

/**
 * A person on the pier: legs, jacket and head, an arm raised to wave. The reader, at the port to come, is the same
 * figure in a dashed line, like the port that awaits them.
 * @param context The canvas.
 * @param view The scene.
 * @param mate The person.
 */
export function drawMate(context: Context, view: SceneView, mate: Mate): void {
  const time = view.simulation.time
  const breath = view.reduced ? 0 : Math.sin(time * 1.6 + mate.phase) * 0.25
  context.save()
  context.translate(mate.x, mate.y)
  context.scale(mate.size, mate.size)
  if (mate.hold) context.rotate(mate.hold[2])
  else if (!view.reduced) context.rotate(Math.sin(time * 0.9 + mate.phase) * 0.018)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  if (mate.coat) drawColleague(context, view, mate, mate.coat, breath)
  else drawReader(context, view, mate, breath)
  context.restore()
}
