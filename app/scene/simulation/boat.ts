import { ROWS } from '../core/constants'
import { clamp } from '../core/math'
import { surface, toScreen } from '../core/sea'
import type { BoatState } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Crossing } from '../core/types/voyage'
import { isQuay } from '../model/kinds'
import { updateDemo } from './demo'
import { updateParticles } from './particles'
import { updateSailor } from './sailor'
import { clearSplashes } from './splashes'

/**
 * The boat at rest, facing forward, its helmsman sized for the stop.
 * @param growth The helmsman's size, from 0 to 1.
 * @returns The state of the boat.
 */
export function createBoat(growth: number): BoatState {
  return {
    y: 0,
    angle: 0,
    angleVelocity: 0,
    pitch: 0,
    face: 1,
    faceTarget: 1,
    squash: 0,
    lean: 0,
    tiller: 0,
    look: 1,
    wave: 0,
    hail: -9,
    growth,
    growthTarget: growth,
    spurtTime: -9,
    spurtDirection: 1,
    mac: 0,
    macTarget: 0,
    cap: 0,
    capTarget: 0,
    wakeClock: 0,
    crestClock: 0,
  }
}

/**
 * The gust hits: the boat turns to the wind's way, heels and squashes.
 * @param boat The boat.
 * @param direction 1 forward, -1 back.
 */
export function hitBoat(boat: BoatState, direction: number): void {
  boat.faceTarget = direction
  boat.angleVelocity += direction * 1.05
  boat.squash = 1
}

/**
 * Turns, heel, squash, then the height and pitch that follow the wave under the hull.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
function updateHull(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const { boat } = simulation
  const move = simulation.move
  const want = move ? move.direction : simulation.idle > 0.9 && !simulation.queue.length ? 1 : boat.faceTarget
  boat.faceTarget = want
  boat.face += clamp(want - boat.face, -seconds * 5.5, seconds * 5.5)
  const speed = clamp(simulation.velocity / (geometry.boatLength * 1.4), -1, 1)
  boat.angleVelocity += ((speed * 0.075 - boat.angle) * 42 - boat.angleVelocity * 5.2) * seconds
  boat.angle += boat.angleVelocity * seconds
  boat.squash += (0 - boat.squash) * Math.min(1, seconds * 6)
  const x = toScreen(view, simulation.boatX)
  const half = geometry.boatLength * 0.3
  const follow = seconds > 0 ? Math.min(1, seconds * 10) : 1
  const before = surface(view, ROWS.boat, x - half)
  const after = surface(view, ROWS.boat, x + half)
  const rest = (before + surface(view, ROWS.boat, x) * 2 + after) / 4 + 4.5 * geometry.boatScale
  boat.y = boat.y ? boat.y + (rest - boat.y) * follow : rest
  boat.pitch += (Math.atan((after - before) / (2 * half)) * 0.55 - boat.pitch) * follow
}

/**
 * Near an IT step the Mac lands on the cabin, near an education step the graduate cap goes on; both leave with it.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param crossing The voyage.
 */
function updateGear(view: SceneView, seconds: number, crossing: Crossing): void {
  const { geometry, simulation } = view
  const boat = simulation.boat
  const idle = !simulation.move && !simulation.queue.length
  const stop = crossing.stops[crossing.goal]
  if (idle || Math.abs(simulation.boatX - geometry.stopX[crossing.goal]!) < geometry.spacing * 0.45) {
    boat.macTarget = stop?.it ? 1 : 0
    boat.capTarget = stop?.kind === 'education' ? 1 : 0
  }
  const step = seconds * 3.2
  boat.mac = crossing.reduced ? boat.macTarget : boat.mac + clamp(boat.macTarget - boat.mac, -step, step)
  boat.cap = crossing.reduced ? boat.capTarget : boat.cap + clamp(boat.capTarget - boat.cap, -step, step)
}

/**
 * At a pier, the boat moors once it has stopped facing forward, and casts off as soon as the wind rises. The crew of
 * the pier greets it when it is tied, and waves again when it leaves.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param crossing The voyage.
 */
function updateMooring(view: SceneView, seconds: number, crossing: Crossing): void {
  const { geometry, simulation } = view
  const idle = !simulation.move && !simulation.queue.length
  const home = geometry.stopX[crossing.goal]!
  const tied = idle && isQuay(crossing.stops[crossing.goal]) && Math.abs(simulation.boatX - home) < 1 && simulation.boat.face > 0.9
  if (crossing.reduced) simulation.moor = tied ? 1 : 0
  else simulation.moor = tied && simulation.idle > 0.3 ? Math.min(1, simulation.moor + seconds * 2.4) : Math.max(0, simulation.moor - seconds * 7)
  if (tied && simulation.moor > 0.55) {
    if (simulation.crewAt === crossing.goal) return
    simulation.crewAt = crossing.goal
    simulation.crewTime = simulation.time
  }
  else if (simulation.crewAt !== null && !idle) {
    simulation.byeAt = simulation.crewAt
    simulation.byeTime = simulation.time
    simulation.crewAt = null
  }
}

/**
 * Advances the boat, its helmsman, its particles and the demonstration by one frame.
 * @param view The scene.
 * @param seconds Time since the last frame, 0 to only settle the state.
 * @param crossing The voyage.
 */
export function updateBoat(view: SceneView, seconds: number, crossing: Crossing): void {
  updateHull(view, seconds)
  updateParticles(view, seconds)
  updateSailor(view, seconds, crossing)
  updateGear(view, seconds, crossing)
  updateDemo(view, crossing)
  updateMooring(view, seconds, crossing)
  clearSplashes(view)
}
