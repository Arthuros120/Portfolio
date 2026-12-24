import { ROWS } from './constants'
import { TAU } from './math'
import type { SceneView } from './types/view'

/**
 * From the world to the screen.
 * @param view The scene.
 * @param worldX A place in the world.
 * @param parallax Share of the camera's scroll that its plane follows, 1 for the boat's.
 * @returns Its place on the screen.
 */
export function toScreen(view: SceneView, worldX: number, parallax = 1): number {
  return view.geometry.focusX + (worldX - view.simulation.camera) * parallax
}

/**
 * Each crest swells and falls at its own pace: that is what makes the sea choppy.
 * @param view The scene.
 * @param row The row of waves.
 * @param crest The crest's number along the row.
 * @returns A factor of its height, from 0.6 to 1.4.
 */
export function crestSwell(view: SceneView, row: number, crest: number): number {
  return 0.6 + 0.8 * (0.5 + 0.5 * Math.sin(view.simulation.time * (0.9 + 0.13 * row) + crest * 2.399 + row * 1.3))
}

/**
 * Height of the big wave of long moves.
 * @param view The scene.
 * @returns Its height, in pixels.
 */
export function bigWaveHeight(view: SceneView): number {
  const { geometry, simulation } = view
  return simulation.bigWaveEased * (2 * geometry.amplitude[ROWS.boat]! + geometry.boatLength * (0.27 + 0.17 * simulation.bigWaveStrength))
}

/**
 * How much the big wave lifts the sea under the boat.
 * @param view The scene.
 * @param x A place on the screen.
 * @returns The lift, in pixels.
 */
export function bigWaveLift(view: SceneView, x: number): number {
  const { geometry, simulation } = view
  const offset = (x - toScreen(view, simulation.bigWaveX) - simulation.bigWaveDirection * geometry.boatLength * 0.25) / (geometry.boatLength * 1.05)
  return simulation.bigWaveEased * geometry.boatLength * 0.05 * simulation.bigWaveStrength * Math.exp(-offset * offset)
}

/**
 * Height of the sea of one row at a place of the screen. The waves are trochoids: the angle is found by a few Newton
 * steps from the place.
 * @param view The scene.
 * @param row The row of waves.
 * @param x A place on the screen.
 * @returns The height of the surface there.
 */
export function surface(view: SceneView, row: number, x: number): number {
  const { geometry, simulation } = view
  const sharpness = ROWS.sharpness[row]!
  let angle = ((x - simulation.phases[row]! + simulation.camera * ROWS.parallax[row]!) / geometry.wavelength[row]!) * TAU
  const crest = Math.floor(angle / TAU + 0.5)
  angle -= crest * TAU
  let theta = angle + sharpness * Math.sin(angle)
  for (let step = 0; step < 4; step++) theta -= (theta - sharpness * Math.sin(theta) - angle) / (1 - sharpness * Math.cos(theta))
  const cosine = Math.cos(theta)
  const swell = cosine > 0 ? crestSwell(view, row, crest) : 1
  const lift = row === ROWS.boat && simulation.bigWaveEased > 0.01 ? bigWaveLift(view, x) : 0
  return rowRest(view, row) - geometry.amplitude[row]! * (1 + simulation.gale * 0.35) * cosine * swell - lift
}

/**
 * Rest height of a row, bobbing slowly.
 * @param view The scene.
 * @param row The row of waves.
 * @returns Its height.
 */
export function rowRest(view: SceneView, row: number): number {
  return view.geometry.rowBase[row]! + Math.sin(view.simulation.time * 0.9 + row * 1.7) * view.geometry.bobbing[row]!
}
