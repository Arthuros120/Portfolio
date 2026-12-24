import { ROWS } from '../../core/constants'
import { TAU } from '../../core/math'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { StopKind } from '../../core/types/stops'
import type { SceneView } from '../../core/types/view'

/**
 * The pole each buoy offers to the hand, in the buoy's frame (Spec 04, Points to watch: the character grips the flag
 * pole): its x and the height of the grip; the side the character floats on, away from a mast set off centre.
 */
const GRIPS: Partial<Record<StopKind, { pole: number, grip: number, side: number }>> = {
  'education': { pole: 0, grip: -40.5, side: 1 },
  'student-job': { pole: 0, grip: -41, side: 1 },
  'internship': { pole: 0, grip: -46.5, side: 1 },
  'business': { pole: -7, grip: -34, side: -1 },
}

/** How far from the pole the character floats, in the buoy's units. */
const REACH = 19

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
 * The character clinging to a buoy that speaks (Spec 20): waist-deep beside it, one arm up, the hand on the pole. Drawn
 * in the buoy's frame, so it rides and tilts with it. No cap: the cap is the sailor's alone (Spec 04).
 * @param context The canvas, in the buoy's frame.
 * @param view The scene.
 * @param index The stop.
 * @param buoyScale The buoy's scale, in pixels per unit.
 */
export function drawSwimmer(context: Context, view: SceneView, index: number, buoyScale: number): void {
  const stop = view.stops[index]!
  const grip = GRIPS[stop.kind]
  if (!grip || !stop.voices) return
  const size = personScale(view, buoyScale)
  const palette = view.palette
  const x = grip.pole + grip.side * REACH
  context.save()
  context.translate(x, 2)
  context.scale(size, size)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  // The arm first, so the shoulder covers its root; the hand reaches the grip, back in the person's units.
  const hand: [number, number] = [(grip.pole - x) / size + grip.side * 1.6, (grip.grip - 2) / size]
  context.strokeStyle = palette.crew[0]!
  context.lineWidth = 2.9
  context.beginPath()
  context.moveTo(-grip.side * 2.4, -13.5)
  context.lineTo(...hand)
  context.stroke()
  context.fillStyle = palette.crew[0]!
  context.beginPath()
  context.moveTo(-4.6, 1.5)
  context.lineTo(-4.3, -11.8)
  context.quadraticCurveTo(-4, -15.2, 0, -15.2)
  context.quadraticCurveTo(4, -15.2, 4.3, -11.8)
  context.lineTo(4.6, 1.5)
  context.closePath()
  context.fill()
  context.fillStyle = palette.head
  context.beginPath()
  context.arc(0, -19.6, 4.3, 0, TAU)
  context.fill()
  context.beginPath()
  context.arc(...hand, 1.35, 0, TAU)
  context.fill()
  context.restore()
}

/**
 * The head of the character at a buoy, at rest, for the page's speech bubble: the buoy's waves are left out, so the
 * bubble stays still while the character bobs a few pixels under it.
 * @param view The scene.
 * @param index The stop.
 * @param buoyScale The buoy's scale, in pixels per unit.
 * @returns The top of the head, in pixels, or null where nobody clings.
 */
export function swimmerHead(view: SceneView, index: number, buoyScale: number): [number, number] | null {
  const stop = view.stops[index]!
  const grip = GRIPS[stop.kind]
  if (!grip || !stop.voices) return null
  const x = toScreen(view, view.geometry.stopX[index]!, ROWS.parallax[ROWS.buoys]) + (grip.pole + grip.side * REACH) * buoyScale
  const top = view.geometry.rowBase[ROWS.buoys]! + (2 - 23.9 * personScale(view, buoyScale)) * buoyScale
  return [x, top]
}
