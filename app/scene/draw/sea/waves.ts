import { ROWS } from '../../core/constants'
import { clamp, TAU } from '../../core/math'
import { bigWaveLift, crestSwell, rowRest } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { drawCrescent } from './crescent'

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
