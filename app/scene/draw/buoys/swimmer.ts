import { ROWS } from '../../core/constants'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { StopKind } from '../../core/types/stops'
import type { SceneView } from '../../core/types/view'
import { drawMate } from '../ports/mate'

/**
 * The grip each buoy offers (Spec 20, "Character at a buoy", mockup of 2026-12-24), in the buoy's units: the pole's x,
 * the height where the hand closes on it, the side the character stands on (-1 left, always away from the pennant),
 * how far from the pole its feet are, their height, and the body's lean towards the pole in radians. On a drum, a
 * turret or a cone it stands on the float; in the business skiff it is aboard, behind the mast.
 */
const GRIPS: Partial<Record<StopKind, { pole: number, grip: number, side: number, reach: number, feet: number, lean: number }>> = {
  'student-job': { pole: 0, grip: -38.5, side: -1, reach: 15.5, feet: -6.6, lean: 0.12 },
  'education': { pole: 0, grip: -40.7, side: -1, reach: 15, feet: -6.8, lean: 0.14 },
  'internship': { pole: 0, grip: -46.6, side: -1, reach: 15.5, feet: -7, lean: 0.2 },
  'business': { pole: -7, grip: -31, side: -1, reach: 11, feet: -10, lean: 0.06 },
}

/** A person's height to the top of the head, in its own units (drawMate). */
const HEIGHT = 30.3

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
 * The character at a buoy that speaks (Spec 20): the pier sailor without a cap, standing on the buoy, leaning against
 * it, one arm up and the hand closed on the pole. Drawn in the buoy's frame and after its shapes, so it rides and
 * tilts with it and the hand passes in front of the pole; in the skiff, the gunwale hides the legs.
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
  const x = grip.pole + grip.side * grip.reach
  const lean = -grip.side * grip.lean
  // The hand's place in the person's own frame, which is scaled and turned by the lean.
  const across = (grip.pole - x) / size
  const up = (grip.grip - grip.feet) / size
  const [cos, sin] = [Math.cos(lean), Math.sin(lean)]
  context.save()
  if (stop.kind === 'business') {
    context.beginPath()
    context.moveTo(-40, -90)
    context.lineTo(40, -90)
    context.lineTo(40, -22.15)
    context.lineTo(-40, -18.8)
    context.closePath()
    context.clip()
  }
  drawMate(context, view, {
    x,
    y: grip.feet,
    size,
    coat: view.palette.crew[0]!,
    look: -grip.side,
    wave: 0,
    phase: index * 1.3,
    hold: [across * cos + up * sin, up * cos - across * sin, lean],
  })
  context.restore()
}

/**
 * The head of the character at a buoy, at rest, for the page's speech bubble: the buoy's waves are left out, so the
 * bubble stays still while the character bobs a few pixels under it.
 * @param view The scene.
 * @param index The stop.
 * @param buoyScale The buoy's scale, in pixels per unit.
 * @returns The top of the head, in pixels, or null where nobody holds the pole.
 */
export function swimmerHead(view: SceneView, index: number, buoyScale: number): [number, number] | null {
  const stop = view.stops[index]!
  const grip = GRIPS[stop.kind]
  if (!grip || !stop.voices) return null
  const size = personScale(view, buoyScale)
  const lean = -grip.side * grip.lean
  // The buoy hangs 1.5 units under its waterline (markers.ts); the head leans with the body.
  const x = grip.pole + grip.side * grip.reach + HEIGHT * Math.sin(lean) * size
  const y = 1.5 + grip.feet - HEIGHT * Math.cos(lean) * size
  return [toScreen(view, view.geometry.stopX[index]!, ROWS.parallax[ROWS.buoys]) + x * buoyScale, view.geometry.rowBase[ROWS.buoys]! + y * buoyScale]
}
