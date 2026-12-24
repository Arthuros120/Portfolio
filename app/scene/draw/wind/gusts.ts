import type { Context } from '../../core/types/canvas'
import type { GustStroke } from '../../core/types/simulation'
import type { SceneView } from '../../core/types/view'

/** How long a gust's lines stay, and how long the rings of a splash spread, in seconds. */
const GUST_SECONDS = 1.4
/**
 * Draws one wind line: a window slides along it, so it grows from its start and fades out at its end.
 * @param context The canvas.
 * @param view The scene.
 * @param gust Its gust.
 * @param gust.x Where the gust rises.
 * @param gust.y Its height.
 * @param gust.direction Which way it blows.
 * @param gust.start When it rose.
 * @param stroke The line.
 */
function drawStroke(context: Context, view: SceneView, gust: { x: number, y: number, direction: number, start: number }, stroke: GustStroke): void {
  const progress = (view.simulation.time - gust.start - stroke.delay) / 1.05
  if (progress <= 0 || progress >= 1) return
  const eased = 1 - Math.pow(1 - progress, 2.2)
  const window = stroke.total * 0.5
  const head = Math.min(stroke.total, eased * (stroke.total + window))
  const tail = Math.max(0, eased * (stroke.total + window) - window)
  if (head <= tail) return
  context.beginPath()
  let started = false
  stroke.points.forEach(([along, height], index) => {
    const distance = stroke.distances[index]!
    if (distance < tail || distance > head) return
    const x = gust.x + gust.direction * along
    const y = gust.y + stroke.offset + height
    if (started) context.lineTo(x, y)
    else context.moveTo(x, y)
    started = true
  })
  context.globalAlpha = view.palette.opacity.wind * (progress < 0.75 ? 1 : (1 - progress) / 0.25)
  context.stroke()
}

/**
 * The wind lines of the last gusts.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawGusts(context: Context, view: SceneView): void {
  const simulation = view.simulation
  simulation.gusts = simulation.gusts.filter(gust => simulation.time - gust.start < GUST_SECONDS)
  if (!simulation.gusts.length) return
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.strokeStyle = view.palette.wind
  context.lineWidth = 2.4 * (0.75 + 0.25 * Math.min(1, view.geometry.scale))
  for (const gust of simulation.gusts) {
    for (const stroke of gust.strokes) drawStroke(context, view, gust, stroke)
  }
  context.globalAlpha = 1
}
