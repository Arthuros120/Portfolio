import { ROWS } from '../core/constants'
import { surface, toScreen } from '../core/sea'
import type { SceneView } from '../core/types/view'

const SPLASH_SECONDS = 1.5

/**
 * A click in the water throws a pebble there: a splash, a few drops, and rings that widen on the row of waves it fell
 * in. Nothing on the hull, nothing in the sky, nothing with reduced motion.
 * @param view The scene.
 * @param x Where the visitor clicked, on the screen.
 * @param y Its height.
 * @returns True when the pebble fell in the water.
 */
export function throwPebble(view: SceneView, x: number, y: number): boolean {
  const { geometry, simulation } = view
  if (view.reduced) return false
  let row = -1
  for (let index = 0; index < ROWS.count; index++) if (y > surface(view, index, x) + 1) row = index
  if (row < 0) return false
  const boatX = toScreen(view, simulation.boatX)
  const onHull = Math.abs(x - boatX) < geometry.boatLength * 0.32 && y > simulation.boat.y - 48 * geometry.boatScale && y < simulation.boat.y + 9 * geometry.boatScale
  if (onHull) return false
  const size = (0.9 + 0.14 * row) * (0.7 + 0.3 * Math.min(1, geometry.scale))
  simulation.splashes.push({ x, row, camera: simulation.camera, depth: y - surface(view, row, x), start: simulation.time, size })
  if (simulation.splashes.length > 6) simulation.splashes.shift()
  return true
}

/**
 * Forgets the splashes whose rings have faded.
 * @param view The scene.
 */
export function clearSplashes(view: SceneView): void {
  const simulation = view.simulation
  if (simulation.splashes.length) simulation.splashes = simulation.splashes.filter(splash => simulation.time - splash.start < SPLASH_SECONDS)
}
