import { ease } from '../core/math'
import type { QueuedMove } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Voyage } from '../core/types/voyage'
import { isQuay } from '../model/kinds'
import { hitBoat } from './boat'
import { demoPush } from './demo'
import { raiseGust } from './gusts'

/**
 * Starts a queued gust: the boat leaves for its target, passing every stop in between.
 * @param view The scene.
 * @param queued The gust.
 */
export function beginMove(view: SceneView, queued: QueuedMove): void {
  const { geometry, simulation } = view
  const from = simulation.boatX
  const to = geometry.stopX[queued.to]!
  const direction = to >= from ? 1 : -1
  const marks = geometry.stopX
    .map((x, index) => ({ x, index }))
    .filter(mark => direction * (mark.x - from) > 3 && direction * (to - mark.x) >= 0)
  if (direction < 0) marks.reverse()
  simulation.move = { from, to, elapsed: 0, duration: queued.duration, direction, marks, chained: queued.chained }
  if (queued.chained) {
    if (simulation.bigWaveDirection !== direction) simulation.bigWave = simulation.bigWaveEased = 0
    simulation.bigWaveDirection = direction
    simulation.bigWaveStrength = 0.6 + 0.4 * Math.min(1, (marks.length - 2) / 3)
    simulation.bigWaveX = from - direction * geometry.boatLength * 0.8
  }
  simulation.galeTarget = 1
  hitBoat(simulation.boat, direction)
}

/**
 * Advances the crossing under way, or brings the resting boat back to its stop.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param voyage The engine's side of the voyage.
 */
export function updateMove(view: SceneView, seconds: number, voyage: Voyage): void {
  const { simulation } = view
  const next = simulation.queue[0]
  if (!simulation.move && next && simulation.time >= next.at) beginMove(view, simulation.queue.shift()!)
  const move = simulation.move
  let place: number
  if (move) {
    move.elapsed += seconds
    const share = Math.min(1, move.elapsed / move.duration)
    place = move.from + (move.to - move.from) * ease(share)
    simulation.idle = 0
    while (move.marks[0] && move.direction * (place - move.marks[0].x) >= -3) {
      const mark = move.marks.shift()!
      const more = move.marks.length > 0 && move.chained
      // On a long move, each stop passed raises the next gust.
      if (more) raiseGust(view, move.direction)
      simulation.reached[mark.index] = simulation.time
      voyage.onReach(mark.index, more, move.direction)
    }
    if (share >= 1) {
      simulation.move = null
      place = move.to
      // Arrived: the helmsman waves.
      if (!simulation.queue.length) simulation.boat.hail = simulation.time + 0.15
    }
  }
  else {
    simulation.idle += seconds
    place = restPlace(view, seconds, voyage)
  }
  simulation.velocity = seconds > 0 ? (place - simulation.boatX) / seconds : 0
  simulation.boatX = place
}

/**
 * Between crossings the boat goes back to its stop; the demonstration's gust pushes it a few metres away first.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param voyage The engine's side of the voyage.
 * @returns Where the boat is now.
 */
function restPlace(view: SceneView, seconds: number, voyage: Voyage): number {
  const { geometry, simulation } = view
  const place = simulation.boatX
  const home = geometry.stopX[voyage.goal]!
  const pushed = home + demoPush(simulation, geometry.spacing, isQuay(voyage.stops[voyage.goal]))
  if (pushed !== home) return pushed
  if (simulation.queue.length || place === home) return place
  return Math.abs(home - place) < 0.3 ? home : place + (home - place) * Math.min(1, seconds * 6)
}
