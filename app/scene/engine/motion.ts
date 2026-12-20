import { ROWS } from './constants'
import { clamp, smooth } from './math'
import { bigWaveHeight, surface, toScreen } from '../draw/sea'
import type { BoatState, SceneStop, SceneView, Simulation } from './types'
import { clearSplashes, raiseGust } from '../draw/wind'

/** Seconds before the first demonstration, then between two of them. */
const DEMO_FIRST = 3.4
const DEMO_AGAIN = 3.2
/** Particles alive at most: the bow, the wake and the crest of the big wave share them. */
const MAX_PARTICLES = 40

/** What the boat needs to know of the voyage. */
export interface Crossing {
  goal: number
  stops: SceneStop[]
  reduced: boolean
}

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
 * The helmsman's size at a stop: the child of the departure grows into the adult of the last step.
 * @param index The stop.
 * @param stopCount Number of stops, departure and final port of call included.
 * @returns His size, from 0 to 1.
 */
export function growthAt(index: number, stopCount: number): number {
  return clamp(index / Math.max(1, stopCount - 2), 0, 1)
}

/**
 * A stop where the boat moors at a pier: the departure and the jobs (Spec 04). The others are buoys or the port to come.
 * @param stop The stop.
 * @returns True at a pier.
 */
export function isQuay(stop: SceneStop | undefined): boolean {
  return stop?.kind === 'start' || stop?.kind === 'job'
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
 * Under way, the bow throws spray and leaves foam in its wake; the crest of the big wave throws spray too. Then every
 * particle moves on: spray falls, foam drifts with the waves.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
function updateParticles(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const { boat } = simulation
  const move = simulation.move
  const unit = geometry.scale
  if (move && seconds > 0) {
    const speed = Math.abs(clamp(simulation.velocity / (geometry.boatLength * 1.4), -1, 1))
    const direction = boat.face >= 0 ? 1 : -1
    boat.wakeClock += seconds * (3 + 20 * speed)
    while (boat.wakeClock > 1 && simulation.particles.length < MAX_PARTICLES) {
      boat.wakeClock -= 1
      if (Math.random() < 0.5) {
        simulation.particles.push({ foam: false, x: simulation.boatX + direction * 47 * geometry.boatScale, y: boat.y - 3, speedX: direction * (20 + 70 * Math.random()) * unit + simulation.velocity * 0.25, speedY: -(60 + 90 * Math.random()) * (0.6 + 0.4 * unit), radius: 1.3 + 1.6 * Math.random(), life: 0, lifetime: 0.45 + 0.4 * Math.random() })
      }
      else {
        simulation.particles.push({ foam: true, x: simulation.boatX - direction * 50 * geometry.boatScale, y: 0, speedX: 0, speedY: 0, radius: 2.4 + 3 * Math.random(), life: 0, lifetime: 0.9 + 0.7 * Math.random() })
      }
    }
    if (simulation.bigWaveEased > 0.5) throwCrestSpray(view, seconds)
  }
  for (const particle of simulation.particles) {
    particle.life += seconds
    if (particle.foam) {
      particle.x += ROWS.velocities[ROWS.boat]! * geometry.softScale * seconds * 0.5
      continue
    }
    particle.speedY += 360 * seconds
    particle.x += particle.speedX * seconds
    particle.y += particle.speedY * seconds
  }
  simulation.particles = simulation.particles.filter(particle => particle.life < particle.lifetime)
}

/**
 * Spray flies from the crest of the big wave that carries the boat.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
function throwCrestSpray(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const height = bigWaveHeight(view)
  const direction = simulation.bigWaveDirection
  const unit = geometry.scale
  simulation.boat.crestClock += seconds * 14
  while (simulation.boat.crestClock > 1 && simulation.particles.length < MAX_PARTICLES) {
    simulation.boat.crestClock -= 1
    simulation.particles.push({
      foam: false,
      x: simulation.bigWaveX + direction * height * 0.42 + (Math.random() - 0.5) * geometry.boatLength * 0.3,
      y: geometry.rowBase[ROWS.boat]! + geometry.amplitude[ROWS.boat]! - height + 3,
      speedX: direction * (30 + 70 * Math.random()) * unit + simulation.velocity * 0.2,
      speedY: -(40 + 80 * Math.random()) * (0.6 + 0.4 * unit),
      radius: 1.3 + 1.6 * Math.random(),
      life: 0,
      lifetime: 0.4 + 0.4 * Math.random(),
    })
  }
}

/**
 * The helmsman: he grows at each stop with a small bounce, leans against the heel and his hand follows the tiller.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param crossing The voyage.
 */
function updateSailor(view: SceneView, seconds: number, crossing: Crossing): void {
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
  const idle = !simulation.move && !simulation.queue.length
  if (idle && crossing.stops[crossing.goal]?.kind === 'call' && time - boat.hail > 5) boat.hail = time
  const sinceHail = time - boat.hail
  const hailing = idle && sinceHail >= 0 && sinceHail < 1.15
  boat.wave = hailing ? Math.min(1, boat.wave + seconds * 6) : Math.max(0, boat.wave - seconds * 5)
  const demoGust = simulation.demo?.hit && time - simulation.demo.start < 2.1
  const glance = demoGust || (idle && simulation.idle > 4 && time % 11 < 1.2)
  boat.look += clamp((glance ? -1 : 1) - boat.look, -seconds * 7, seconds * 7)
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
 * The demonstration: at the departure, while nobody has touched the scene, a pointer comes to click behind the boat
 * every few seconds and raises a gust.
 * @param view The scene.
 * @param crossing The voyage.
 */
function updateDemo(view: SceneView, crossing: Crossing): void {
  const { geometry, simulation } = view
  const idle = !simulation.move && !simulation.queue.length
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
