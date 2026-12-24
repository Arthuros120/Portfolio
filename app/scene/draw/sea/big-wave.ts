import { ROWS } from '../../core/constants'
import { TAU } from '../../core/math'
import { bigWaveHeight, toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { drawCrescent } from './crescent'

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
