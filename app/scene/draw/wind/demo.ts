import { smooth, TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { shape } from '../shared/shapes'

/**
 * The demonstration: until the visitor touches the scene, a pointer comes to click behind the boat, and a ring opens
 * under it. On a touch screen the pointer is a fingertip.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawDemo(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const demo = simulation.demo
  if (!demo) return
  const elapsed = simulation.time - demo.start
  const alpha = Math.min(1, elapsed / 0.25) * (elapsed > 2.8 ? Math.max(0, 1 - (elapsed - 2.8) / 0.45) : 1)
  if (alpha <= 0) return
  const approach = smooth(Math.min(1, elapsed / 0.9))
  const x = geometry.demoX - 58 * (1 - approach)
  const y = geometry.demoY + 86 * (1 - approach)
  const press = elapsed > 0.86 && elapsed < 1.05 ? 0.86 : 1
  if (elapsed > 0.9 && elapsed < 1.65) {
    const ring = (elapsed - 0.9) / 0.75
    context.strokeStyle = palette.markerOn
    context.lineWidth = 2
    context.globalAlpha = alpha * (1 - ring)
    context.beginPath()
    context.arc(geometry.demoX, geometry.demoY, 5 + 21 * smooth(ring), 0, TAU)
    context.stroke()
  }
  if (view.coarse) {
    context.fillStyle = palette.hull
    context.globalAlpha = alpha * 0.16
    context.beginPath()
    context.arc(x, y, 12 * press, 0, TAU)
    context.fill()
    context.globalAlpha = alpha
    context.strokeStyle = palette.hull
    context.lineWidth = 1.8
    context.stroke()
  }
  else {
    context.globalAlpha = alpha
    context.save()
    context.translate(x, y)
    context.scale(1.2 * press, 1.2 * press)
    context.lineJoin = 'round'
    context.strokeStyle = palette.pointer
    context.lineWidth = 2.4
    context.stroke(shape('cursor'))
    context.fillStyle = palette.hull
    context.fill(shape('cursor'))
    context.restore()
  }
  context.globalAlpha = 1
}
