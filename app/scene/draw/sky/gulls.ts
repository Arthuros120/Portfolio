import { smooth } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/**
 * Traces a gull: two wings in one stroke.
 * @param context The canvas, in a path that is stroked afterwards.
 * @param centre Where its body is.
 * @param size Half its wingspan.
 * @param flap The wing beat, from -1 (wings down) to 1 (wings up), 0 when it glides.
 */
export function traceGull(context: Context, centre: [number, number], size: number, flap: number): void {
  const [x, y] = centre
  const tipY = y + (0.1 - 0.5 * flap) * size
  const controlY = y - (0.42 + 0.2 * flap) * size
  context.moveTo(x - size, tipY)
  context.quadraticCurveTo(x - size * 0.45, controlY, x, y)
  context.quadraticCurveTo(x + size * 0.45, controlY, x + size, tipY)
}

/**
 * Gulls circle above the mast: they glide, and beat their wings now and then.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawGulls(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const scale = geometry.softScale
  const skyHeight = geometry.rowBase[0]! + 6 - geometry.top
  const centreX = geometry.wide ? geometry.textRight + (geometry.width - geometry.textRight) * 0.4 : geometry.width * 0.58
  const centreY = geometry.top + skyHeight * 0.36
  context.strokeStyle = palette.gull
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.lineWidth = Math.max(1.2, 1.5 * scale)
  context.beginPath()
  for (let gull = 0; gull < (geometry.width < 700 ? 2 : 3); gull++) {
    const angle = simulation.time * (0.3 - gull * 0.055) + gull * 2.3
    const depth = 0.5 + 0.5 * Math.sin(angle)
    const x = centreX + Math.cos(angle) * (64 + gull * 38) * scale + (gull - 1) * 30 * scale
    const y = centreY + Math.sin(angle) * (9 + gull * 6) * scale + (gull - 1) * 16 * scale
    const beating = smooth(Math.sin(simulation.time * 0.5 + gull * 2.1) * 2.2 - 0.7)
    traceGull(context, [x, y], (5.5 + 2.5 * depth) * scale, Math.sin(simulation.time * 9 + gull * 1.3) * beating)
  }
  context.stroke()
}
