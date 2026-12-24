import { ROWS } from '../../core/constants'
import { surface } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillRoundRect, shape } from '../shared/shapes'
import { traceGull } from '../sky/gulls'

/**
 * The other boats, far out: they cross on the two back rows, each at its pace, and ride their wave. A sailboat far
 * away; nearer, a second sailboat and a creel boat followed by two gulls. `start` is their place at the start as a
 * share of the way, `speed` their pace (the sign gives the direction), `size` their size, the sailboat's being 1.
 */
const FAR_BOATS = [
  { row: 0, creel: false, start: 0.3, speed: 7, size: 0.17 },
  { row: 1, creel: true, start: 0.72, speed: -9, size: 0.3 },
  { row: 1, creel: false, start: 0.1, speed: 11, size: 0.23 },
] as const

/**
 * Draws the far boats of one row of waves.
 * @param context The canvas.
 * @param view The scene.
 * @param row The row of waves, 0 or 1.
 */
export function drawFarBoats(context: Context, view: SceneView, row: number): void {
  const { geometry, simulation } = view
  const span = geometry.width + 560
  for (const boat of FAR_BOATS) {
    if (boat.row !== row) continue
    const x = ((((boat.start * span + simulation.time * boat.speed * geometry.softScale - simulation.camera * ROWS.parallax[row]!) % span) + span) % span) - 280
    if (x < -70 || x > geometry.width + 70) continue
    const scale = boat.size * geometry.boatScale
    const direction = boat.speed >= 0 ? 1 : -1
    const half = 22 * scale
    const y = (surface(view, row, x - half) + surface(view, row, x) * 2 + surface(view, row, x + half)) / 4
    const slope = (surface(view, row, x + half) - surface(view, row, x - half)) / (2 * half)
    context.save()
    context.translate(x, y + 4 * scale)
    context.rotate(Math.atan(slope) * 0.45 + (view.reduced ? 0 : Math.sin(simulation.time * 1.1 + boat.start * 9) * 0.03))
    context.scale(scale * direction, scale)
    if (boat.creel) drawCreelBoat(context, view)
    else drawFarSailboat(context, view)
    context.restore()
    if (boat.creel) drawCreelGulls(context, view, [x, y], scale * direction)
  }
}

/**
 * A far sailboat, in the pale tones of the offing.
 * @param context The canvas, at the boat's place and scale.
 * @param view The scene.
 */
function drawFarSailboat(context: Context, view: SceneView): void {
  const { palette } = view
  context.fillStyle = palette.farSail
  context.fill(shape('mainSail'))
  context.fillStyle = palette.farJib
  context.fill(shape('jib'))
  context.fillStyle = palette.farHull
  context.fillRect(3.5, -137, 2.6, 127)
  context.fill(shape('hull'))
}

/**
 * The creel boat: its wheelhouse forward, its derrick, and the creels piled on the after deck.
 * @param context The canvas, at the boat's place and scale.
 * @param view The scene.
 */
function drawCreelBoat(context: Context, view: SceneView): void {
  const { palette } = view
  context.fillStyle = palette.farHull
  context.fillRect(13.6, -60, 2.6, 46)
  context.fill(shape('creelHull'))
  context.fillRect(17, -39.5, 30, 3.6)
  context.strokeStyle = palette.farHull
  context.lineWidth = 2.2
  context.lineCap = 'round'
  context.beginPath()
  context.moveTo(14.9, -52)
  context.lineTo(-30, -33)
  context.stroke()
  context.fillStyle = palette.farSail
  context.fillRect(20, -36, 23, 22)
  for (const box of [[-45, -23], [-28, -23], [-36.5, -34]] as const) fillRoundRect(context, [box[0], box[1], 15, 10], 2.5)
  context.fillStyle = palette.farHull
  context.fillRect(31, -32, 8, 7)
  context.fillStyle = palette.markerOn
  context.beginPath()
  context.moveTo(16.2, -60)
  context.lineTo(27, -56.8)
  context.lineTo(16.2, -53.6)
  context.closePath()
  context.fill()
}

/**
 * Two gulls follow the creel boat.
 * @param context The canvas.
 * @param view The scene.
 * @param boat Where the boat rides.
 * @param heading The boat's scale, signed by its direction.
 */
function drawCreelGulls(context: Context, view: SceneView, boat: [number, number], heading: number): void {
  const { geometry, simulation, palette } = view
  const time = simulation.time
  context.strokeStyle = palette.gull
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.lineWidth = 1.2
  context.beginPath()
  for (let gull = 0; gull < 2; gull++) {
    const x = boat[0] - heading * (30 + gull * 19 + Math.sin(time * 0.7 + gull * 2) * 7) * 1.9
    const y = boat[1] - (44 + gull * 11 + Math.sin(time * 0.9 + gull) * 5) * Math.abs(heading) * 1.9
    traceGull(context, [x, y], (4.2 - gull * 0.6) * geometry.softScale, Math.sin(time * (8 + gull) + gull * 2) * 0.8)
  }
  context.stroke()
}
