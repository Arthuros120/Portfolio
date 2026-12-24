import type { Simulation } from '../core/types/simulation'

/**
 * Whether the boat rests: no crossing under way, and no gust waiting for its moment.
 * @param simulation The simulation.
 * @returns True at rest.
 */
export function isResting(simulation: Simulation): boolean {
  return !simulation.move && !simulation.queue.length
}
