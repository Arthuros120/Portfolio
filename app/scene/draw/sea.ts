import { ROWS } from '../engine/constants'
import { clamp, smooth, TAU } from '../engine/math'
import type { SceneView } from '../engine/types'

type Context = CanvasRenderingContext2D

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
function rowRest(view: SceneView, row: number): number {
  return view.geometry.rowBase[row]! + Math.sin(view.simulation.time * 0.9 + row * 1.7) * view.geometry.bobbing[row]!
}

/**
 * The curve of a row of waves, as functions of the trochoid's angle.
 * @param view The scene.
 * @param row The row of waves.
 * @returns The first and last crests in view, and the place and height of the surface at an angle.
 */
function waveCurve(view: SceneView, row: number) {
  const { geometry, simulation } = view
  const wavelength = geometry.wavelength[row]!
  const radius = wavelength / TAU
  const sharpness = ROWS.sharpness[row]!
  const amplitude = geometry.amplitude[row]! * (1 + simulation.gale * 0.35)
  const rest = rowRest(view, row)
  const phase = simulation.phases[row]! - simulation.camera * ROWS.parallax[row]!
  const lean = ROWS.leans[row]! * amplitude * Math.sign(ROWS.velocities[row]!)
  /**
   * The crest an angle belongs to.
   * @param theta The angle.
   * @returns The crest's number.
   */
  const crestOf = (theta: number) => Math.floor(theta / TAU + 0.5)
  const lifted = row === ROWS.boat && simulation.bigWaveEased > 0.01
  /**
   * Where the surface is at an angle: the crests lean forward, more on the waves that swell.
   * @param theta The angle.
   * @returns The place on the screen.
   */
  const placeAt = (theta: number) => {
    const crestShare = (1 + Math.cos(theta)) / 2
    return phase + radius * (theta - sharpness * Math.sin(theta)) + lean * crestSwell(view, row, crestOf(theta)) * crestShare ** 3
  }
  /**
   * How high the surface is at an angle; under the boat, the big wave lifts this row too.
   * @param theta The angle.
   * @returns The height on the screen.
   */
  const heightAt = (theta: number) => {
    const cosine = Math.cos(theta)
    const height = rest - amplitude * cosine * (cosine > 0 ? crestSwell(view, row, crestOf(theta)) : 1)
    return lifted ? height - bigWaveLift(view, placeAt(theta)) : height
  }
  const first = Math.floor((-wavelength * 1.3 - phase) / wavelength)
  const last = Math.ceil((geometry.width + wavelength * 1.3 - phase) / wavelength)
  return { first, last, rest, amplitude, placeAt, heightAt }
}

/**
 * Draws one row of waves: a flat shape, a gradient, and white caps on the crests that swell.
 * @param context The canvas.
 * @param view The scene.
 * @param row The row of waves, from the horizon (0) to the foreground.
 */
export function drawWaveRow(context: Context, view: SceneView, row: number): void {
  const { geometry, palette } = view
  const curve = waveCurve(view, row)
  const start = curve.first * TAU - Math.PI
  const end = curve.last * TAU + Math.PI
  const bottom = geometry.height + 6
  const nextTop = row + 1 < ROWS.count ? geometry.rowBase[row + 1]! + geometry.amplitude[row + 1]! : geometry.height
  const gradient = context.createLinearGradient(0, curve.rest - curve.amplitude, 0, nextTop)
  gradient.addColorStop(0, palette.sea[row]!)
  gradient.addColorStop(1, palette.seaLow[row]!)
  context.beginPath()
  context.moveTo(curve.placeAt(start), bottom)
  for (let theta = start; theta <= end; theta += 0.16) context.lineTo(curve.placeAt(theta), curve.heightAt(theta))
  context.lineTo(curve.placeAt(end), bottom)
  context.closePath()
  context.fillStyle = gradient
  context.fill()
  // The row of the horizon is too far for foam.
  if (row === 0) return
  drawFoamLines(context, view, row, curve)
  drawWhiteCaps(context, view, row, curve)
}

/**
 * Draws the foam lines of the mockup v8: under each crest, on the falling side, a line that follows its wave; one
 * wave in four carries a second, short one before the crest.
 * @param context The canvas.
 * @param view The scene.
 * @param row The row of waves.
 * @param curve The row's curve.
 */
function drawFoamLines(context: Context, view: SceneView, row: number, curve: ReturnType<typeof waveCurve>): void {
  const night = view.simulation.night > 0.5
  const drop = 3 + row * 1.1
  /**
   * Traces the surface between two angles, a little under it.
   * @param from The first angle.
   * @param to The last angle.
   */
  const trace = (from: number, to: number) => {
    context.moveTo(curve.placeAt(from), curve.heightAt(from) + drop)
    for (let theta = from + 0.16; theta <= to; theta += 0.16) context.lineTo(curve.placeAt(theta), curve.heightAt(theta) + drop)
  }
  context.save()
  context.strokeStyle = view.palette.whiteCap
  context.globalAlpha = (night ? 0.22 : 0.5) * (0.6 + row * 0.12)
  context.lineWidth = 1 + row * 0.22
  context.lineCap = 'round'
  context.beginPath()
  for (let crest = curve.first; crest <= curve.last; crest++) {
    const centre = crest * TAU
    const swell = crestSwell(view, row, crest)
    trace(centre + 0.7 + 0.3 * (swell - 1), centre + 1.55 + 0.6 * (swell - 0.8))
    if (((crest % 4) + 4) % 4 === 1) trace(centre - 2.1, centre - 1.4)
  }
  context.stroke()
  context.restore()
}

