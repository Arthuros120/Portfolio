import type { SceneView } from './types'

/**
 * Draws the sky: a gradient from the top of the banner down to just under the horizon.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawSky(context: CanvasRenderingContext2D, view: SceneView): void {
  const { geometry, palette } = view
  const horizon = geometry.rowBase[0]! + 6
  const gradient = context.createLinearGradient(0, 0, 0, horizon)
  gradient.addColorStop(0, palette.sky[0]!)
  gradient.addColorStop(0.6, palette.sky[1]!)
  gradient.addColorStop(1, palette.sky[2]!)
  context.fillStyle = gradient
  context.fillRect(0, 0, geometry.width, horizon + 2)
}
