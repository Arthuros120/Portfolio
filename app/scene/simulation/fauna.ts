import type { SceneView } from '../core/types/view'
import { updateLeap } from './fish'
import { updateWhale } from './whale'

/**
 * Advances the animals that come and go: the leaping fish and the whale.
 * @param view The scene.
 * @param seconds Time since the last frame, 0 to only settle the state.
 * @param voyage The stop the boat heads to, and whether the visitor asked for reduced motion.
 * @param voyage.goal The stop.
 * @param voyage.reduced Reduced motion.
 */
export function updateFauna(view: SceneView, seconds: number, voyage: { goal: number, reduced: boolean }): void {
  updateLeap(view, seconds, voyage.reduced)
  updateWhale(view, seconds, voyage.goal, voyage.reduced)
}
