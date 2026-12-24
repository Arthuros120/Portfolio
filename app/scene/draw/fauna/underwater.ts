import { ROWS } from '../../core/constants'
import { hash, TAU } from '../../core/math'
import { toScreen } from '../../core/sea'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'

/**
 * The band of water under the foreground row, where the shoals and the turtle swim.
 * @param view The scene.
 * @returns Its top and bottom.
 */
function deepWater(view: SceneView): [number, number] {
  const { geometry } = view
  return [geometry.rowBase[ROWS.buoys]! + geometry.amplitude[ROWS.buoys]! + 12, geometry.height - 9]
}

/**
 * Two shoals of small fish drift under the foreground, one each way, seen through the water.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawShoals(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const [top, bottom] = deepWater(view)
  if (bottom - top < 22) return
  const scale = geometry.softScale
  const loop = geometry.width + 420
  const time = simulation.time
  context.fillStyle = palette.fish
  context.globalAlpha = palette.opacity.fish
  context.beginPath()
  for (let shoal = 0; shoal < 2; shoal++) {
    const direction = shoal ? -1 : 1
    const drift = (shoal ? 0.74 : 0.18) * loop + time * (shoal ? -13 : 17) * scale - simulation.camera * ROWS.parallax[ROWS.buoys]!
    const shoalX = ((drift % loop) + loop) % loop - 210
    if (shoalX < -70 * scale || shoalX > geometry.width + 70 * scale) continue
    const shoalY = top + (bottom - top) * (shoal ? 0.72 : 0.36)
    for (let fish = 0; fish < (shoal ? 5 : 7); fish++) {
      const size = (3.4 + hash(fish + shoal * 9) * 1.6) * scale
      const x = shoalX + (hash(fish * 3.3 + shoal) - 0.5) * 78 * scale + Math.sin(time * 0.6 + fish) * 4
      const y = shoalY + (hash(fish * 7.1 + shoal * 5) - 0.5) * Math.min(26 * scale, (bottom - top) * 0.5) + Math.sin(time * 0.8 + fish * 2.1) * 2
      const wag = Math.sin(time * 6 + fish * 1.7) * size * 0.3
      context.moveTo(x + size, y)
      context.ellipse(x, y, size, size * 0.42, 0, 0, TAU)
      context.moveTo(x - direction * size * 0.8, y)
      context.lineTo(x - direction * size * 1.75, y - size * 0.5 + wag)
      context.lineTo(x - direction * size * 1.75, y + size * 0.5 + wag)
      context.closePath()
    }
  }
  context.fill()
  context.globalAlpha = 1
}

/**
 * The turtle: off the first stop abroad, a shadow turning slowly under the foreground.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawTurtle(context: Context, view: SceneView): void {
  const { geometry, simulation, palette, reduced } = view
  const abroad = view.stops.findIndex(stop => stop.abroad)
  const [top, bottom] = deepWater(view)
  if (abroad < 0 || bottom - top < 30) return
  const scale = geometry.softScale
  const turn = reduced ? 0.9 : simulation.time * 0.14
  const radiusX = 50 * scale
  const radiusY = Math.min(9 * scale, (bottom - top) * 0.16)
  const x = toScreen(view, geometry.stopX[abroad]! - geometry.spacing * 0.27, ROWS.parallax[ROWS.buoys]) + radiusX * Math.cos(turn)
  const y = top + (bottom - top) * 0.6 + radiusY * Math.sin(turn)
  if (x < -30 * scale || x > geometry.width + 30 * scale) return
  const stroke = reduced ? 0 : Math.sin(simulation.time * 2.1) * 1.6
  context.save()
  context.translate(x, y)
  context.rotate(Math.atan2(radiusY * Math.cos(turn), -radiusX * Math.sin(turn)))
  context.scale(scale * 0.9, scale * 0.76)
  context.fillStyle = palette.fish
  context.globalAlpha = palette.opacity.fish
  context.beginPath()
  context.ellipse(0, 0, 8.6, 6.2, 0, 0, TAU)
  context.moveTo(13.3, 0)
  context.ellipse(10.6, 0, 2.7, 2.1, 0, 0, TAU)
  // Four flippers, the front ones rowing, and the tail.
  const flippers: [number, number][][] = [
    [[5, 4], [1 - stroke, 12.5], [-1.5 - stroke, 12], [2.5, 5.2]],
    [[5, -4], [2.5, -5.2], [-1.5 - stroke, -12], [1 - stroke, -12.5]],
    [[-6, 3.6], [-9.5, 7.6], [-11, 6.4], [-8, 2.2]],
    [[-6, -3.6], [-8, -2.2], [-11, -6.4], [-9.5, -7.6]],
    [[-8.2, 1], [-11.4, 0], [-8.2, -1]],
  ]
  for (const [first, ...rest] of flippers) {
    context.moveTo(...first!)
    for (const point of rest) context.lineTo(...point)
    context.closePath()
  }
  context.fill()
  context.globalAlpha = 1
  context.restore()
}
