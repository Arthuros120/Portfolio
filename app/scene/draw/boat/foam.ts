import { ROWS } from '../../core/constants'
import { TAU } from '../../core/math'
import { surface, toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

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