/**
 * Draws a white crescent on each crest of a row that swells enough.
 * @param context The canvas.
 * @param view The scene.
 * @param row The row of waves.
 * @param curve The row's curve.
 */
function drawWhiteCaps(context: Context, view: SceneView, row: number, curve: ReturnType<typeof waveCurve>): void {
  context.fillStyle = view.palette.whiteCap
  for (let crest = curve.first; crest <= curve.last; crest++) {
    const strength = clamp((crestSwell(view, row, crest) - 0.98) / 0.26, 0, 1)
    if (strength < 0.04) continue
    context.globalAlpha = view.palette.opacity.whiteCap * strength
    drawCrescent(context, theta => curve.placeAt(theta), theta => curve.heightAt(theta), crest * TAU, 0.95, (1 + curve.amplitude * 0.2) * strength)
  }
  context.globalAlpha = 1
}

/**
 * Fills a crescent along a crest: its top follows the surface, its bottom hangs under it, thickest in the middle.
 * @param context The canvas.
 * @param placeAt Place on the screen at an angle.
 * @param heightAt Height on the screen at an angle.
 * @param centre Angle of the crest.
 * @param halfWidth Half of the crescent's width, as an angle.
 * @param thickness Thickness in the middle, in pixels.
 */
function drawCrescent(context: Context, placeAt: (theta: number) => number, heightAt: (theta: number) => number, centre: number, halfWidth: number, thickness: number): void {
  context.beginPath()
  for (let share = -1; share <= 1.001; share += 0.125) {
    const theta = centre + share * halfWidth
    context.lineTo(placeAt(theta), heightAt(theta))
  }
  for (let share = 1; share >= -1.001; share -= 0.125) {
    const theta = centre + share * halfWidth
    context.lineTo(placeAt(theta), heightAt(theta) + thickness * (1 - share * share))
  }
  context.closePath()
  context.fill()
}

/**
 * Draws the big wave of long moves, which carries the boat while the gusts push it; its crest whitens like the others.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBigWave(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const strength = simulation.bigWaveEased
  if (!(strength > 0.01)) return
  const direction = simulation.bigWaveDirection
  const height = bigWaveHeight(view)
  const radius = (geometry.boatLength * 3) / TAU
  const sharpness = 0.66
  const centre = toScreen(view, simulation.bigWaveX)
  const bottom = geometry.rowBase[ROWS.boat]! + geometry.amplitude[ROWS.boat]! + 2
  /**
   * How close an angle is to the crest.
   * @param theta The angle.
   * @returns 1 on the crest, 0 in the trough.
   */
  const crestShare = (theta: number) => (1 + Math.cos(theta)) / 2
  /**
   * Where the big wave's surface is at an angle; its crest leans the way it goes.
   * @param theta The angle.
   * @returns The place on the screen.
   */
  const placeAt = (theta: number) => centre + direction * (radius * (theta - sharpness * Math.sin(theta)) + height * 0.3 * crestShare(theta) ** 3)
  /**
   * How high the big wave is at an angle.
   * @param theta The angle.
   * @returns The height on the screen.
   */
  const heightAt = (theta: number) => bottom - height * crestShare(theta)
  const gradient = context.createLinearGradient(0, bottom - height, 0, bottom)
  gradient.addColorStop(0, palette.sea[4]!)
  gradient.addColorStop(0.75, palette.sea[2]!)
  gradient.addColorStop(1, palette.sea[2]!)
  context.beginPath()
  context.moveTo(placeAt(-Math.PI), bottom + 30)
  for (let theta = -Math.PI; theta <= Math.PI + 0.001; theta += 0.12) context.lineTo(placeAt(theta), heightAt(theta))
  context.lineTo(placeAt(Math.PI), bottom + 30)
  context.closePath()
  context.fillStyle = gradient
  context.fill()
  context.fillStyle = palette.whiteCap
  context.globalAlpha = palette.opacity.whiteCap * strength
  drawCrescent(context, placeAt, heightAt, 0, 0.9, 2 + height * 0.1)
  context.globalAlpha = 1
}

/**
 * The big wave grows while a long move needs it and falls after; it follows the boat, then passes it as it slows.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
export function updateBigWave(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const move = simulation.move
  if (move?.chained) {
    const share = Math.min(1, move.elapsed / move.duration)
    simulation.bigWaveX = simulation.boatX + move.direction * geometry.boatLength * (-0.8 + 1.3 * smooth((share - 0.66) / 0.34))
    simulation.bigWaveTarget = share < 0.78 ? 1 : 0
  }
  else {
    simulation.bigWaveTarget = 0
    if (!move && simulation.bigWave > 0) simulation.bigWaveX += simulation.bigWaveDirection * geometry.boatLength * 0.9 * seconds
  }
  simulation.bigWave += clamp(simulation.bigWaveTarget - simulation.bigWave, -seconds * 1.9, seconds * 2.6)
  simulation.bigWaveEased = smooth(simulation.bigWave)
}
