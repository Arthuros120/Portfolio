import { ROWS } from '../../core/constants'
import { smooth } from '../../core/math'
import { pierGeometry } from '../../core/pier'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { drawMate } from './mate'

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
export function drawCrew(context: Context, view: SceneView, index: number): void {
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
