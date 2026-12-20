import { ROWS } from '../engine/constants'
import { clamp, hash, smooth, TAU } from '../engine/math'
import { surface, toScreen } from './sea'
import { shape } from '../engine/shapes'
import type { GustStroke, SceneView } from '../engine/types'

type Context = CanvasRenderingContext2D

/** How long a gust's lines stay, and how long the rings of a splash spread, in seconds. */
const GUST_SECONDS = 1.4
const SPLASH_SECONDS = 1.5

/**
 * One wind line: a gentle wave, a curl, then a gentle wave again. The points keep their distance from the start, so the
 * line can be drawn growing from one end and fading from the other.
 * @param length Its length.
 * @param curl The radius of the curl.
 * @param wobble Height of its waves.
 * @param offset Its height against the gust's centre.
 * @param delay When it starts after the gust.
 * @returns The stroke.
 */
function windStroke(length: number, curl: number, wobble: number, offset: number, delay: number): GustStroke {
  const points: [number, number][] = []
  const half = length * 0.5
  for (let along = 0; along < half; along += 5) points.push([along, Math.sin(along / 36) * wobble])
  const curlY = Math.sin(half / 36) * wobble
  for (let share = 0; share <= 1.001; share += 0.05) {
    const angle = share * TAU
    points.push([half + curl * Math.sin(angle) + share * curl * 1.2, curlY - curl * (1 - Math.cos(angle))])
  }
  const curlEnd = half + curl * 1.2
  for (let along = 5; along <= length - curlEnd; along += 5) points.push([curlEnd + along, curlY + Math.sin(along / 30) * wobble * 0.9])
  const distances = [0]
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index]!
    const [previousX, previousY] = points[index - 1]!
    distances.push(distances[index - 1]! + Math.hypot(x - previousX, y - previousY))
  }
  return { points, distances, total: distances.at(-1)!, offset, delay }
}

/**
 * A gust: three wind lines rise behind the boat, or where the visitor clicked. Nothing with reduced motion.
 * @param view The scene.
 * @param direction 1 the wind blows forward, -1 back.
 * @param at Where the visitor clicked, on the screen.
 */
export function raiseGust(view: SceneView, direction: number, at?: [number, number]): void {
  const { geometry, simulation } = view
  if (view.reduced) return
  const unit = 0.6 + 0.4 * Math.min(1, geometry.scale)
  const boatX = toScreen(view, simulation.boatX)
  const x = at ? at[0] : clamp(boatX - direction * (geometry.boatLength * 0.85 + 150 * unit), 12, geometry.width - 12)
  const y = at ? clamp(at[1], geometry.top + 30, geometry.rowBase[ROWS.boat]! - 24) : simulation.boat.y - geometry.boatLength * 0.52
  simulation.gusts.push({
    x,
    y,
    direction,
    start: simulation.time,
    strokes: [
      windStroke(250 * unit, 12 * unit, 4, -28 * unit, 0),
      windStroke(310 * unit, 16 * unit, 5, 0, 0.07),
      windStroke(220 * unit, 10 * unit, 3.5, 26 * unit, 0.15),
    ],
  })
  if (simulation.gusts.length > 3) simulation.gusts.shift()
  simulation.galeTarget = 1
}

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

/**
 * A click in the water throws a pebble there: a splash, a few drops, and rings that widen on the row of waves it fell
 * in. Nothing on the hull, nothing in the sky, nothing with reduced motion.
 * @param view The scene.
 * @param x Where the visitor clicked, on the screen.
 * @param y Its height.
 * @returns True when the pebble fell in the water.
 */
export function throwPebble(view: SceneView, x: number, y: number): boolean {
  const { geometry, simulation } = view
  if (view.reduced) return false
  let row = -1
  for (let index = 0; index < ROWS.count; index++) if (y > surface(view, index, x) + 1) row = index
  if (row < 0) return false
  const boatX = toScreen(view, simulation.boatX)
  const onHull = Math.abs(x - boatX) < geometry.boatLength * 0.32 && y > simulation.boat.y - 48 * geometry.boatScale && y < simulation.boat.y + 9 * geometry.boatScale
  if (onHull) return false
  const size = (0.9 + 0.14 * row) * (0.7 + 0.3 * Math.min(1, geometry.scale))
  simulation.splashes.push({ x, row, camera: simulation.camera, depth: y - surface(view, row, x), start: simulation.time, size })
  if (simulation.splashes.length > 6) simulation.splashes.shift()
  return true
}

/**
 * The splash itself: a short column, then six drops that fall back.
 * @param context The canvas.
 * @param elapsed Seconds since the pebble fell.
 * @param place Where it fell, on the screen.
 * @param size Its size.
 * @param seed Its own randomness.
 */
function drawDrops(context: Context, elapsed: number, place: [number, number], size: number, seed: number): void {
  if (elapsed >= 0.62) return
  const [x, y] = place
  const share = elapsed / 0.62
  context.globalAlpha = 1 - share * share
  for (let index = 0; index < 6; index++) {
    const angle = -Math.PI / 2 + (index - 2.5) * 0.36
    const speed = (72 + 76 * hash(index * 2.7 + seed)) * size
    context.beginPath()
    context.arc(x + Math.cos(angle) * speed * elapsed, y + Math.sin(angle) * speed * elapsed + 215 * size * elapsed * elapsed, Math.max(0.7, (2.4 - 1.3 * share) * size), 0, TAU)
    context.fill()
  }
  if (elapsed < 0.2) {
    const rise = Math.sin((elapsed / 0.2) * Math.PI)
    context.globalAlpha = 0.95
    context.beginPath()
    context.ellipse(x, y - 5 * size * rise, 2.8 * size, 6.5 * size * rise + 0.6, 0, 0, TAU)
    context.fill()
  }
}

/**
 * The splashes on one row of waves: three flat rings, one after the other, and the drops.
 * @param context The canvas.
 * @param view The scene.
 * @param row The row of waves.
 */
export function drawSplashes(context: Context, view: SceneView, row: number): void {
  const simulation = view.simulation
  if (!simulation.splashes.length) return
  context.strokeStyle = view.palette.foam
  context.fillStyle = view.palette.foam
  context.lineCap = 'round'
  for (const splash of simulation.splashes) {
    if (splash.row !== row) continue
    const elapsed = simulation.time - splash.start
    const x = splash.x - (simulation.camera - splash.camera) * ROWS.parallax[row]!
    const y = surface(view, row, x) + splash.depth
    for (let ring = 0; ring < 3; ring++) {
      const share = (elapsed - ring * 0.2) / 1.05
      if (share <= 0 || share >= 1) continue
      const radius = (5 + 31 * (1 - Math.pow(1 - share, 2))) * splash.size
      context.globalAlpha = (1 - share) * (1 - share) * 0.95
      context.lineWidth = Math.max(0.8, (2.3 - 1.3 * share) * splash.size)
      context.beginPath()
      context.ellipse(x, y, radius, radius * 0.3, 0, 0, TAU)
      context.stroke()
    }
    drawDrops(context, elapsed, [x, y], splash.size, splash.start)
  }
  context.globalAlpha = 1
}

/**
 * Forgets the splashes whose rings have faded.
 * @param view The scene.
 */
export function clearSplashes(view: SceneView): void {
  const simulation = view.simulation
  if (simulation.splashes.length) simulation.splashes = simulation.splashes.filter(splash => simulation.time - splash.start < SPLASH_SECONDS)
}
