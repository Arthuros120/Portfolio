import { ROWS } from '../../core/constants'
import { smooth, TAU } from '../../core/math'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { StopKind } from '../../core/types/stops'
import type { SceneView } from '../../core/types/view'

/** Seconds since the boat reached a stop, read as "never" below this value (the simulation starts them at -99). */
const NEVER = -50

/**
 * Where the character sits (Spec 20, "Character at a buoy", mockup of 2026-12-24: "fais en sorte que ses jambes soient
 * autour du mât"), in the buoy's units: left of the mast, away from the pennant, its legs around it. Against the drum's
 * mast or on the skiff's gunwale; on the round end of the float, leaning towards the turret or the cone, which have no
 * mast. Its x follows the person's scale, so it stays against the mast on a phone too.
 * @param kind The stop's kind.
 * @param size The person's scale in the buoy's units.
 * @returns The seat's x and y, the lean in radians and whether it leans on a turret, or null for a port.
 */
function seatOf(kind: StopKind, size: number): [number, number, number, boolean] | null {
  if (kind === 'student-job') return [-5.6 * size, -34, 0, false]
  if (kind === 'business') return [-7 - 5.6 * size, -19.9, 0, false]
  if (kind !== 'education' && kind !== 'internship') return null
  const x = (kind === 'education' ? -12.5 : -13.8) - 4.9 * size
  const across = Math.min(0, x + 13)
  return [x, -1.4 - Math.sqrt(Math.max(0, 49 - across * across)), 0.05, true]
}

/**
 * The size of a person in the buoy's frame: the crew's size on the piers (0.6 of the boat), over the buoy's own.
 * @param view The scene.
 * @param buoyScale The buoy's scale, in pixels per unit.
 * @returns The person's scale in the buoy's units.
 */
function personScale(view: SceneView, buoyScale: number): number {
  return (view.geometry.boatScale * 0.6) / buoyScale
}

/**
 * How far the outer arm is raised: a wave of 2.2 s once the boat reaches the buoy, then 1.6 s every 5.2 s while the
 * step is the current one, like the colleagues on the piers. Under reduced motion, raised and still at the current step.
 * @param view The scene.
 * @param index The stop.
 * @param current The step is the current one.
 * @returns From 0, arm down, to 1.
 */
function waveOf(view: SceneView, index: number, current: boolean): number {
  if (view.reduced) return current ? 1 : 0
  const reached = view.simulation.reached[index]!
  if (reached < NEVER) return 0
  const since = view.simulation.time - reached
  /**
   * An arm that rises, holds and falls.
   * @param elapsed Seconds since it started.
   * @param duration How long it lasts.
   * @returns From 0 to 1.
   */
  const envelope = (elapsed: number, duration: number) => smooth(Math.min(elapsed / 0.22, (duration - elapsed) / 0.3))
  const first = envelope(since - 0.3, 2.2)
  return current && since > 3.6 ? Math.max(first, envelope((since - 3.6) % 5.2, 1.6)) : first
}

/**
 * An arm from the shoulder, and its hand.
 * @param context The canvas, in the person's frame.
 * @param coat The jacket's colour.
 * @param head The skin's colour.
 * @param from The shoulder.
 * @param to The hand.
 */
function drawArm(context: Context, coat: string, head: string, from: [number, number], to: [number, number]): void {
  context.strokeStyle = coat
  context.lineWidth = 2.9
  context.beginPath()
  context.moveTo(...from)
  context.lineTo(...to)
  context.stroke()
  context.fillStyle = head
  context.beginPath()
  context.arc(...to, 1.35, 0, TAU)
  context.fill()
}

/**
 * The character at a buoy that speaks (Spec 20): the pier sailor without a cap (the cap is the sailor's alone), in
 * `crew-1`, sitting against the mast, knees up and legs around it, one hand on it close by; the other arm waves. No
 * long arm reaching for the pole (Arthur, 2026-12-24). Drawn in the buoy's frame and after its shapes, so it rides and
 * tilts with it and the leg passes in front of the mast.
 * @param context The canvas, in the buoy's frame.
 * @param view The scene.
 * @param index The stop.
 * @param buoyScale The buoy's scale, in pixels per unit.
 * @param current The step is the current one.
 */
export function drawSwimmer(context: Context, view: SceneView, index: number, buoyScale: number, current: boolean): void {
  const stop = view.stops[index]!
  const size = personScale(view, buoyScale)
  const seat = seatOf(stop.kind, size)
  if (!seat || !stop.voices) return
  const [x, y, lean, turret] = seat
  const { palette } = view
  const coat = palette.crew[0]!
  const breath = view.reduced ? 0 : Math.sin(view.simulation.time * 1.6 + index * 1.3) * 0.25
  const shoulder = -12.2 - breath
  context.save()
  context.translate(x, y)
  context.rotate(lean)
  context.scale(size, size)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.fillStyle = coat
  context.beginPath()
  context.moveTo(-5.1, 0)
  context.lineTo(-4.3, -11.8 - breath)
  context.quadraticCurveTo(-4, -15.2 - breath, 0, -15.2 - breath)
  context.quadraticCurveTo(4, -15.2 - breath, 4.3, -11.8 - breath)
  context.lineTo(5.1, 0)
  context.closePath()
  context.fill()
  // The thigh rises towards the mast, the knee bends in front of it, the foot rests beyond (against a turret).
  context.strokeStyle = palette.hull
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(1.2, -1)
  for (const [legX, legY] of turret ? [[4.8, -4.4], [7, -0.8]] : [[5.4, -4.2], [8.2, -0.4]]) context.lineTo(legX!, legY!)
  context.stroke()
  context.fillStyle = palette.head
  context.beginPath()
  context.arc(0, -19.6 - breath, 4.3, 0, TAU)
  context.fill()
  drawArm(context, coat, palette.head, [3.3, shoulder], turret ? [6.3, -10.2] : [5, -10.4])
  const wave = waveOf(view, index, current)
  if (wave > 0.02) {
    const swing = view.reduced ? 0 : 0.36 * Math.sin(view.simulation.time * 11 + index * 1.3)
    const angle = Math.PI / 2 + smooth(wave) * (2.55 + swing)
    drawArm(context, coat, palette.head, [-3.3, shoulder], [-3.3 + Math.cos(angle) * 8.6, shoulder + Math.sin(angle) * 8.6])
  }
  context.restore()
}

/**
 * The head of the character at a buoy, at rest, for the page's speech bubble: 23.1 units above the seat, the buoy's
 * waves left out. Its bubble extends away from the mast.
 * @param view The scene.
 * @param index The stop.
 * @param buoyScale The buoy's scale, in pixels per unit.
 * @returns The top of the head, in pixels, or null where nobody sits.
 */
export function swimmerHead(view: SceneView, index: number, buoyScale: number): [number, number] | null {
  const stop = view.stops[index]!
  const size = personScale(view, buoyScale)
  const seat = seatOf(stop.kind, size)
  if (!seat || !stop.voices) return null
  const [x, y, lean] = seat
  const height = 23.1 * size
  return [
    toScreen(view, view.geometry.stopX[index]!, ROWS.parallax[ROWS.buoys]) + (x + height * Math.sin(lean)) * buoyScale,
    view.geometry.rowBase[ROWS.buoys]! + (y - height * Math.cos(lean)) * buoyScale,
  ]
}
