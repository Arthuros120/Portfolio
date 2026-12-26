import { toScreen } from '../core/sea'
import type { SceneView } from '../core/types/view'
import { buoyScale } from '../draw/buoys/place'
import { swimmerHead } from '../draw/buoys/swimmer'
import { crewHeads } from '../draw/ports/crew'

/**
 * The people who speak at the current stop (Spec 20), for the page's speech bubbles: the colleagues of a job, or the
 * character clinging to a buoy. Only once the boat is there and the view has settled, so the bubbles never chase a
 * moving picture.
 * @param view The scene, no crossing under way.
 * @returns `x,y,side` per head, rounded to the pixel and joined by `;`, side -1 left of the boat; empty otherwise.
 */
export function speakersOf(view: SceneView): string {
  const { simulation } = view
  const stop = view.stops[view.position]
  if (!stop?.voices || view.goal !== view.position || Math.abs(simulation.boatX - simulation.camera) > 2) return ''
  // Where the view settles, not where it is: the heads then stay put while the last two pixels go by.
  const settled = { ...view, simulation: { ...simulation, camera: simulation.boatX } }
  // The current buoy is drawn 8 % larger (draw/buoys/buoys.ts).
  const heads = stop.kind === 'job' ? crewHeads(settled, view.position) : [swimmerHead(settled, view.position, buoyScale(view) * 1.08)]
  const boatX = toScreen(settled, simulation.boatX)
  return heads
    .filter(head => head !== null)
    .map(([x, y]) => `${Math.round(x)},${Math.round(y)},${x < boatX ? -1 : 1}`)
    .join(';')
}
