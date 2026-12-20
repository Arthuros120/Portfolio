import { ROWS } from '../engine/constants'
import { smooth, TAU } from '../engine/math'
import { drawSailor } from './sailor'
import { surface, toScreen } from './sea'
import { fillRoundRect, shape } from '../engine/shapes'
import type { SceneView } from '../engine/types'

type Context = CanvasRenderingContext2D

/**
 * The Mac, seen from the front and open on the cabin at IT steps: a dark frame, a lit screen with three lines of code
 * and a blinking cursor, on an aluminium base, no logo. It lands with a small bounce.
 * @param context The canvas, in the boat's frame.
 * @param view The scene.
 */
function drawMac(context: Context, view: SceneView): void {
  const { boat, time } = view.simulation
  const palette = view.palette
  const share = boat.mac
  const bounce = share >= 1 ? 1 : smooth(share) * (1 + 0.3 * Math.sin(share * Math.PI))
  context.save()
  context.translate(-5.9, -27)
  context.scale(bounce, bounce)
  context.fillStyle = palette.macBase
  fillRoundRect(context, [-9.2, -2, 18.4, 2], [0.6, 0.6, 1, 1])
  context.fillStyle = palette.mac
  context.fillRect(-1.8, -2, 3.6, 0.55)
  fillRoundRect(context, [-6.8, -11.8, 13.6, 9.8], 1.3)
  context.fillStyle = palette.macScreen
  fillRoundRect(context, [-5.9, -10.9, 11.8, 8], 0.6)
  context.fillStyle = palette.mac
  fillRoundRect(context, [-1.4, -11, 2.8, 0.9], [0, 0, 0.45, 0.45])
  context.fillStyle = palette.macText
  context.fillRect(-4.6, -9, 4.8, 1)
  context.fillRect(-3.2, -5, 3.2, 1)
  context.fillStyle = palette.macDot
  context.fillRect(-3.2, -7, 6.6, 1)
  if (view.reduced || (time * 1.6) % 1 < 0.6) {
    context.fillStyle = palette.macText
    context.fillRect(0.7, -5.2, 0.9, 1.4)
  }
  context.restore()
}

/**
 * The mast, the boom and the pennant, which flutters in the wind.
 * @param context The canvas, in the boat's frame.
 * @param view The scene.
 */
function drawRig(context: Context, view: SceneView): void {
  const palette = view.palette
  const time = view.simulation.time
  context.fillStyle = palette.hull
  context.fillRect(3.5, -137, 2.6, 127)
  context.strokeStyle = palette.hull
  context.lineWidth = 2.2
  context.beginPath()
  context.moveTo(4.5, -43.2)
  context.lineTo(-45.5, -41.1)
  context.stroke()
  const near = Math.sin(time * 7) * 1.6
  const far = Math.sin(time * 7 + 1.3) * 2.2
  context.fillStyle = palette.flag
  context.beginPath()
  context.moveTo(6.1, -137)
  context.lineTo(6.1, -146)
  context.quadraticCurveTo(13, -147 + near, 21, -142.5 + far)
  context.quadraticCurveTo(13, -141 + near, 6.1, -139)
  context.closePath()
  context.fill()
}

