import type { SceneStop } from '../core/types/stops'

/**
 * A step marked by a buoy rather than a pier: education, student job, internship, and the business's skiff.
 * @param stop The stop.
 * @returns True for a buoy.
 */
export function isBuoy(stop: SceneStop | undefined): boolean {
  return !!stop && stop.kind !== 'job' && stop.kind !== 'call' && stop.kind !== 'start'
}

/**
 * A stop where the boat moors at a pier: the departure and the jobs (Spec 04). The others are buoys or the port to come.
 * @param stop The stop.
 * @returns True at a pier.
 */
export function isQuay(stop: SceneStop | undefined): boolean {
  return stop?.kind === 'start' || stop?.kind === 'job'
}
