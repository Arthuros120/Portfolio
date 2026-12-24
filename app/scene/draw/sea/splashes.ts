import { ROWS } from '../../core/constants'
import { hash, TAU } from '../../core/math'
import { surface } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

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
