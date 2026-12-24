import type { SceneStop } from '../core/types/stops'
import type { Timeline } from '../core/types/timeline'

/**
 * The mini-map's lanes (mockup `mapPer`, Spec 04): each step that lasts draws a line under the names, from its stop to
 * where it ends. Lines take the first free lane from the top; a period still running goes on towards the port to come.
 */
export interface MapLane {
  /** The step's stop. */
  index: number
  /** Still running: it ends with an arrow, not a dot. */
  open: boolean
  /** Its lane, from 0 at the top. */
  lane: number
  /** Where it starts and ends, as a share of the map's width. */
  from: number
  to: number
}

/** How far past the last step a running period goes, in stops. */
const OPEN_END = 0.74

/**
 * The lanes of the periods.
 * @param stops The stops of the voyage.
 * @param timeline Where each period ends.
 * @returns One lane per step that lasts.
 */
export function mapLanes(stops: SceneStop[], timeline: Timeline): MapLane[] {
  const count = stops.length
  const lastStep = count - 2
  const ends: number[] = []
  const lanes: MapLane[] = []
  for (let index = 1; index <= lastStep; index++) {
    if (stops[index]!.point) continue
    let lane = 0
    while (ends[lane] !== undefined && ends[lane]! > index - 0.1) lane++
    const open = timeline.open[index]!
    const end = open ? lastStep + OPEN_END : timeline.reach[index]!
    // A running period keeps its lane to the end.
    ends[lane] = open ? Number.POSITIVE_INFINITY : end
    lanes.push({ index, open, lane, from: (index + 0.5) / count, to: (end + 0.5) / count })
  }
  return lanes
}

/**
 * The stops that run beside the one shown: its parallel periods, or at the port to come every period still running.
 * @param position The stop shown.
 * @param stops The stops of the voyage.
 * @param timeline The periods.
 * @returns Their indexes.
 */
export function sideStops(position: number, stops: SceneStop[], timeline: Timeline): Set<number> {
  if (stops[position]?.kind === 'call') {
    return new Set(timeline.open.flatMap((open, index) => (open && index !== position ? [index] : [])))
  }
  return timeline.parallels[position] ?? new Set()
}
