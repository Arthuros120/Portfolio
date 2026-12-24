import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/**
 * Draws the far hills of the home coast, which drift a little with the voyage.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawCoastHills(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const scale = geometry.softScale
  const horizon = geometry.rowBase[0]! + 2
  const drift = geometry.far.coastDrift * simulation.progress
  context.fillStyle = palette.coast
  for (const [share, width, height] of [[0.08, 170, 13], [0.33, 250, 14], [0.47, 150, 12]] as const) {
    drawHill(context, view, { x: geometry.width * share - drift, halfWidth: width * scale * 0.5, height: height * scale, base: horizon })
  }
}

/** A hill of the coast: its centre, half its width, its height and its base. */
interface Hill {
  x: number
  halfWidth: number
  height: number
  base: number
}

/**
 * Draws a hill, with hatches on its shaded side (mockup v8).
 * @param context The canvas, filled with the hill's colour.
 * @param view The scene.
 * @param hill The hill.
 */
export function drawHill(context: Context, view: SceneView, hill: Hill): void {
  const { x, halfWidth, height, base } = hill
  context.beginPath()
  context.moveTo(x - halfWidth, base + 6)
  context.bezierCurveTo(x - halfWidth * 0.45, base - height * 1.35, x + halfWidth * 0.15, base - height * 1.3, x + halfWidth, base + 6)
  context.closePath()
  context.fill()
  drawHatches(context, view, [x - halfWidth * 0.05, x + halfWidth], [base - height * 1.1, base + 6])
}

/**
 * Hatches on the shaded side, like on a sea chart (mockup v8). The current path is the cut-out.
 * @param context The canvas, holding the path to hatch.
 * @param view The scene.
 * @param across Left and right of the hatched area.
 * @param down Top and bottom of the hatched area.
 */
export function drawHatches(context: Context, view: SceneView, across: [number, number], down: [number, number]): void {
  const [top, bottom] = down
  const height = bottom - top
  if (height < 4) return
  context.save()
  context.clip()
  context.beginPath()
  for (let x = across[0]; x < across[1]; x += 5) {
    context.moveTo(x, bottom)
    context.lineTo(x + height * 0.6, top)
  }
  context.strokeStyle = view.palette.hatch
  context.globalAlpha *= view.palette.opacity.hatch
  context.lineWidth = 1
  context.stroke()
  context.restore()
}
