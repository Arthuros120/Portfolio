import { clamp } from '../core/math'
import type { Simulation } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Crossing } from '../core/types/voyage'
import { isResting } from './rest'

/**
 * The helmsman's size at a stop: the child of the departure grows into the adult of the last step.
 * @param index The stop.
 * @param stopCount Number of stops, departure and final port of call included.
 * @returns His size, from 0 to 1.
 */
export function growthAt(index: number, stopCount: number): number {
  return clamp(index / Math.max(1, stopCount - 2), 0, 1)
}

/**
 * The helmsman: he grows at each stop with a small bounce, leans against the heel and his hand follows the tiller.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param crossing The voyage.
 */
export function updateSailor(view: SceneView, seconds: number, crossing: Crossing): void {
  const simulation = view.simulation
  const { boat, time } = simulation
  const target = growthAt(crossing.goal, crossing.stops.length)
  if (target !== boat.growthTarget) {
    boat.spurtTime = time
    boat.spurtDirection = target > boat.growthTarget ? 1 : -1
    boat.growthTarget = target
  }
  if (crossing.reduced) {
    Object.assign(boat, { growth: target, spurtTime: -9, lean: 0, tiller: 0, wave: 0, look: 1 })
    return
  }
  if (seconds <= 0) return
  const facing = boat.face >= 0 ? 1 : -1
  boat.growth = Math.abs(target - boat.growth) < 0.002 ? target : boat.growth + (target - boat.growth) * Math.min(1, seconds * 7)
  boat.lean += (clamp(-boat.angle * facing * 1.5, -0.3, 0.3) + Math.sin(time * 0.8) * 0.02 - boat.lean) * Math.min(1, seconds * 8)
  boat.tiller += (clamp(boat.angleVelocity * facing * 0.22, -0.4, 0.4) + Math.sin(time * 1.1) * 0.05 - boat.tiller) * Math.min(1, seconds * 10)
  updateGestures(simulation, seconds, crossing)
}

/**
 * The helmsman waves on arrival and, in front of the port to come, hails the reader every five seconds; now and then,
 * and when the demonstration's gust rises, he glances behind him.
 * @param simulation The simulation.
 * @param seconds Time since the last frame.
 * @param crossing The voyage.
 */
function updateGestures(simulation: Simulation, seconds: number, crossing: Crossing): void {
  const { boat, time } = simulation
  const idle = isResting(simulation)
  if (idle && crossing.stops[crossing.goal]?.kind === 'call' && time - boat.hail > 5) boat.hail = time
  const sinceHail = time - boat.hail
  const hailing = idle && sinceHail >= 0 && sinceHail < 1.15
  boat.wave = hailing ? Math.min(1, boat.wave + seconds * 6) : Math.max(0, boat.wave - seconds * 5)
  const demoGust = simulation.demo?.hit && time - simulation.demo.start < 2.1
  const glance = demoGust || (idle && simulation.idle > 4 && time % 11 < 1.2)
  boat.look += clamp((glance ? -1 : 1) - boat.look, -seconds * 7, seconds * 7)
}
