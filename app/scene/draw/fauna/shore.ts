import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { shape } from '../shared/shapes'

/**
 * The seal basks on its rock, and barely lifts its head.
 * @param context The canvas.
 * @param view The scene.
 * @param place Where it lies.
 * @param scale Its scale.
 */
export function drawSeal(context: Context, view: SceneView, place: [number, number], scale: number): void {
  context.save()
  context.translate(...place)
  context.rotate(view.reduced ? 0 : Math.sin(view.simulation.time * 0.55) * 0.03 - 0.01)
  context.scale(scale, scale)
  context.fillStyle = view.palette.isleShade
  context.fill(shape('seal'))
  context.restore()
}

/**
 * The cormorant dries its wings, beak to the wind, and shakes them now and then.
 * @param context The canvas.
 * @param view The scene.
 * @param place Where it stands.
 * @param scale Its scale.
 */
export function drawCormorant(context: Context, view: SceneView, place: [number, number], scale: number): void {
  const cycle = view.simulation.time % 9
  const shake = view.reduced || cycle > 0.9 ? 0 : Math.sin(cycle * 28) * 0.05 * Math.sin((cycle / 0.9) * Math.PI)
  context.save()
  context.translate(...place)
  context.scale(scale * (1 + shake), scale)
  context.fillStyle = view.palette.isleShade
  context.fill(shape('cormorant'))
  context.restore()
}
