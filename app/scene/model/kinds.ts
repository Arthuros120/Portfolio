import type { SceneStop } from '../engine/types'

/**
 * A step marked by a buoy rather than a pier: education, student job, internship, and the business's skiff.
 * @param stop The stop.
 * @returns True for a buoy.
 */
export function isBuoy(stop: SceneStop | undefined): boolean {
  return !!stop && stop.kind !== 'job' && stop.kind !== 'call' && stop.kind !== 'start'
}
