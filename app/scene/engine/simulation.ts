import { NIGHT_FALL_SECONDS, ROWS } from './constants'
import { clamp, ease, smooth } from './math'
import { updateFauna } from '../draw/fauna'
import { createBoat, demoPush, growthAt, hitBoat, isQuay, updateBoat } from './motion'
import { updateBigWave } from '../draw/sea'
import type { Geometry, QueuedMove, SceneStop, SceneView, Simulation } from './types'
import { raiseGust } from '../draw/wind'

/** What the simulation asks of the engine while it runs. */
export interface Voyage {
  /** The stop the boat is heading to, or resting at. */
  goal: number
  /** The visitor asked for reduced motion: every change is instant. */
  reduced: boolean
  /** The stops abroad. */
  abroadStops: number[]
  /** Every stop of the voyage. */
  stops: SceneStop[]
  /**
   * Called when the boat passes or reaches a stop.
   * @param index The stop.
   * @param more More stops follow in this move.
   * @param direction 1 forward, -1 back.
   */
  onReach: (index: number, more: boolean, direction: number) => void
}

/**
 * The state of a new scene, the boat resting at a stop.
 * @param geometry The geometry of the scene.
 * @param position The stop the boat rests at.
 * @param night 1 if the scene starts at night.
 * @returns The simulation.
 */
export function createSimulation(geometry: Geometry, position: number, night: number): Simulation {
  const boatX = geometry.stopX[position] ?? 0
  return {
    time: 3,
    boatX,
    camera: boatX,
    progress: clamp(boatX / Math.max(1, geometry.stopX.at(-1) ?? 1), 0, 1),
    phases: [0, 40, 90, 150, 20],
    gale: 0,
    galeTarget: 0,
    spin: 0,
    move: null,
    queue: [],
    idle: 9,
    velocity: 0,
    sunHeight: 0,
    moonHeight: 0.3,
    abroad: 0,
    portPresence: position === 0 ? 1 : 0,
    night,
    nightTarget: night,
    darkness: night,
    bigWave: 0,
    bigWaveEased: 0,
    bigWaveTarget: 0,
    bigWaveDirection: 1,
    bigWaveStrength: 1,
    bigWaveX: 0,
    boat: createBoat(growthAt(position, geometry.stopX.length)),
    particles: [],
    gusts: [],
    splashes: [],
    demo: null,
    demoNext: null,
    used: false,
    reached: geometry.stopX.map(() => -99),
    moor: 0,
    crewAt: null,
    crewTime: -99,
    byeAt: null,
    byeTime: -99,
    demoShown: false,
    fish: null,
    fishNext: 9,
    whale: null,
    whaleNext: 9,
    whaleCount: 0,
  }
}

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
 * Advances the wind and the waves.
 * @param simulation The simulation.
 * @param geometry The geometry of the scene.
 * @param seconds Time since the last frame.
 */
function updateWind(simulation: Simulation, geometry: Geometry, seconds: number): void {
  simulation.time += seconds
  simulation.galeTarget = Math.max(0, simulation.galeTarget - seconds * 0.5)
  simulation.gale += (simulation.galeTarget - simulation.gale) * Math.min(1, seconds * 4)
  simulation.spin += seconds * (0.5 + 2.4 * simulation.gale)
  for (let row = 0; row < ROWS.count; row++) {
    simulation.phases[row]! += ROWS.velocities[row]! * geometry.softScale * (1 + simulation.gale * 0.9) * seconds
  }
}

/**
 * Advances the crossing under way, or brings the resting boat back to its stop.
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param voyage The engine's side of the voyage.
 */