/**
 * The sailboat: sails, rig, helmsman, cabin and hull. It heels, pitches with the wave and squashes when the gust hits;
 * the sails never warp.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawBoat(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const { boat } = simulation
  const palette = view.palette
  // The boat turns through a thin sliver, never through nothing.
  const face = Math.abs(boat.face) < 0.03 ? (boat.face < 0 ? -0.03 : 0.03) : boat.face
  context.save()
  context.translate(toScreen(view, simulation.boatX), boat.y)
  context.rotate(boat.angle + boat.pitch)
  context.scale(geometry.boatScale * face * (1 + boat.squash * 0.05), geometry.boatScale * (1 - boat.squash * 0.05))
  context.lineJoin = 'round'
  context.lineCap = 'round'
  context.fillStyle = palette.sail
  context.fill(shape('mainSail'))
  context.fillStyle = palette.jib
  context.fill(shape('jib'))
  drawRig(context, view)
  drawSailor(context, view)
  context.fillStyle = palette.hull
  context.fill(shape('cabin'))
  context.fill(shape('hull'))
  context.fillStyle = palette.window
  context.beginPath()
  context.arc(-8, -20.6, 2.5, Math.PI * 0.5, Math.PI * 1.5)
  context.arc(11, -20.6, 2.5, Math.PI * 1.5, Math.PI * 0.5)
  context.closePath()
  context.fill()
  if (boat.mac > 0.01) drawMac(context, view)
  context.restore()
}

/**
 * The shadow of the hull on the water.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawShade(context: Context, view: SceneView): void {
  const { geometry, simulation } = view
  const boatX = toScreen(view, simulation.boatX)
  const start = boatX - geometry.boatLength * 0.47
  const end = boatX + geometry.boatLength * 0.5
  context.beginPath()
  context.moveTo(start, surface(view, ROWS.boat, start) + 1)
  for (let x = start; x <= end; x += 6) context.lineTo(x, surface(view, ROWS.boat, x) + 1)
  for (let x = end; x >= start; x -= 6) {
    const belly = Math.sin(((x - start) / (end - start)) * Math.PI) * 6 * geometry.boatScale
    context.lineTo(x, surface(view, ROWS.boat, x) + 1 + belly)
  }
  context.closePath()
  context.globalAlpha = view.palette.opacity.shade
  context.fillStyle = view.palette.shade
  context.fill()
  context.globalAlpha = 1
}

/**
 * The bow wave: two white lenses that stretch with the speed.
 * @param context The canvas.
 * @param view The scene.
 * @param unit The scale of the foam.
 */
function drawBowWave(context: Context, view: SceneView, unit: number): void {
  const { geometry, simulation } = view
  const speed = Math.min(1, Math.abs(simulation.velocity) / (geometry.boatLength * 1.3))
  if (speed <= 0.04) return
  const direction = simulation.boat.face >= 0 ? 1 : -1
  const x = toScreen(view, simulation.boatX) + direction * 44 * geometry.boatScale
  const y = surface(view, ROWS.boat, x) + 1.5
  const radius = (2.5 + 5.5 * speed) * unit
  const slope = Math.atan((surface(view, ROWS.boat, x + 6) - surface(view, ROWS.boat, x - 6)) / 12)
  context.beginPath()
  context.ellipse(x, y, radius * 1.9, radius * 0.6, slope, 0, TAU)
  context.ellipse(x - direction * radius * 2.3, y + Math.sin(slope) * -direction * radius * 2.3 + radius * 0.25, radius * 1.1, radius * 0.38, slope, 0, TAU)
  context.fill()
}

/**
 * Foam at the bow and in the wake, on the boat's row. The wake stays where it was born while the view moves on.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawFoam(context: Context, view: SceneView): void {
  const unit = 0.7 + 0.3 * view.geometry.scale
  context.fillStyle = view.palette.foam
  for (const particle of view.simulation.particles) {
    if (!particle.foam) continue
    const age = particle.life / particle.lifetime
    const radius = particle.radius * unit * Math.sin(Math.min(1, age * 1.15) * Math.PI)
    const x = toScreen(view, particle.x)
    if (radius <= 0.3) continue
    context.beginPath()
    context.arc(x, surface(view, ROWS.boat, x) + 1, radius, 0, TAU)
    context.fill()
  }
  drawBowWave(context, view, unit)
}

/**
 * The spray thrown by the bow and by the crest of the big wave.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawSpray(context: Context, view: SceneView): void {
  const unit = 0.7 + 0.3 * view.geometry.scale
  context.fillStyle = view.palette.foam
  for (const particle of view.simulation.particles) {
    if (particle.foam) continue
    const age = particle.life / particle.lifetime
    context.beginPath()
    context.arc(toScreen(view, particle.x), particle.y, particle.radius * unit * (1 - age * 0.7), 0, TAU)
    context.fill()
  }
}
