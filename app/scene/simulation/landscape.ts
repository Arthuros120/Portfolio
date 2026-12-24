import { NIGHT_FALL_SECONDS, ROWS } from '../core/constants'
import { clamp, smooth } from '../core/math'
import type { Geometry } from '../core/types/geometry'
import type { Simulation } from '../core/types/simulation'
import type { SceneView } from '../core/types/view'
import type { Voyage } from '../core/types/voyage'

/**
 * Advances the wind and the waves.
 * @param simulation The simulation.
 * @param geometry The geometry of the scene.
 * @param seconds Time since the last frame.
 */
export function updateWind(simulation: Simulation, geometry: Geometry, seconds: number): void {
  simulation.time += seconds
  simulation.galeTarget = Math.max(0, simulation.galeTarget - seconds * 0.5)
  simulation.gale += (simulation.galeTarget - simulation.gale) * Math.min(1, seconds * 4)
  simulation.spin += seconds * (0.5 + 2.4 * simulation.gale)
  for (let row = 0; row < ROWS.count; row++) {
    simulation.phases[row]! += ROWS.velocities[row]! * geometry.softScale * (1 + simulation.gale * 0.9) * seconds
  }
}

/**
 * The view follows the boat with a delay, then centres on the stop again: the landscape scrolls.
 * @param simulation The simulation.
 * @param geometry The geometry of the scene.
 * @param seconds Time since the last frame.
 */
export function updateCamera(simulation: Simulation, geometry: Geometry, seconds: number): void {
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
export function updateNight(simulation: Simulation, seconds: number, reduced: boolean): void {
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
export function updateLandscape(view: SceneView, seconds: number, voyage: Voyage): void {
  const { geometry, simulation } = view
  const follow = voyage.reduced ? 1 : Math.min(1, seconds * 4)
  simulation.sunHeight += (simulation.progress - simulation.sunHeight) * follow
  simulation.moonHeight += (0.3 + 0.7 * simulation.progress - simulation.moonHeight) * follow
  const stop = simulation.camera / geometry.spacing
  simulation.abroad = smooth(Math.max(0, ...voyage.abroadStops.map(index => 1 - Math.abs(stop - index))))
  const left = clamp((simulation.camera - geometry.stopX[0]!) / geometry.spacing, 0, 1)
  simulation.portPresence = voyage.reduced ? (left >= 0.5 ? 0 : 1) : 1 - smooth((left - 0.08) / 0.42)
}