function updateMove(view: SceneView, seconds: number, voyage: Voyage): void {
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

/**
 * The view follows the boat with a delay, then centres on the stop again: the landscape scrolls.
 * @param simulation The simulation.
 * @param geometry The geometry of the scene.
 * @param seconds Time since the last frame.
 */
function updateCamera(simulation: Simulation, geometry: Geometry, seconds: number): void {
  if (seconds > 0) {
    simulation.camera += (simulation.boatX - simulation.camera) * (1 - Math.exp(-seconds * 3.4))
    simulation.camera = clamp(simulation.camera, simulation.boatX - geometry.width * 0.15, simulation.boatX + geometry.width * 0.05)
  }
  simulation.progress = clamp(simulation.camera / Math.max(1, geometry.stopX.at(-1)!), 0, 1)
}

/**
 * Day and night follow the theme. When it changes, night slides from 0 to 1 in a second and a half: the palette turns
 * as the sun sets. Instant with reduced motion.
 * @param simulation The simulation.
 * @param seconds Time since the last frame.
 * @param reduced The visitor asked for reduced motion.
 */
function updateNight(simulation: Simulation, seconds: number, reduced: boolean): void {
  if (simulation.night === simulation.nightTarget) return
  const step = reduced ? 1 : seconds / NIGHT_FALL_SECONDS
  simulation.night = simulation.nightTarget > simulation.night
    ? Math.min(simulation.nightTarget, simulation.night + step)
    : Math.max(simulation.nightTarget, simulation.night - step)
  simulation.darkness = smooth(simulation.night)
}

/**
 * Sun and moon rise along the voyage; abroad, the home coast is left behind; the departure port's layer slides away
 * with the pier and is gone by mid-crossing (Spec 03).
 * @param view The scene.
 * @param seconds Time since the last frame.
 * @param voyage The engine's side of the voyage.
 */
function updateLandscape(view: SceneView, seconds: number, voyage: Voyage): void {
  const { geometry, simulation } = view
  const follow = voyage.reduced ? 1 : Math.min(1, seconds * 4)
  simulation.sunHeight += (simulation.progress - simulation.sunHeight) * follow
  simulation.moonHeight += (0.3 + 0.7 * simulation.progress - simulation.moonHeight) * follow
  const stop = simulation.camera / geometry.spacing
  simulation.abroad = smooth(Math.max(0, ...voyage.abroadStops.map(index => 1 - Math.abs(stop - index))))
  const left = clamp((simulation.camera - geometry.stopX[0]!) / geometry.spacing, 0, 1)
  simulation.portPresence = voyage.reduced ? (left >= 0.5 ? 0 : 1) : 1 - smooth((left - 0.08) / 0.42)
}

/**
 * Advances the whole scene by one frame.
 * @param view The scene.
 * @param seconds Time since the last frame, 0 to only settle the state.
 * @param voyage The engine's side of the voyage.
 */
export function updateSimulation(view: SceneView, seconds: number, voyage: Voyage): void {
  updateWind(view.simulation, view.geometry, seconds)
  updateMove(view, seconds, voyage)
  updateBigWave(view, seconds)
  updateCamera(view.simulation, view.geometry, seconds)
  updateNight(view.simulation, seconds, voyage.reduced)
  updateLandscape(view, seconds, voyage)
  updateBoat(view, seconds, voyage)
  updateFauna(view, seconds, voyage)
}

/**
 * Whether nothing moves but the sea at rest: the loop then draws every other frame, about 30 per second (Spec 04).
 * @param simulation The simulation.
 * @returns True when the scene is calm.
 */
export function isCalm(simulation: Simulation): boolean {
  return !simulation.move
    && !simulation.queue.length
    && simulation.gale < 0.05
    && simulation.night === simulation.nightTarget
    && Math.abs(simulation.boatX - simulation.camera) < 0.6
    && !simulation.bigWave
    && !simulation.demo
    && !simulation.gusts.length
    && !simulation.particles.length
    && !simulation.splashes.length
    && simulation.boat.wave === 0
    && Math.abs(simulation.boat.face - 1) < 0.001
    && Math.abs(simulation.boat.angleVelocity) < 0.01
}
