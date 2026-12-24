import { smooth } from '../core/math'
import type { Simulation } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Crossing } from '../core/types/voyage'
import { isQuay } from '../model/kinds'
import { raiseGust } from './gusts'
import { isResting } from './rest'

/** Seconds before the first demonstration, then between two of them. */
const DEMO_FIRST = 3.4
const DEMO_AGAIN = 3.2
/**
 * The demonstration: at the departure, while nobody has touched the scene, a pointer comes to click behind the boat
 * every few seconds and raises a gust.
 * @param view The scene.
 * @param crossing The voyage.
 */
export function updateDemo(view: SceneView, crossing: Crossing): void {
  const { geometry, simulation } = view
  const idle = isResting(simulation)
  const allowed = !simulation.used && !crossing.reduced && idle && crossing.goal === 0
  if (!allowed) {
    simulation.demo = null
    simulation.demoNext = null
    return
  }
  if (!simulation.demo) {
    if (simulation.demoNext === null) simulation.demoNext = simulation.time + DEMO_FIRST
    else if (simulation.time >= simulation.demoNext) simulation.demo = { start: simulation.time, hit: false }
    return
  }
  const elapsed = simulation.time - simulation.demo.start
  if (elapsed >= 0.9 && !simulation.demo.hit) {
    simulation.demo.hit = true
    simulation.demoShown = true
    raiseGust(view, 1, [geometry.demoX, geometry.demoY])
    // Moored at the departure pier, the boat only heels under the gust.
    simulation.boat.angleVelocity += isQuay(crossing.stops[crossing.goal]) ? 0.95 : 0.5
  }
  else if (elapsed >= 3.3) {
    simulation.demo = null
    simulation.demoNext = simulation.time + DEMO_AGAIN
  }
}

/**
 * The gust of the demonstration pushes a boat at a buoy a few metres, then it comes back.
 * @param simulation The simulation.
 * @param spacing Distance between two stops.
 * @param moored The boat is at a pier: it stays tied.
 * @returns How far it is pushed from its stop.
 */
export function demoPush(simulation: Simulation, spacing: number, moored: boolean): number {
  const demo = simulation.demo
  if (!demo?.hit || moored) return 0
  const progress = (simulation.time - demo.start - 0.95) / 1.7
  if (progress <= 0 || progress >= 1) return 0
  const share = progress < 0.3 ? smooth(progress / 0.3) : 1 - smooth((progress - 0.3) / 0.7)
  return spacing * 0.085 * share
}
