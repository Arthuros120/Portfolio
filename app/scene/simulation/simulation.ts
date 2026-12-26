import { clamp } from '../core/math'
import type { Geometry } from '../core/types/geometry'
import type { Simulation } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Voyage } from '../core/types/voyage'
import { updateBigWave } from './big-wave'
import { createBoat, updateBoat } from './boat'
import { updateMove } from './crossing'
import { updateFauna } from './fauna'
import { updateCamera, updateLandscape, updateNight, updateWind } from './landscape'
import { growthAt } from './sailor'
import { isResting } from './rest'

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
    // The boat first rests on a crest, whatever the width: the still scene shown before it can then stand at the same place
    // (SceneStill.scss).
    phases: [0, 40, geometry.focusX + boatX, 150, 20],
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
  return isResting(simulation)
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
