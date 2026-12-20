import { ROWS } from '../engine/constants'
import { smooth } from '../engine/math'
import { surface } from './sea'
import { fillRoundRect, shape } from '../engine/shapes'
import type { SceneView } from '../engine/types'

type Context = CanvasRenderingContext2D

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
