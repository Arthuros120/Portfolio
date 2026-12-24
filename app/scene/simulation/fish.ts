import { toScreen } from '../core/sea'
import type { SceneView } from '../core/types/view'
import { isResting } from './rest'

/**
 * Now and then, while the boat rests, a fish leaps away from its hull.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param reduced The visitor asked for reduced motion.
 */
export function updateLeap(view: SceneView, seconds: number, reduced: boolean): void {
  const { geometry, simulation } = view
  if (reduced) {
    simulation.fish = null
    return
  }
  if (simulation.fish) {
    if (simulation.time - simulation.fish.start > 1.3) {
      simulation.fish = null
      simulation.fishNext = simulation.time + 7 + Math.random() * 8
    }
    return
  }
  const idle = isResting(simulation)
  if (!idle || seconds <= 0 || simulation.time <= simulation.fishNext) return
  const side = Math.random() < 0.5 ? -1 : 1
  const reach = geometry.boatLength * 0.8 + Math.random() * Math.max(20, geometry.width * 0.5 - geometry.boatLength * 0.8 - 70)
  const x = toScreen(view, simulation.boatX) + side * reach
  if (x > 50 && x < geometry.width - 50) {
    simulation.fish = { x, camera: simulation.camera, start: simulation.time, direction: Math.random() < 0.5 ? -1 : 1 }
  }
  else simulation.fishNext = simulation.time + 1.5
}
