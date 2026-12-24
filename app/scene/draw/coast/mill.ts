import { TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/**
 * A wind turbine: its mast and three blades. They spin faster when a gust passes.
 * @param context The canvas, stroked with the turbine's colour.
 * @param view The scene.
 * @param foot Where its mast stands.
 * @param height Its height.
 * @param phase Where its blades start.
 * @param width The scale of its strokes: the coast's by default, an island's own on an island.
 */
export function drawMill(context: Context, view: SceneView, foot: [number, number], height: number, phase: number, width = view.geometry.softScale): void {
  const [x, y] = foot
  const hub = y - height
  context.lineWidth = 1.8 * width
  context.beginPath()
  context.moveTo(x, y + 4)
  context.lineTo(x, hub)
  context.stroke()
  context.lineWidth = 1.5 * width
  context.beginPath()
  for (let blade = 0; blade < 3; blade++) {
    const angle = view.simulation.spin + phase + blade * (TAU / 3)
    context.moveTo(x, hub)
    context.lineTo(x + Math.cos(angle) * height * 0.4, hub + Math.sin(angle) * height * 0.4)
  }
  context.stroke()
}
