import type { SceneStop } from '../engine/types'

/** Where the periods of the steps end along the voyage, and how their lines sit side by side. */
export interface Timeline {
  /** For each stop, the place in stops where its period ends (1.5 is half-way between stops 1 and 2). */
  reach: number[]
  /** For each stop, its period runs on to the port to come. */
  open: boolean[]
  /** For each buoy period, its line among the four under the front row, from 1. */
  lanes: number[]
  /** For each stop, the other steps that ran at the same time. */
  parallels: Set<number>[]
}

/** A running period stretches a little past the last step, towards the port to come. */
const OPEN_REACH = 0.62
/** The number of lines under the front row. */
const LANE_COUNT = 4

/**
 * Where a date falls along the voyage: the stops sit at equal distances, so a date between the starts of two steps
 * falls between their stops, in proportion.
 * @param starts The first month of each stop, null when unknown.
 * @param month The date.
 * @returns Its place, in stops.
 */
function placeOf(starts: (number | null)[], month: number): number {
  const last = starts.length - 2
  let index = 0
  for (let step = 1; step <= last; step++) if (starts[step] !== null && starts[step]! <= month + 1e-6) index = step
  if (index >= last) return last
  const here = starts[index]
  const next = starts[index + 1]
  if (here === null || here === undefined || next === null || next === undefined || next === here) return index
  return index + (month - here) / (next - here)
}

/**
 * The end of each period along the voyage. A line ending right on a stop stops just short of it, so it never runs
 * under the next marker.
 * @param stops The stops.
 * @param starts Their first months.
 * @returns Where each period ends, in stops.
 */
function reachOf(stops: SceneStop[], starts: (number | null)[]): number[] {
  const last = stops.length - 2
  return stops.map((stop, index) => {
    if (index < 1 || index > last || stop.point || !stop.months) return index
    if (stop.months[1] === Number.POSITIVE_INFINITY) return last + OPEN_REACH
    const reach = Math.max(index, placeOf(starts, stop.months[1]))
    return reach > index && Math.abs(reach - Math.round(reach)) < 0.02 ? Math.round(reach) - 0.13 : reach
  })
}

/**
 * The lines of the buoys' periods take the first free line from the top, as on the mini-map.
 * @param stops The stops.
 * @param reach Where each period ends.
 * @param isBuoy Whether a stop is marked by a buoy.
 * @returns The line of each stop's period, 0 for none.
 */
function lanesOf(stops: SceneStop[], reach: number[], isBuoy: (stop: SceneStop) => boolean): number[] {
  const busyUntil: number[] = []
  return stops.map((stop, index) => {
    if (!isBuoy(stop) || reach[index]! <= index + 0.02) return 0
    let lane = 0
    while (lane < LANE_COUNT - 1 && busyUntil[lane] !== undefined && busyUntil[lane]! > index - 0.1) lane++
    busyUntil[lane] = reach[index]!
    return lane + 1
  })
}

/**
 * What was going on during a step: the periods that cross its own. The departure and the port to come have none.
 * @param stops The stops.
 * @returns For each stop, the stops that ran at the same time.
 */
function parallelsOf(stops: SceneStop[]): Set<number>[] {
  const last = stops.length - 2
  /**
   * The months a stop covers, its last month included; a milestone covers an instant.
   * @param stop The stop.
   * @returns Its start and its end, or null.
   */
  const span = (stop: SceneStop): [number, number] | null => (stop.months ? [stop.months[0], stop.point ? stop.months[0] + 0.001 : stop.months[1] + 1] : null)
  return stops.map((stop, index) => {
    const own = span(stop)
    const found = new Set<number>()
    if (!own || index < 1 || index > last) return found
    stops.forEach((other, otherIndex) => {
      const theirs = span(other)
      if (otherIndex === index || otherIndex < 1 || otherIndex > last || !theirs) return
      if (theirs[0] < own[1] && own[0] < theirs[1]) found.add(otherIndex)
    })
    return found
  })
}

/**
 * The timeline of the voyage: where each period ends, its line, and what ran alongside each step (Spec 04).
 * @param stops The stops, departure and port to come included.
 * @param isBuoy Whether a stop is marked by a buoy: their lines share the four lines under the front row.
 * @returns The timeline.
 */
export function computeTimeline(stops: SceneStop[], isBuoy: (stop: SceneStop) => boolean): Timeline {
  const starts = stops.map(stop => stop.months?.[0] ?? null)
  const reach = reachOf(stops, starts)
  return {
    reach,
    open: stops.map(stop => !stop.point && stop.months?.[1] === Number.POSITIVE_INFINITY),
    lanes: lanesOf(stops, reach, isBuoy),
    parallels: parallelsOf(stops),
  }
}
